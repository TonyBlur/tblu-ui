import {test} from 'node:test';
import assert from 'node:assert/strict';
import {shiftRange,mountRangeBand,mountCardLayout} from '../next/src/dom/interaction-controls.js';
import {breadcrumbParts,mountViewSwitch} from '../next/src/dom/patterns-shell.js';
test('range band movement preserves its span while clamping and respecting steps',()=>{
  assert.deepEqual(shiftRange(20,80,10),[30,90]);assert.deepEqual(shiftRange(20,80,99),[40,100]);assert.deepEqual(shiftRange(20,80,-99),[0,60]);
  assert.deepEqual(shiftRange(.2,.6,.15,{min:0,max:1,step:.1}),[.3,.7]);assert.throws(()=>shiftRange(80,20,2));
  assert.deepEqual(shiftRange(2,6,100,{min:0,max:9,step:2}),[4,8],'an off-grid maximum must not produce off-grid endpoints');
});
test('breadcrumb overflow contains exactly the ancestors hidden from the path',()=>{
  const entries=['root','a','b','c','leaf'];const parts=breadcrumbParts(entries,3);assert.deepEqual(parts.visible,['root','c','leaf']);assert.deepEqual(parts.hidden,['a','b']);assert.equal(parts.hidden.some(item=>parts.visible.includes(item)),false);assert.deepEqual(breadcrumbParts(entries,5).hidden,[]);
});

test('view switching stays exclusive, emits one change, and supports directional keys',()=>{
  let direction='ltr';const doc={defaultView:{getComputedStyle:()=>({direction})},createElement(tag){return {ownerDocument:doc,localName:tag,children:[],dataset:{},attrs:new Map(),style:{setProperty(){}},setAttribute(name,value){this.attrs.set(name,value);},getAttribute(name){return this.attrs.get(name);},append(...nodes){for(const node of nodes){node.parent=this;this.children.push(node);}},remove(){if(this.parent)this.parent.children=this.parent.children.filter(child=>child!==this);},focus(){doc.activeElement=this;}};}};
  const host=doc.createElement('div'),changes=[],view=mountViewSwitch(host,{onChange:value=>changes.push(value)}),[grid,list]=view.element.children.slice(1);
  assert.equal(grid.getAttribute('aria-pressed'),'true');assert.equal(list.getAttribute('aria-pressed'),'false');
  list.onclick();list.onclick();assert.equal(view.value,'list');assert.deepEqual(changes,['list']);assert.equal(grid.getAttribute('aria-pressed'),'false');
  view.element.onkeydown({key:'ArrowLeft',preventDefault(){}});assert.equal(view.value,'grid');assert.equal(doc.activeElement,grid);
  direction='rtl';view.element.onkeydown({key:'ArrowLeft',preventDefault(){}});assert.equal(view.value,'list');assert.equal(doc.activeElement,list);
  assert.throws(()=>view.setValue('invalid'));view.destroy();assert.equal(host.children.length,0);
  assert.throws(()=>mountViewSwitch(host,{value:'invalid'}));assert.equal(host.children.length,0);
});

test('range thumbs and the selected interval drag continuously, then snap without changing span',()=>{
  const handlers=new Map(),events=[],capture=new Set(),styles=new Map(),track={getBoundingClientRect:()=>({left:0,top:0,width:100,height:10})};
  const slider={style:{setProperty:(key,value)=>styles.set(key,value),removeProperty:key=>styles.delete(key)},ownerDocument:{defaultView:{Event:class{constructor(type){this.type=type;}},getComputedStyle:()=>({direction:'ltr'})}},range:true,min:0,max:100,minValue:20,maxValue:60,value:0,step:10,orientation:'horizontal',dataset:{},shadowRoot:{querySelector:selector=>selector==='[part~=track]'?track:{focus(){}}},addEventListener(type,fn){handlers.set(type,fn);},removeEventListener(type){handlers.delete(type);},dispatchEvent(event){events.push(event.type);},setPointerCapture:id=>capture.add(id),hasPointerCapture:id=>capture.has(id),releasePointerCapture:id=>capture.delete(id)};
  const part=name=>({getAttribute:()=>name,focus(){}}),send=(type,x,target)=>handlers.get(type)?.({type,pointerId:1,button:0,clientX:x,clientY:0,preventDefault(){},stopImmediatePropagation(){},composedPath:()=>[part(target||'thumb thumb-min'),slider]});
  const api=mountRangeBand(slider);send('pointerdown',20);assert.equal(slider.minValue,20);send('pointermove',25.5);assert.equal(slider.minValue,30);assert.equal(styles.get("--tblu-range-min-position"),"25.5%");send('pointerup',25.5);assert.equal(slider.minValue,30);assert.equal(slider.step,10);
  slider.minValue=20;send('pointerdown',40,'indicator');send('pointermove',55.3,'indicator');assert.ok(Math.abs(slider.maxValue-slider.minValue-40)<1e-9);send('pointerup',55.3,'indicator');assert.deepEqual([slider.minValue,slider.maxValue],[40,80]);
  send('pointerdown',40);send('pointermove',50);send('pointercancel',50);assert.deepEqual([slider.minValue,slider.maxValue],[40,80]);assert.equal(slider.step,10);assert.equal(events.filter(type=>type==='change').length,2);
  api.destroy();assert.equal(handlers.size,0);assert.equal(capture.size,0);
});

test('pointer dragging focuses the keyboard anchor for single sliders and either range thumb',()=>{
  const handlers=new Map(),focus=[],capture=new Set();
  const part=(name,focusable=true)=>({getAttribute:()=>name,focus(){if(focusable)focus.push(name);},getBoundingClientRect:()=>({left:0,top:0,width:100,height:10})});
  const track=part('track',false),single=part('slider'),visual=part('thumb',false),min=part('thumb thumb-min'),max=part('thumb thumb-max');
  const parts=new Map([['[part~=track]',track],['[part~=slider]',single],['[part~=thumb-min]',min],['[part~=thumb-max]',max]]);
  const slider={ownerDocument:{defaultView:{Event:class{constructor(type){this.type=type;}},getComputedStyle:()=>({direction:'ltr'})}},style:{setProperty(){},removeProperty(){}},dataset:{},range:false,min:0,max:100,minValue:20,maxValue:60,value:50,step:1,shadowRoot:{querySelector:selector=>parts.get(selector)},addEventListener(type,fn){handlers.set(type,fn);},removeEventListener(type){handlers.delete(type);},dispatchEvent(){},setPointerCapture:id=>capture.add(id),hasPointerCapture:id=>capture.has(id),releasePointerCapture:id=>capture.delete(id)};
  const send=(target,x=50)=>handlers.get('pointerdown')({pointerId:1,button:0,clientX:x,clientY:0,preventDefault(){},stopImmediatePropagation(){},composedPath:()=>[target,slider]});
  const api=mountRangeBand(slider);send(visual);assert.equal(focus.at(-1),'slider','single-slider thumb is decorative; the slider container accepts keyboard focus');
  slider.range=true;send(max,60);assert.equal(focus.at(-1),'thumb thumb-max');send(track,90);assert.equal(focus.at(-1),'thumb thumb-max','track interaction focuses the chosen endpoint');
  send(track,10);assert.equal(focus.at(-1),'thumb thumb-min');api.destroy();
});

test('whole-interval Alt arrow keys follow RTL horizontal direction and preserve vertical increase',()=>{
  const handlers=new Map();let direction='rtl';
  const slider={ownerDocument:{defaultView:{Event:class{constructor(type){this.type=type;}},getComputedStyle:()=>({direction})}},style:{removeProperty(){}},dataset:{},range:true,min:0,max:100,minValue:20,maxValue:60,value:0,step:10,addEventListener(type,fn){handlers.set(type,fn);},removeEventListener(type){handlers.delete(type);},dispatchEvent(){}};
  const api=mountRangeBand(slider),key=value=>handlers.get('keydown')({key:value,altKey:true,preventDefault(){},stopImmediatePropagation(){}});
  key('ArrowLeft');assert.deepEqual([slider.minValue,slider.maxValue],[30,70]);key('ArrowRight');assert.deepEqual([slider.minValue,slider.maxValue],[20,60]);key('ArrowUp');assert.deepEqual([slider.minValue,slider.maxValue],[30,70]);
  direction='ltr';key('ArrowLeft');assert.deepEqual([slider.minValue,slider.maxValue],[20,60]);api.destroy();
});

test('masonry fills the shortest column and reflows after a card changes height',()=>{
  const style=()=>{const values=new Map();return{getPropertyValue:key=>values.get(key)||'',getPropertyPriority:()=>'',setProperty:(key,value)=>values.set(key,value),removeProperty:key=>values.delete(key)};};
  const items=[500,100,200,100].map(height=>({height,style:style(),getBoundingClientRect(){return{height:this.height};}}));let resize;const frames=[];
  const host={children:items,dataset:{},style:style(),ownerDocument:{defaultView:{ResizeObserver:class{constructor(fn){resize=fn;}observe(){}disconnect(){}},requestAnimationFrame:fn=>{frames.push(fn);return frames.length;},cancelAnimationFrame(){}}},getBoundingClientRect:()=>({width:780}),getAttribute:()=>null,setAttribute(){},removeAttribute(){}};
  const api=mountCardLayout(host);assert.deepEqual(items.map(item=>item.style.getPropertyValue('grid-column')),['1','2','2','2']);assert.match(items[2].style.getPropertyValue('grid-row'),/^125 /);
  items[1].height=600;resize();frames.shift()();assert.equal(items[2].style.getPropertyValue('grid-column'),'1');assert.equal(host.children,items,'visual layout never reparents focused content');api.destroy();assert.equal(items[0].style.getPropertyValue('grid-row'),'');
});

test('single-column masonry uses natural flow across height, width and layout mode changes',()=>{
  const style=()=>{const values=new Map();return{getPropertyValue:key=>values.get(key)||'',getPropertyPriority:()=>'',setProperty:(key,value)=>values.set(key,String(value)),removeProperty:key=>values.delete(key)};};
  let width=390,reads=0,resize;const frames=[],attributes=new Map([['data-tblu-card-columns','authored']]),key=name=>'data-'+String(name).replace(/[A-Z]/g,value=>'-'+value.toLowerCase());
  const items=[663,200].map(height=>({height,style:style(),getBoundingClientRect(){reads++;return{height:this.height};}}));
  const host={children:items,dataset:new Proxy({},{get:(_,name)=>attributes.get(key(name)),set:(_,name,value)=>{attributes.set(key(name),String(value));return true;}}),style:style(),ownerDocument:{defaultView:{ResizeObserver:class{constructor(fn){resize=fn;}observe(){}disconnect(){}},requestAnimationFrame:fn=>{frames.push(fn);return frames.length;},cancelAnimationFrame(){}}},getBoundingClientRect:()=>({width}),getAttribute:name=>attributes.get(name)??null,setAttribute:(name,value)=>attributes.set(name,String(value)),removeAttribute:name=>attributes.delete(name)};
  const api=mountCardLayout(host);assert.equal(host.dataset.tbluCardColumns,'1');assert.equal(reads,0,'one-column height changes must not depend on measurement callbacks');assert.equal(host.style.getPropertyValue('--tblu-card-gap'),'24px');
  items[0].height=800;assert.deepEqual(items.map(item=>item.style.getPropertyValue('grid-row')),['','']);
  width=780;resize();frames.shift()();assert.equal(host.dataset.tbluCardColumns,'2');assert.ok(items.every(item=>item.style.getPropertyValue('grid-row')));
  width=390;api.refresh();assert.equal(host.dataset.tbluCardColumns,'1');assert.deepEqual(items.map(item=>item.style.getPropertyValue('grid-row')),['','']);
  api.setMode('grid');assert.equal(host.dataset.tbluCardColumns,'authored');assert.equal(host.style.getPropertyValue('--tblu-card-columns'),'');api.setMode('stack');assert.equal(host.dataset.tbluCardColumns,'authored');
  api.setMode('masonry');assert.equal(host.dataset.tbluCardColumns,'1');api.destroy();assert.equal(host.dataset.tbluCardColumns,'authored');assert.equal(host.style.getPropertyValue('--tblu-card-gap'),'');
});
