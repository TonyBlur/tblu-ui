import {bridgeProperty,selectOptions,selectedValue} from './control-helpers.mjs';
import {createPopover,nextTabTarget} from './overlays.js';
import {icon} from './icons.js';
let nextSelect=0;

/** Native select data/validation with the same light-DOM menu/material as actions. */
export function mountSelect(source,{getLabel=()=>source.getAttribute('aria-label')||'Choose an option'}={}){
  const doc=source.ownerDocument,view=doc.defaultView,wrapper=doc.createElement('span'),trigger=doc.createElement('button'),text=doc.createElement('span'),caret=doc.createElement('span');
  wrapper.className='tblu-control tblu-control-select';wrapper.dataset.tbluSurface='control';trigger.type='button';trigger.className='tblu-select-trigger';trigger.setAttribute('role','combobox');trigger.setAttribute('aria-haspopup','listbox');trigger.setAttribute('aria-expanded','false');text.className='tblu-select-value';caret.innerHTML=icon('ChevronDown');caret.className='tblu-select-caret';trigger.append(text,caret);
  const error=doc.createElement('small');error.className='tblu-error tblu-control-error';error.id=`tblu-select-error-${++nextSelect}`;error.hidden=true;error.setAttribute('role','alert');
  const attrs=new Map(['class','tabindex','aria-hidden'].map(name=>[name,source.getAttribute(name)])),restores=[],optionRestores=[],listeners=[];
  let popup,stopped=false,signature='',options=[],typeahead='',typeTimer,sourceDescriptions=[],reportedInvalid=false,errorMessage='';
  const on=(target,type,fn,opts)=>{target.addEventListener(type,fn,opts);listeners.push(()=>target.removeEventListener(type,fn,opts));};
  source.before(wrapper);wrapper.append(source,trigger);wrapper.after(error);source.classList.add('tblu-native-source');source.setAttribute('aria-hidden','true');source.tabIndex=-1;
  const originalFocus=Object.getOwnPropertyDescriptor(source,'focus');Object.defineProperty(source,'focus',{configurable:true,value:opts=>trigger.focus(opts)});restores.push(()=>originalFocus?Object.defineProperty(source,'focus',originalFocus):delete source.focus);
  const set=(node,name,value)=>{if(value===null)node.removeAttribute(name);else if(node.getAttribute(name)!==String(value))node.setAttribute(name,String(value));};
  function refresh(){
    if(stopped)return;options=selectOptions(source);const disabled=source.disabled||source.matches(':disabled');if(trigger.disabled!==disabled)trigger.disabled=disabled;
    if(reportedInvalid&&(source.validity?.valid||disabled))reportedInvalid=false;
    const message=reportedInvalid?source.validationMessage:'';if(errorMessage!==message){errorMessage=message;error.textContent=message;}if(error.hidden!==!message)error.hidden=!message;
    set(trigger,'aria-label',getLabel());set(trigger,'aria-required',source.required?'true':null);set(trigger,'aria-invalid',reportedInvalid?'true':source.getAttribute('aria-invalid'));
    const descriptions=(trigger.getAttribute('aria-describedby')||'').split(/\s+/).filter(value=>value&&value!==error.id&&!sourceDescriptions.includes(value));sourceDescriptions=(source.getAttribute('aria-describedby')||'').split(/\s+/).filter(Boolean);set(trigger,'aria-describedby',[...new Set([...sourceDescriptions,...descriptions,...(message?[error.id]:[])])].join(' ')||null);wrapper.toggleAttribute('data-disabled',trigger.disabled);wrapper.toggleAttribute('data-invalid',reportedInvalid||source.getAttribute('aria-invalid')==='true');
    const selected=options.filter(option=>option.selected),label=selected.map(option=>option.label).join(', ')||'Choose an option';if(text.textContent!==label)text.textContent=label;
    const next=JSON.stringify({multiple:Boolean(source.multiple),options:options.map(({selected,...option})=>option)});
    if(popup&&(disabled||next!==signature))close({returnFocus:!disabled&&popup.contains(doc.activeElement)});
    if(next!==signature){signature=next;optionRestores.splice(0).forEach(restore=>restore());for(const option of source.options)for(const key of ['selected','defaultSelected','disabled','value','label','text'])optionRestores.push(bridgeProperty(option,key,refresh));}
    if(popup)for(const option of popup.querySelectorAll('[role=option]')){const item=source.options[Number(option.dataset.optionIndex)],selected=Boolean(item?.selected);if(option.getAttribute('aria-selected')!==String(selected)){set(option,'aria-selected',selected);option.dataset.tbluSelected=String(selected);option.querySelector('.tblu-select-check').innerHTML=selected?icon('Check'):'';}}
  }
  function close({returnFocus=true,immediate=false}={}){
    const previous=popup;
    popup=undefined;
    previous?.hidePopover({immediate,returnFocus});
    wrapper.removeAttribute('aria-expanded');
    trigger.setAttribute('aria-expanded','false');
  }
  function open(direction=1,edge=false){
    if(trigger.disabled)return;
    if(popup?.panel.inert)close({immediate:true,returnFocus:false});
    if(popup){const enabled=[...popup.querySelectorAll('[role=option]:not(:disabled)')];(direction<0?enabled.at(-1):enabled[0])?.focus({preventScroll:true});return;}
    const list=doc.createElement('div');list.className='tblu-menu tblu-select-options tblu-scroll';list.setAttribute('role','listbox');list.setAttribute('aria-label',getLabel());if(source.multiple)list.setAttribute('aria-multiselectable','true');
    options.forEach((item,index)=>{const option=doc.createElement('button');option.type='button';option.className='tblu-menu-item';option.tabIndex=-1;option.setAttribute('role','option');option.dataset.optionIndex=String(index);option.disabled=item.disabled;if(item.group)option.setAttribute('aria-description',item.group);const label=doc.createElement('span');label.textContent=item.label;const check=doc.createElement('span');check.className='tblu-select-check';option.append(label,check);option.onclick=()=>{const before=JSON.stringify(selectedValue(source));if(source.multiple)source.options[index].selected=!source.options[index].selected;else source.selectedIndex=index;refresh();if(JSON.stringify(selectedValue(source))!==before)for(const type of ['input','change'])source.dispatchEvent(new view.Event(type,{bubbles:true}));if(!source.multiple)close();};list.append(option);});
    const opened=createPopover(trigger,{content:list,placement:'bottom-start',kind:'select',onClose:()=>{
      if(popup!==opened)return;
      popup=undefined;
      wrapper.removeAttribute('aria-expanded');
      trigger.setAttribute('aria-expanded','false');
    }});
    popup=opened;
    trigger.setAttribute('aria-haspopup','listbox');wrapper.setAttribute('aria-expanded','true');
    const panel=popup.querySelector('.tblu-panel');panel.classList.add('tblu-dropdown-panel');panel.style.minWidth=`${Math.min(380,Math.max(180,trigger.getBoundingClientRect().width))}px`;
    panel.removeAttribute('role');panel.removeAttribute('aria-label');list.id=panel.id+'-listbox';trigger.setAttribute('aria-controls',list.id);
    refresh();const enabled=[...list.querySelectorAll('[role=option]:not(:disabled)')],selected=enabled.find(option=>option.getAttribute('aria-selected')==='true');
    const openedPopup=popup,initial=(!edge&&selected)||(direction<0?enabled.at(-1):enabled[0]);
    initial?.focus({preventScroll:true});
    openedPopup.ready.then(ready=>{if(ready&&popup===openedPopup&&!panel.inert&&(doc.activeElement===trigger||doc.activeElement===doc.body))initial?.focus({preventScroll:true});});
    list.onkeydown=event=>{const enabled=[...list.querySelectorAll('[role=option]:not(:disabled)')];let index=enabled.indexOf(doc.activeElement),next;if(event.key==='Tab'){const target=nextTabTarget(trigger,popup,event.shiftKey);if(target){event.preventDefault();close({returnFocus:false});target.focus();}else close();return;}if(event.key==='ArrowDown')next=(index+1)%enabled.length;if(event.key==='ArrowUp')next=(index-1+enabled.length)%enabled.length;if(event.key==='Home')next=0;if(event.key==='End')next=enabled.length-1;if(next!==undefined){event.preventDefault();enabled[next]?.focus();}else if(event.key.length===1&&!event.ctrlKey&&!event.metaKey&&!event.altKey&&event.key!==' '){typeahead+=event.key.toLocaleLowerCase();view.clearTimeout(typeTimer);typeTimer=view.setTimeout(()=>typeahead='',600);enabled.find(option=>option.textContent.trim().toLocaleLowerCase().startsWith(typeahead))?.focus();}};
  }
  on(trigger,'click',()=>popup&&!popup.panel.inert?close():open());on(trigger,'keydown',event=>{if(['ArrowDown','ArrowUp','Home','End'].includes(event.key)){event.preventDefault();open(event.key==='ArrowUp'||event.key==='End'?-1:1,event.key==='Home'||event.key==='End');}});
  on(source,'input',refresh);on(source,'change',refresh);on(source,'invalid',event=>{event.preventDefault();reportedInvalid=true;refresh();trigger.focus();});
  for(const label of source.labels||[])on(label,'click',event=>{if(event.target===source||event.target.closest?.('button,a,input,select,textarea'))return;event.preventDefault();trigger.focus();});
  for(const key of ['value','selectedIndex','disabled','required','multiple'])restores.push(bridgeProperty(source,key,refresh));
  if(source.form)on(source.form,'reset',()=>view.queueMicrotask(()=>{reportedInvalid=false;refresh();}));refresh();
  return {element:wrapper,refresh,destroy(){if(stopped)return;stopped=true;close({immediate:true});view.clearTimeout(typeTimer);listeners.forEach(remove=>remove());optionRestores.forEach(restore=>restore());restores.reverse().forEach(restore=>restore());for(const [name,value]of attrs)value===null?source.removeAttribute(name):source.setAttribute(name,value);error.remove();if(wrapper.contains(source))wrapper.replaceWith(source);else wrapper.remove();}};
}
