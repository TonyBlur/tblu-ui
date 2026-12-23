/** Add a draggable track to the same switch that handles click, keyboard and form submission. */
export function mountSwitchDrag(control) {
  const view = control.ownerDocument.defaultView;
  const listeners = [];
  let drag, suppressClickUntil = 0;
  function listen(type, handler) {
    control.addEventListener(type, handler, true);
    listeners.push(() => control.removeEventListener(type, handler, true));
  }
  function clear() {
    const pointer = drag?.id;
    drag = undefined;
    control.removeAttribute('data-tblu-switch-dragging');
    control.style.removeProperty('--tblu-switch-progress');
    if (pointer!==undefined&&control.hasPointerCapture(pointer))control.releasePointerCapture(pointer);
  }
  listen('pointerdown', event => {
    if (drag||control.disabled||event.button!==0) return;
    const track = event.composedPath().find(node=>node.getAttribute?.('part')==='control');
    if (!track) return;
    const bounds=track.getBoundingClientRect();
    if (!bounds.width) return;
    suppressClickUntil=0;
    drag={id:event.pointerId,start:event.clientX,bounds,rtl:view.getComputedStyle(control).direction==='rtl'};
  });
  function progress(event) {
    const fraction=(event.clientX-drag.bounds.left)/drag.bounds.width;
    return Math.max(0,Math.min(1,drag.rtl?1-fraction:fraction));
  }
  listen('pointermove', event => {
    if (drag?.id!==event.pointerId) return;
    if (control.disabled) {clear();return;}
    if (!drag.moved&&Math.abs(event.clientX-drag.start)<4)return;
    if (!drag.moved){
      drag.moved=true;
      control.setPointerCapture(event.pointerId);
      control.setAttribute('data-tblu-switch-dragging','');
    }
    control.style.setProperty('--tblu-switch-progress',String(progress(event)));
  });
  listen('pointerup', event => {
    if(drag?.id!==event.pointerId)return;
    const moved=drag.moved, next=progress(event)>=.5;
    clear();
    if(!moved)return;
    suppressClickUntil=view.performance.now()+250;
    if(!control.disabled&&next!==control.checked){
      control.focus({preventScroll:true});
      control.checked=next;
      for(const type of ['input','change'])control.dispatchEvent(new view.Event(type,{bubbles:true,composed:true}));
    }
  });
  listen('click', event => {
    if (!event.detail||!suppressClickUntil||view.performance.now()>suppressClickUntil)return;
    suppressClickUntil=0;
    event.preventDefault();
    event.stopImmediatePropagation();
  });
  for(const type of ['pointercancel','lostpointercapture','pointerleave'])listen(type,event=>{
    if(drag?.id===event.pointerId&&(type!=='pointerleave'||!drag.moved))clear();
  });
  return {destroy(){clear();for(const remove of listeners)remove();}};
}
