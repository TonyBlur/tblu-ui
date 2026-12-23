import { useId, useState, type ReactNode } from 'react'
import { ChevronRight, Grid2X2, List, ArrowUpRight } from 'lucide-react'
import { GlassLayer } from './glass/glass-layer'
import { GlassCard } from './glass/glass-card'
import { Checkbox } from './glass/controls/Checkbox'
import { GlassTabs } from './glass/glass-tabs'

export type CollectionView = 'grid' | 'list'
export function ViewSwitch({ value, onChange, labels = ['View', 'Grid', 'List'], motionDisabled }: {
  value: CollectionView; onChange: (value: CollectionView) => void; labels?: [string, string, string]; motionDisabled?: boolean
}) {
  return <GlassTabs<CollectionView> motionDisabled={motionDisabled} aria-label={labels[0]} value={value} onValueChange={onChange} options={[
    { value: 'grid', label: <Grid2X2 size={16} aria-hidden="true" />, 'aria-label': labels[1] },
    { value: 'list', label: <List size={16} aria-hidden="true" />, 'aria-label': labels[2] },
  ]} />
}

export function CollectionItem({label,icon,checked,onCheck,onOpen}:{
  label:string; icon:ReactNode; checked:boolean; onCheck:(value:boolean)=>void; onOpen:()=>void
}) {
  return <GlassCard className="tblu-record rounded-2xl" data-selected={checked || undefined} data-glass-passive="">
    <button className="tblu-record__open" type="button" onClick={onOpen}>
      {icon}<span>{label}</span><ArrowUpRight size={14} aria-hidden="true" />
    </button>
    <Checkbox label={label} checked={checked} onChange={onCheck}/>
  </GlassCard>
}

/** Single-select result tree. Selection and keyboard focus use stable item IDs across filtering. */
export function ResultTree({label,items}:{
  label:string; items:readonly {id:string;label:string;detail?:ReactNode}[]
}) {
  const uid=useId()
  const [expanded,toggle]=useState(true)
  const [current,focus]=useState<string|null>(null)
  const [selected,select]=useState<string|null>(null)
  const index=expanded?items.findIndex(item=>item.id===current):-1
  const activeId=index<0?uid:uid+'-'+index
  function activate() {
    if(index<0)toggle(!expanded)
    else select(items[index].id)
  }
  return <div className="tblu-result-tree" role="tree" aria-label={label} tabIndex={0}
    aria-activedescendant={activeId} onKeyDown={event=>{
      switch(event.key){
        case 'ArrowRight':
          if(index<0 && !expanded)toggle(true)
          else if(index<0 && items.length)focus(items[0].id)
          break
        case 'ArrowLeft': if(index<0)toggle(false);else focus(null);break
        case 'ArrowDown': if(expanded && index+1<items.length)focus(items[index+1].id);break
        case 'ArrowUp': focus(items[index-1]?.id??null);break
        case 'Home': focus(null);break
        case 'End': if(expanded)focus(items.at(-1)?.id??null);break
        case 'Enter': case ' ': activate();break
        default:return
      }
      event.preventDefault()
    }}>
    <div role="treeitem" aria-label={label} aria-expanded={expanded} id={uid}>
      <div className="tblu-result-row" data-current={index<0} onClick={()=>{focus(null);toggle(!expanded)}}>
        <ChevronRight size={16} aria-hidden="true" style={{rotate:expanded?'90deg':'0deg'}}/>{label}<span>{items.length}</span>
      </div>
      {expanded&&<div role="group">{items.map((item,i)=>
        <div key={item.id} id={uid+'-'+i} role="treeitem" aria-selected={selected===item.id}
          className="tblu-result-row" data-current={i===index} onClick={()=>{focus(item.id);select(item.id)}}>
          {item.label}<span>{item.detail}</span>
        </div>)}</div>}
    </div>
  </div>
}

export function DataTable<T>({ label, columns, rows, rowKey }: {
  label: string
  columns: { id: string; width?: string; label: ReactNode; cell: (row: T) => ReactNode }[]
  rows: readonly T[]
  rowKey: (row: T) => string
}) {
  return <div className="tblu-table-frame" role="region" aria-label={label} tabIndex={0}>
    <div className="tblu-table-layout">
      <div className="tblu-table-glass" data-glass-host="" data-glass-passive="" aria-hidden="true">
        <GlassLayer swell={false} />
      </div>
      <table className="tblu-table" aria-label={label}>
        <thead data-glass-skip=""><tr>{columns.map(column => <th key={column.id} scope="col" style={{ width: column.width }}><div className="tblu-table__heading">{column.label}</div></th>)}</tr></thead>
        <tbody>{rows.map(row => <tr key={rowKey(row)}>{columns.map(column => <td key={column.id}>{column.cell(row)}</td>)}</tr>)}</tbody>
      </table>
    </div>
  </div>
}

export function Breadcrumbs({ label, items }: { label: string; items: readonly { label: string; href?: string; onClick?: () => void }[] }) {
  return <nav className="tblu-breadcrumbs" aria-label={label}><ol>{items.map((item, index) => <li key={index}>
    {item.onClick ? <button type="button" onClick={item.onClick}>{item.label}</button> : item.href ? <a href={item.href}>{item.label}</a> : <span aria-current={index === items.length - 1 ? 'location' : undefined}>{item.label}</span>}
  </li>)}</ol></nav>
}
