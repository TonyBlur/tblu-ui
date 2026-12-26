import {bridgeProperty} from './control-helpers.mjs';

export function snapRangeValue(value,{min=0,max=100,step=1}={}){
  if(![value,min,max].every(Number.isFinite)||min>max||step!=='any'&&(!Number.isFinite(step)||step<=0))throw new RangeError('Invalid range bounds');
  const bounded=Math.max(min,Math.min(max,value));if(step==='any')return bounded;
  const last=Math.floor((max-min)/step+1e-9),index=Math.max(0,Math.min(last,Math.round((bounded-min)/step)));
  return Number((min+index*step).toFixed(12));
}

/** Continuous visual drag; native form value remains on its valid step grid. */
export function mountContinuousRange(source){
  const doc=source.ownerDocument,view=doc.defaultView,wrapper=doc.createElement('span'),rail=doc.createElement('span'),fill=doc.createElement('span'),thumb=doc.createElement('span');
  wrapper.className='tblu-range-shell';rail.className='tblu-range-rail';fill.className='tblu-range-fill';thumb.className='tblu-range-thumb';
  for(const node of [rail,fill,thumb])node.setAttribute('aria-hidden','true');rail.append(fill);source.before(wrapper);wrapper.append(source,rail,thumb);
  let drag,stopped=false;const listeners=[],restores=[];
  const on=(target,type,handler,options)=>{target.addEventListener(type,handler,options);listeners.push(()=>target.removeEventListener(type,handler,options));};
  const rules=()=>{const lower=Number.parseFloat(source.min),upper=Number.parseFloat(source.max),min=Number.isFinite(lower)?lower:0,max=Math.max(min,Number.isFinite(upper)?upper:100);return{min,max,step:source.step==='any'?'any':Number(source.step)>0?Number(source.step):1};};
  const emit=type=>source.dispatchEvent(new view.Event(type,{bubbles:true,composed:true}));
  const position=value=>{const {min,max}=rules(),fraction=max<=min?0:Math.max(0,Math.min(1,(value-min)/(max-min)));wrapper.style.setProperty('--tblu-range-position',String(fraction));};
  function refresh(){if(stopped)return;const nextDisabled=String(source.disabled||source.matches(':disabled'));if(wrapper.dataset.disabled!==nextDisabled)wrapper.dataset.disabled=nextDisabled;if(!drag)position(Number(source.value));}
  const assign=value=>{const next=String(snapRangeValue(value,rules()));if(source.value!==next){source.value=next;emit('input');}};
  on(wrapper,'pointerdown',event=>{if(event.button!==0||source.disabled||source.matches(':disabled')||source.readOnly)return;
    const rect=wrapper.getBoundingClientRect(),{min,max}=rules(),start=Number(source.value),rtl=view.getComputedStyle(wrapper).direction==='rtl';
    drag={id:event.pointerId,x:event.clientX,start,width:Math.max(1,rect.width-14),left:rect.left+7,min,max,rtl,moved:false};wrapper.dataset.dragging='true';wrapper.setPointerCapture(event.pointerId);source.focus({preventScroll:true});event.preventDefault();
  });
  on(wrapper,'pointermove',event=>{if(!drag||drag.id!==event.pointerId)return;if(source.disabled||source.matches(':disabled')||source.readOnly){finish(event,true);return;}event.preventDefault();const dx=(event.clientX-drag.x)*(drag.rtl?-1:1);if(Math.abs(dx)>1)drag.moved=true;
    const raw=Math.max(drag.min,Math.min(drag.max,drag.start+dx/drag.width*(drag.max-drag.min)));position(raw);assign(raw);
  });
  const finish=(event,canceled)=>{if(!drag||drag.id!==event.pointerId)return;wrapper.getBoundingClientRect();const old=drag;drag=undefined;delete wrapper.dataset.dragging;
    if(canceled){source.value=String(old.start);emit('input');}else if(!old.moved){const fraction=Math.max(0,Math.min(1,(event.clientX-old.left)/old.width));assign(old.min+(old.rtl?1-fraction:fraction)*(old.max-old.min));}
    position(Number(source.value));if(wrapper.hasPointerCapture(old.id))wrapper.releasePointerCapture(old.id);if(!canceled&&Number(source.value)!==old.start)emit('change');
  };
  on(wrapper,'pointerup',event=>finish(event,false));on(wrapper,'pointercancel',event=>finish(event,true));on(wrapper,'lostpointercapture',event=>finish(event,true));on(source,'input',refresh);on(source,'change',refresh);
  for(const key of ['value','min','max','step','disabled'])restores.push(bridgeProperty(source,key,refresh));refresh();
  return {refresh,destroy(){if(stopped)return;stopped=true;if(drag){source.value=String(drag.start);if(wrapper.hasPointerCapture(drag.id))wrapper.releasePointerCapture(drag.id);drag=undefined;}listeners.forEach(remove=>remove());restores.forEach(restore=>restore());if(wrapper.contains(source))wrapper.replaceWith(source);else wrapper.remove();}};
}
