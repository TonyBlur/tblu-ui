import { useEffect, useState } from 'react'
import { Tooltip, TooltipTrigger, TooltipContent } from '@ui-sdk/react/tooltip'
import { GlassCard } from '../glass/glass-card'
import { LoaderCircle } from 'lucide-react'
import { Checkbox, GlassButton, GlassDialog, GlassDialogClose, GlassDialogContent, GlassDialogFooter, GlassDialogTitle, GlassDialogTrigger, GlassInput, GlassPopover, GlassPopoverContent, GlassPopoverTitle, GlassPopoverTrigger, GlassTabs, GlassTextarea } from '..'
import { validateWizardStep } from '../dom/patterns-workflow.js'
import type { Detail } from './coverage'
import { useCopy } from './strings'

function Help() {
  const c = useCopy()
  return <div className="studio-row">
    <Tooltip delay={100} closeDelay={100} toggleable>
      <GlassButton asChild><TooltipTrigger>{c('键盘快捷键','Keyboard shortcut')}</TooltipTrigger></GlassButton>
      <TooltipContent side="bottom" align="start" sideOffset={10} collisionPadding={12} className="studio-hint">
        <GlassCard className="studio-hint__body rounded-2xl">{c('按 Esc 关闭','Press Esc to dismiss')}</GlassCard>
      </TooltipContent>
    </Tooltip>
    <Tooltip delay={100} closeDelay={100} toggleable>
      <GlassButton asChild><TooltipTrigger>{c('成员资料','Member profile')}</TooltipTrigger></GlassButton>
      <TooltipContent side="bottom" align="end" sideOffset={10} collisionPadding={12} className="studio-hint">
        <GlassCard className="studio-hint__body rounded-2xl">
          <strong>Alex Chen</strong>{c('设计组 · 负责组件库','Design · Component library owner')}
        </GlassCard>
      </TooltipContent>
    </Tooltip>
  </div>
}

function Confirm(){
  const c=useCopy()
  const [deleted,remove]=useState(false)
  return <div className="studio-row"><span role="status">{deleted?c('已移除草稿','Draft removed'):c('未发布草稿','Unpublished draft')}</span>
    {deleted?<GlassButton onClick={()=>remove(false)}>{c('撤销','Undo')}</GlassButton>:<GlassDialog>
      <GlassDialogTrigger>{c('移除','Remove')}</GlassDialogTrigger>
      <GlassDialogContent><GlassDialogTitle>{c('移除这份草稿？','Remove this draft?')}</GlassDialogTitle>
        <GlassDialogFooter><GlassDialogClose>{c('取消','Cancel')}</GlassDialogClose>
          <GlassDialogClose variant="solid" onClick={()=>remove(true)}>{c('确认移除','Confirm removal')}</GlassDialogClose>
        </GlassDialogFooter>
      </GlassDialogContent>
    </GlassDialog>}
  </div>
}

function Inbox({history}:{history:boolean}){
  const c=useCopy()
  const [filter,setFilter]=useState('all'), [seen,setSeen]=useState<number[]>([]), [added,setAdded]=useState(0)
  const messages=[...Array.from({length:added},(_,i)=>c('已保存版本 ','Saved revision ')+(added-i)),c('已邀请 Alex','Invited Alex'),c('已创建工作区','Created workspace')]
  const unread=messages.length-seen.length
  return <div className="studio-stack">
    <div className="studio-row">
      <GlassTabs aria-label={c('筛选','Filter')} value={filter} onValueChange={setFilter} options={[{value:'all',label:c('全部','All')},{value:'some',label:history?c('版本','Versions'):c('未读','Unread')}]}/>
      {history?<GlassButton onClick={()=>setAdded(n=>n+1)}>{c('保存版本','Save revision')}</GlassButton>:<GlassButton disabled={!unread} onClick={()=>setSeen(messages.map((_,i)=>i))}>{c('全部标为已读','Mark all read')}</GlassButton>}
    </div>
    {!history&&<p className="studio-banner" role="status">{unread?c('未读通知 ','Unread messages ')+unread:c('已读完全部通知','All caught up')}</p>}
    <ol className="studio-detail-list">{messages.map((message,i)=>{
      const read=seen.includes(i)
      if(filter==='some'&&(history?i>=added:read))return null
      return <li key={message} className="studio-row">{message}{!history&&<GlassButton size="sm" onClick={()=>setSeen(old=>read?old.filter(id=>id!==i):[...old,i])}>{read?c('标为未读','Mark unread'):c('标为已读','Mark read')}</GlassButton>}</li>
    })}</ol>
    {history&&!added&&filter==='some'&&<p>{c('还没有保存版本','No versions saved yet')}</p>}
  </div>
}

function Recovery(){
  const c=useCopy()
  const [phase,set]=useState('idle')
  useEffect(()=>{
    if(phase!=='loading'&&phase!=='retry')return
    const id=setTimeout(()=>set(phase==='retry'?'done':'error'),1250)
    return ()=>clearTimeout(id)
  },[phase])
  const busy=phase==='loading'||phase==='retry'
  return <div className="studio-stack">
    {busy&&<div className="studio-skeleton" aria-hidden="true"><LoaderCircle className="animate-spin"/></div>}
    <p role="status">{busy?c('正在加载预览…','Loading preview…'):phase==='error'?c('预览加载失败，请重试。','Preview failed. Try again.'):phase==='done'?c('已载入 12 条记录','Loaded 12 records'):c('尚无预览内容','No preview yet')}</p>
    <GlassButton onClick={()=>set(busy?'idle':phase==='error'?'retry':'loading')}>{busy?c('取消','Cancel'):phase==='error'?c('重试','Retry'):c('加载预览','Load preview')}</GlassButton>
  </div>
}

function Tour(){
  const c=useCopy()
  const [step,set]=useState(-1)
  const labels=[c('新建','Create'),c('编辑','Edit'),c('分享','Share')]
  const tips=[c('从空白草稿开始。','Start from a blank draft.'),c('完善草稿的内容。','Refine the draft.'),c('邀请协作者查看。','Invite others to view it.')]
  return <div className="studio-stack"><GlassButton onClick={()=>set(0)}>{c('开始导览','Start tour')}</GlassButton>
    <div className="studio-row">{labels.map((label,i)=><GlassPopover key={i} open={step===i} onOpenChange={open=>set(current=>open?i:current===i?-1:current)}>
      <GlassPopoverTrigger>{label}</GlassPopoverTrigger><GlassPopoverContent>
        <GlassPopoverTitle>{i+1} / 3 · {label}</GlassPopoverTitle><p>{tips[i]}</p>
        <div className="studio-row"><GlassButton size="sm" onClick={()=>set(-1)}>{c('退出','Exit')}</GlassButton>
          {i>0&&<GlassButton size="sm" onClick={()=>set(i-1)}>{c('上一步','Back')}</GlassButton>}
          <GlassButton size="sm" onClick={()=>set(i+1)}>{i===2?c('完成','Finish'):c('下一步','Next')}</GlassButton></div>
      </GlassPopoverContent></GlassPopover>)}</div>
    {step===3&&<p role="status">{c('导览结束','Tour finished')}</p>}
  </div>
}

function Wizard(){
  const c=useCopy()
  const [step,set]=useState(0),[name,setName]=useState(''),[email,setEmail]=useState(''),[accept,check]=useState(false),[attempted,attempt]=useState(false)
  const error=step<3&&validateWizardStep({name,email,accept},step)
  const advance=()=>{attempt(!!error);if(!error)set(step+1)}
  if(step===3)return <div className="studio-row"><p role="status">{c('已创建','Created')} · {name}</p><GlassButton onClick={()=>{set(0);check(false);setName('');setEmail('')}}>{c('重新开始','Restart')}</GlassButton></div>
  const label=[c('工作区名称','Workspace name'),c('邮箱','Email'),c('确认','Review')][step]
  return <form noValidate className="studio-stack" onSubmit={e=>{e.preventDefault();advance()}}>
    <h3>{step+1} / 3 · {label}</h3>
    {step===0?<GlassInput aria-label={label} value={name} onValueChange={setName}/>:step===1?<GlassInput aria-label={label} type="email" value={email} onValueChange={setEmail}/>:<>
      <p>{name} · {email}</p><Checkbox label={c('我确认这是本地演示','I understand this is a local demo')} checked={accept} onChange={check}/></>}
    {attempted&&error&&<p role="alert">{c(['请输入 1 至 80 个字符','请输入有效邮箱','请先确认'][step],error.message)}</p>}
    <div className="studio-row"><GlassButton type="button" disabled={!step} onClick={()=>{attempt(false);set(step-1)}}>{c('上一步','Back')}</GlassButton>
      <GlassButton type="submit">{step===2?c('完成','Finish'):c('下一步','Next')}</GlassButton></div>
  </form>
}

function Discussion(){
  const c=useCopy()
  const [text,edit]=useState(''),[replies,post]=useState<string[]>([]),[liked,like]=useState(false),[done,resolve]=useState(false)
  return <div className="studio-stack"><p>Alex · {c('这个版本可以进入评审了吗？','Is this version ready for review?')}</p>
    <div className="studio-row"><GlassButton aria-pressed={liked} onClick={()=>like(!liked)}>{c('有帮助','Helpful')} · {+liked}</GlassButton>
      <GlassButton onClick={()=>resolve(!done)}>{done?c('重新打开','Reopen'):c('标为已解决','Resolve')}</GlassButton></div>
    <ol className="studio-detail-list" aria-live="polite">{replies.map((t,i)=><li key={i}>{t}</li>)}</ol>
    {done?<p role="status">{c('讨论已解决','Resolved')}</p>:<><GlassTextarea aria-label={c('回复','Reply')} value={text} onChange={e=>edit(e.target.value)}/>
    <GlassButton disabled={!text.trim()} onClick={()=>{post([...replies,text.trim()]);edit('')}}>{c('回复','Reply')}</GlassButton></>}
  </div>
}

export default function Panels({section}:{section:Detail}){
  switch(section){
    case 'help':return <Help/>
    case 'confirm':return <Confirm/>
    case 'inbox':case 'history':return <Inbox key={section} history={section==='history'}/>
    case 'recovery':return <Recovery/>
    case 'tour':return <Tour/>
    case 'wizard':return <Wizard/>
    case 'discussion':return <Discussion/>
  }
}
