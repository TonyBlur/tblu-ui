/** Keep modal drawer placement responsive, including while the drawer is open. */
export function mountResponsiveDrawer(drawer,{breakpoint=850}={}) {
  const query=drawer.ownerDocument.defaultView.matchMedia(`(max-width: ${breakpoint}px)`);
  const original=drawer.getAttribute('placement'),desktop=drawer.placement||'end';
  const update=()=>{drawer.placement=query.matches?'bottom':desktop;drawer.dataset.tbluDrawerMode=query.matches?'sheet':'side';};
  query.addEventListener('change',update);update();
  return {destroy(){query.removeEventListener('change',update);delete drawer.dataset.tbluDrawerMode;if(original===null)drawer.removeAttribute('placement');else drawer.setAttribute('placement',original);}};
}
