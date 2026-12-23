import { useEffect, useState } from 'react'
import { Archive, Folder, FolderSearch, Info, Layers3, Search, Square, X } from 'lucide-react'
import {
  Breadcrumbs, Checkbox, CircularProgress, CollectionItem, EmptyState, FloatingToolbar, GlassSelect, DataTable, GlassAccordion, GlassAccordionContent, GlassAccordionItem, GlassAccordionList, GlassAccordionTrigger,
  GlassBadge, GlassButton, GlassDialog, GlassDialogClose, GlassDialogContent, GlassDialogDescription, GlassDialogFooter,
  GlassDialogTitle, GlassDialogTrigger, GlassInput, GlassPopover, GlassPopoverClose, GlassPopoverContent, GlassPopoverDescription,
  GlassPopoverTitle, GlassPopoverTrigger, GlassTabs, Progress, RangeSlider, ViewSwitch, type CollectionView,
} from '..'
import { Sample } from './sample'
import { showToast } from '../dom/feedback.js'
import { useCopy } from './strings'
import { EditableGrid } from './workflow'
import { Drawer } from '../drawer'
import { Foundations } from './foundations'
import { studioCardMaterial, type StudioMaterial, type StudioOptics } from './materials'

export function Navigation({material, optics}: {material: StudioMaterial; optics: StudioOptics}) {
  const copy = useCopy()
  return <div className="studio-examples">
    <Foundations material={material} optics={optics} />
    <Sample id="path" title={copy('文件路径', 'Folder path')}>
      <Breadcrumbs label={copy('文件路径', 'Folder path')} items={[
        { label: copy('工作区', 'Workspace'), href: '#/catalog' },
        { label: copy('设计', 'Design'), href: '#/collections' },
        { label: copy('规范', 'Guidelines') },
      ]} />
    </Sample>
    <Sample id="accordion" title={copy('可展开区域', 'Collapsible sections')}>
      <GlassAccordion>
        <GlassAccordionList>
          <GlassAccordionItem value="layout"><GlassAccordionTrigger>{copy('响应式布局', 'Responsive layout')}</GlassAccordionTrigger>
            <GlassAccordionContent>{copy('可在设置中选择窄屏导航从侧面或底部打开，并配置侧栏的切换方式。', 'Choose a side or bottom dock on small screens and configure the sidebar cycle in Settings.')}</GlassAccordionContent></GlassAccordionItem>
          <GlassAccordionItem value="keyboard"><GlassAccordionTrigger>{copy('键盘导航', 'Keyboard navigation')}</GlassAccordionTrigger>
            <GlassAccordionContent>{copy('使用 Tab 在控件间跳转，通过方向键操作菜单、选择器和滑杆。', 'Tab moves between controls. Arrow keys operate menus, pickers and sliders.')}</GlassAccordionContent></GlassAccordionItem>
        </GlassAccordionList>
      </GlassAccordion>
    </Sample>
  </div>
}

export function Feedback() {
  const copy = useCopy()
  const [side,setSide]=useState<'top'|'bottom'>('bottom')
  const [align,setAlign]=useState<'start'|'center'|'end'>('end')
  const [progress, setProgress] = useState(64)
  const [progressMode, setProgressMode] = useState<'determinate' | 'indeterminate'>('determinate')
  const [badgeMode, setBadgeMode] = useState<'still' | 'scroll'>('still')
  const [running, setRunning] = useState(false)
  const [drawerOpen, setDrawerOpen] = useState(false)
  useEffect(() => {
    if (!running) return
    const start=performance.now()
    let frame=0
    const advance=(now:number)=>{
      const fraction=Math.min(1,Math.max(0,(now-start)/1800))
      setProgress(fraction*100)
      if(fraction<1)frame=requestAnimationFrame(advance)
    }
    frame=requestAnimationFrame(advance)
    return ()=>cancelAnimationFrame(frame)
  }, [running])
  useEffect(() => { if (progress === 100) setRunning(false) }, [progress])
  const indeterminate = progressMode === 'indeterminate'
  return <div className="studio-examples">
    <Sample id="progress" title={copy('进度与状态', 'Progress and status')}>
      <div className="studio-stack">
        <GlassTabs aria-label={copy('进度模式', 'Progress mode')} size="sm" value={progressMode} onValueChange={setProgressMode}
          options={[{ value: 'determinate', label: copy('确定进度', 'Determinate') }, { value: 'indeterminate', label: copy('不确定加载', 'Indeterminate') }]} />
        <Progress value={indeterminate ? undefined : progress} showValue={!indeterminate} label={copy('预览进度', 'Preview progress')} />
        <div className="studio-row">
          <CircularProgress value={indeterminate ? undefined : progress} size="lg" showValue={!indeterminate} label={copy('圆环进度', 'Circular progress')} />
          <GlassBadge className="tblu-tag" scrolling={badgeMode === 'scroll'}>{indeterminate ? copy('加载中', 'Loading') : progress === 100 ? copy('已完成', 'Complete') : `${Math.round(progress)}%`}</GlassBadge>
        </div>
        <div className="studio-row">
          <GlassButton loading={running} loadingLabel={copy('处理中', 'Processing')} onClick={() => { setProgressMode('determinate'); setProgress(0); setRunning(true) }}>{copy('开始处理', 'Start processing')}</GlassButton>
          <GlassButton disabled={!running} onClick={() => setRunning(false)}>{copy('停止', 'Stop')}</GlassButton>
        </div>
        <GlassTabs aria-label={copy('徽标文字动效', 'Badge text motion')} size="sm" value={badgeMode} onValueChange={setBadgeMode}
          options={[{ value: 'still', label: copy('静止', 'Still') }, { value: 'scroll', label: copy('滚动', 'Scroll') }]} />
      </div>
    </Sample>
    <Sample id="popups" title={copy('气泡、弹窗与通知', 'Popovers, dialogs and toasts')}>
      <div className="studio-stack">
        <span>{copy('通知位置','Toast placement')}</span>
        <div className="studio-row">
          <GlassTabs size="sm" value={side} onValueChange={setSide} aria-label={copy('上下位置','Vertical edge')} options={[
            {value:'top',label:copy('上方','Top')},{value:'bottom',label:copy('下方','Bottom')}]}/>
          <GlassTabs size="sm" value={align} onValueChange={setAlign} aria-label={copy('水平对齐','Alignment')} options={[
            {value:'start',label:copy('左侧','Left')},{value:'center',label:copy('居中','Center')},{value:'end',label:copy('右侧','Right')}]}/>
        </div>
      </div>
      <div className="studio-row">
        <GlassPopover>
          <GlassPopoverTrigger><Info size={16} />{copy('详情', 'Details')}</GlassPopoverTrigger>
          <GlassPopoverContent><GlassPopoverTitle>{copy('本地预览', 'Local preview')}</GlassPopoverTitle>
            <GlassPopoverDescription>{copy('此演示会在当前页面更新。', 'Changes in this example stay on this page.')}</GlassPopoverDescription>
            <GlassPopoverClose>{copy('关闭', 'Close')}</GlassPopoverClose>
          </GlassPopoverContent>
        </GlassPopover>
        <GlassDialog>
          <GlassDialogTrigger>{copy('打开对话框', 'Open dialog')}</GlassDialogTrigger>
          <GlassDialogContent>
            <GlassDialogTitle>{copy('保存当前工作区？', 'Save this workspace?')}</GlassDialogTitle>
            <GlassDialogDescription>{copy('确认后会在所选位置显示保存通知。', 'Confirm to show a notification at the selected position.')}</GlassDialogDescription>
            <GlassDialogFooter><GlassDialogClose>{copy('取消', 'Cancel')}</GlassDialogClose>
              <GlassDialogClose variant="solid" onClick={() => showToast({ side, align, message: copy('工作区已保存', 'Workspace saved'), closeLabel: copy('关闭', 'Close') })}>{copy('保存', 'Save')}</GlassDialogClose></GlassDialogFooter>
          </GlassDialogContent>
        </GlassDialog>
        <GlassButton onClick={() => showToast({ side, align, message: copy('已刷新预览', 'Preview refreshed'), closeLabel: copy('关闭', 'Close') })}>{copy('显示通知', 'Show toast')}</GlassButton>
        <GlassButton aria-haspopup="dialog" onClick={() => setDrawerOpen(true)}>{copy('打开抽屉', 'Open drawer')}</GlassButton>
        <Drawer open={drawerOpen} onOpenChange={setDrawerOpen} title={copy('工作区详情', 'Workspace details')} closeLabel={copy('关闭抽屉', 'Close drawer')}>
          <p>{copy('桌面上从右侧打开。窄屏设备上从底部打开。', 'On desktop the drawer enters from the right. On narrow screens it enters from the bottom.')}</p>
        </Drawer>
      </div>
    </Sample>
  </div>
}

const records = Array.from({ length: 16 }, (_, i) => ({
  id: String(i + 1), label: ['Design kit', 'Interface notes', 'Resource archive', 'Component QA'][i % 4] + (i < 4 ? '' : ` ${Math.floor(i / 4) + 1}`),
  owner: ['Studio', 'Research', 'Platform'][i % 3], count: 12 + i * 3,
}))

export function Collections() {
  const copy = useCopy()
  const [mode, setMode] = useState<CollectionView>('list')
  const [query, setQuery] = useState('')
  const [selection, setSelection] = useState<Set<string>>(new Set())
  const [active, setActive] = useState('')
  const [owner, setOwner] = useState('all')
  const filter = query.trim().toLowerCase()
  const rows = records.filter(row => (owner === 'all' || row.owner === owner) && (row.label.toLowerCase().includes(filter) || row.owner.toLowerCase().includes(filter)))
  const all = rows.length > 0 && rows.every(row => selection.has(row.id))

  const mixed = !all && rows.some(row => selection.has(row.id))
  const setSelected = (ids: string[], enabled: boolean) => setSelection(current => {
    const next = new Set(current)
    for (const id of ids) if (enabled) next.add(id); else next.delete(id)
    return next
  })
  const label = copy('示例文件夹', 'Sample folders')
  return <div className="studio-stack"><Sample id="records" title={label}>
    <div className="studio-stack">
      <div className="studio-row studio-collection-bar">
        <GlassInput type="search" value={query} onValueChange={setQuery} aria-label={copy('筛选文件夹', 'Filter folders')}
          clearLabel={copy('清除筛选', 'Clear filter')} placeholder={copy('筛选文件夹', 'Filter folders')} start={<Search size={16} />} />
        <GlassSelect label={copy('负责人','Owner')} hideLabel value={owner} onValueChange={v=>setOwner(v??'all')}
          options={[{value:'all',label:copy('全部负责人','All owners')}, ...Array.from(new Set(records.map(row=>row.owner)), value=>({value,label:value}))]} />
        <ViewSwitch value={mode} onChange={setMode} labels={[copy('视图', 'View'), copy('网格视图', 'Grid view'), copy('列表视图', 'List view')]} />
      </div>
      <div className="studio-view-swap" key={mode}>
        {rows.length === 0 ? <EmptyState compact icon={<FolderSearch size={18} />} title={copy('没有匹配的文件夹', 'No matching folders')} description={copy('请尝试更换筛选关键词或负责人。', 'Try clearing the filter or selecting another owner.')} action={<GlassButton size="sm" onClick={() => { setQuery(''); setOwner('all') }}>{copy('重置筛选', 'Reset filters')}</GlassButton>} /> :
        mode === 'list' ? <DataTable label={label} rows={rows} rowKey={row => row.id} columns={[
          { id: 'check', label: <Checkbox label={copy('全选', 'Select all')} checked={mixed ? 'indeterminate' : all} onChange={value => setSelected(rows.map(row => row.id), value)} />,
            cell: row => <Checkbox label={row.label} checked={selection.has(row.id)} onChange={value => setSelected([row.id], value)} /> },
          { id: 'name', label: copy('名称', 'Name'), cell: row => <button type="button" onClick={()=>setActive(row.label)}>{row.label}</button> },
          { id: 'owner', label: copy('负责人', 'Owner'), cell: row => row.owner },
          { id: 'count', label: copy('数量', 'Items'), cell: row => row.count },
        ]} /> : <div className="studio-record-grid">{rows.map(row => <CollectionItem key={row.id} label={row.label} icon={<Folder size={21}/>}
          onOpen={()=>setActive(row.label)} checked={selection.has(row.id)} onCheck={value=>setSelected([row.id],value)}/>) }</div>}
      </div>
      <FloatingToolbar open={selection.size > 0} placement="sticky" label={copy('批量操作', 'Bulk actions')}>
        <GlassBadge className="tblu-tag" scrolling={false}>{selection.size + ' ' + copy('项已选中', 'selected')}</GlassBadge>
        <GlassButton size="sm" icon={<Archive size={14} />} onClick={() => {
          const message = copy(`已归档 ${selection.size} 个文件夹`, `Archived ${selection.size} folders`)
          setActive(message)
          showToast({ message, closeLabel: copy('关闭', 'Close') })
        }}>{copy('归档选中', 'Archive selected')}</GlassButton>
        <GlassButton size="sm" icon={<X size={14} />} onClick={() => setSelection(new Set())}>{copy('清空选择', 'Clear selection')}</GlassButton>
      </FloatingToolbar>
      <output className="studio-output" aria-live="polite">
        {selection.size === 0 && <GlassBadge className="tblu-tag" scrolling={false}>{'0 ' + copy('项已选中', 'selected')}</GlassBadge>}
        {active && (selection.size === 0 ? ` · ${active}` : active)}
      </output>
    </div>
  </Sample><EditableGrid /></div>
}

const opticalControls = [
  ['bend', '折射', 'Refraction', 3],
  ['dispersion', '色散', 'Dispersion', 1],
  ['rim', '边缘光', 'Rim light', 2],
  ['tint', '着色', 'Tint', 1],
  ['blur', '模糊', 'Blur', 16],
] as const
export function Materials({material, setMaterial, values, setValues, reset}: {
  material: StudioMaterial; setMaterial: (value: StudioMaterial) => void
  values: StudioOptics; setValues: (value: StudioOptics) => void; reset: () => void
}) {
  const copy = useCopy()
  const [pulse, setPulse] = useState(0)
  return <div className="studio-materials">
    <Sample id="optics" title={copy('光学参数', 'Optics')}>
      <div className="studio-stack">
        <GlassTabs<StudioMaterial> aria-label={copy('材质', 'Material')} value={material} onValueChange={setMaterial} options={[
          { value: 'glass', label: copy('液态玻璃', 'Liquid glass'), icon: <Layers3 size={16} /> },
          { value: 'frosted', label: copy('磨砂玻璃', 'Frosted glass'), icon: <Layers3 size={16} /> },
          { value: 'solid', label: copy('实色', 'Solid'), icon: <Square size={16} /> },
        ]} />
        {opticalControls.map(([name, zh, en, max]) => <RangeSlider key={name} label={copy(zh, en)} min={0} max={max} step={.05}
          value={values[name]} disabled={material !== 'glass' && (material === 'solid' || name !== 'blur' && name !== 'tint')} formatValue={n => n.toFixed(2)}
          onChange={value => setValues({ ...values, [name]: value })} />)}
        <GlassButton onClick={reset}>{copy('重置参数', 'Reset optics')}</GlassButton>
      </div>
    </Sample>
    <Sample title={copy('材质预览', 'Material preview')}>
      <div className="studio-optic-preview">
        <div className="studio-optic-pattern" aria-hidden="true" />
        {material === 'glass' ? <GlassButton className="studio-optic-card" size="xl" icon={<Layers3 aria-hidden="true" />}
          iconPosition="start" blur={values.blur} tint={values.tint} pulse={pulse} onClick={() => setPulse(value => value + 1)}
          optics={{ refraction: values.bend, dispersion: values.dispersion, rim: values.rim }}>
          {copy('液态玻璃', 'Liquid glass')}
        </GlassButton> : <div data-glass-host={material === 'frosted' ? '' : undefined} data-card-material={material} className={`studio-optic-card studio-card-material tblu-glass-base ${material === 'frosted' ? 'border' : ''}`} style={studioCardMaterial(material, values).style}>
          {material === 'frosted' ? <><Layers3 size={24} />{copy('磨砂玻璃', 'Frosted glass')}</> : <><Square size={24} />{copy('实色', 'Solid')}</>}
        </div>}
      </div>
    </Sample>
  </div>
}
