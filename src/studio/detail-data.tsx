import { useEffect, useRef, useState } from 'react'
import { ChevronLeft, ChevronRight, FolderSearch, Plus, TrendingUp, X } from 'lucide-react'
import { AvatarGroup, CodeBlock, DescriptionList, EmptyState, ResultTree, CircularProgress, GlassButton, GlassDialog, GlassDialogTitle, GlassDialogTrigger, GlassDialogContent, GlassDialogClose, GlassInput, GlassTextarea, GlassSelect, GlassTabs, RangeSlider, Progress, StatCard } from '..'
import { evaluateQuery } from '../dom/patterns-collections.js'
import { renderMarkdown } from '../dom/patterns-content.js'
import type { Detail } from './coverage'
import { useCopy } from './strings'

function Properties(){
  const c=useCopy()
  const [operator,join]=useState('and'),[rules,update]=useState([{field:'name',operator:'contains',value:'',id:0}])
  const next=useRef(1)
  const records=[{id:'design',name:c('设计稿','Design'),count:24},{id:'research',name:c('研究笔记','Research'),count:12},{id:'api',name:c('接口文档','API docs'),count:8}]
  const results=records.filter(row=>evaluateQuery(row,{operator,rules}))
  return <div className="studio-stack">
    <DescriptionList
      bordered
      layout="inline"
      columns={2}
      items={[
        { id: 'workspace', term: c('工作区', 'Workspace'), detail: 'Studio' },
        {
          id: 'members',
          term: c('成员', 'Members'),
          detail: (
            <AvatarGroup
              size="sm"
              max={3}
              label={c('成员列表', 'Members')}
              overflowLabel={(n) => c(`另外 ${n} 位成员`, `${n} more members`)}
              items={[
                { name: 'Alex Chen', status: 'online', statusLabel: c('在线', 'Online') },
                { name: 'Jamie Lin', status: 'online', statusLabel: c('在线', 'Online') },
                { name: 'Sam Wu', status: 'away', statusLabel: c('离开', 'Away') },
                { name: 'Morgan Lee' },
              ]}
            />
          ),
        },
      ]}
    />
    <GlassTabs aria-label={c('规则','Match')} value={operator} onValueChange={join} options={[{value:'and',label:c('满足全部','All rules')},{value:'or',label:c('满足任一','Any rule')}]}/>
    {rules.map(rule=>{
      const change=(patch:Partial<typeof rule>)=>update(old=>old.map(r=>r.id===rule.id?{...r,...patch}:r))
      const numeric=rule.field==='count'
      return <div key={rule.id} className="studio-row studio-rule">
        <GlassSelect label={c('字段','Field')} value={rule.field} options={[{value:'name',label:c('名称','Name')},{value:'count',label:c('数量','Count')}]} onValueChange={field=>field&&change({field,operator:field==='count'?'greater':'contains',value:field==='count'?'0':''})}/>
        <GlassSelect label={c('条件','Condition')} value={rule.operator} options={[{value:'equals',label:c('等于','Equals')},...numeric?[{value:'greater',label:c('大于','Above')},{value:'less',label:c('小于','Below')}]:[{value:'contains',label:c('包含','Contains')}]]} onValueChange={v=>v&&change({operator:v})}/>
        <GlassInput placeholder={c('筛选值','Filter value')} aria-label={c('筛选值','Filter value')} type={numeric?'number':'text'} value={rule.value} onValueChange={value=>change({value})}/>
        <GlassButton className="studio-rule-remove" aria-label={c('删除规则','Remove rule')} disabled={rules.length===1} onClick={()=>update(rules.filter(r=>r.id!==rule.id))}><X size={16}/></GlassButton>
      </div>
    })}
    <GlassButton onClick={()=>update([...rules,{...rules[0],id:next.current++}])}><Plus size={16}/>{c('添加规则','Add rule')}</GlassButton>
    {results.length ? <ResultTree label={c('工作区','Workspace')} items={results.map(row=>({id:row.id,label:row.name,detail:row.count}))}/>
      : <EmptyState compact icon={<FolderSearch size={18} />} title={c('没有符合条件的记录','No matching records')} />}
  </div>
}

function Gallery(){
  const c=useCopy()
  const [index,set]=useState(0),[split,adjust]=useState(50)
  const names=[c('晨曦','Dawn'),c('薄暮','Twilight'),c('极光','Aurora')]
  const previous=()=>set(n=>(n+2)%3),next=()=>set(n=>(n+1)%3)
  const scene=(n:number)=><div className="studio-scene" role="img" aria-label={names[n]} data-scene={n}/>
  const controls=<div className="studio-row"><GlassButton onClick={previous} aria-label={c('上一张','Previous')}><ChevronLeft size={16}/></GlassButton>
    <output>{index+1} / 3 · {names[index]}</output><GlassButton onClick={next} aria-label={c('下一张','Next')}><ChevronRight size={16}/></GlassButton></div>
  return <div className="studio-stack">
    <div className="studio-compare">{scene(index)}<div style={{clipPath:'inset(0 '+(100-split)+'% 0 0)'}}>{scene((index+1)%3)}</div></div>
    <RangeSlider label={c('对比下一张','Compare with next')} value={split} onChange={adjust}/>
    <div className="studio-row">{controls}
      <GlassDialog><GlassDialogTrigger>{c('查看原图','View image')}</GlassDialogTrigger>
        <GlassDialogContent onKeyDown={e=>{if(e.key==='ArrowRight')next();if(e.key==='ArrowLeft')previous()}}>
          <GlassDialogTitle>{names[index]}</GlassDialogTitle>{scene(index)}{controls}<GlassDialogClose>{c('关闭','Close')}</GlassDialogClose>
        </GlassDialogContent>
      </GlassDialog>
    </div>
    <div className="studio-row">{names.map((name,i)=><GlassButton key={name} aria-pressed={index===i} onClick={()=>set(i)}><span className="studio-thumb">{scene(i)}</span>{name}</GlassButton>)}</div>
  </div>
}

function Metrics(){
  const c=useCopy()
  const [amount,set]=useState(75)
  const values=[12,20,16,27,48,34,50,63,49,amount]
  const diff = amount - 63
  return <div className="studio-stack">
    <div className="studio-detail-grid">
      <StatCard
        label={c('本周完成','This week')}
        value={`${amount} / 100`}
        delta={`${diff >= 0 ? '+' : ''}${diff}%`}
        trend={diff > 0 ? 'up' : diff < 0 ? 'down' : 'neutral'}
        icon={<TrendingUp size={16} />}
        caption={c('对比上周同期基线 63','Compared to 63 last week')}
      />
      <div className="studio-row" style={{ alignItems: 'center', justifyContent: 'center' }}>
        <CircularProgress value={amount} size="lg" showValue label={c('本周完成率','Weekly completion')} />
      </div>
    </div>
    <svg viewBox="0 0 300 112" style={{width:'100%',maxHeight:190}} role="img" aria-label={c('完成数量趋势','Completion trend')+' '+values.join(', ')}>
      <polyline points={values.map((v,i)=>[6+i*32,106-v].join(',')).join(' ')} stroke="var(--tblu-accent)" strokeWidth="3" fill="none" strokeLinejoin="round"/>
      <circle cx="294" cy={106-amount} r="5" fill="var(--tblu-accent)"/>
    </svg>
    <Progress showValue label={c('完成进度','Completion')} value={amount}/><RangeSlider label={c('调整数量','Adjust count')} value={amount} onChange={set}/>
  </div>
}

function DocumentDemo({markdown}:{markdown:boolean}){
  const c=useCopy()
  const [text,edit]=useState(markdown
    ? c('## 设计笔记\n\n**组件库** · 今日更新','## Notes\n\n**Library** · Updated today')
    : `import { GlassButton } from '@tblu/ui'\n\nexport function SaveAction() {\n  return <GlassButton>Save</GlassButton>\n}`)
  const ref=useRef<HTMLDivElement>(null)
  useEffect(()=>{if(markdown&&ref.current)ref.current.replaceChildren(renderMarkdown(document,text))},[text,markdown])
  return markdown?<div className="studio-detail-grid">
    <GlassTextarea aria-label="Markdown" rows={8} value={text} onChange={e=>edit(e.target.value)}/>
    <div ref={ref} className="studio-document" aria-label={c('预览','Preview')}/>
  </div>:<CodeBlock
    filename="SaveAction.tsx"
    showLineNumbers
    code={text}
    copyLabel={c('复制代码','Copy code')}
    copiedLabel={c('已复制','Copied')}
    copyErrorLabel={c('请手动复制代码','Copy manually')}
  />
}

export default function Data({section}:{section:Detail}){
  switch(section){
    case 'properties':return <Properties/>
    case 'gallery':return <Gallery/>
    case 'metrics':return <Metrics/>
    case 'snippet':case 'markdown':return <DocumentDemo key={section} markdown={section==='markdown'}/>
  }
}
