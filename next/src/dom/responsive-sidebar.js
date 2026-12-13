export const sidebarModes = Object.freeze(['expanded','icons','collapsed']);

/** Cycle desktop widths independently of the mobile modal drawer. */
export function mountResponsiveSidebar({sidebar,trigger,closeButton,backdrop,background=[],query='(max-width: 850px)',onChange,desktopToggle,desktopMode='expanded',onModeChange}={}) {
  if(!sidebar||!trigger||!closeButton||!backdrop)throw new TypeError('Sidebar, trigger, close button and backdrop are required');
  const doc=sidebar.ownerDocument,view=doc.defaultView,media=view.matchMedia(query),listeners=[];
  const attributes=new Map([sidebar,trigger,closeButton,backdrop,desktopToggle].filter(Boolean).map(node=>[node,new Map(['role','aria-modal','aria-expanded','hidden','inert','data-tblu-sidebar-mode'].map(name=>[name,node.getAttribute(name)]))]));
  let mode=sidebarModes.includes(desktopMode)?desktopMode:'expanded';
  let open=false,stopped=false,locked;
  const listen=(target,type,handler)=>{target.addEventListener(type,handler);listeners.push(()=>target.removeEventListener(type,handler));};
  const restore=(node,name,value)=>value===null?node.removeAttribute(name):node.setAttribute(name,value);
  const targets=()=>[...sidebar.querySelectorAll('a[href],button,input,select,textarea,[tabindex]')].filter(node=>node.tabIndex>=0&&!node.disabled&&!node.closest('[hidden],[inert]')&&node.getClientRects().length);
  function focusEntry(){const items=targets(),selected=items.find(node=>node.getAttribute('aria-current')==='page');(selected||items[0])?.focus({preventScroll:true});selected?.scrollIntoView?.({block:'nearest'});}
  function lock(){
    locked={background:background.map(node=>[node,node.inert]),overflow:doc.body.style.getPropertyValue('overflow'),priority:doc.body.style.getPropertyPriority('overflow')};
    for(const [node]of locked.background)node.inert=true;
    doc.body.style.setProperty('overflow','hidden');
  }
  function unlock(){
    if(!locked)return;
    for(const [node,inert]of locked.background)node.inert=inert;
    if(locked.overflow)doc.body.style.setProperty('overflow',locked.overflow,locked.priority);else doc.body.style.removeProperty('overflow');
    locked=undefined;
  }
  function render(){
    sidebar.inert=media.matches?!open:mode==='collapsed';
    if(desktopToggle){
      desktopToggle.hidden=media.matches;
      sidebar.setAttribute('data-tblu-sidebar-mode',media.matches?'expanded':mode);
    }
    trigger.hidden=!media.matches;closeButton.hidden=!media.matches;backdrop.hidden=!open;
    trigger.setAttribute('aria-expanded',String(open));
    if(open){sidebar.setAttribute('role','dialog');sidebar.setAttribute('aria-modal','true');}
    else for(const name of ['role','aria-modal'])restore(sidebar,name,attributes.get(sidebar).get(name));
    onChange?.(open,{narrow:media.matches,mode});
  }
  function setMode(next) {
    if(stopped||!desktopToggle||!sidebarModes.includes(next)||mode===next)return;
    const focusWasInside=sidebar.contains(doc.activeElement);
    mode=next;
    render();
    if(!media.matches&&mode==='collapsed'&&focusWasInside)desktopToggle.focus({preventScroll:true});
    onModeChange?.(mode);
  }
  function setOpen(value,{returnFocus=true}={}){
    if(stopped)return;const next=Boolean(value)&&media.matches;
    if(open===next){render();return;}
    open=next;if(open)lock();else unlock();render();
    if(open)focusEntry();else if(returnFocus&&media.matches)trigger.focus({preventScroll:true});
  }
  listen(trigger,'click',()=>setOpen(!open));listen(closeButton,'click',()=>setOpen(false));listen(backdrop,'click',()=>setOpen(false));
  if(desktopToggle)listen(desktopToggle,'click',()=>setMode(sidebarModes[(sidebarModes.indexOf(mode)+1)%sidebarModes.length]));
  listen(sidebar,'click',event=>{
    const link=event.target.closest?.('a[href]');
    if(open&&link&&sidebar.contains(link)&&!event.ctrlKey&&!event.metaKey&&!event.shiftKey&&(!link.target||link.target==='_self'))setOpen(false);
  });
  listen(doc,'keydown',event=>{
    if(!open||event.defaultPrevented||doc.querySelector('dialog[open]'))return;
    if(event.key==='Escape'){event.preventDefault();setOpen(false);}
    else if(event.key==='Tab'){
      const items=targets(),first=items[0],last=items.at(-1),current=doc.activeElement;
      if(!first)return;
      if(!sidebar.contains(current)||event.shiftKey&&current===first||!event.shiftKey&&current===last){event.preventDefault();(event.shiftKey?last:first).focus();}
    }
  });
  listen(media,'change',()=>{
    const focused=doc.activeElement;
    if(open)setOpen(false,{returnFocus:false});else render();
    if(media.matches&&(sidebar.contains(focused)||focused===desktopToggle))trigger.focus({preventScroll:true});
    else if(!media.matches&&(focused===trigger||focused===closeButton)){
      if(mode==='collapsed')desktopToggle?.focus({preventScroll:true});else focusEntry();
    }
  });
  render();
  return {get open(){return open;},get mode(){return mode;},setOpen,setMode,destroy(){if(stopped)return;stopped=true;open=false;unlock();listeners.forEach(remove=>remove());for(const [node,values]of attributes)for(const [name,value]of values)restore(node,name,value);onChange?.(false,{narrow:media.matches,mode});}};
}
