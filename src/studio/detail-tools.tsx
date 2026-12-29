import { useEffect, useRef, useState } from 'react'
import { ArrowDown, ArrowUp, File, Folder, FolderOpen, X } from 'lucide-react'
import { Alert, Breadcrumbs, CollectionItem, Dropzone, EmptyState, GlassButton, GlassInput, GlassSelect, RangeSlider, Progress, Tag, ViewSwitch, type CollectionView } from '..'
import { validateFileTree } from '../dom/patterns-collections.js'
import { createCountdown } from '../dom/patterns-workflow.js'
import { useCopy } from './strings'

function Countdown() {
  const copy=useCopy()
  const [duration,setDuration]=useState(10)
  const [timer]=useState(()=>createCountdown())
  const [remaining,update]=useState(duration*1000)
  const [running,setRunning]=useState(false)
  const seconds=Math.ceil(remaining/1000)
  useEffect(()=>{
    if(!running)return
    let frame=0
    function tick(){
      const left=timer.read()
      update(left)
      if(left)frame=requestAnimationFrame(tick)
      else setRunning(false)
    }
    tick()
    return ()=>cancelAnimationFrame(frame)
  },[running,timer])
  function reset(n:number){timer.reset(n);setDuration(n);update(timer.read());setRunning(false)}
  return <>
    <RangeSlider min={1} max={300} disabled={running} label={copy("时长（秒）","Duration (seconds)")} value={duration} onChange={reset}/>
    <output>{seconds ? seconds+copy(' 秒',' s') : copy('计时结束','Time is up')}</output>
    <Progress value={duration-remaining/1000} max={duration} label={copy('倒计时','Countdown')}/>
    <div className="studio-row">
      <GlassButton onClick={()=>{running?timer.pause():timer.start();update(timer.read());setRunning(!running)}}>{running?copy('暂停','Pause'):copy('开始','Start')}</GlassButton>
      <GlassButton onClick={()=>reset(duration)}>{copy('重置','Reset')}</GlassButton>
    </div>
  </>
}

function Board(){
  const copy=useCopy()
  const lanes=[copy('待处理','Backlog'),copy('进行中','In progress'),copy('完成','Done')]
  const [tasks,setTasks]=useState(()=>[copy('设计规范','Design system'),copy('接口文档','API contract'),copy('无障碍审查','Accessibility'),copy('调研记录','Research')].map((title,id)=>({id,title,lane:Math.max(0,id-1)})))
  const [title,setTitle]=useState('')
  const [drag,setDrag]=useState<number>()
  function move(id:number,lane:number,before?:number){
    if(id===before)return
    const task=tasks.find(t=>t.id===id)
    if(!task)return
    const rest=tasks.filter(t=>t!==task)
    rest.splice(before===undefined?rest.length:rest.findIndex(t=>t.id===before),0,{...task,lane})
    setTasks(rest)
  }
  return <>
    <form className="studio-row" onSubmit={e=>{e.preventDefault();if(title.trim()){setTasks([...tasks,{id:tasks.length,title:title.trim(),lane:0}]);setTitle('')}}}>
      <GlassInput aria-label={copy('任务','Task')} placeholder={copy('新任务','New task')} value={title} onValueChange={setTitle}/>
      <GlassButton type="submit" disabled={!title.trim()}>{copy('添加','Add')}</GlassButton>
    </form>
    <div className="studio-board">{lanes.map((name,lane)=>{
      const items=tasks.filter(t=>t.lane===lane)
      const tone = lane === 2 ? 'success' : lane === 1 ? 'accent' : 'default'
      return <section key={lane} onDragOver={e=>{if(drag!=null)e.preventDefault()}} onDrop={e=>{e.preventDefault();if(drag!=null)move(drag,lane);setDrag(undefined)}}>
        <div className="studio-row" style={{ justifyContent: 'space-between' }}>
          <h3>{name}</h3>
          <Tag dot size="sm" tone={tone}>{items.length}</Tag>
        </div>
        {items.map((task,i)=><div key={task.id} className="studio-stack studio-banner" draggable onDragStart={e=>{e.dataTransfer.setData('text/plain',task.title);setDrag(task.id)}} onDragEnd={()=>setDrag(undefined)}
          onDrop={e=>{if(drag!=null){e.stopPropagation();e.preventDefault();move(drag,lane,task.id);setDrag(undefined)}}}>
          <strong>{task.title}</strong>
          <div className="studio-row">
            <GlassSelect label={copy('状态','Status')} value={String(lane)} options={lanes.map((label,i)=>({value:String(i),label}))} onValueChange={v=>{if(v!=null)move(task.id,Number(v))}}/>
            <GlassButton size="sm" aria-label={copy('上移','Move up')} disabled={!i} onClick={()=>move(task.id,lane,items[i-1].id)}><ArrowUp size={15}/></GlassButton>
            <GlassButton size="sm" aria-label={copy('下移','Move down')} disabled={i===items.length-1} onClick={()=>move(task.id,lane,items[i+2]?.id)}><ArrowDown size={15}/></GlassButton>
          </div>
        </div>)}
      </section>
    })}</div>
  </>
}

const initialFiles=[
  {id:'design',parent:'root',name:'Design',type:'folder'}, {id:'research',parent:'root',name:'Research',type:'folder'},
  {id:'notes',parent:'design',name:'Notes',type:'folder'}, {id:'brief',parent:'design',name:'Brief.md',type:'file'},
  {id:'report',parent:'research',name:'Report.pdf',type:'file'},
]
function Explorer(){
  const copy=useCopy()
  const [items,setItems]=useState(initialFiles)
  const [mode,setMode]=useState<CollectionView>('grid')
  const [path,setPath]=useState('root')
  const [selected,setSelected]=useState<string[]>([])
  const [destination,setDestination]=useState('')
  const folders=[{id:'root',name:copy('根目录','Root'),parent:''},...items.filter(f=>f.type==='folder')]
  function ancestors(id:string){
    const result:string[]=[]
    while(id){result.unshift(id);id=folders.find(f=>f.id===id)!.parent}
    return result
  }
  const options=folders.filter(f=>f.id!==path&&!ancestors(f.id).some(id=>selected.includes(id))).map(f=>({label:f.name,value:f.id}))
  function clear(){setSelected([]);setDestination('')}
  function visit(id:string){setPath(id);clear()}
  const visible=items.filter(item=>item.parent===path)
  const target=options.find(o=>o.value===destination)??options[0]
  return <>
    <Breadcrumbs label={copy('文件路径','Folder path')} items={ancestors(path).map(id=>({
      label:folders.find(f=>f.id===id)!.name, onClick:id===path?undefined:()=>visit(id)
    }))}/>
    <div className="studio-row">
      <ViewSwitch value={mode} onChange={setMode} labels={[copy('视图','View'),copy('网格','Grid'),copy('列表','List')]}/>
      {!!selected.length && <>
        {target && <GlassSelect label={copy('目标文件夹','Destination')} options={options} value={target.value} onValueChange={v=>setDestination(v??'')}/>}
        <GlassButton disabled={!target} onClick={()=>{
          const moved=items.map(f=>selected.includes(f.id)?{...f,parent:target.value}:f)
          validateFileTree(moved.map(f=>({...f,parent:f.parent==='root'?null:f.parent})))
          setItems(moved);visit(target.value)
        }}>{copy('移动','Move')} ({selected.length})</GlassButton>
        <GlassButton onClick={clear}>{copy('清空选择','Clear selection')}</GlassButton>
      </>}
    </div>
    <div className="studio-view-swap" key={mode}>
      <div className={mode==='grid'?'studio-record-grid':'tblu-record-list'}>{visible.map(f=><CollectionItem key={f.id}
        label={f.name} icon={f.type==='folder'?<Folder size={20}/>:<File size={20}/>}
        onOpen={()=>f.type==='folder'?visit(f.id):setSelected([f.id])}
        checked={selected.includes(f.id)}
        onCheck={v=>setSelected(v?[...selected,f.id]:selected.filter(id=>id!==f.id))}/>
      )}</div>
    </div>
    {!visible.length && <EmptyState compact icon={<FolderOpen size={18} />} title={copy('空文件夹','Empty folder')} />}
  </>
}

type Entry={file:File; progress:number; failed?:boolean}
function Queue(){
  const copy=useCopy()
  const [entries,setEntries]=useState<Entry[]>([])
  const readers=useRef(new Map<File,FileReader>())
  const [message,setMessage]=useState('')
  useEffect(()=>()=>{for(const r of readers.current.values())r.abort()},[])
  function read(file:File){
    const reader=new FileReader()
    readers.current.set(file,reader)
    const update=(progress:number,failed=false)=>setEntries(list=>list.map(item=>item.file===file?{file,progress,failed}:item))
    reader.onprogress=e=>{if(e.lengthComputable)update(e.loaded/e.total*100)}
    reader.onerror=()=>update(0,true)
    reader.onload=()=>update(100)
    reader.onloadend=()=>readers.current.delete(file)
    update(0)
    reader.readAsArrayBuffer(file)
  }
  function add(files:readonly File[]){
    const next=[...entries]
    for(const file of files){
      if(next.length===8||file.size>10*1024*1024||next.some(x=>x.file.name===file.name&&x.file.size===file.size))continue
      next.push({file,progress:0})
    }
    setMessage(next.length-entries.length<files.length?copy('已跳过重复或超限文件。','Duplicates or files over the limit skipped.'):'')
    setEntries(next)
    next.slice(entries.length).forEach(e=>read(e.file))
  }
  return <>
    <Dropzone
      multiple
      maxFiles={8}
      maxSize={10 * 1024 * 1024}
      title={copy('拖拽文件到此处，或点击选择', 'Drop files here or click to browse')}
      description={copy('仅本地读取 · 最多 8 个文件，单个不超过 10 MB。', 'Read locally only · Up to 8 files, 10 MB each.')}
      onFiles={(accepted, rejected) => {
        if (rejected.length) setMessage(copy('已跳过重复或超限文件。','Duplicates or files over the limit skipped.'))
        if (accepted.length) add(accepted)
      }}
    />
    {message && <Alert tone="warning" title={message} />}
    {entries.map(({file,progress,failed})=><div className="studio-stack" key={file.name+':'+file.size}>
      <div className="studio-row"><span>{file.name} · {Math.round(progress)}%</span>
        {failed&&<GlassButton onClick={()=>read(file)}>{copy('重试','Retry')}</GlassButton>}
        <GlassButton aria-label={copy('移除','Remove')+' '+file.name} onClick={()=>{readers.current.get(file)?.abort();setEntries(entries.filter(e=>e.file!==file))}}><X size={16}/></GlassButton>
      </div><Progress value={progress} label={file.name}/>
    </div>)}
  </>
}

export default function Tools({section}:{section:'board'|'explorer'|'queue'|'countdown'}){
  const Example={board:Board,explorer:Explorer,queue:Queue,countdown:Countdown}[section]
  return <Example/>
}
