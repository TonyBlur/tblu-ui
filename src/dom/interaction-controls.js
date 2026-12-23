import {bridgeProperty} from './control-helpers.mjs';
import {icon} from './icons.js';
import {snapRangeValue} from './continuous-range.js';

export function shiftRange(start,end,delta,{min=0,max=100,step=1}={}){
  if(![start,end,delta,min,max,step].every(Number.isFinite)||step<=0||start>end||min>max||start<min||end>max)throw new RangeError('Invalid range');
  const first=Math.ceil((min-start)/step-1e-9),last=Math.floor((max-end)/step+1e-9),moved=Math.max(first,Math.min(last,Math.round(delta/step)))*step;return [Number((start+moved).toFixed(10)),Number((end+moved).toFixed(10))];
}
export function mountRangeBand(slider){
  const view=slider.ownerDocument.defaultView;let drag,stopped=false;const listeners=[];
  const preview=(a,b)=>{const span=slider.max-slider.min,percent=value=>(span?Math.max(0,Math.min(100,(value-slider.min)/span*100)):0)+'%';slider.style.setProperty('--tblu-range-min-position',percent(a));slider.style.setProperty('--tblu-range-max-position',percent(b));};
  const clearPreview=()=>{delete slider.dataset.tbluRangeDragging;delete slider.dataset.tbluRangeMode;slider.style.removeProperty('--tblu-range-min-position');slider.style.removeProperty('--tblu-range-max-position');};
  const on=(type,fn)=>{slider.addEventListener(type,fn,true);listeners.push(()=>slider.removeEventListener(type,fn,true));};
  const emit=type=>slider.dispatchEvent(new view.Event(type,{bubbles:true,composed:true}));
  on('pointerdown',event=>{
    if(slider.disabled||slider.readonly||event.button!==0)return;
    const path=event.composedPath(),part=name=>path.find(node=>node?.getAttribute?.('part')?.split(' ').includes(name)),track=slider.shadowRoot?.querySelector('[part~=track]');
    if(!track||!['thumb','track','indicator'].some(part))return;
    const rect=track.getBoundingClientRect(),vertical=slider.orientation==='vertical',coordinate=vertical?event.clientY:event.clientX,rtl=view.getComputedStyle(slider).direction==='rtl',reverse=vertical||rtl;
    const fraction=Math.max(0,Math.min(1,((vertical?event.clientY-rect.top:event.clientX-rect.left)/(vertical?rect.height:rect.width))));
    const point=slider.min+(reverse?1-fraction:fraction)*(slider.max-slider.min),mode=!slider.range?'value':part('thumb-min')?'min':part('thumb-max')?'max':part('indicator')?'band':Math.abs(point-slider.minValue)<Math.abs(point-slider.maxValue)?'min':'max';
    drag={id:event.pointerId,coordinate,start:slider.minValue,end:slider.maxValue,value:slider.value,step:slider.step,mode,width:Math.max(1,vertical?rect.height:rect.width),vertical,reverse,moved:false,point};
    preview(slider.range?slider.minValue:slider.min,slider.range?slider.maxValue:slider.value);slider.dataset.tbluRangeDragging='true';slider.dataset.tbluRangeMode=mode;slider.setPointerCapture(event.pointerId);
    const focusTarget=slider.range?(part('thumb')||slider.shadowRoot.querySelector(mode==='max'?'[part~=thumb-max]':'[part~=thumb-min]')):slider.shadowRoot.querySelector('[part~=slider]');focusTarget?.focus({preventScroll:true});event.preventDefault();event.stopImmediatePropagation();
  });
  on('pointermove',event=>{
    if(!drag||event.pointerId!==drag.id)return;if(slider.disabled||slider.readonly){finish(event,true);return;}event.preventDefault();event.stopImmediatePropagation();const dx=((drag.vertical?event.clientY:event.clientX)-drag.coordinate)*(drag.reverse?-1:1);if(Math.abs(dx)>1)drag.moved=true;
    const delta=dx/drag.width*(slider.max-slider.min),clamp=value=>Math.max(slider.min,Math.min(slider.max,value));
    const rules={min:slider.min,max:slider.max,step:Number(drag.step)||1};
    if(drag.mode==='band'){const d=Math.min(slider.max-drag.end,Math.max(slider.min-drag.start,delta));preview(drag.start+d,drag.end+d);const [a,b]=shiftRange(drag.start,drag.end,d,rules);slider.minValue=a;slider.maxValue=b;}
    else if(drag.mode==='min'){const raw=Math.min(drag.end,clamp(drag.start+delta));preview(raw,drag.end);slider.minValue=Math.min(drag.end,snapRangeValue(raw,rules));}
    else if(drag.mode==='max'){const raw=Math.max(drag.start,clamp(drag.end+delta));preview(drag.start,raw);slider.maxValue=Math.max(drag.start,snapRangeValue(raw,rules));}
    else {const raw=clamp(drag.value+delta);preview(slider.min,raw);slider.value=snapRangeValue(raw,rules);}emit('input');
  });
  const finish=(event,canceled)=>{
    if(!drag||event.pointerId!==drag.id)return;event.preventDefault();event.stopImmediatePropagation();slider.getBoundingClientRect?.();const old=drag;drag=undefined;clearPreview();
    const rules={min:slider.min,max:slider.max,step:Number(old.step)||1};
    if(canceled){slider.minValue=old.start;slider.maxValue=old.end;slider.value=old.value;}
    else if(old.mode==='band'){const [a,b]=shiftRange(old.start,old.end,slider.minValue-old.start,rules);slider.minValue=a;slider.maxValue=b;}
    else if(old.mode==='min')slider.minValue=Math.min(slider.maxValue,snapRangeValue(old.moved?slider.minValue:old.point,rules));
    else if(old.mode==='max')slider.maxValue=Math.max(slider.minValue,snapRangeValue(old.moved?slider.maxValue:old.point,rules));
    else slider.value=snapRangeValue(old.moved?slider.value:old.point,rules);
    if(slider.hasPointerCapture(old.id))slider.releasePointerCapture(old.id);emit('input');if(!canceled&&(slider.minValue!==old.start||slider.maxValue!==old.end||slider.value!==old.value))emit('change');
  };
  on('pointerup',event=>finish(event,false));on('pointercancel',event=>finish(event,true));on('lostpointercapture',event=>finish(event,true));
  on('keydown',event=>{if(!slider.range||!event.altKey||!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(event.key)||slider.disabled||slider.readonly)return;event.preventDefault();event.stopImmediatePropagation();const rtl=view.getComputedStyle(slider).direction==='rtl',increase=event.key==='ArrowUp'||event.key===(rtl?'ArrowLeft':'ArrowRight');const [a,b]=shiftRange(slider.minValue,slider.maxValue,(increase?1:-1)*(Number(slider.step)||1)*(event.shiftKey?10:1),{min:slider.min,max:slider.max,step:Number(slider.step)||1});slider.minValue=a;slider.maxValue=b;emit('input');emit('change');});
  return {destroy(){if(stopped)return;stopped=true;listeners.forEach(remove=>remove());if(drag){slider.minValue=drag.start;slider.maxValue=drag.end;slider.value=drag.value;if(slider.hasPointerCapture(drag.id))slider.releasePointerCapture(drag.id);drag=undefined;}clearPreview();}};
}
export function mountFileInput(source,{chooseLabel='Choose files',emptyLabel='No file selected'}={}){
  const doc=source.ownerDocument,wrapper=doc.createElement('span'),button=doc.createElement('button'),filename=doc.createElement('span');wrapper.className='tblu-file-control tblu-cluster';button.type='button';button.className='tblu-button';button.innerHTML=icon('Upload');button.append(doc.createTextNode(chooseLabel));filename.className='tblu-file-name tblu-muted';filename.setAttribute('aria-live','polite');
  const attrs=new Map(['class','tabindex','aria-hidden'].map(name=>[name,source.getAttribute(name)])),listeners=[],restores=[];
  const labels=[...(source.labels||[])];source.before(wrapper);wrapper.append(source,button,filename);source.classList.add('tblu-native-source');source.setAttribute('aria-hidden','true');source.tabIndex=-1;
  const on=(target,type,fn)=>{target.addEventListener(type,fn);listeners.push(()=>target.removeEventListener(type,fn));};
  function refresh(){const disabled=source.disabled||source.matches(':disabled');if(button.disabled!==disabled)button.disabled=disabled;const text=[...(source.files||[])].map(file=>file.name).join(', ')||emptyLabel;if(filename.textContent!==text)filename.textContent=text;}
  on(button,'click',event=>{event.preventDefault();source.click();});for(const label of labels)on(label,'click',event=>{if(event.target!==source)event.preventDefault();});on(source,'change',refresh);if(source.form)on(source.form,'reset',()=>doc.defaultView.queueMicrotask(refresh));for(const key of ['disabled','multiple'])restores.push(bridgeProperty(source,key,refresh));refresh();
  return {refresh,destroy(){listeners.forEach(remove=>remove());restores.forEach(restore=>restore());for(const [name,value]of attrs)value===null?source.removeAttribute(name):source.setAttribute(name,value);if(wrapper.contains(source))wrapper.replaceWith(source);else wrapper.remove();}};
}
/** Greedy masonry keeps DOM/focus order while filling the shortest visual column. */
export function mountCardLayout(host,{mode='masonry',minWidth=360,gap=24}={}){
  if(!['masonry','grid','stack'].includes(mode)||!Number.isFinite(minWidth)||minWidth<=0||!Number.isFinite(gap)||gap<0)throw new TypeError('Invalid card layout');
  const view=host.ownerDocument.defaultView,items=[...host.children],baseline=new Map(items.map(item=>[item,['grid-column','grid-row'].map(key=>[key,item.style.getPropertyValue(key),item.style.getPropertyPriority(key)])])),columnAttribute=host.getAttribute('data-tblu-card-columns');let current=mode,stopped=false,frame;
  const restore=item=>{for(const [key,value,priority]of baseline.get(item))value?item.style.setProperty(key,value,priority):item.style.removeProperty(key);};
  const restoreColumns=()=>columnAttribute===null?host.removeAttribute('data-tblu-card-columns'):host.setAttribute('data-tblu-card-columns',columnAttribute);
  function refresh(){if(stopped)return;host.dataset.tbluCardLayout=current;items.forEach(restore);if(current!=='masonry'){host.style.removeProperty('--tblu-card-columns');restoreColumns();return;}
    const count=Math.max(1,Math.min(3,items.filter(item=>!item.hidden).length,Math.floor((host.getBoundingClientRect().width+gap)/(minWidth+gap))));host.style.setProperty('--tblu-card-columns',count);host.style.setProperty('--tblu-card-gap',gap+'px');host.dataset.tbluCardColumns=String(count);
    if(count===1)return;
    // Read intrinsic sizes in one pass before placing any cards. Hover transforms
    // must not affect the resting size or the next card's starting position.
    const visible=items.filter(item=>!item.hidden);
    const sizes=visible.map(item=>Math.max(1,item.offsetHeight ?? Math.ceil(item.getBoundingClientRect().height)));
    const heights=Array(count).fill(0);
    visible.forEach((item,index)=>{
      const column=heights.indexOf(Math.min(...heights));
      item.style.setProperty('grid-column',String(column+1));
      item.style.setProperty('grid-row',(heights[column]+1)+' / span '+sizes[index]);
      heights[column]+=sizes[index]+Math.round(gap);
    });
  }
  const schedule=()=>{if(stopped||frame!==undefined)return;frame=view.requestAnimationFrame(()=>{frame=undefined;refresh();});};
  const resize=view.ResizeObserver?new view.ResizeObserver(schedule):null;resize?.observe(host);items.forEach(item=>resize?.observe(item));refresh();return {refresh,setMode(value){if(!['masonry','grid','stack'].includes(value))throw new TypeError('Invalid card layout');current=value;refresh();},destroy(){if(stopped)return;stopped=true;if(frame!==undefined)view.cancelAnimationFrame(frame);resize?.disconnect();items.forEach(restore);host.removeAttribute('data-tblu-card-layout');restoreColumns();host.style.removeProperty('--tblu-card-columns');host.style.removeProperty('--tblu-card-gap');}};
}
