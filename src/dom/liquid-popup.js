const active = new WeakMap();

function cancel(panel) {
  const session = active.get(panel);
  if (!session) return;
  for (const animation of session.animations) animation.cancel();
  session.bridge?.remove();
  active.delete(panel);
}

/** A single panel stretches from its anchor, with a neck that thins and breaks. */
export function morphPopup(panel, anchor, placement, {opening, duration, liquid}) {
  const doc = panel.ownerDocument;
  const current = doc.defaultView.getComputedStyle(panel);
  const initial = {transform:current.transform, opacity:current.opacity};
  cancel(panel);
  if (!duration || !panel.animate) return;

  const from = anchor.getBoundingClientRect();
  const to = panel.getBoundingClientRect();
  if (!from.width || !from.height || !to.width || !to.height) return;
  const side = placement?.split('-')[0] || 'bottom';
  const horizontal = side === 'left' || side === 'right';
  const deltaX = from.left + from.width / 2 - to.left - to.width / 2;
  const deltaY = from.top + from.height / 2 - to.top - to.height / 2;
  const nearX = Math.max(-26, Math.min(26, deltaX));
  const nearY = Math.max(-26, Math.min(26, deltaY));
  const x = horizontal ? deltaX : nearX;
  const y = horizontal ? nearY : deltaY;
  const tight = liquid
    ? {transform:`translate(${x}px,${y}px) scale(${Math.max(.22,Math.min(1,from.width/to.width))},${Math.max(.12,Math.min(1,from.height/to.height))})`,opacity:.1}
    : {transform:`translate(${nearX*.22}px,${nearY*.22}px) scale(.94)`,opacity:0};
  const rest = {transform:'none',opacity:1};
  const frames = opening && liquid
    ? [tight,{transform:'scale(1.015,1.025)',opacity:1,offset:.76},rest]
    : opening ? [tight,rest] : [initial,tight];
  const easing = liquid ? 'cubic-bezier(.19,1,.3,1)' : opening ? 'cubic-bezier(.22,1.18,.36,1)' : 'cubic-bezier(.23,1,.32,1)';
  const animations = [panel.animate(frames,{duration,easing,fill:'both'})];
  let bridge;
  if (liquid && !horizontal) {
    const gap = side==='top' ? from.top-to.bottom : to.top-from.bottom;
    if (gap>0&&gap<32) {
      bridge=doc.createElement('span');
      bridge.className='tblu-liquid-neck';
      bridge.setAttribute('aria-hidden','true');
      const width=Math.min(72,from.width*.7);
      const position=Math.max(width*.5,Math.min(to.width-width*.5,from.left+from.width/2-to.left));
      bridge.style.cssText=`width:${width}px;height:${gap+8}px;left:${position-width/2}px;${side==='top'?'top':'bottom'}:calc(100% - 4px)`;
      // The neck sits outside the transformed panel, in the popup's positioning box.
      panel.parentElement.append(bridge);
      const full={opacity:1,scale:'1 1'},pinched={opacity:0,scale:'.12 1'};
      animations.push(bridge.animate(opening?[full,pinched]:[pinched,full],{duration:duration*.58,fill:'both',easing:'ease-in-out'}));
    }
  }
  if (opening && liquid) {
    for (const [index,item] of [...panel.querySelectorAll('[role=option],[role=menuitem]')].slice(0,8).entries()) {
      animations.push(item.animate([{opacity:0,translate:'0 5px'},{opacity:1,translate:'none'}],{
        duration:duration*.55,delay:duration*(.18+index*.035),fill:'backwards',easing:'ease-out',
      }));
    }
  }
  const session={animations,bridge};
  active.set(panel,session);
  return Promise.allSettled(animations.map(animation=>animation.finished)).then(()=>{
    if(active.get(panel)===session)cancel(panel);
  });
}

export function stopPopupMotion(panel) { cancel(panel); }
