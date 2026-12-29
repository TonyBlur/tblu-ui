import { useRef, useState } from 'react'
import { ArrowRight, Check, Settings2, RotateCcw, Search, X } from 'lucide-react'
import { GlassButton } from '../glass/glass-button'
import { GlassTabs } from '../glass/glass-tabs'
import { GlassInput } from '../glass/glass-input'
import { GlassSearch, type GlassSearchLayer } from '../glass/glass-search'
import { Checkbox } from '../glass/controls/Checkbox'
import { ChevronRight, ArrowUpDown, ArrowLeftRight } from 'lucide-react'
import { Alert, DataTable, Stepper, Text, Timeline } from '..'
import { Sample } from './sample'
import { useCopy } from './strings'

import { Conversation } from './conversation'

export default function Workflow() {
  const copy = useCopy()
  const [queryResult, setQueryResult] = useState('')
  const [step, setStep] = useState(0)
  const [wrapping, setWrapping] = useState<'wrap' | 'ellipsis' | 'clip'>('wrap')
  const steps = [copy('创建', 'Create'), copy('审核', 'Review'), copy('完成', 'Finish')]
  const layers: GlassSearchLayer[] = [{
    value: 'pages', label: copy('页面', 'Pages'), icon: <Search size={16} />,
    items: [
      { value: 'forms', label: copy('输入与选择', 'Inputs & selection'), keywords: ['form', 'checkbox', '表单'] },
      { value: 'collections', label: copy('数据与集合', 'Data & collections'), keywords: ['table', 'grid', '表格'] },
    ],
  },{
    value:'settings', label:copy('设置','Settings'), icon:<Settings2 size={16}/>,items:[
      { value:'sidebar',label:copy('侧栏','Sidebar') },
      { value: 'materials', label: copy('材质与动效', 'Materials & motion'), keywords: ['glass', 'color', '玻璃'] },
    ],
  }]
  return <div className="studio-examples">
    <Sample title={copy('分层搜索', 'Layered search')}>
      <GlassSearch layers={layers} label={copy('搜索示例组件', 'Search examples')} placeholder={copy('搜索示例组件', 'Search examples')}
        empty={copy('未找到结果', 'No results')} onAction={item => setQueryResult(item.label)} className="w-full" />
      {queryResult && <output className="studio-output">{queryResult}</output>}
    </Sample>
    <Sample id="timeline" title={copy('步骤与时间轴', 'Steps and timeline')}>
      <Stepper
        label={copy('流程步骤', 'Workflow steps')}
        current={step}
        onStepClick={setStep}
        steps={steps.map((label) => ({ label }))}
      />
      <div className="studio-row">
        <GlassButton size="sm" disabled={step >= steps.length} icon={<ArrowRight size={16} />} onClick={() => setStep(n => Math.min(steps.length, n + 1))}>{copy('下一步', 'Next')}</GlassButton>
        <GlassButton size="sm" disabled={step === 0} icon={<RotateCcw size={16} />} onClick={() => setStep(0)}>{copy('重置', 'Reset')}</GlassButton>
      </div>
      {step === steps.length && <Alert tone="success" title={copy('流程已完成', 'Workflow complete')} />}
      <Timeline
        compact
        label={copy('最近动态', 'Recent activity')}
        items={[
          {
            id: 'create',
            title: copy('草稿已创建', 'Draft created'),
            timestamp: '09:40',
            tone: step > 0 ? 'success' : 'accent',
          },
          {
            id: 'review',
            title: copy('进入设计评审', 'Submitted for design review'),
            timestamp: '10:15',
            tone: step > 1 ? 'success' : step === 1 ? 'accent' : 'default',
          },
          {
            id: 'finish',
            title: copy('归档并发布版本', 'Published release'),
            timestamp: '11:00',
            tone: step >= 3 ? 'success' : step === 2 ? 'accent' : 'default',
          },
        ]}
      />
    </Sample>

    <Sample title={copy('长文本显示', 'Text overflow')}>
      <GlassTabs aria-label={copy('溢出行为', 'Overflow')} size="sm" value={wrapping} onValueChange={setWrapping}
        options={[{ value: 'wrap', label: copy('换行', 'Wrap') }, { value: 'ellipsis', label: copy('省略号', 'Ellipsis') }, { value: 'clip', label: copy('截断', 'Clip') }]} />
      <div className="studio-text-sample"><Text overflow={wrapping}>{copy(
        '为长标题、文件路径和单行记录选择显示方式。这个段落用于预览文本超出容器宽度时的表现。',
        'Choose an overflow treatment for long titles, file paths and single-line records in a narrow container.',
      )}</Text></div>
    </Sample>
    <Conversation />
  </div>
}

type Record = { id: string; name: string; owner: string }
const records: Record[] = [
  { id: '1', name: 'Theme tokens', owner: 'Studio' },
  { id: '2', name: 'Research notes', owner: 'Research' },
  { id: '3', name: 'Component API', owner: 'Platform' },
  { id: '4', name: 'Input audit', owner: 'Studio' },
]

export function EditableGrid() {
  const copy = useCopy()
  const [rows, setRows] = useState(records)
  const [history, setHistory] = useState<Record[][]>([])
  const [redo, setRedo] = useState<Record[][]>([])
  const [query, setQuery] = useState('')
  const [draft, setDraft] = useState<{ id: string; field: 'name' | 'owner'; value: string } | null>(null)
  const [reversed,swap]=useState(false)
  const [split,setSplit]=useState(50)
  const sizing=useRef({start:0,width:1,value:50})
  const [tree,setTree]=useState(false)
  const [expanded,setExpanded]=useState(true)
  const [selection,setSelection]=useState<string[]>([])
  const [sort,setSort]=useState<{field:'name'|'owner'; ascending:boolean}>()
  const matches = rows.filter(row => `${row.name} ${row.owner}`.toLowerCase().includes(query.trim().toLowerCase()))
  const ordered = sort ? [...matches].sort((a,b)=>a[sort.field].localeCompare(b[sort.field])*(sort.ascending?1:-1)) : matches
  const parent=rows[0]
  const children=ordered.filter(r=>r.id==='3'||r.id==='4')
  const filtered=tree?[
    ...(children.length||ordered.includes(parent)?[parent]:[]),
    ...(expanded||query.trim()?children:[]),
    ...ordered.filter(r=>r!==parent&&!children.includes(r)),
  ]:ordered
  const selected=filtered.filter(r=>selection.includes(r.id)).length
  const columnWidth = (percent: number) => 'calc((100cqi - 88px) * ' + percent / 100 + ')'
  const heading=(field:'name'|'owner',label:string)=><>
    <button type="button" className="studio-row" onClick={()=>setSort({field,ascending:sort?.field!==field||!sort.ascending})}>
      {label}{sort?.field===field?(sort.ascending?'↑':'↓'):<ArrowUpDown size={14}/>}
    </button>
    {field===(reversed?'owner':'name')&&<span tabIndex={0} role="separator" aria-orientation="vertical"
      aria-label={copy('调整列宽','Resize columns')} aria-valuemin={35} aria-valuemax={65} aria-valuenow={split}
      className="studio-grid-resizer"
      onPointerDown={e=>{
        const tr=e.currentTarget.closest('tr')!
        sizing.current={start:e.clientX,value:split,width:tr.clientWidth-tr.cells[0].offsetWidth}
        e.currentTarget.setPointerCapture(e.pointerId)
      }}
      onPointerMove={e=>{
        if(!e.currentTarget.hasPointerCapture(e.pointerId))return
        const {start,value,width}=sizing.current
        setSplit(Math.max(35,Math.min(65,Math.round(value+(e.clientX-start)*100/width))))
      }}
      onKeyDown={e=>{
        if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return
        e.preventDefault()
        setSplit(e.key==='Home'?35:e.key==='End'?65:Math.max(35,Math.min(65,split+(e.key==='ArrowLeft'?-2:2))))
      }}
      onDoubleClick={()=>setSplit(50)}
    />}
  </>
  function editCell(row: Record, field: 'name' | 'owner') {
    if (draft?.id === row.id && draft.field === field) return <form className="studio-cell-editor" onSubmit={event => {
      event.preventDefault()
      const value = draft.value.trim()
      if (!value) return
      if (row[field] !== value) {
        setHistory(previous => [...previous, rows])
        setRows(previous => previous.map(item => item.id === row.id ? { ...item, [field]: value } : item))
        setRedo([])
      }
      setDraft(null)
    }}>
      <GlassInput size="sm" className="w-full studio-cell-input" clearable={false} swell={false} aria-label={copy('编辑单元格', 'Edit cell')} value={draft.value} onValueChange={value => setDraft({ ...draft, value })}
        onKeyDown={event => { if (event.key === 'Escape' && !event.nativeEvent.isComposing && event.keyCode !== 229) { event.stopPropagation(); setDraft(null) } }} required autoFocus />
      <GlassButton size="sm" className="studio-cell-action" type="submit" aria-label={copy('保存单元格', 'Save cell')}><Check size={15} /></GlassButton>
      <GlassButton size="sm" className="studio-cell-action" type="button" aria-label={copy('取消编辑', 'Cancel edit')} onClick={() => setDraft(null)}><X size={15} /></GlassButton>
    </form>
    return <button className="studio-cell-value" type="button" onClick={() => setDraft({ id: row.id, field, value: row[field] })}>{row[field]}</button>
  }
  return <Sample wide id="grid" title={copy('可编辑表格', 'Editable table')}>
    <div className="studio-stack">
      <div className="studio-row">
        <GlassInput type="search" value={query} aria-label={copy('筛选记录', 'Filter records')} onValueChange={value => { setDraft(null); setQuery(value) }}
          placeholder={copy('筛选记录', 'Filter records')} clearLabel={copy('清除筛选', 'Clear filter')} start={<Search size={16} />} />
        <GlassButton disabled={!history.length || !!draft} onClick={() => {
          const last = history.at(-1)
          if (last) { setRedo(previous => [...previous, rows]); setRows(last); setHistory(previous => previous.slice(0, -1)) }
        }}>{copy('撤销', 'Undo')}</GlassButton>
        <GlassButton disabled={!redo.length || !!draft} onClick={() => {
          const last = redo.at(-1)
          if (last) { setHistory(previous => [...previous, rows]); setRows(last); setRedo(previous => previous.slice(0, -1)) }
        }}>{copy('重做', 'Redo')}</GlassButton>
      </div>
      <div className="studio-row"><Checkbox label={copy("树形分组","Tree view")} checked={tree} onChange={v=>{setTree(v);setDraft(null)}}/>
        <GlassButton size="sm" icon={<ArrowLeftRight size={14}/>} disabled={!!draft} onClick={()=>swap(!reversed)}>{copy("交换列","Swap columns")}</GlassButton>
      </div>
      {filtered.length ? <DataTable label={copy('可编辑表格', 'Editable table')} rows={filtered} rowKey={row => row.id} columns={[
        { id:'check',width:'88px',label:<Checkbox label={copy('全选','Select all')} checked={selected===filtered.length?true:selected?'indeterminate':false}
            onChange={v=>setSelection(rows.filter(r=>filtered.includes(r)?v:selection.includes(r.id)).map(r=>r.id))}/>,
          cell:r=><Checkbox label={r.name} checked={selection.includes(r.id)} onChange={v=>setSelection(v?[...selection,r.id]:selection.filter(id=>id!==r.id))}/> },
        ...[ { id:'name',width:columnWidth(reversed ? 100 - split : split),label:heading('name',copy('名称','Name')),cell:(row:Record)=><div className="studio-cell-tree" style={{paddingLeft:tree&&children.includes(row)?26:0}}>
          {tree&&row===parent&&<button type="button" aria-expanded={expanded||!!query.trim()} disabled={!!query.trim()} aria-label={copy('下级记录','Child records')} onClick={()=>{setExpanded(!expanded);setDraft(null)}}><ChevronRight size={16} style={{rotate:expanded||query.trim()?'90deg':'0deg'}}/></button>}
          {editCell(row,'name')}</div> },
        { id:'owner',width:columnWidth(reversed ? split : 100 - split),label:heading('owner',copy('负责人','Owner')),cell:(row:Record)=>editCell(row,'owner') } ].sort((a,b) => reversed ? b.id.localeCompare(a.id) : a.id.localeCompare(b.id)),
      ]} /> : <p role="status" className="studio-note">{copy('没有记录。', 'No records.')}</p>}
    </div>
  </Sample>
}
