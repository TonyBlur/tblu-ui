import { mountAnchorPopup } from './anchor-popup.js';
import {icon} from './icons.js';
import { mountToastHost } from './toast-host';

const active = new Set(), tooltips = new WeakMap();
const toastHosts = new WeakMap();
const connectionTrees = new WeakMap(), connections = new WeakMap();
let nextId = 0;

function watchConnection(api, tree = api.element.getRootNode()) {
  let manager = connectionTrees.get(tree);
  if (!manager) {
    const doc=api.element.ownerDocument;
    manager={items:new Set()};
    manager.observer=new doc.defaultView.MutationObserver(()=>{
      for(const item of [...manager.items])if(!item.element.isConnected||(item.owner&&!item.owner.isConnected))item.destroy();else item.syncAccessibility?.();
    });
    manager.observer.observe(tree.nodeType===9?doc.documentElement:tree,{childList:true,subtree:true,attributes:true,attributeFilter:['aria-labelledby','aria-describedby']});
    connectionTrees.set(tree,manager);
  }
  manager.items.add(api);connections.set(api,{tree,manager});
}
function stopConnection(api) {
  const entry=connections.get(api);if(!entry)return;
  entry.manager.items.delete(api);connections.delete(api);
  if(!entry.manager.items.size){entry.manager.observer.disconnect();connectionTrees.delete(entry.tree);}
}

function context(options = {}) {
  const doc = options.document || (options.root?.nodeType === 9 ? options.root : options.root?.ownerDocument) || globalThis.document;
  if (!doc?.createElement || !doc.defaultView) throw new TypeError('Feedback requires a browser document');
  const root = options.root || doc.activeElement?.closest?.('.tblu-root') || doc;
  const container = root.nodeType === 9 || root === doc.documentElement ? doc.body : root;
  if (!container?.append) throw new TypeError('Feedback requires an Element or Document root');
  return {doc,view:doc.defaultView,root,container};
}
function report(target, error, source, onError) {
  const emit = failure => {
    const doc = target.nodeType === 9 ? target : target.ownerDocument;
    target.dispatchEvent(new doc.defaultView.CustomEvent('tblu-error',{bubbles:true,composed:true,detail:{error:failure,source}}));
  };
  if (onError) {
    try { Promise.resolve(onError(error)).catch(emit); return; } catch (handlerError) { error = handlerError; }
  }
  emit(error);
}
function callback(target, onClose, source, onError) {
  try { Promise.resolve(onClose?.()).catch(error=>report(target,error,source,onError)); }
  catch (error) { report(target,error,source,onError); }
}
function decoratedButton(doc, label, glyph, className = 'tblu-icon-button') {
  const button = doc.createElement('button');button.type='button';button.className=className;
  if(glyph==='X')button.dataset.tbluClose='true';
  button.setAttribute('aria-label',label);
  if (glyph) { const template=doc.createElement('template');template.innerHTML=icon(glyph);button.append(template.content); }
  else button.textContent=label;
  return button;
}
function transition(element, opening, previous) {
  const view=element.ownerDocument.defaultView,theme=element.closest('[data-tblu-motion]')||element.ownerDocument.documentElement;
  const current=view.getComputedStyle(element);
  const opacity=Number.parseFloat(current.opacity);
  const currentScale=current.scale||'none';
  previous?.cancel();
  if (theme.dataset.tbluMotion==='reduced'||view.matchMedia?.('(prefers-reduced-motion: reduce)').matches||!element.animate) return null;
  const style=view.getComputedStyle(theme),token=style.getPropertyValue(opening?'--tblu-motion-enter':'--tblu-motion-exit').trim(),amount=Number.parseFloat(token);
  const duration=Number.isFinite(amount)?amount*(token.endsWith('ms')?1:1000):opening?320:220;
  const liquid=theme.dataset.tbluMaterial==='liquid';
  const distance=liquid?Math.min(14,Number.parseFloat(style.getPropertyValue('--tblu-motion-distance'))||0):6;
  const resting={opacity:1,scale:'1',transform:'none'};
  const recessed={opacity:0,scale:liquid?'.94':'.95',transform:`translateY(${distance}px)`};
  const exit={opacity:Number.isFinite(opacity)?opacity:1,scale:currentScale==='none'?'1':currentScale,transform:current.transform||'none'};
  const fallbackEase=opening?'cubic-bezier(.22,1.18,.36,1)':'cubic-bezier(.23,1,.32,1)';
  return element.animate(opening?[recessed,resting]:[exit,recessed],{
    duration,
    easing:opening&&liquid?(style.getPropertyValue('--tblu-elastic').trim()||fallbackEase):fallbackEase,
  });
}
function finishAnimation(animation, target, source, onError) {
  return Promise.resolve(animation?.finished).catch(error=>{if(error?.name!=='AbortError')report(target,error,source,onError);});
}

/**
 * Open a native modal. Content must be a Node; ownHeader:false inserts it directly
 * for applications that already own a complete form/header/footer composition.
 * Action callbacks run synchronously on activation, may return a promise, and
 * close after success unless action.close is false. Failures keep the modal open.
 */
export function openDialog(options = {}) {
  const {title='',content,actions=[],ownHeader=true,initialFocus,closeLabel='Close',onClose,onError,width=640,closeOnEscape=true,closeOnBackdrop=false,backdropBlur=5}=options;
  if(!Number.isFinite(width)||width<240||width>1200||!Number.isFinite(backdropBlur)||backdropBlur<0||backdropBlur>24)throw new RangeError('Invalid dialog geometry');
  if (!content?.nodeType) throw new TypeError('Dialog content must be a Node');
  const {doc,root,container}=context(options),previousFocus=doc.activeElement;
  const element=doc.createElement('dialog');element.className='tblu-dialog';
  element.style?.setProperty('--tblu-dialog-width',width+'px');element.style?.setProperty('--tblu-dialog-backdrop-blur',backdropBlur+'px');
  element.dataset.tbluSurface='panel';element.dataset.tbluElevation='2';element.setAttribute('aria-label',String(title));
  const removers=[],buttons=[];
  let finished=false,closing,animation,busy=false,api;
  const listen=(target,type,handler)=>{target.addEventListener(type,handler);removers.push(()=>target.removeEventListener(type,handler));};
  const error=doc.createElement('p');error.className='tblu-dialog-error';error.setAttribute('role','alert');error.hidden=true;
  if(ownHeader){
    const header=doc.createElement('header');header.className='tblu-dialog-header';
    const heading=doc.createElement('h2');heading.id=`tblu-dialog-title-${++nextId}`;heading.textContent=String(title);
    element.setAttribute('aria-labelledby',heading.id);element.removeAttribute('aria-label');
    const dismiss=decoratedButton(doc,closeLabel,'X');dismiss.dataset.tbluSize='sm';
    listen(dismiss,'click',()=>close());header.append(heading,dismiss);
    const body=doc.createElement('div');body.className='tblu-dialog-body';body.append(content);element.append(header,body);
  }else element.append(content);
  if(actions.length){
    const footer=doc.createElement('footer');footer.className='tblu-dialog-footer';
    actions.forEach(action=>{
      const button=decoratedButton(doc,String(action.label??''),null,'tblu-button');
      if(action.variant)button.dataset.tbluVariant=action.variant;
      button.disabled=Boolean(action.disabled);buttons.push([button,button.disabled]);footer.append(button);
      listen(button,'click',async()=>{
        if(busy||finished||button.disabled)return;
        busy=true;error.hidden=true;buttons.forEach(([item])=>{item.disabled=true;});
        try{
          // Invoking before the first await preserves browser user activation.
          const result=action.onSelect?.({element,content,close,button});
          await result;if(!finished&&action.close!==false)await close();
        }catch(failure){
          if(!finished){error.textContent=failure?.message||String(failure);error.hidden=false;}
          report(root,failure,'dialog',onError);
        }finally{busy=false;buttons.forEach(([item,disabled])=>{item.disabled=disabled;});}
      });
    });
    element.append(error,footer);
  }
  function finalize({returnFocus=true,returnValue=''}={}){
    if(finished)return;finished=true;animation?.cancel();removers.forEach(remove=>remove());
    if(element.open)element.close(returnValue);element.remove();active.delete(api);stopConnection(api);
    const otherModal=[...active].reverse().find(item=>item.element?.ownerDocument===doc&&item.element?.localName==='dialog'&&item.element.open)?.element||doc.querySelector('dialog[open]');
    if(returnFocus&&previousFocus?.isConnected&&(!otherModal||otherModal.contains(previousFocus)))previousFocus.focus?.({preventScroll:true});
    callback(root,onClose,'dialog',onError);
  }
  function close({immediate=false,returnFocus=true,returnValue=''}={}){
    if(finished)return closing||Promise.resolve();
    if(closing){if(immediate)finalize({returnFocus,returnValue});return closing;}
    element.inert=true;
    if(immediate){finalize({returnFocus,returnValue});closing=Promise.resolve();return closing;}
    try{animation=transition(element,false,animation);}catch(failure){report(root,failure,'dialog',onError);}
    closing=finishAnimation(animation,root,'dialog',onError).then(()=>finalize({returnFocus,returnValue}));
    return closing;
  }
  listen(element,'cancel',event=>{event.preventDefault();if(closeOnEscape)close();});
  if(closeOnBackdrop)listen(element,'click',event=>{if(event.target!==element)return;const rect=element.getBoundingClientRect();if(event.clientX<rect.left||event.clientX>rect.right||event.clientY<rect.top||event.clientY>rect.bottom)close();});
  listen(element,'close',()=>finalize());
  api={element,root,close,destroy:()=>close({immediate:true})};element.hideDialog=close;
  active.add(api);container.append(element);
  try{
    element.showModal();
    const focus=typeof initialFocus==='function'?initialFocus(element):typeof initialFocus==='string'?element.querySelector(initialFocus):initialFocus;
    if(focus&&element.contains(focus))focus.focus?.({preventScroll:true});
    animation=transition(element,true);finishAnimation(animation,root,'dialog',onError);
  }catch(failure){finalize();report(root,failure,'dialog',onError);throw failure;}
  watchConnection(api);
  return api;
}
export const createDialog=openDialog;
/** Route transitions dismiss modal tasks without removing persistent tooltip bindings. */
export function dismissDialogs(root=globalThis.document){
  return Promise.all([...active].filter(item=>item.element.localName==='dialog'&&(root.nodeType===9?item.element.ownerDocument===root:root.contains(item.element))).map(item=>item.close({immediate:true,returnFocus:false})));
}

/** Show a notification through the same glass toaster used by React. */
export function showToast(options = {}) {
  const { message = '', variant = 'success', action, onClose, onError, closeLabel = 'Close' } = options;
  if (!['success', 'info', 'warning', 'danger', 'error'].includes(variant)) throw new TypeError('Unknown toast variant');
  const { doc, root } = context(options);
  const side=options.side??'bottom',align=options.align??'end';
  if(!['top','bottom'].includes(side)||!['start','center','end'].includes(align))throw new RangeError('Invalid toast position');
  let positions=toastHosts.get(doc);
  if(!positions){positions=new Map();toastHosts.set(doc,positions);}
  const key=side+'-'+align;
  if(!positions.has(key))positions.set(key,mountToastHost(doc,side,align));
  const host=positions.get(key);
  const requested = options.duration ?? (action ? 12000 : 4500);
  const duration = requested === 0 || requested === Infinity ? Infinity : Number.isFinite(requested) && requested > 0 ? requested : 4500;
  let controller;
  let finished = false;
  const finalize = () => {
    if (finished) return;
    finished = true;
    active.delete(controller);
    callback(root, onClose, 'toast', onError);
  };
  const id = host.toaster(String(message), {
    type: variant === 'danger' ? 'error' : variant,
    duration,
    data: { closeLabel },
    action: action && {
      label: String(action.label ?? ''),
      dismiss: false,
      async onAction() {
        const button = doc.activeElement;
        try {
          await action.onClick?.({ element: controller.element, close: controller.close, button });
          if (action.close !== false) controller.close();
        } catch (failure) { report(root, failure, 'toast', onError); }
      },
    },
    onDismiss: finalize,
  });
  const close = () => { host.toaster.dismiss(id); finalize(); return Promise.resolve(); };
  controller = {
    get element() { return doc.getElementById(id); },
    root, close, destroy: close,
  };
  active.add(controller);
  return controller;
}

/** Enhance one target with a native anchored tooltip, removing its OS title tooltip. */
export function attachTooltip(anchor,{text,placement='top',delay=400,hideDelay=0,onError}={}) {
  if(!anchor?.ownerDocument||!anchor.isConnected)throw new TypeError('Tooltip requires a connected anchor');
  const existing=tooltips.get(anchor);
  if(existing){if(text!==undefined)existing.setText(text);existing.element.placement=placement;existing.element.showDelay=Number.isFinite(delay)&&delay>=0?delay:400;existing.element.hideDelay=Number.isFinite(hideDelay)&&hideDelay>=0?hideDelay:0;return existing;}
  const doc=anchor.ownerDocument,view=doc.defaultView,tree=anchor.getRootNode(),root=anchor.closest('.tblu-root')||tree;
  const container=root.nodeType===9||root===doc.documentElement?doc.body:root;
  const title=anchor.getAttribute('title'),initialID=anchor.getAttribute('id');
  if(!anchor.id)anchor.id=`tblu-tooltip-anchor-${++nextId}`;
  const assignedID=anchor.id,element=doc.createElement('div');
  element.id=`tblu-tooltip-${++nextId}`;element.className='tblu-tooltip';
  element.setAttribute('role','tooltip');element.hidden=true;
  element.placement=placement;element.showDelay=Number.isFinite(delay)&&delay>=0?delay:400;element.hideDelay=Number.isFinite(hideDelay)&&hideDelay>=0?hideDelay:0;
  element.textContent=String(text??title??'');element.disabled=!element.textContent.trim();anchor.removeAttribute('title');
  const description=doc.createElement('span');description.id=element.id+'-description';description.hidden=true;description.textContent=element.textContent;
  const stripToken=(attribute,token)=>{const current=anchor.getAttribute(attribute),next=(current||'').split(/\s+/).filter(value=>value&&value!==token).join(' ');if(next!==current){if(next)anchor.setAttribute(attribute,next);else anchor.removeAttribute(attribute);}};
  const preserveName=()=>{stripToken('aria-labelledby',element.id);const values=(anchor.getAttribute('aria-describedby')||'').split(/\s+/).filter(Boolean);if(!values.includes(description.id)){values.push(description.id);anchor.setAttribute('aria-describedby',values.join(' '));}};
  let stopped=false,open=false,showTimer,hideTimer,positioner,api;
  const clearTimers=()=>{view?.clearTimeout?.(showTimer);view?.clearTimeout?.(hideTimer);showTimer=hideTimer=undefined;};
  const showNow=()=>{
    if(stopped||element.disabled||!anchor.isConnected)return;
    open=true;element.open=true;element.hidden=false;element.dataset.open='';
    positioner?.destroy();
    positioner=mountAnchorPopup(element,anchor,{placement:element.placement,distance:8,padding:12,flip:true,shift:true,autoSize:false});
  };
  const hideNow=()=>{
    clearTimers();open=false;element.open=false;element.hidden=true;delete element.dataset.open;
    positioner?.destroy();positioner=undefined;
  };
  const scheduleShow=()=>{clearTimers();if(stopped||element.disabled)return;const wait=element.showDelay;if(!wait)showNow();else showTimer=view?.setTimeout?.(showNow,wait);};
  const scheduleHide=()=>{clearTimers();if(!open)return;const wait=element.hideDelay;if(!wait)hideNow();else hideTimer=view?.setTimeout?.(hideNow,wait);};
  const onEscape=event=>{if(open&&event.key==='Escape')hideNow();};
  element.hide=()=>{hideNow();return Promise.resolve();};
  anchor.addEventListener?.('pointerenter',scheduleShow);
  anchor.addEventListener?.('pointerleave',scheduleHide);
  anchor.addEventListener?.('focus',scheduleShow);
  anchor.addEventListener?.('blur',scheduleHide);
  doc.addEventListener?.('keydown',onEscape);
  function destroy(){
    if(stopped)return;stopped=true;hideNow();stopConnection(api);
    anchor.removeEventListener?.('pointerenter',scheduleShow);
    anchor.removeEventListener?.('pointerleave',scheduleHide);
    anchor.removeEventListener?.('focus',scheduleShow);
    anchor.removeEventListener?.('blur',scheduleHide);
    doc.removeEventListener?.('keydown',onEscape);
    element.disabled=true;element.remove();description.remove();stripToken('aria-labelledby',element.id);stripToken('aria-describedby',description.id);
    if(title===null)anchor.removeAttribute('title');else anchor.setAttribute('title',title);
    if(anchor.id===assignedID&&initialID!==assignedID)initialID===null?anchor.removeAttribute('id'):anchor.setAttribute('id',initialID);
    if(tooltips.get(anchor)===api)tooltips.delete(anchor);active.delete(api);
  }
  api={element,root,owner:anchor,
    syncAccessibility:preserveName,
    setText(value){if(!stopped){element.textContent=String(value??'');description.textContent=element.textContent;element.disabled=!element.textContent.trim();if(element.disabled)hideNow();}},
    close(){if(stopped)return Promise.resolve();try{return Promise.resolve(element.hide()).catch(error=>report(anchor,error,'tooltip',onError));}catch(error){report(anchor,error,'tooltip',onError);return Promise.resolve();}},
    destroy,
  };
  container.append(description,element);preserveName();watchConnection(api,tree);active.add(api);tooltips.set(anchor,api);return api;
}

/** Teardown dialogs, toasts and tooltips owned by a mounted root. */
export function destroyFeedback(root = document) {
  const pending=[];
  for(const item of [...active]){
    const owner=item.owner||item.element;
    const contained=root.nodeType===9?(owner?.ownerDocument||(item.root.nodeType===9?item.root:item.root.ownerDocument))===root:item.root===root||root.contains(owner);
    if(contained)pending.push(item.destroy());
  }
  return Promise.all(pending);
}
