import { useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { ArrowUpRight, Search } from 'lucide-react'
import { GlassButton } from '../glass/glass-button'
import { GlassInput } from '../glass/glass-input'
import { GlassCard } from '../glass/glass-card'
import { GlassSelect } from '../glass/glass-select'
import { componentCatalog, categories, websiteScenarios, filterCatalog } from '../dom/catalog.mjs'
import { catalogZh } from './catalog-zh.js'
import { mountCardLayout } from '../dom/interaction-controls.js'
import { nativeRoutes } from './coverage'
import { studioCardMaterial, type StudioMaterial, type StudioOptics } from './materials'
import { useCopy } from './strings'

type CatalogItem = { id: string; type: string; category: string }
export function catalogHref(item: CatalogItem) {
  const target = nativeRoutes.get(item.id)
  if (!target) throw new Error('Missing catalog example ' + item.id)
  return target
}

export function DirectoryLink({ href, icon, children, componentId }: {
  href: string; icon?: ReactNode; children: ReactNode; componentId?: string
}) {
  const body = <span className="studio-directory__body">
    {icon && <span className="studio-directory__icon">{icon}</span>}
    <span className="studio-directory__label">{children}</span>
    <ArrowUpRight className="studio-directory__arrow" size={16} aria-hidden="true" />
  </span>
  return <GlassButton asChild className="studio-directory__card rounded-3xl" pull={false}>
    <a href={href} data-component-id={componentId}>{body}</a>
  </GlassButton>
}

export function CatalogDirectory({material, optics}: {material: StudioMaterial; optics: StudioOptics}) {
  const copy = useCopy()
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('')
  const [scenario, setScenario] = useState('')
  const messages: Record<string,string | undefined> = copy('zh','en') === 'zh' ? catalogZh : {}
  const translation = (key: string) => messages[key] ?? key
  const needle = query.trim().toLocaleLowerCase()
  const byMetadata = new Set(filterCatalog({query, category, scenario}).map((item: CatalogItem) => item.id))
  const byTranslation = filterCatalog({query:'', category, scenario}).filter((item: CatalogItem) =>
    translation(item.type).toLocaleLowerCase().includes(needle),
  )
  const matches = new Set([...byMetadata, ...byTranslation.map((item: CatalogItem) => item.id)])
  const displayed = componentCatalog.filter(item => matches.has(item.id))
  const groups = useRef<HTMLDivElement>(null)
  const resultKey = displayed.map(item => item.id).join(',')
  useLayoutEffect(() => {
    if (!groups.current) return
    const grid = mountCardLayout(groups.current, {minWidth: 270, gap: 16})
    return () => grid.destroy()
  }, [resultKey])
  const all = copy('全部', 'All')
  return <section className="studio-catalog">
    <div className="studio-row studio-catalog__filters">
      <GlassInput size="lg" type="search" start={<Search size={16} />} aria-label={copy('搜索组件','Search components')}
        placeholder={copy('搜索组件', 'Search components')} clearLabel={copy('清除','Clear')}
        value={query} onValueChange={setQuery} />
      <GlassSelect label={copy('组件分类','Component family')} value={category || 'all'}
        onValueChange={next => setCategory(next === 'all' ? '' : next ?? '')}
        options={[{value:'all',label:all},...categories.map((item: { id: string; title: string }) => ({value:item.id,label:translation(item.title)}))]} />
      <GlassSelect label={copy('使用场景','Scenario')} value={scenario || 'All'}
        onValueChange={next => setScenario(next === 'All' ? '' : next ?? '')}
        options={websiteScenarios.map((value: string) => ({value,label:value === 'All' ? all : translation(value)}))} />
    </div>
    <p role="status" className="studio-note">{displayed.length} / {componentCatalog.length} {copy('个组件类型','component types')}</p>
    {!displayed.length && <div className="studio-row">
      <p>{copy('没有匹配的组件', 'No matching components')}</p>
      <GlassButton onClick={() => {setQuery(''); setCategory(''); setScenario('')}}>{copy('重置筛选','Reset filters')}</GlassButton>
    </div>}
    <div ref={groups} className="studio-catalog__groups">{categories.map((family: {id: string; title: string}) => {
      const items = displayed.filter(item => item.category === family.id)
      if (!items.length) return null
      return <GlassCard {...studioCardMaterial(material, optics)} className="studio-catalog__group" key={family.id}>
        <h2>{translation(family.title)} <span>{items.length}</span></h2>
        <ul>{items.map(item => <li key={item.id}>
          <a href={catalogHref(item)} data-component-id={item.id} data-glass-light-item="">
            {translation(item.type)} <ArrowUpRight size={14} aria-hidden="true" />
          </a>
        </li>)}</ul>
      </GlassCard>
    })}</div>
  </section>
}
