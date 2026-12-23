import {icon,iconURL} from './icons.js';

const abortError=()=>new DOMException('The component was unmounted','AbortError');
const emit=(host,callback,value)=>{try{Promise.resolve(callback?.(value)).catch(error=>host.dispatchEvent(new host.ownerDocument.defaultView.CustomEvent('tblu-error',{bubbles:true,detail:{error,source:'engine'}})));}catch(error){host.dispatchEvent(new host.ownerDocument.defaultView.CustomEvent('tblu-error',{bubbles:true,detail:{error,source:'engine'}}));}};
const checkSignal=signal=>{if(signal?.aborted)throw abortError();};
export const engineCoverage=Object.freeze(['58','106','111','112']);
/** Keep ancestors visible when only one of their descendants matches. */
export function gridSearchPredicate(query,{field='name',tree=false}={}){
  const term=String(query??'').trim().toLocaleLowerCase();
  const matches=row=>!term||String(row[field]??'').toLocaleLowerCase().includes(term)||Boolean(tree&&row.children?.some(matches));
  return matches;
}
export function validateGridData(data){
  if(!Array.isArray(data))throw new TypeError('Grid rows must be an array');
  const ids=new Set(),ancestors=new Set();
  const visit=(rows,depth)=>{if(depth>64)throw new RangeError('Grid hierarchy is too deep');for(const row of rows){if(!row||typeof row!=='object'||ancestors.has(row))throw new TypeError('Grid rows cannot contain cycles');if(!['string','number'].includes(typeof row.id)||typeof row.id==='string'&&!row.id.trim()||typeof row.id==='number'&&!Number.isFinite(row.id))throw new TypeError('Grid rows require unique, finite IDs');const key=Number.isFinite(Number(row.id))?'number:'+Number(row.id):'string:'+row.id;if(ids.has(key))throw new TypeError('Grid rows require unique, unambiguous IDs');ids.add(key);if(row.children!==undefined){if(!Array.isArray(row.children))throw new TypeError('Grid children must be an array');ancestors.add(row);visit(row.children,depth+1);ancestors.delete(row);}}};visit(data,0);return data;
}

/** Own asynchronous engine creation and release every engine exactly once. */
export async function mountManagedEngine(host,{signal,kind='custom'}={},factory) {
  if(!host?.ownerDocument||!host.isConnected)throw new TypeError('An attached host is required');
  checkSignal(signal);const doc=host.ownerDocument,element=doc.createElement('div');element.className=`tblu-engine tblu-engine-${kind}`;host.append(element);
  let api,instance,stopped=false,observer,instanceReleased=false;
  const releaseInstance=()=>{if(!instance||instanceReleased)return;instanceReleased=true;instance.destroy?.();};
  const destroy=()=>{if(stopped)return;stopped=true;signal?.removeEventListener('abort',destroy);observer?.disconnect();try{releaseInstance();}finally{element.remove();}};
  signal?.addEventListener('abort',destroy,{once:true});
  try{
    instance=await factory(element);
    if(!instance||typeof instance.destroy!=='function')throw new TypeError('Engine factories must return destroy()');
    if(stopped||signal?.aborted||!element.isConnected){try{releaseInstance();}finally{element.remove();}throw abortError();}
    api={...instance,element,destroy};
    if(doc.defaultView.MutationObserver){observer=new doc.defaultView.MutationObserver(()=>{if(!element.isConnected)destroy();});observer.observe(doc.documentElement,{subtree:true,childList:true});}
    return api;
  }catch(error){destroy();throw error;}
}

/** MIT FullCalendar community views, recurrence, event drag/resize and selection. */
/** @param {HTMLElement} host @param {{events?:object[],initialDate?:string,initialView?:string,locale?:string,onChange?:Function,onDateSelect?:Function,onEventClick?:Function,onDatesChange?:Function,signal?:AbortSignal}} [options] */
export async function mountScheduler(host,{events=[],initialDate,initialView='auto',locale,onChange,onDateSelect,onEventClick,onDatesChange,signal}={}) {
  const [{Calendar},{default:dayGrid},{default:timeGrid},{default:list},{default:interaction},{default:locales}]=await Promise.all([
    import('@fullcalendar/core'),import('@fullcalendar/daygrid'),import('@fullcalendar/timegrid'),import('@fullcalendar/list'),import('@fullcalendar/interaction'),import('@fullcalendar/core/locales-all'),
  ]);checkSignal(signal);
  return mountManagedEngine(host,{signal,kind:'scheduler'},element=>{
    const localeRoot=host.closest('[lang]')||host.ownerDocument.documentElement;
    element.style.setProperty('--tblu-engine-close-icon',`url("${iconURL('X')}")`);const calendar=new Calendar(element,{plugins:[dayGrid,timeGrid,list,interaction],locales,locale:locale||localeRoot.lang||'en',headerToolbar:false,initialDate,initialView:initialView==='auto'?(host.getBoundingClientRect().width<560?'listWeek':'dayGridMonth'):initialView,events:structuredClone(events),height:'auto',editable:true,selectable:true,selectMinDistance:5,nowIndicator:true,dayMaxEvents:true,eventDisplay:'block',eventDidMount:info=>{info.el.setAttribute('role','button');info.el.tabIndex=0;info.el.setAttribute('aria-label',info.event.title);info.el.addEventListener('keydown',event=>{if(event.key==='Enter'||event.key===' '){event.preventDefault();event.stopImmediatePropagation();info.el.click();}});},eventChange:info=>emit(host,onChange,info.event.toPlainObject()),select:info=>emit(host,onDateSelect,{start:info.startStr,end:info.endStr,allDay:info.allDay}),dateClick:info=>emit(host,onDateSelect,{start:info.dateStr,allDay:info.allDay}),eventClick:info=>emit(host,onEventClick,info.event.toPlainObject()),datesSet:info=>emit(host,onDatesChange,{title:info.view.title,view:info.view.type,start:info.startStr,end:info.endStr}),eventContent:info=>{const span=element.ownerDocument.createElement('span');span.textContent=`${info.timeText?info.timeText+' ':''}${info.event.title}`;return {domNodes:[span]};}});
    calendar.render();
    const localeObserver=locale===undefined?new host.ownerDocument.defaultView.MutationObserver(()=>calendar.setOption('locale',localeRoot.lang||'en')):null;
    localeObserver?.observe(localeRoot,{attributes:true,attributeFilter:['lang']});
    return {engine:calendar,prev:()=>calendar.prev(),next:()=>calendar.next(),today:()=>calendar.today(),changeView:value=>calendar.changeView(value),addEvent:value=>calendar.addEvent(value),getEvents:()=>calendar.getEvents().map(event=>event.toPlainObject()),destroy(){localeObserver?.disconnect();calendar.destroy();}};
  });
}

/** A real ECharts renderer; toolbar and accessible data/legend remain host controls. */
/** @param {HTMLElement} host @param {{option?:object,label?:string,onSelect?:Function,signal?:AbortSignal}} [options] */
export async function mountChart(host,{option,label='Chart',onSelect,signal}={}) {
  const [echarts,charts,components,renderers]=await Promise.all([import('echarts/core'),import('echarts/charts'),import('echarts/components'),import('echarts/renderers')]);checkSignal(signal);
  echarts.use([charts.LineChart,charts.BarChart,charts.ScatterChart,components.GridComponent,components.TooltipComponent,components.LegendComponent,components.AriaComponent,renderers.SVGRenderer]);
  return mountManagedEngine(host,{signal,kind:'chart'},element=>{
    const doc=host.ownerDocument,view=doc.defaultView,themeRoot=host.closest('.tblu-root')||doc.documentElement;
    const chart=echarts.init(element,null,{renderer:'svg'});let data=option||{},selected={};
    const apply=()=>{const style=view.getComputedStyle(element),text=style.getPropertyValue('--tblu-color-text').trim(),muted=style.getPropertyValue('--tblu-color-muted').trim(),accent=style.getPropertyValue('--tblu-color-accent').trim(),line=style.getPropertyValue('--tblu-color-border').trim();chart.setOption({...data,backgroundColor:'transparent',color:[accent,'#58a798','#af8eb1','#c6a462'],textStyle:{fontFamily:style.getPropertyValue('--tblu-font-body'),color:text},aria:{enabled:true,description:label},legend:{...data.legend,show:false,selected:{...data.legend?.selected,...selected}},tooltip:{...data.tooltip,backgroundColor:style.getPropertyValue('--tblu-menu-fill'),borderWidth:0,textStyle:{color:text},extraCssText:'border-radius:var(--tblu-radius-menu);padding:12px 16px;box-shadow:0 8px 30px #0003;',formatter:params=>{const content=doc.createElement('div');content.className='tblu-stack';for(const param of Array.isArray(params)?params:[params]){const row=doc.createElement('div');row.textContent=`${param.seriesName||param.name}: ${Array.isArray(param.value)?param.value.join(', '):param.value}`;content.append(row);}return content;}},...(data.xAxis?{xAxis:{...data.xAxis,axisLabel:{color:muted},axisLine:{lineStyle:{color:line}}}}:{}),...(data.yAxis?{yAxis:{...data.yAxis,axisLabel:{color:muted},splitLine:{lineStyle:{color:line}}}}:{})},true);};
    apply();const resize=new view.ResizeObserver(()=>chart.resize());resize.observe(element);const observer=new view.MutationObserver(apply);observer.observe(themeRoot,{attributes:true,attributeFilter:['data-theme','data-tblu-theme','data-tblu-material','style']});
    const click=event=>emit(host,onSelect,{name:event.name,value:event.value,series:event.seriesName});chart.on('click',click);
    return {engine:chart,setOption(value){data=value;apply();},getDataURL:()=>chart.getDataURL({type:'svg'}),toggleSeries:name=>{selected[name]=!(selected[name]??data.legend?.selected?.[name]??true);chart.dispatchAction({type:'legendToggleSelect',name});},resize:()=>chart.resize(),destroy(){resize.disconnect();observer.disconnect();chart.off('click',click);chart.dispose();}};
  });
}

/** Schema-based Tiptap/ProseMirror editor with real history and safe schema parsing. */
/** @param {HTMLElement} host @param {{content?:object|string,label?:string,onChange?:Function,signal?:AbortSignal}} [options] */
export async function mountRichEditor(host,{content={type:'doc',content:[{type:'paragraph'}]},onChange,label='Rich text editor',signal}={}) {
  const [{Editor},{default:StarterKit}]=await Promise.all([import('@tiptap/core'),import('@tiptap/starter-kit')]);checkSignal(signal);
  return mountManagedEngine(host,{signal,kind:'rich'},element=>{
    const editor=new Editor({element,extensions:[StarterKit.configure({link:{openOnClick:false,autolink:false}})],content,editorProps:{attributes:{class:'tblu-prose tblu-rich-editor',role:'textbox','aria-label':label,'aria-multiline':'true'}},onUpdate:({editor})=>emit(host,onChange,{json:editor.getJSON(),text:editor.getText()})});
    return {engine:editor,getJSON:()=>editor.getJSON(),getText:()=>editor.getText(),setContent:value=>editor.commands.setContent(value),command(name){const allowed={bold:'toggleBold',italic:'toggleItalic',bullet:'toggleBulletList',ordered:'toggleOrderedList',quote:'toggleBlockquote',code:'toggleCodeBlock',undo:'undo',redo:'redo'};if(!allowed[name])throw new RangeError('Unknown formatting command');return editor.chain().focus()[allowed[name]]().run();},isActive:name=>editor.isActive(name),destroy:()=>editor.destroy()};
  });
}

function codeTheme(EditorView) {
  return EditorView.theme({
    '&':{fontSize:'12px',color:'var(--tblu-color-text)',backgroundColor:'transparent',borderRadius:'var(--tblu-radius-textarea)',overflow:'hidden'},
    '&.cm-focused':{outline:'none',boxShadow:'var(--tblu-focus-light)'},'.cm-scroller':{fontFamily:'ui-monospace,monospace',minHeight:'200px',maxHeight:'420px'},
    '.cm-content':{padding:'16px 0',caretColor:'var(--tblu-color-accent-ink)'},'.cm-line':{padding:'0 12px'},'.cm-cursor':{borderLeftColor:'var(--tblu-color-accent-ink)'},
    '.cm-gutters':{background:'transparent',color:'var(--tblu-color-muted)',border:'none'},'.cm-activeLine,.cm-activeLineGutter':{backgroundColor:'var(--tblu-color-accent-soft)'},
    '&.cm-focused .cm-selectionBackground,.cm-selectionBackground,::selection':{backgroundColor:'var(--tblu-color-accent-mid)'},
    '.cm-tooltip':{border:'none',borderRadius:'var(--tblu-radius-textarea)',padding:'8px',background:'var(--tblu-menu-fill)',color:'var(--tblu-color-text)',boxShadow:'var(--tblu-shadow-floating)'},
    '.cm-tooltip-autocomplete>ul>li':{borderRadius:'var(--tblu-radius-menu-item)',padding:'8px 12px'},'.cm-tooltip-autocomplete>ul>li[aria-selected]':{background:'var(--tblu-color-accent-soft)',color:'var(--tblu-color-accent-ink)'},
    '.cm-panels':{background:'var(--tblu-menu-fill)',color:'var(--tblu-color-text)',border:'none',padding:'12px'},'.cm-textfield':{border:'none',borderRadius:'var(--tblu-radius-menu-item)',padding:'8px 12px',background:'var(--tblu-color-surface)',color:'inherit'},
    '.cm-button':{border:'none',borderRadius:'var(--tblu-radius-menu-item)',padding:'8px 12px',background:'var(--tblu-color-accent-soft)',color:'var(--tblu-color-accent-ink)'},
    '.cm-panel button[name=close]':{fontSize:'0',border:'none',background:'transparent',color:'var(--tblu-color-text)'},'.cm-panel button[name=close]::after':{content:'""',display:'block',width:'18px',height:'18px',background:'currentColor',mask:`url("${iconURL('X')}") center/contain no-repeat`},
  });
}
/** CodeMirror JSON editor, or a real two-document merge view. Tab keeps page navigation. */
/** @param {HTMLElement} host @param {{doc?:string,original?:string,label?:string,onChange?:Function,signal?:AbortSignal}} [options] */
export async function mountCodeEditor(host,{doc='',original,onChange,label='JSON code editor',signal}={}) {
  const [{EditorView,basicSetup},{json}]=await Promise.all([import('codemirror'),import('@codemirror/lang-json')]);checkSignal(signal);
  const [{EditorState},{HighlightStyle,syntaxHighlighting},{tags}]=await Promise.all([import('@codemirror/state'),import('@codemirror/language'),import('@lezer/highlight')]);const merge=original===undefined?null:await import('@codemirror/merge');checkSignal(signal);
  const highlighting=syntaxHighlighting(HighlightStyle.define([
    {tag:[tags.string,tags.special(tags.string)],color:'var(--tblu-color-accent-ink)'},
    {tag:[tags.number,tags.bool,tags.null,tags.keyword],color:'var(--tblu-color-accent-ink)',fontWeight:'600'},
    {tag:[tags.propertyName,tags.punctuation,tags.operator],color:'var(--tblu-color-text)'},
    {tag:tags.comment,color:'var(--tblu-color-muted)',fontStyle:'italic'},
    {tag:tags.invalid,color:'var(--tblu-color-danger)',textDecoration:'underline wavy'},
  ]));
  return mountManagedEngine(host,{signal,kind:merge?'diff':'code'},element=>{
    const extensions=(name,editable=true)=>[basicSetup,json(),highlighting,codeTheme(EditorView),EditorView.contentAttributes.of({'aria-label':name,'aria-readonly':String(!editable)}),EditorView.editable.of(editable),EditorState.readOnly.of(!editable),EditorView.updateListener.of(update=>{if(editable&&update.docChanged)emit(host,onChange,update.state.doc.toString());})];
    const instance=merge?new merge.MergeView({parent:element,a:{doc:original,extensions:extensions(label+': original',false)},b:{doc,extensions:extensions(label+': working copy')},highlightChanges:true,gutter:true,revertControls:'a-to-b',renderRevertControl:()=>{const button=element.ownerDocument.createElement('button');button.className='tblu-icon-button';button.dataset.tbluSize='sm';button.type='button';button.setAttribute('aria-label','Use original change');button.innerHTML=icon('ArrowRight');return button;}}):new EditorView({parent:element,doc,extensions:extensions(label)});
    const view=merge?instance.b:instance;
    return {engine:instance,getValue:()=>view.state.doc.toString(),setValue(value){view.dispatch({changes:{from:0,to:view.state.doc.length,insert:String(value)}});},focus:()=>view.focus(),destroy:()=>instance.destroy()};
  });
}
