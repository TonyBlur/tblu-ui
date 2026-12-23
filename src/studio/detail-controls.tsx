import { useEffect, useRef, useState } from 'react'
import { Bold, Italic, Underline, ChevronDown, Search, ChevronRight, ChevronLeft, GripVertical } from 'lucide-react'
import { GlassButton, GlassButtonGroup, GlassButtonGroupItem, GlassMenu, GlassMenuContent, GlassMenuItem, GlassMenuTrigger, GlassTabs, GlassSelect, GlassSearch, GlassInput, Checkbox, Switch, DatePicker, TimePicker, GlassDialog, GlassDialogTrigger, GlassDialogTitle, GlassDialogContent, GlassDialogClose } from '..'
import { weeksInMonth, zonedDateTimeCandidates } from '../dom/patterns-forms.js'
import { useCopy } from './strings'
import type { Detail } from './coverage'

function Splitter() {
  const c=useCopy()
  const [size,resize]=useState(40)
  const set=(n:number)=>resize(Math.min(80,Math.max(20,Math.round(n))))
  return <div className="studio-split" style={{gridTemplateColumns:size+'fr 24px '+(100-size)+'fr'}}>
    <div>{c('文件','Files')}</div>
    <div role="separator" aria-label={c('面板宽度','Panel width')} aria-orientation="vertical" tabIndex={0} aria-valuemin={20} aria-valuemax={80} aria-valuenow={size}
      onKeyDown={e=>{if(['ArrowLeft','ArrowRight','Home','End'].includes(e.key)){e.preventDefault();set(e.key==='Home'?20:e.key==='End'?80:size+(e.key==='ArrowRight'?2:-2))}}}
      onPointerDown={e=>e.currentTarget.setPointerCapture(e.pointerId)} onPointerMove={e=>{
        if (!e.currentTarget.hasPointerCapture(e.pointerId)) return
        const r=e.currentTarget.parentElement!.getBoundingClientRect()
        set((e.clientX-r.left-12)/(r.width-24)*100)
      }}><GripVertical size={16}/></div>
    <div>{c('工作区','Workspace')}</div>
  </div>
}

function Periods() {
  const c=useCopy(), locale=c('zh-CN','en')
  const [date,setDate]=useState('2026-12-12'),[time,setTime]=useState('09:30'),[zone,setZone]=useState('Asia/Shanghai')
  const [year,month]=date.split('-').map(Number)
  const weeks=weeksInMonth(year,month).flatMap(w=>w.start&&w.end?[{...w,start:w.start,end:w.end}]:[])
  const selected=weeks.find(w=>date>=w.start && date<=w.end)
  const instants=zonedDateTimeCandidates(date,time,zone)
  const [now,setNow]=useState(Date.now)
  useEffect(()=>{const id=setInterval(()=>setNow(Date.now()),30000);return ()=>clearInterval(id)},[])
  return <div className="studio-stack">
    <div className="studio-row"><DatePicker value={date} onChange={setDate} locale={locale}/><TimePicker value={time} onChange={setTime} locale={locale}/></div>
    <div className="studio-row">
      <GlassSelect label={c('日历周','ISO week')} value={selected?.value} options={weeks.map(w=>({value:w.value,label:w.value+' · '+w.start.slice(5)+' – '+w.end.slice(5)}))}
        onValueChange={v=>{const week=weeks.find(w=>w.value===v);if(week)setDate(week.start<date.slice(0,7)+'-01'?date.slice(0,7)+'-01':week.start)}}/>
      <GlassSelect label={c('时区','Time zone')} value={zone} options={['UTC','Asia/Shanghai','America/New_York','Europe/London'].map(value=>({value,label:value}))} onValueChange={v=>v&&setZone(v)}/>
    </div>
    <output className="studio-output" aria-live="polite">{instants.length?instants.map(value=><div key={value}>{value} · {new Intl.RelativeTimeFormat(locale,{numeric:'auto'}).format(Math.round((Date.parse(value)-now)/60000),'minute')}</div>):c('此时区不存在该本地时间','This local time does not exist in the selected zone.')}</output>
  </div>
}

function Hierarchy(){
  const c=useCopy()
  const groups=[[c('设计','Design'),c('研发','Engineering'),c('调研','Research')],[c('笔记','Notes'),c('图片','Images')]]
  const [group,setGroup]=useState('0'),[branch,setBranch]=useState('0'),[picked,setPicked]=useState([0]),[filter,setFilter]=useState('')
  const names=groups[Number(group)]
  const visible=names.map((_,i)=>i).filter(i=>names[i].toLowerCase().includes(filter.trim().toLowerCase()))
  const count=visible.filter(i=>picked.includes(i)).length
  const choose=(i:number,yes:boolean)=>setPicked(old=>yes?[...old,i]:old.filter(id=>id!==i))
  const move=(i:number,to:number)=>setPicked(old=>{const next=[...old];next.splice(to,0,next.splice(i,1)[0]);return next})
  return <div className="studio-stack">
    <div className="studio-row"><GlassSelect label={c('位置','Location')} value={group} options={[{value:'0',label:c('工作区','Workspace')},{value:'1',label:c('个人','Personal')}]} onValueChange={v=>{if(v){setGroup(v);setBranch('0');setPicked([]);setFilter('')}}}/>
    <GlassSelect label={c('文件夹','Folder')} value={branch} options={names.map((label,i)=>({value:String(i),label}))} onValueChange={v=>v&&setBranch(v)}/>
    <GlassButton disabled={picked.includes(Number(branch))} onClick={()=>choose(Number(branch),true)}>{c('加入选择','Add selection')}</GlassButton></div>
    <div className="studio-detail-grid">
      <div className="studio-stack"><GlassInput type="search" aria-label={c('筛选','Filter')} placeholder={c('筛选文件夹','Filter folders')} value={filter} onValueChange={setFilter} clearLabel={c('清除','Clear')}/>
      <Checkbox label={filter.trim()?c('当前结果','Filtered folders'):c('所有文件夹','All folders')} disabled={!visible.length}
        checked={count===0?false:count===visible.length?true:'indeterminate'}
        onChange={v=>setPicked(v?[...new Set([...picked,...visible])]:picked.filter(i=>!visible.includes(i)))}/>
      {visible.map(i=><div key={i} style={{paddingInlineStart:18}}><Checkbox label={names[i]} checked={picked.includes(i)} onChange={v=>choose(i,v)}/></div>)}</div>
      <div className="studio-stack"><h3>{c('已选择','Selected')} · {picked.length}</h3>
        {picked.map((item,i)=><div key={item} className="studio-row">
          <GlassButton onClick={()=>choose(item,false)}>{names[item]} ×</GlassButton>
          <GlassButton disabled={!i} onClick={()=>move(i,i-1)}>{c('上移','Up')}</GlassButton>
          <GlassButton disabled={i===picked.length-1} onClick={()=>move(i,i+1)}>{c('下移','Down')}</GlassButton>
        </div>)}
      </div>
    </div>
  </div>
}

function Pages(){
  const c=useCopy()
  const [tab,select]=useState('items'),[enabled,toggle]=useState(true),[page,setPage]=useState(1),[size,setSize]=useState('5')
  const count=Number(size), total=Math.ceil(23/count)
  return <div className="studio-stack">
    <GlassTabs aria-label={c('内容','Content')} value={tab} onValueChange={select} options={[{value:'items',label:c('记录','Records')},{value:'preferences',label:c('偏好','Preferences')}]}/>
    {tab==='items'?<>
      <ol className="studio-detail-list">{Array.from({length:Math.min(count,23-(page-1)*count)},(_,i)=><li key={i}>{c('记录 ','Record ')}{(page-1)*count+i+1}</li>)}</ol>
      <div className="studio-row"><GlassButton disabled={page===1} onClick={()=>setPage(page-1)} aria-label={c('上一页','Previous')}><ChevronLeft/></GlassButton>
        <output>{page} / {total}</output><GlassButton disabled={page===total} onClick={()=>setPage(page+1)} aria-label={c('下一页','Next')}><ChevronRight/></GlassButton>
        <GlassSelect className="studio-page-size" hideLabel label={c('每页','Per page')} value={size} onValueChange={v=>{if(v){setPage(1);setSize(v)}}} options={['5','10','20'].map(value=>({value,label:value+c(' 项 / 页',' per page')}))}/>
      </div></>:<Switch label={c('接收更新','Receive updates')} checked={enabled} onChange={toggle}/>}
  </div>
}

export default function Controls({section}:{section:Detail}){
  const c=useCopy()
  const [result,set]=useState(''),[active,setActive]=useState<number[]>([]),[open,toggle]=useState(false)
  const command=section==='commands'
  useEffect(()=>{
    if(!command)return
    const hotkey=(e:KeyboardEvent)=>{if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'){e.preventDefault();toggle(v=>!v)}}
    document.addEventListener('keydown',hotkey)
    return ()=>document.removeEventListener('keydown',hotkey)
  },[command])
  if(section==='splitter')return <Splitter/>
  if(section==='periods')return <Periods/>
  if(section==='pages')return <Pages/>
  if(section==='hierarchy')return <Hierarchy/>
  const search=<GlassSearch className="w-full" showAllWhenEmpty={command} label={c('查找','Find')} placeholder={command?c('搜索命令','Find a command'):c('搜索团队','Search teams')} empty={c('暂无结果','No results')}
    layers={[{value:'options',icon:<Search size={16}/>,label:c('建议','Suggestions'),items:(command?[c('创建文档','Create document'),c('导出副本','Export a copy'),c('分享链接','Share link')]:[c('设计','Design'),c('研发','Engineering'),c('调研','Research')]).map(label=>({value:label,label}))}]}
    onAction={item=>{set(item.label);toggle(false)}}/>
  const menu=(label:string,items:string[])=><GlassMenu key={label} persistentTrigger><GlassMenuTrigger>{label}<ChevronDown/></GlassMenuTrigger>
    <GlassMenuContent>{items.map(item=><GlassMenuItem key={item} onSelect={()=>set(item)}>{item}</GlassMenuItem>)}</GlassMenuContent>
  </GlassMenu>
  return <div className="studio-stack">
    {section==='split-actions'?<>
      <div className="studio-row"><GlassButton onClick={()=>set(c('草稿已保存','Draft saved'))}>{c('保存草稿','Save draft')}</GlassButton>
      {menu(c('更多','More'),[c('另存副本','Save a copy'),c('保存为模板','Save as template')])}</div>
      <GlassButtonGroup aria-label={c('格式','Formatting')} material="clear">{[Bold,Italic,Underline].map((Icon,i)=><GlassButtonGroupItem key={i} aria-pressed={active.includes(i)} aria-label={[c('加粗','Bold'),c('斜体','Italic'),c('下划线','Underline')][i]} onClick={()=>setActive(old=>old.includes(i)?old.filter(id=>id!==i):[...old,i])}><Icon/></GlassButtonGroupItem>)}</GlassButtonGroup>
      <p style={{fontWeight:active.includes(0)?700:400,fontStyle:active.includes(1)?'italic':'normal',textDecoration:active.includes(2)?'underline':'none'}}>{c('格式预览','Formatting preview')}</p>
    </>:section==='command-menu'?<>
      <div className="studio-row" role="toolbar" aria-label={c('文档菜单','Document menu')} onKeyDown={e=>{
        if(!['ArrowLeft','ArrowRight'].includes(e.key))return
        const items=Array.from(e.currentTarget.querySelectorAll<HTMLButtonElement>(':scope > button'))
        const index=items.indexOf(e.target as HTMLButtonElement)
        if(index!==-1)items[(index+items.length+(e.key==='ArrowLeft'?-1:1))%items.length]?.focus()
      }}>{menu(c('文件','File'),[c('新建','New'),c('保存','Save')])}{menu(c('编辑','Edit'),[c('复制','Copy'),c('粘贴','Paste')])}
        <GlassMenu persistentTrigger><GlassMenuTrigger>{c('前往','Go to')}</GlassMenuTrigger><GlassMenuContent>
          {['catalog','settings','overview'].map((id,i)=><GlassMenuItem key={id} onSelect={()=>{location.hash='#/'+id}}>{[c('组件目录','Components'),c('设置','Settings'),c('概览','Overview')][i]}</GlassMenuItem>)}
        </GlassMenuContent></GlassMenu>
      </div>
      <GlassMenu persistentTrigger open={open} onOpenChange={toggle}><GlassMenuTrigger onContextMenu={e=>{e.preventDefault();toggle(true)}} onKeyDown={e=>{if(e.key==='F10'&&e.shiftKey){e.preventDefault();toggle(true)}}}>{c('右键或 Shift + F10','Right click or Shift + F10')}</GlassMenuTrigger>
        <GlassMenuContent><GlassMenuItem onSelect={()=>set(c('已复制','Duplicated'))}>{c('创建副本','Duplicate')}</GlassMenuItem><GlassMenuItem onSelect={()=>set(c('已归档','Archived'))}>{c('归档','Archive')}</GlassMenuItem></GlassMenuContent></GlassMenu>
    </>:command?<GlassDialog open={open} onOpenChange={toggle}>
      <GlassDialogTrigger>{c('命令面板','Commands')} · Ctrl / ⌘ K</GlassDialogTrigger>
      <GlassDialogContent><GlassDialogTitle>{c('命令面板','Commands')}</GlassDialogTitle>{search}<GlassDialogClose>{c('关闭','Close')}</GlassDialogClose></GlassDialogContent>
    </GlassDialog>:search}
    {result&&<output className="studio-output">{c('已选择 ','Selected ')}{result}</output>}
  </div>
}
