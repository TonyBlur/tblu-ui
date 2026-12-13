import test from 'node:test';
import assert from 'node:assert/strict';
import {mountResponsiveSidebar} from '../next/src/dom/responsive-sidebar.js';

class Target {
  listeners=new Map();attributes=new Map();children=[];tabIndex=0;disabled=false;isConnected=true;
  style={values:new Map(),getPropertyValue(key){return this.values.get(key)?.[0]||'';},getPropertyPriority(key){return this.values.get(key)?.[1]||'';},setProperty(key,value,priority=''){this.values.set(key,[value,priority]);},removeProperty(key){this.values.delete(key);}};
  addEventListener(type,fn){if(!this.listeners.has(type))this.listeners.set(type,new Set());this.listeners.get(type).add(fn);}
  removeEventListener(type,fn){this.listeners.get(type)?.delete(fn);}
  emit(type,options={}){const event={target:this,preventDefault(){this.defaultPrevented=true;},...options};for(const fn of this.listeners.get(type)||[])fn(event);return event;}
  getAttribute(name){return this.attributes.get(name)??null;}setAttribute(name,value){this.attributes.set(name,String(value));}removeAttribute(name){this.attributes.delete(name);}
  get inert(){return this.attributes.has('inert');}set inert(value){value?this.setAttribute('inert',''):this.removeAttribute('inert');}
  get hidden(){return this.attributes.has('hidden');}set hidden(value){value?this.setAttribute('hidden',''):this.removeAttribute('hidden');}
  contains(node){return node===this||this.children.includes(node);}
  querySelectorAll(){return this.children;}
  closest(selector){if(selector==='a[href]')return this.link?this:null;return this.hidden||this.inert?this:null;}
  getClientRects(){return this.hidden?[]:[{}];}
  focus(){this.ownerDocument.activeElement=this;}
  scrollIntoView(){}
}
function fixture(narrow=true, desktop=false){
  const doc=new Target(),media=new Target();media.matches=narrow;doc.defaultView={matchMedia:()=>media};doc.body=new Target();doc.querySelector=()=>doc.modal||null;
  const make=()=>{const node=new Target();node.ownerDocument=doc;return node;};
  const sidebar=make(),trigger=make(),closeButton=make(),backdrop=make(),main=make(),skip=make(),current=make(),last=make();
  current.link=true;current.setAttribute('aria-current','page');sidebar.children=[closeButton,current,last];sidebar.setAttribute('role','complementary');trigger.setAttribute('aria-expanded','false');closeButton.hidden=true;backdrop.hidden=true;skip.inert=true;
  const desktopToggle=desktop?make():undefined;
  const changes=[];const api=mountResponsiveSidebar({sidebar,trigger,closeButton,backdrop,desktopToggle,background:[main,skip],onChange:value=>changes.push(value)});
  return {doc,media,sidebar,trigger,desktopToggle,closeButton,backdrop,main,skip,current,last,api,changes};
}
test('desktop modes cycle, restore hidden focus and preserve desktop state across the drawer breakpoint',()=>{
  const x=fixture(false,true);
  assert.equal(x.api.mode,'expanded');
  x.desktopToggle.emit('click');
  assert.equal(x.sidebar.getAttribute('data-tblu-sidebar-mode'),'icons');
  x.current.focus();
  x.api.setMode('collapsed');
  assert.equal(x.sidebar.inert,true);
  assert.equal(x.doc.activeElement,x.desktopToggle);
  x.media.matches=true;x.media.emit('change');x.trigger.emit('click');
  assert.equal(x.sidebar.getAttribute('data-tblu-sidebar-mode'),'expanded');
  assert.equal(x.sidebar.inert,false);
  x.media.matches=false;x.media.emit('change');
  assert.equal(x.sidebar.getAttribute('data-tblu-sidebar-mode'),'collapsed');
  assert.equal(x.sidebar.inert,true);
  x.desktopToggle.emit('click');
  assert.equal(x.sidebar.inert,false);
  assert.equal(x.api.mode,'expanded');
  x.api.destroy();
});
test('mobile navigation focuses the active page, blocks background and cycles Tab within the drawer',()=>{
  const x=fixture();assert.equal(x.sidebar.inert,true);x.trigger.emit('click');
  assert.equal(x.api.open,true);assert.equal(x.doc.activeElement,x.current);assert.equal(x.sidebar.getAttribute('aria-modal'),'true');assert.equal(x.main.inert,true);assert.equal(x.doc.body.style.getPropertyValue('overflow'),'hidden');
  x.last.focus();assert.equal(x.doc.emit('keydown',{key:'Tab'}).defaultPrevented,true);assert.equal(x.doc.activeElement,x.closeButton);
  x.closeButton.focus();x.doc.emit('keydown',{key:'Tab',shiftKey:true});assert.equal(x.doc.activeElement,x.last);
  x.doc.emit('keydown',{key:'Escape'});assert.equal(x.api.open,false);assert.equal(x.doc.activeElement,x.trigger);assert.equal(x.main.inert,false);assert.equal(x.skip.inert,true);assert.equal(x.sidebar.getAttribute('role'),'complementary');assert.equal(x.doc.body.style.getPropertyValue('overflow'),'');x.api.destroy();
});
test('nested dismissal, navigation and breakpoint changes preserve the correct focus scope',()=>{
  const x=fixture();x.api.setOpen(true);x.doc.emit('keydown',{key:'Escape',defaultPrevented:true});assert.equal(x.api.open,true);
  x.doc.modal={};x.doc.emit('keydown',{key:'Escape'});assert.equal(x.api.open,true);x.doc.modal=null;
  x.sidebar.emit('click',{target:x.current,ctrlKey:true});assert.equal(x.api.open,true);
  x.sidebar.emit('click',{target:x.current});assert.equal(x.api.open,false);
  x.api.setOpen(true);x.closeButton.focus();x.media.matches=false;x.media.emit('change');assert.equal(x.api.open,false);assert.equal(x.main.inert,false);assert.equal(x.sidebar.inert,false);assert.equal(x.doc.activeElement,x.current);assert.equal(x.trigger.hidden,true);
  x.api.setOpen(true);assert.equal(x.api.open,false);
  x.media.matches=true;x.media.emit('change');assert.equal(x.sidebar.inert,true);assert.equal(x.doc.activeElement,x.trigger);x.api.destroy();
});
test('teardown restores authored locks, attributes and listeners while an open drawer is removed',()=>{
  const x=fixture();x.doc.body.style.setProperty('overflow','clip','important');x.api.setOpen(true);x.api.destroy();x.api.destroy();
  assert.equal(x.doc.body.style.getPropertyValue('overflow'),'clip');assert.equal(x.doc.body.style.getPropertyPriority('overflow'),'important');assert.equal(x.main.inert,false);assert.equal(x.skip.inert,true);assert.equal(x.closeButton.hidden,true);assert.equal(x.sidebar.getAttribute('role'),'complementary');
  for(const target of [x.doc,x.media,x.sidebar,x.trigger,x.closeButton,x.backdrop])assert.equal([...target.listeners.values()].reduce((sum,set)=>sum+set.size,0),0);
  x.api.setOpen(true);assert.equal(x.main.inert,false);assert.equal(x.api.open,false);
});
