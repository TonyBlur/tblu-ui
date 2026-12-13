import test from 'node:test';
import assert from 'node:assert/strict';
import {snapRangeValue,mountContinuousRange} from '../next/src/dom/continuous-range.js';

test('snapping honors a min-based grid, fractional steps, any and an off-grid maximum',()=>{
  assert.equal(snapRangeValue(5.4,{min:1,max:10,step:2}),5);
  assert.equal(snapRangeValue(10,{min:1,max:10,step:2}),9);
  assert.equal(snapRangeValue(.31,{min:.1,max:1,step:.2}),.3);
  assert.equal(snapRangeValue(.315,{min:0,max:1,step:'any'}),.315);
  assert.equal(snapRangeValue(-9,{min:0,max:10,step:2}),0);
  assert.throws(()=>snapRangeValue(1,{min:2,max:1}));
});

class Node{
  children=[];dataset={};attributes=new Map();listeners=new Map();captured=new Set();
  constructor(doc){this.ownerDocument=doc;const values=new Map();this.style={setProperty:(k,v)=>values.set(k,v),getPropertyValue:k=>values.get(k)||''};}
  append(...items){for(const item of items){item.remove();item.parent=this;this.children.push(item);}}
  before(item){item.remove();const index=this.parent.children.indexOf(this);item.parent=this.parent;this.parent.children.splice(index,0,item);}
  replaceWith(item){this.before(item);this.remove();}
  remove(){if(this.parent){this.parent.children.splice(this.parent.children.indexOf(this),1);this.parent=null;}}
  contains(node){return node===this||this.children.some(child=>child.contains(node));}
  setAttribute(k,v){this.attributes.set(k,String(v));}
  addEventListener(k,fn){if(!this.listeners.has(k))this.listeners.set(k,new Set());this.listeners.get(k).add(fn);}
  removeEventListener(k,fn){this.listeners.get(k)?.delete(fn);}
  dispatchEvent(event){for(const fn of this.listeners.get(event.type)||[])fn(event);}
  fire(type,props={}){this.dispatchEvent({type,button:0,pointerId:1,clientX:47,preventDefault(){},...props});}
  setPointerCapture(id){this.captured.add(id);}hasPointerCapture(id){return this.captured.has(id);}releasePointerCapture(id){this.captured.delete(id);}
  getBoundingClientRect(){return{left:0,width:114};}
  matches(){return this.disabled;}
  focus(){this.ownerDocument.activeElement=this;}
}
class Input extends Node {min='0';max='10';step='2';disabled=false;readOnly=false;_value='4';get value(){return this._value;}set value(value){this._value=String(value);}}
function fixture(){const doc={defaultView:{Event:class{constructor(type){this.type=type;}},getComputedStyle:()=>({direction:'ltr'})}};doc.createElement=()=>new Node(doc);const parent=new Node(doc),input=new Input(doc);parent.append(input);const events=[];input.addEventListener('input',()=>events.push('input'));input.addEventListener('change',()=>events.push('change'));const api=mountContinuousRange(input);return{doc,parent,input,api,wrapper:input.parent,events};}

test('dragging is relative, previews continuously, commits valid values and restores on cancel',()=>{
  const {parent,input,api,wrapper,events}=fixture();
  wrapper.fire('pointerdown');assert.equal(input.value,'4','pressing never jumps the value');
  wrapper.fire('pointermove',{clientX:62});assert.equal(input.value,'6');assert.equal(wrapper.style.getPropertyValue('--tblu-range-position'),'0.55');
  wrapper.fire('pointerup',{clientX:62});assert.equal(wrapper.style.getPropertyValue('--tblu-range-position'),'0.6');assert.deepEqual(events,['input','change']);
  wrapper.fire('pointerdown',{clientX:67});wrapper.fire('pointermove',{clientX:97});wrapper.fire('pointercancel',{clientX:97});assert.equal(input.value,'6');assert.equal(events.filter(type=>type==='change').length,1);
  input.value='2';assert.equal(wrapper.style.getPropertyValue('--tblu-range-position'),'0.2');input.disabled=true;wrapper.fire('pointerdown');assert.equal(wrapper.dataset.dragging,undefined);
  api.destroy();assert.equal(input.parent,parent);assert.equal(Object.hasOwn(input,'value'),false);assert.equal(wrapper.captured.size,0);
});
