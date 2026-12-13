import '@awesome.me/webawesome/dist/components/tab-group/tab-group.js';
import '@awesome.me/webawesome/dist/components/tab/tab.js';
import '@awesome.me/webawesome/dist/components/tab-panel/tab-panel.js';
import '@awesome.me/webawesome/dist/components/details/details.js';
import '@awesome.me/webawesome/dist/components/drawer/drawer.js';
import '@awesome.me/webawesome/dist/components/breadcrumb/breadcrumb.js';
import '@awesome.me/webawesome/dist/components/breadcrumb-item/breadcrumb-item.js';
import '@awesome.me/webawesome/dist/components/progress-bar/progress-bar.js';
import '@awesome.me/webawesome/dist/components/progress-ring/progress-ring.js';
import '@awesome.me/webawesome/dist/components/spinner/spinner.js';
import '@awesome.me/webawesome/dist/components/skeleton/skeleton.js';
import '@awesome.me/webawesome/dist/components/avatar/avatar.js';
import {icon} from './icons.js';
import {mountBreadcrumb} from './patterns-shell.js';
import {openMenu,createPopover} from './overlays.js';
import {openDialog,showToast,attachTooltip} from './feedback.js';

let nextScope=0;
export const navigationCoverage=Object.freeze(['14','15','16','19','20','21','22','23','24','25','72','76','77','78','79','80','81','82','83','84','85']);
const paletteOwners=new WeakMap();
const node=(doc,tag,cls,text)=>{const element=doc.createElement(tag);if(cls)element.className=cls;if(text!==undefined)element.textContent=String(text);return element;};
const glyph=(doc,name)=>{const template=doc.createElement('template');template.innerHTML=icon(name);return template.content;};
const action=(doc,label,handler,{symbol,variant}={})=>{const button=node(doc,'button','tblu-button');button.type='button';if(symbol)button.append(glyph(doc,symbol));button.append(node(doc,'span','',label));if(variant)button.dataset.tbluVariant=variant;button.onclick=handler;return button;};
const fail=(host,error)=>host.dispatchEvent(new host.ownerDocument.defaultView.CustomEvent('tblu-error',{bubbles:true,composed:true,detail:{error,source:'pattern'}}));
const invoke=(host,callback,value)=>{try{Promise.resolve(callback?.(value)).catch(error=>fail(host,error));}catch(error){fail(host,error);}};
const foldText=value=>String(value??'').normalize('NFKD').replace(/\p{Diacritic}/gu,'').toLocaleLowerCase();

export function paginationState({total=0,page=1,pageSize=5,hasNext=false}={}){
  if(total!==null&&(!Number.isFinite(total)||total<0))throw new TypeError('Total must be a nonnegative number or null');
  if(!Number.isInteger(pageSize)||pageSize<1)throw new TypeError('Page size must be a positive integer');
  const pages=total===null?null:Math.max(1,Math.ceil(total/pageSize)),current=Math.max(1,Math.min(pages??Infinity,Number.isFinite(page)?Math.floor(page):1));
  return{total,page:current,pageSize,pages,start:(current-1)*pageSize,end:total===null?current*pageSize:Math.min(total,current*pageSize),hasPrevious:current>1,hasNext:pages===null?Boolean(hasNext):current<pages};
}
export function searchCommands(commands,query){
  const terms=foldText(query).trim().split(/\s+/).filter(Boolean);
  return commands.filter(command=>terms.every(term=>foldText(`${command.label} ${command.group||''} ${(command.keywords||[]).join(' ')}`).includes(term)));
}

/** Accessible native pagination. Hosts own fetching; unknown totals use total:null + hasNext. */
export function mountPagination(host,options={}){
  const doc=host.ownerDocument,element=node(doc,'nav','tblu-pagination tblu-cluster');element.setAttribute('aria-label',options.label||'Pagination');host.append(element);
  let state=paginationState(options),stopped=false;
  function render(){
    const previous=action(doc,'Previous',()=>setState({page:state.page-1}),{symbol:'ChevronLeft'});previous.disabled=!state.hasPrevious;
    const next=action(doc,'Next',()=>setState({page:state.page+1}),{symbol:'ChevronRight'});next.disabled=!state.hasNext;
    const controls=[previous];
    if(state.pages!==null){const start=Math.max(1,Math.min(state.page-2,state.pages-4));for(let page=start;page<=Math.min(state.pages,start+4);page++){const button=action(doc,String(page),()=>setState({page}));if(page===state.page){button.setAttribute('aria-current','page');button.dataset.tbluSelected='true';}controls.push(button);}}
    controls.push(next);
    const label=node(doc,'label','tblu-pagination-size tblu-cluster'),select=node(doc,'select');select.setAttribute('aria-label','Items per page');
    [...new Set([state.pageSize,...(options.pageSizes||[5,10,20])])].filter(size=>Number.isInteger(size)&&size>0).sort((a,b)=>a-b).forEach(size=>{const option=node(doc,'option','',String(size));option.value=String(size);option.selected=size===state.pageSize;select.append(option);});
    select.onchange=()=>setState({pageSize:Number(select.value),page:1});label.append(node(doc,'span','tblu-muted','Per page'),select);controls.push(label);
    element.replaceChildren(...controls);
  }
  function setState(patch,{emit=true}={}){if(stopped)return;state=paginationState({...state,...patch});render();if(emit)invoke(host,options.onChange,{...state});}
  render();return{element,getState:()=>({...state}),setState,destroy(){if(!stopped){stopped=true;element.remove();}}};
}

/** Web Awesome owns roving focus and automatic/manual activation; panel contents stay real Nodes. */
export function mountTabs(host,{items=[],active,orientation='horizontal',activation='auto',onChange}={}){
  if(!['horizontal','vertical'].includes(orientation)||!['auto','manual'].includes(activation))throw new TypeError('Invalid tab orientation or activation');
  const ids=new Set();items.forEach(item=>{if(!item.id||ids.has(String(item.id))||!item.content?.nodeType)throw new TypeError('Tabs require unique IDs and content Nodes');ids.add(String(item.id));});
  const doc=host.ownerDocument,prefix=`tblu-tabs-${++nextScope}-`,element=node(doc,'wa-tab-group','tblu-tabs-control');
  element.activation=activation;element.placement=orientation==='vertical'?'start':'top';
  // Keep layout off the custom-element host: display:grid would override its
  // shadow :host display:none and expose every inactive panel.
  items.forEach(item=>{const tab=node(doc,'wa-tab','',item.label);tab.slot='nav';tab.panel=prefix+item.id;tab.id=prefix+'tab-'+item.id;if(item.disabled)tab.disabled=true;const panel=node(doc,'wa-tab-panel'),content=node(doc,'div','tblu-stack');panel.name=prefix+item.id;content.append(item.content);panel.append(content);element.append(tab,panel);});
  const choose=id=>{const item=items.find(item=>String(item.id)===String(id)&&!item.disabled);if(!item)throw new RangeError('Unknown or disabled tab');element.active=prefix+item.id;};
  const initial=active===undefined?items.find(item=>!item.disabled)?.id:active;
  if(initial!==undefined)choose(initial);host.append(element);
  const changed=event=>{if(event.target!==element)return;const id=String(event.detail?.name||element.active).slice(prefix.length);invoke(host,onChange,id);};element.addEventListener('wa-tab-show',changed);
  let stopped=false;return{element,setActive:choose,getActive:()=>String(element.active||'').slice(prefix.length),destroy(){if(!stopped){stopped=true;element.removeEventListener('wa-tab-show',changed);element.remove();}}};
}

/** Searchable action palette. Hosts supply commands and own their effects/network work. */
export function mountCommandPalette(anchor,{commands=[],shortcut='k',onSelect,onError}={}){
  const doc=anchor.ownerDocument,prefix=`tblu-command-${++nextScope}-`;let source=[...commands],dialog,search,results,visible=[],current=0,stopped=false;
  if(!paletteOwners.has(doc))paletteOwners.set(doc,new Set());const owners=paletteOwners.get(doc);owners.add(anchor);
  function report(error){if(onError)invoke(anchor,onError,error);else fail(anchor,error);}
  function run(command){invoke(anchor,onSelect,command);let result;try{result=command.run?.();}catch(error){report(error);}Promise.resolve(result).catch(report);dialog?.close();}
  function highlight(){const options=[...results.querySelectorAll('[role="option"]')];options.forEach((button,index)=>{button.setAttribute('aria-selected',String(index===current));button.dataset.tbluSelected=String(index===current);});const active=options[current];if(active)search.setAttribute('aria-activedescendant',active.id);else search.removeAttribute('aria-activedescendant');}
  function render(){visible=searchCommands(source,search.value).filter(command=>!command.disabled);current=Math.min(current,Math.max(0,visible.length-1));results.replaceChildren(...visible.map((command,index)=>{const button=action(doc,command.label,()=>run(command),{symbol:command.icon});button.className='tblu-menu-item';button.id=prefix+'option-'+index;button.setAttribute('role','option');button.tabIndex=-1;return button;}));if(!visible.length){const empty=node(doc,'p','tblu-empty','No commands match. Try another word.');empty.setAttribute('role','status');results.append(empty);}highlight();}
  function open(){
    if(stopped)return;if(dialog?.element.isConnected){dialog.close();return;}
    const content=node(doc,'div','tblu-stack'),label=node(doc,'label','tblu-field');label.append(node(doc,'span','','Search actions'));
    search=node(doc,'input','tblu-input');search.type='search';search.setAttribute('role','combobox');search.setAttribute('aria-autocomplete','list');search.setAttribute('aria-expanded','true');search.setAttribute('aria-controls',prefix+'results');label.append(search);
    results=node(doc,'div','tblu-command-results tblu-stack');results.id=prefix+'results';results.setAttribute('role','listbox');results.setAttribute('aria-label','Available commands');
    content.append(label,results);search.oninput=()=>{current=0;render();};search.onkeydown=event=>{if(event.key==='ArrowDown'||event.key==='ArrowUp'){event.preventDefault();if(visible.length)current=(current+(event.key==='ArrowDown'?1:-1)+visible.length)%visible.length;highlight();}else if(event.key==='Enter'&&visible[current]){event.preventDefault();run(visible[current]);}};
    render();dialog=openDialog({document:doc,root:anchor.closest('.tblu-root')||doc,title:'Command palette',content,initialFocus:search,onError});
  }
  const click=()=>open(),keydown=event=>{const scope=anchor.closest('.tblu-root');const owner=[...owners].find(item=>item.isConnected&&item.closest('.tblu-root')?.contains(doc.activeElement))||[...owners].find(item=>item.isConnected);if(owner!==anchor||scope&&doc.activeElement?.closest('.tblu-root')&&doc.activeElement.closest('.tblu-root')!==scope)return;if(!stopped&&!event.defaultPrevented&&(event.ctrlKey||event.metaKey)&&event.key.toLocaleLowerCase()===shortcut.toLocaleLowerCase()&&!event.altKey){event.preventDefault();open();}};
  anchor.addEventListener('click',click);doc.addEventListener('keydown',keydown);
  return{open,close:()=>dialog?.close(),setCommands(next){source=[...next];if(dialog?.element.isConnected)render();},destroy(){if(!stopped){stopped=true;owners.delete(anchor);if(!owners.size)paletteOwners.delete(doc);anchor.removeEventListener('click',click);doc.removeEventListener('keydown',keydown);dialog?.destroy();}}};
}

/** Functional, categorized compositions; routing, notification persistence and request execution stay with the host. */
