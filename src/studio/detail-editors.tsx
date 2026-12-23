import { useEffect, useRef, useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { Alert, GlassButton, GlassInput, GlassTabs, DataTable, DatePicker, Spinner } from '..'
import { mountScheduler, mountChart, mountCodeEditor, mountRichEditor } from '../dom/engines.js'
import '../dom/engines.css'
import { useCopy } from './strings'

type Engine = {destroy:()=>void}
function useEngine<T extends Engine>(create:(host:HTMLDivElement,signal:AbortSignal)=>Promise<T>, key=''){
  const ref=useRef<HTMLDivElement>(null)
  const [api,setApi]=useState<T>()
  const [error,setError]=useState('')
  const copy=useCopy()
  useEffect(()=>{
    const controller=new AbortController()
    const {signal}=controller
    setApi(undefined); setError('')
    create(ref.current!,signal).then(instance=>{if(!signal.aborted)setApi(instance)})
      .catch(reason=>{if(!signal.aborted)setError(String(reason))})
    return ()=>controller.abort()
  },[key])
  const view=<div className="studio-engine">
    {error ? <Alert tone="danger" title={error} /> : !api && <p role="status" className="studio-row"><Spinner size="sm" decorative />{copy('正在载入…','Loading…')}</p>}
    <div ref={ref}/>
  </div>
  return {view,api}
}

function inclusiveEnd(start:string,end?:string){
  const date=start.slice(0,10)
  if(!end||end.slice(0,10)<=date)return date
  return end.includes("T") && end.slice(11,19)!=="00:00:00" ? end.slice(0,10) : new Date(Date.parse(end.slice(0,10))-86400000).toISOString().slice(0,10)
}

function Calendar(){
  const copy=useCopy()
  const [period,setPeriod]=useState('')
  const [mode,setMode]=useState('')
  const [title,setTitle]=useState('')
  const [selected,setSelected]=useState('')
  const [start,setStart]=useState(()=>new Date().toLocaleDateString('sv-SE'))
  const [end,setEnd]=useState(start)
  const locale=copy('zh-CN','en')
  const {view,api}=useEngine((host,signal)=>mountScheduler(host,{
    signal,initialDate:start,events:[{id:'demo',title:copy('设计评审','Design review'),start}],
    onDatesChange:({title,view}:{title:string;view:string})=>{setPeriod(title);setMode(view)},
    onDateSelect:({start,end}:{start:string;end?:string})=>{
      setSelected('');setTitle('');setStart(start.slice(0,10))
      setEnd(inclusiveEnd(start,end))
    },
    onEventClick:({id,title,start,end}:{id:string;title:string;start:string;end?:string})=>{
      setSelected(id);setTitle(title);setStart(start.slice(0,10))
      setEnd(inclusiveEnd(start,end))
    }
  }))
  return <>
    <div className="studio-row">
      <GlassButton aria-label={copy('上一时段','Previous')} onClick={()=>api?.prev()}><ChevronLeft size={16}/></GlassButton>
      <GlassButton onClick={()=>api?.today()}>{copy('今天','Today')}</GlassButton>
      <GlassButton aria-label={copy('下一时段','Next')} onClick={()=>api?.next()}><ChevronRight size={16}/></GlassButton>
      <strong>{period}</strong>
      {mode&&<GlassTabs aria-label={copy('日历视图','Calendar view')} value={mode} onValueChange={v=>api?.changeView(v)}
        options={['dayGridMonth','timeGridWeek','timeGridDay','listWeek'].map((value,i)=>({value,label:[copy('月','Month'),copy('周','Week'),copy('日','Day'),copy('日程','List')][i]}))}/>}
    </div>
    {view}
    <form className="studio-row" onSubmit={e=>{
      e.preventDefault()
      if(!api||!title.trim())return
      if(selected)api.engine.getEventById(selected)?.remove()
      api.addEvent({id:selected||crypto.randomUUID(),title:title.trim(),start,end:new Date(Date.parse(end)+86400000).toISOString().slice(0,10)})
      api.engine.gotoDate(start)
      setTitle('');setSelected('')
    }}>
      <GlassInput value={title} onValueChange={setTitle} aria-label={copy('日程名称','Event title')} placeholder={copy('日程名称','Event title')}/>
      <DatePicker locale={locale} value={start} onChange={d=>{setStart(d);if(d>end)setEnd(d)}}/>
      <DatePicker locale={locale} value={end} onChange={d=>{setEnd(d);if(d<start)setStart(d)}}/>
      <GlassButton type="submit" disabled={!api||!title.trim()}>{selected?copy('保存','Save'):copy('添加','Add')}</GlassButton>
      {selected&&<GlassButton type="button" onClick={()=>{api?.engine.getEventById(selected)?.remove();setSelected('');setTitle('')}}>{copy('删除','Delete')}</GlassButton>}
    </form>
  </>
}

function Chart(){
  const copy=useCopy()
  const [type,setType]=useState('bar')
  const [selection,setSelection]=useState('')
  const label=copy('每周活动','Weekly activity')
  const data=[{week:'W1',added:21,done:12},{week:'W2',added:38,done:26},{week:'W3',added:24,done:23},{week:'W4',added:32,done:29}]
  const names=[copy('新增','Added'),copy('完成','Done')]
  const [hidden,setHidden]=useState<number[]>([])
  const {view,api}=useEngine((host,signal)=>mountChart(host,{label,signal,option:{},onSelect:({name,series,value}:{name:string;series:string;value:number})=>setSelection([name,series,value].join(' · '))}))
  useEffect(()=>{
    api?.setOption({grid:{left:38,right:16,top:18,bottom:40},xAxis:{type:'category',data:data.map(d=>d.week)},yAxis:{type:'value'},
      series:names.flatMap((name,i)=>hidden.includes(i)?[]:[{name,type,color:i?'#39ae92':undefined,data:data.map(d=>i?d.done:d.added)}])})
  },[api,type,hidden,label])
  return <>
    <div className="studio-row">
      <GlassTabs aria-label={label} options={[{value:'bar',label:copy('柱状图','Bar')},{value:'line',label:copy('折线图','Line')}]} value={type} onValueChange={setType}/>
      {names.map((name,i)=><GlassButton key={name} aria-pressed={!hidden.includes(i)} disabled={hidden.length===names.length-1&&!hidden.includes(i)} onClick={()=>setHidden(hidden.includes(i)?hidden.filter(n=>n!==i):[...hidden,i])}>{name}</GlassButton>)}
    </div>
    {view}
    <output>{selection}</output>
    <details><summary>{copy('查看数据','View data')}</summary><DataTable label={label} rows={data} rowKey={row=>row.week} columns={[
      {id:'week',label:copy('周','Week'),cell:r=>r.week},{id:'added',label:names[0],cell:r=>r.added},{id:'done',label:names[1],cell:r=>r.done}
    ]}/></details>
  </>
}

function Editor(){
  const copy=useCopy()
  const [,refresh]=useState(0)
  const {view,api}=useEngine((host,signal)=>mountRichEditor(host,{signal,label:copy('富文本编辑器','Rich text editor'),content:copy('开始编辑…','Start editing…')}))
  useEffect(()=>{
    if(!api)return
    const change=()=>refresh(n=>n+1)
    api.engine.on('transaction',change)
    return ()=>{api.engine.off('transaction',change)}
  },[api])
  return <>
    <div className="studio-row">
      {['bold','italic','bullet','ordered','quote','code','undo','redo'].map((name,i)=>
        <GlassButton key={name} size="sm" disabled={!api||(name==='undo'||name==='redo')&&!api.engine.can()[name]()}
          aria-pressed={i<6?!!api?.isActive(['bold','italic','bulletList','orderedList','blockquote','codeBlock'][i]):undefined}
          onClick={()=>api?.command(name)}>{copy(['加粗','斜体','列表','编号','引用','代码','撤销','重做'][i],name)}</GlassButton>)}
    </div>
    {view}
    <details><summary>JSON</summary><pre>{JSON.stringify(api?.getJSON(),null,2)}</pre></details>
  </>
}

function Json(){
  const copy=useCopy()
  const [compare,setCompare]=useState(false)
  const [error,setError]=useState(false)
  const original=JSON.stringify({name:'tblu-ui',enabled:true},null,2)
  const doc=useRef(original)
  const {view,api}=useEngine((host,signal)=>mountCodeEditor(host,{signal,doc:doc.current,original:compare?original:undefined,
    onChange:(value:string)=>{doc.current=value;setError(false)}}),String(compare))
  return <>
    <div className="studio-row">
      <GlassButton disabled={!api} onClick={()=>{try{api?.setValue(JSON.stringify(JSON.parse(api.getValue()),null,2));setError(false)}catch{setError(true)}}}>{copy('格式化','Format JSON')}</GlassButton>
      <GlassButton disabled={!api} aria-pressed={compare} onClick={()=>{doc.current=api!.getValue();setCompare(!compare)}}>{copy('对比原文','Compare original')}</GlassButton>
    </div>
    {error && <Alert tone="danger" title={copy('请先修正 JSON 语法。','Correct the JSON syntax first.')} />}
    {view}
  </>
}

export default function Editors({section}:{section:'chart'|'calendar'|'editor'|'json'}){
  const Example={chart:Chart,calendar:Calendar,editor:Editor,json:Json}[section]
  return <Example/>
}
