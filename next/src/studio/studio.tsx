import { lazy, Suspense, useEffect, useLayoutEffect, useMemo, useState, type ComponentType } from 'react'
import { Aperture, ArrowUpRight, BookOpen, CalendarDays, Workflow, CircleHelp, Component, Check, Gauge, Palette, PanelLeft, Shapes as ShapesIcon, Smartphone, Layers3, Music2, MousePointer2, PanelTop, Settings2, SlidersHorizontal, Table2 } from 'lucide-react'
import { GlassButton } from '../glass/glass-button'
import { GlassTabs } from '../glass/glass-tabs'
import { GlassSelect } from '../glass/glass-select'
import { GlassInput } from '../glass/glass-input'
import { Search } from 'lucide-react'
import { mountPageOverscroll } from '../glass/overscroll'
import { mountSurfaceLight } from '../glass/surface-light'
import { GlassStyles } from '../glass/glass-layer'
import { setGlassTempo } from '../glass/engine'
import { SidebarLayout, sidebarModes, type SidebarCycle, type SidebarDock, type SidebarMode } from '../sidebar'
import { Breadcrumbs } from '../collection'
import { ColorField } from '../fields'
import mark from './mark.svg'
import { GlassCard, GlassSurfaceContext } from '../glass/glass-card'
import { GlassBadge } from '../glass/glass-badge'
import { Switch } from '../glass/controls/Switch'
import { CheckboxShapeContext, CopyContext, languages, type Language, type Copy } from './strings'
import { Preferences, themes } from './preferences'
import { CatalogDirectory, DirectoryLink } from './directory'
import { componentCatalog } from '../dom/catalog.mjs'
import { catalogZh } from './catalog-zh.js'
import { detailSections } from './coverage'
import { defaultOptics, studioCardMaterial, type StudioMaterial, type StudioOptics } from './materials'

const pages = [
  ['overview', '概览', 'Overview', Aperture],
  ['catalog', '组件目录', 'Components', Component],
  ['actions', '按钮与菜单', 'Actions & menus', MousePointer2],
  ['forms', '输入与选择', 'Inputs & selection', SlidersHorizontal],
  ['temporal', '日期与时间', 'Date & time', CalendarDays],
  ['navigation', '导航与布局', 'Navigation & layout', PanelTop],
  ['feedback', '弹层与反馈', 'Overlays & feedback', CircleHelp],
  ['collections', '数据与集合', 'Data & collections', Table2],
  ['media', '音频与视频', 'Audio & video', Music2],
  ['workflow', '流程与协作', 'Workflow', Workflow],
  ['content', '内容与可视化', 'Content & charts', BookOpen],
  ['settings', '设置', 'Settings', Settings2],
] as const

type Page = typeof pages[number][0]
const Navigation = lazy(() => import('./surfaces').then(m => ({ default: m.Navigation })))
const Materials = lazy(() => import('./surfaces').then(m => ({ default: m.Materials })))
const DetailPage = lazy(() => import('./detail-page'))
const sections = {
  media: lazy(() => import('./media')),
  workflow: lazy(() => import('./workflow')),
  actions: lazy(() => import('./controls').then(m => ({ default: m.Actions }))),
  forms: lazy(() => import('./controls').then(m => ({ default: m.Forms }))),
  temporal: lazy(() => import('./controls').then(m => ({ default: m.Temporal }))),
  feedback: lazy(() => import('./surfaces').then(m => ({ default: m.Feedback }))),
  collections: lazy(() => import('./surfaces').then(m => ({ default: m.Collections }))),
} satisfies Partial<Record<Page, ComponentType>>
const descriptions: Partial<Record<Page, [string, string]>> = {
  actions: ['普通操作、组合按钮、菜单展开和滑动确认。', 'Buttons, grouped actions, menus and slide confirmation.'],
  forms: ['输入与选择共用表单语义。拖动滑杆查看受压折射和释放后的回弹。', 'Form controls share focus and selection conventions. Drag a slider to see the lens swell and settle.'],
  temporal: ['日期支持跳到指定年份和月份。时间轮可按一分钟或五分钟调整。', 'Jump to a year or month and set a time with one- or five-minute increments.'],
  feedback: ['查看同一套玻璃材质在弹窗、气泡和通知中的表现。', 'Open a dialog, popover or notification on the same glass surface.'],
  collections: ['列表和网格共享搜索及选择状态。表头随表格内部滚动。', 'Search and selection carry across grid and list. The header stays inside the scrolling table.'],
}

const componentPages = pages.filter(([id]) => !['overview', 'catalog', 'settings'].includes(id))
const pathFor = (page: string) => '#/' + page
function getPage(hash: string): Page {
  const key = hash.replace(/^#\/?/, '').split('/')[0]
  return pages.find(page => page[0] === key)?.[0] ?? 'overview'
}

function useStored<T extends string>(key: string, fallback: T, allowed: readonly T[]) {
  const [value, setValue] = useState<T>(() => {
    const saved = localStorage.getItem('tblu-next.' + key) as T
    return allowed.includes(saved) ? saved : fallback
  })
  useEffect(() => localStorage.setItem('tblu-next.' + key, value), [key, value])
  return [value, setValue] as const
}

const shapeGroups = [
  ['controls', '按钮', 'Buttons'], ['inputs', '单行输入框', 'Single-line inputs'], ['textareas', '多行输入框', 'Multiline inputs'],
  ['tags', '标签徽章', 'Tag chips and badges'], ['tabs', '分段选项卡', 'Segmented tabs'], ['sidebar', '侧栏选项', 'Sidebar options'],
] as const
const settingsTabs = [
  ['appearance', '常规', 'General', Palette],
  ['shapes', '组件形状', 'Shapes', ShapesIcon],
  ['materials', '材质', 'Materials', Layers3],
  ['motion', '交互动效', 'Motion', Gauge],
  ['sidebar', '桌面侧栏', 'Desktop sidebar', PanelLeft],
  ['mobile', '窄屏侧栏', 'Mobile sidebar', Smartphone],
] as const
type Shapes = Record<typeof shapeGroups[number][0], 'pill' | 'rounded'>
const sidebarCycles = {
  all: sidebarModes,
  expandedIcons: ['expanded', 'icons'],
  expandedHidden: ['expanded', 'hidden'],
  iconsHidden: ['icons', 'hidden'],
} as const satisfies Record<string, SidebarCycle>
type SidebarCycleId = keyof typeof sidebarCycles
const cycleIds = Object.keys(sidebarCycles) as SidebarCycleId[]

export function Studio() {
  const [hash, setHash] = useState(() => location.hash)
  const routeParts = hash.replace(/^#\/?/, '').split('/')
  const page = getPage(hash)
  const sectionId = routeParts[1]
  const details = detailSections.filter(([id]) => id === page)
  const [settingsTab, categoryZh, categoryEn] = settingsTabs.find(([id]) => id === sectionId) ?? settingsTabs[0]
  const [language, setLanguage] = useStored<Language>('language', navigator.language.startsWith('zh') ? 'zh' : 'en', languages.map(item => item.value))
  const [theme, setTheme] = useStored('theme', 'system', themes)
  const [savedMode, setMode] = useStored<SidebarMode>('sidebar', 'expanded', sidebarModes)
  const [cycleId, setCycleId] = useStored<SidebarCycleId>('sidebar-cycle', 'all', cycleIds)
  const cycle: SidebarCycle = sidebarCycles[cycleId]
  const mode = cycle.includes(savedMode) ? savedMode : cycle[0]
  const [sidebarHover, setSidebarHover] = useStored<'on' | 'off'>('sidebar-hover-preview', 'off', ['on', 'off'])
  const [mobileMode, setMobileMode] = useStored<SidebarMode>('mobile-sidebar-mode', 'expanded', sidebarModes)
  const [mobileDock, setMobileDock] = useStored<SidebarDock>('mobile-sidebar-dock', 'start', ['start', 'end', 'bottom'])
  const [mobileResize, setMobileResize] = useStored('mobile-sidebar-resize', 'on', ['on', 'off'] as const)
  const [mobileWidth, setMobileWidth] = useState(() => Number(localStorage.getItem('tblu-next.mobile-sidebar-width')) || 248)
  const [motion, setMotion] = useState(0)
  const [tempo, setTempo] = useStored('tempo', 'default', ['default', 'quick'] as const)
  const [checkboxShape, setCheckboxShape] = useStored('checkbox-shape', 'rounded', ['rounded', 'circle'] as const)
  useLayoutEffect(() => { document.documentElement.dataset.checkboxShape = checkboxShape }, [checkboxShape])
  const [material, setMaterial] = useStored<StudioMaterial>('material', 'glass', ['glass', 'frosted', 'solid'])
  const [optics, setOptics] = useState(defaultOptics)
  const surface = useMemo(() => studioCardMaterial(material, optics), [material, optics])
  // Portalled menus and standalone fields need the same fallback as a card.
  useLayoutEffect(() => {
    const root = document.documentElement
    root.dataset.tbluMaterial = material === 'glass' ? 'liquid' : material
    root.style.setProperty('--tblu-frost-filter', surface.style?.backdropFilter ?? '')
    root.style.setProperty('--tblu-frost-background', surface.style?.backgroundColor ?? '')
  }, [material, surface])
  const [accent, setAccent] = useState(() => {
    const saved = localStorage.getItem('tblu-next.accent')
    return saved && /^#[0-9a-f]{6}$/i.test(saved) ? saved : '#3291FF'
  })
  useLayoutEffect(() => {
    document.documentElement.style.setProperty('--tblu-accent-base', accent)
    localStorage.setItem('tblu-next.accent', accent)
  }, [accent])
  const [lighting, setLighting] = useStored('lighting', 'on', ['on', 'off'] as const)
  const [width, setWidth] = useState(() => Number(localStorage.getItem('tblu-next.width')) || 248)
  const [shapes, setShapes] = useState<Shapes>(() => {
    const defaults: Shapes = { controls: 'pill', inputs: 'pill', textareas: 'rounded', tags: 'pill', tabs: 'pill', sidebar: 'rounded' }
    try {
      const saved = JSON.parse(localStorage.getItem('tblu-next.shapes') ?? '{}')
      for (const [key] of shapeGroups) if (saved[key] === 'pill' || saved[key] === 'rounded') defaults[key] = saved[key]
    } catch { /* Use defaults if stored settings cannot be read. */ }
    return defaults
  })
  const copy: Copy = (zh, en) => language === 'zh' ? zh : en
  useEffect(() => {
    function handleRoute() {
      setHash(location.hash)
      window.scrollTo({ top: 0, behavior: 'instant' })
    }
    window.addEventListener('hashchange', handleRoute)
    return () => window.removeEventListener('hashchange', handleRoute)
  }, [])
  useLayoutEffect(() => {
    const root = document.documentElement
    const media = matchMedia('(prefers-color-scheme: dark)')
    const apply = () => {
      root.dataset.theme = theme === 'system' ? (media.matches ? 'dark' : 'light') : theme
    }
    apply()
    if (theme !== 'system') return
    media.addEventListener('change', apply)
    return () => media.removeEventListener('change', apply)
  }, [theme])
  useEffect(() => {
    document.documentElement.lang = languages.find(item => item.value === language)!.locale
  }, [language])
  useEffect(() => {
    const [, zh, en] = pages.find(item => item[0] === page)!
    document.title = `${language === 'zh' ? zh : en} · tblu-ui`
  }, [page, language])
  useEffect(() => localStorage.setItem('tblu-next.width', String(width)), [width])
  useEffect(() => localStorage.setItem('tblu-next.mobile-sidebar-width', String(mobileWidth)), [mobileWidth])
  useEffect(() => mountSurfaceLight(document), [])
  useEffect(() => mountPageOverscroll(document, '.studio-main, .studio-footer'), [])
  useEffect(() => { document.documentElement.dataset.glassLight = lighting }, [lighting])
  useEffect(() => {
    setGlassTempo(tempo)
    document.documentElement.dataset.tempo = tempo
  }, [tempo])
  useLayoutEffect(() => {
    for (const [key] of shapeGroups) document.documentElement.setAttribute('data-shape-' + key, shapes[key])
    localStorage.setItem('tblu-next.shapes', JSON.stringify(shapes))
  }, [shapes])
  const modeLabels = { expanded: copy('展开', 'Expanded'), icons: copy('仅显示图标', 'Icons only'), hidden: copy('隐藏', 'Hidden') }
  const label = (id: Page) => { const [, zh, en] = pages.find(item => item[0] === id)!; return copy(zh, en) }
  const items = pages.filter(item => ['overview', 'catalog', 'settings'].includes(item[0])).map(([id, zh, en, Icon]) => ({
    id, label: copy(zh, en), href: pathFor(id), icon: <Icon size={17} aria-hidden="true" />,
    children: id === 'catalog' ? componentPages.map(([id, zh, en, Icon]) => ({
      id, label: copy(zh, en), href: pathFor(id), icon: <Icon size={17} aria-hidden="true" />,
    })) : undefined,
  }))
  const Section = page in sections ? sections[page as keyof typeof sections] : undefined
  const messages: Record<string,string | undefined> = copy('zh','en') === 'zh' ? catalogZh : {}
  const titleFor = (ids:string) => ids.split(',').map(id => {
    const key = componentCatalog.find(c => c.id === id)!.type
    return messages[key] ?? key
  })
  const pageTitle = label(page)
  const inCatalog = componentPages.some(item => item[0] === page)

  return <CopyContext.Provider value={copy}><CheckboxShapeContext.Provider value={{ shape: checkboxShape, change: setCheckboxShape }}>
    <GlassStyles />
    <a href="#studio-main" className="studio-skip" onClick={event => {
      event.preventDefault()
      document.getElementById('studio-main')?.focus()
    }}>{copy('跳到主要内容', 'Skip to content')}</a>
    <GlassSurfaceContext.Provider value={surface}>
    <SidebarLayout mode={mode} cycle={cycle} width={width}
      hoverPreview={sidebarHover === 'on'} mobileMode={mobileMode} mobileDock={mobileDock} mobileResizable={mobileResize === 'on'} mobileWidth={mobileWidth} onMobileWidthChange={setMobileWidth} onWidthChange={setWidth} onModeChange={setMode} items={items} active={page}
      labels={{ expanded: copy('展开侧栏', 'Expand sidebar'), icons: copy('仅显示图标', 'Show icons only'), hidden: copy('隐藏侧栏', 'Hide sidebar'),
        close: copy('关闭', 'Close'), open: copy('打开导航', 'Open navigation'), resize: copy('侧栏宽度', 'Sidebar width'), navigation: copy('演示导航', 'Studio navigation') }}
      brand={<a href={pathFor('overview')} className="studio-brand" aria-label="tblu-ui"><img className="studio-mark" src={mark} alt="" /><strong>tblu-ui</strong></a>}
      toolbar={<><Breadcrumbs label={copy('当前路径', 'Current path')} items={[
        { label: copy('演示站', 'Studio'), href: pathFor('overview') },
        ...(inCatalog ? [{ label: label('catalog'), href: pathFor('catalog') }] : []),
        { label: pageTitle },
      ]}/><Preferences theme={theme} language={language} onThemeChange={setTheme} onLanguageChange={setLanguage} /></>}>
      <main className="studio-main" tabIndex={-1} id="studio-main">
        {page === 'overview' ? <Overview material={material} optics={optics} /> : <div className="studio-page" key={page}>
          <div className="studio-page__heading"><h1>{pageTitle}{page === 'settings' && <span className="studio-current-category"> · {copy(categoryZh, categoryEn)}</span>}</h1>{descriptions[page] && <p>{copy(...descriptions[page])}</p>}</div>
          {page === 'catalog' && <CatalogDirectory material={material} optics={optics} />}
          {page === 'settings' && <GlassTabs className="studio-preference-tabs" aria-label={copy('设置分类', 'Settings category')}
            value={settingsTab} options={settingsTabs.map(([value, zh, en, Icon]) => ({ value, label: copy(zh, en), 'aria-label': copy(zh, en), icon: <Icon size={16} aria-hidden="true" /> }))}
            onValueChange={value => { location.hash = '#/settings/' + value }} />}
          {page === 'settings' && settingsTab === 'appearance' && <GlassCard className="studio-panel studio-settings">
            <h2>{copy('主题与语言', 'Theme and language')}</h2>
            <div className="studio-stack studio-general">
              <GlassTabs aria-label={copy('主题模式', 'Theme mode')} value={theme} onValueChange={setTheme}
                options={themes.map(value => ({ value, label: value === 'light' ? copy('浅色', 'Light') : value === 'dark' ? copy('深色', 'Dark') : copy('跟随系统', 'System') }))} />
              <GlassSelect label={copy('界面语言', 'Language')} value={language} options={languages.map(({value, label}) => ({value, label}))}
                onValueChange={value => { const item = languages.find(option => option.value === value); if (item) setLanguage(item.value) }} />
            </div>
            <div className="studio-row"><ColorField label={copy('主题色', 'Accent color')} hexLabel={copy('十六进制颜色', 'Hex color')} value={accent} onChange={setAccent}
              labels={{ hue: copy('色相', 'Hue'), saturation: copy('饱和度', 'Saturation'), brightness: copy('明度', 'Brightness'), format: copy('颜色格式', 'Color format'), clear: copy('清除输入', 'Clear input') }} />
            <GlassButton onClick={() => setAccent('#3291FF')}>{copy('恢复默认主题色', 'Reset accent color')}</GlassButton></div>
          </GlassCard>}
          {page === 'settings' && settingsTab === 'sidebar' && <GlassCard className="studio-panel studio-settings">
            <h2>{copy('桌面侧栏', 'Desktop sidebar')}</h2>
            <div className="studio-stack studio-sidebar-settings">
              <div className="studio-sidebar-setting">
                <h3>{copy('侧栏按钮切换范围', 'Sidebar toggle cycle')}</h3>
                <GlassTabs aria-label={copy('侧栏按钮切换范围', 'Sidebar toggle cycle')}
                  className="studio-sidebar-cycles" value={cycleId}
                  options={cycleIds.map(id => ({
                    value: id,
                    label: id === 'all' ? copy('全部三种状态', 'All three states') : sidebarCycles[id].map(state => modeLabels[state]).join(' ↔ '),
                  }))}
                  onValueChange={id => {
                    const nextCycle: SidebarCycle = sidebarCycles[id]
                    if (!nextCycle.includes(mode)) setMode(nextCycle[0])
                    setCycleId(id)
                  }} />
              </div>
              <div className="studio-sidebar-setting">
                <h3>{copy('当前侧栏状态', 'Current sidebar state')}</h3>
                <GlassTabs aria-label={copy('当前侧栏状态', 'Current sidebar state')}
                  className="studio-settings-tabs" value={mode} onValueChange={setMode}
                  options={cycle.map(value => ({ value, label: modeLabels[value] }))} />
              </div>
            </div>
            <Switch label={copy('悬停预览侧栏', 'Preview sidebar on hover')}
              description={copy('侧栏收起时，将鼠标停在侧栏按钮上可临时展开。', 'Hover over the sidebar button to preview a collapsed sidebar.')}
              checked={sidebarHover === 'on'} onChange={checked => setSidebarHover(checked ? 'on' : 'off')} />
          </GlassCard>}
          {page === 'settings' && settingsTab === 'mobile' && <GlassCard className="studio-panel studio-settings">
            <h2>{copy('窄屏侧栏', 'Mobile sidebar')}</h2>
            <div className="studio-stack studio-sidebar-settings">
              <div className="studio-sidebar-setting">
                <h3>{copy('窄屏显示方式', 'Narrow-screen display')}</h3>
                <GlassTabs aria-label={copy('窄屏显示方式', 'Narrow-screen display')} className="studio-settings-tabs"
                  value={mobileMode} onValueChange={setMobileMode} options={sidebarModes.map(value => ({
                    value, label: value === 'hidden' ? copy('仅保留入口', 'Launcher only') : modeLabels[value],
                  }))} />
              </div>
              <div className="studio-sidebar-setting">
                <h3>{copy('窄屏停靠位置', 'Narrow-screen dock')}</h3>
                <GlassTabs<SidebarDock> aria-label={copy('窄屏停靠位置', 'Narrow-screen dock')} className="studio-settings-tabs"
                  value={mobileDock} onValueChange={setMobileDock} options={[
                    { value: 'start', label: copy('左侧', 'Left') }, { value: 'end', label: copy('右侧', 'Right') },
                    { value: 'bottom', label: copy('底部', 'Bottom') },
                  ]} />
              </div>
              <Switch label={copy('允许调整窄屏侧栏宽度', 'Allow narrow sidebar resizing')}
                description={copy('适用于从左侧或右侧展开的完整导航。', 'Applies to the expanded left and right docks.')}
                checked={mobileResize === 'on'} onChange={checked => setMobileResize(checked ? 'on' : 'off')} />
            </div>
          </GlassCard>}
          {page === 'settings' && settingsTab === 'shapes' && <GlassCard className="studio-panel studio-settings">
            <h2>{copy('组件形状', 'Component shapes')}</h2>
            <div className="studio-settings__rows">{shapeGroups.map(([key, zh, en]) => <div key={key} className="studio-setting">
              <span>{copy(zh, en)}{key === 'tags' && <GlassBadge scrolling={false} className="studio-shape-preview">{copy('示例标签', 'Sample tag')}</GlassBadge>}</span><GlassTabs aria-label={copy(zh, en)} size="sm" value={shapes[key]}
                options={[{ value: 'rounded', label: copy('圆角矩形', 'Rounded') }, { value: 'pill', label: copy('胶囊', 'Pill') }]}
                onValueChange={shape => setShapes(previous => ({ ...previous, [key]: shape }))} />
            </div>)}</div>
          </GlassCard>}
          {page === 'settings' && settingsTab === 'motion' && <GlassCard className="studio-panel studio-settings">
            <h2>{copy('动效速度', 'Motion tempo')}</h2>
            <GlassTabs aria-label={copy('动效速度', 'Motion tempo')} size="sm" value={tempo}
              options={[{ value: 'default', label: copy('标准', 'Standard') }, { value: 'quick', label: copy('快速', 'Quick') }]}
              onValueChange={setTempo} />
            <div className="studio-motion-strip"><span key={motion} aria-hidden="true" className="studio-motion-sample"><Check size={18} /></span>
              <GlassButton onClick={() => setMotion(n => n + 1)}>{copy('播放出现动效', 'Play entrance motion')}</GlassButton></div>
            <Switch label={copy('交互光照', 'Interaction lighting')}
              description={copy('控制指针经过时的高光、按压光和侧栏相邻选项受光。', 'Control hover highlights, press lighting, and light cast onto nearby sidebar items.')}
              checked={lighting === 'on'} onChange={value => setLighting(value ? 'on' : 'off')} />
          </GlassCard>}
          {page === 'settings' && settingsTab === 'materials' && <Suspense fallback={<div role="status" className="studio-loading">{copy('正在载入…', 'Loading…')}</div>}>
            <div id="materials"><Materials material={material} setMaterial={setMaterial} values={optics} setValues={setOptics} reset={() => setOptics(defaultOptics)} /></div>
          </Suspense>}
          {inCatalog && <Suspense fallback={<p role="status">{copy('正在载入…','Loading…')}</p>}>
            {page === 'navigation' ? <Navigation material={material} optics={optics} /> : Section && <Section />}
            <div className="studio-examples studio-inline">{details.map(([,section,ids]) =>
              <DetailPage key={section} section={section} title={titleFor(ids).join(' · ')} />
            )}</div>
            <ScrollToExample section={sectionId} />
          </Suspense>}
        </div>}
      </main>
      <footer className="studio-footer"><span>tblu-ui · MIT</span><a href="https://github.com/TonyBlur/tblu-ui"><BookOpen size={15} />{copy('源代码', 'Source')}</a></footer>
    </SidebarLayout>
    </GlassSurfaceContext.Provider>
  </CheckboxShapeContext.Provider></CopyContext.Provider>
}

function Overview({material, optics}: {material: StudioMaterial; optics: StudioOptics}) {
  return <CopyContext.Consumer>{copy => <>
    <div className="studio-hero">
      <div className="studio-hero__optics" aria-hidden="true"><div /><div /><div /></div>
      <GlassCard className="studio-hero__content studio-card-material" {...studioCardMaterial(material, optics)}>
        <h1>tblu-ui</h1>
        <p>{copy('液态玻璃组件库与交互演示', 'Liquid glass components and interactive examples')}</p>
        <GlassButton asChild icon={<ArrowUpRight size={17} />} iconPosition="end"><a href={pathFor('catalog')}>{copy('浏览组件', 'Browse components')}</a></GlassButton>
      </GlassCard>
    </div>
    <Directory />
  </>}</CopyContext.Consumer>
}

function ScrollToExample({section}: {section?: string}) {
  useEffect(() => {
    if (!section) return
    const target = document.getElementById(section)
    if (!target) return
    // Follow late font and lazy section layout until the visitor takes over.
    const align = () => target.scrollIntoView({block:'start',behavior:'instant'})
    align()
    const watcher = new ResizeObserver(align)
    for(const el of document.querySelectorAll('main .studio-examples, main .studio-panel'))watcher.observe(el)
    const stop = () => {
      watcher.disconnect()
      for(const name of events)window.removeEventListener(name,stop,true)
    }
    const events = ['pointerdown','wheel','keydown','touchstart']
    for(const name of events)window.addEventListener(name,stop,{capture:true,passive:true})
    const timer = setTimeout(stop,3000)
    return ()=>{clearTimeout(timer);stop()}
  },[section])
  return null
}

function Directory() {
  const [search, setSearch] = useState('')
  const query = search.trim().toLowerCase()
  const matched = componentPages.filter(([id, zh, en]) => `${id} ${zh} ${en}`.toLowerCase().includes(query))
  return <CopyContext.Consumer>{copy => <section className="studio-directory">
    <GlassInput type="search" value={search} onValueChange={setSearch}
      start={<Search size={16} />} aria-label={copy('搜索组件分类', 'Search component categories')}
      placeholder={copy('搜索组件分类', 'Search component categories')} clearLabel={copy('清除搜索', 'Clear search')}
      className="w-full max-w-sm" />
    <div className="studio-directory__grid">
      {matched
        .map(([id, zh, en, Icon]) => <DirectoryLink key={id} href={pathFor(id)} icon={<Icon size={20} aria-hidden="true" />}>
          {copy(zh, en)}
        </DirectoryLink>)}
    </div>
    {query && !matched.length
      && <p role="status">{copy('没有匹配的分类。', 'No matching categories.')}</p>}
  </section>}</CopyContext.Consumer>
}
