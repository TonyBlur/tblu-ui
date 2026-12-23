import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';

// Exercise the real controllers; only the DOM/portal boundary is replaced.
const source=(await fs.readFile(new URL('../src/dom/patterns-forms.js',import.meta.url),'utf8')).replace(/^import .*;\r?\n/gm,'');
const overlays=(await fs.readFile(new URL('../src/dom/overlays.js',import.meta.url),'utf8')).replace(/^import .*;\r?\n/gm,'');
const overlayURL=`data:text/javascript,${encodeURIComponent(overlays)}`;
const prefix=`import {stepQuantity,passwordIndicators,formatPhoneDigits} from ${JSON.stringify(new URL('../src/dom/form-values.mjs',import.meta.url).href)};
import {bridgeProperty,selectOptions,selectedValue} from ${JSON.stringify(new URL('../src/dom/control-helpers.mjs',import.meta.url).href)};
import {parseISODate,addDateDays,parseTime} from ${JSON.stringify(new URL('../src/dom/temporal-math.mjs',import.meta.url).href)};
import {nextTabTarget} from ${JSON.stringify(overlayURL)};
const icon=()=>'';
export const portals=[];
function createPopover(anchor,{content,onClose}){const doc=anchor.ownerDocument,popup=doc.createElement('div');popup.ready=doc.portalUpdate||Promise.resolve(true);popup.panel=doc.createElement('div');popup.panel.className='tblu-panel';popup.panel.append(content);popup.append(popup.panel);doc.body.append(popup);popup.hidePopover=({returnFocus}={})=>{popup.remove();if(returnFocus)anchor.focus();onClose?.();};portals.push(popup);return popup;}
`;
const {mountCombobox,mountTreeSelect,portals}=await import(`data:text/javascript,${encodeURIComponent(prefix+source)}`);
const selectSource=(await fs.readFile(new URL('../src/dom/select.js',import.meta.url),'utf8')).replace(/^import .*;\r?\n/gm,'');
const {mountSelect,portals:selectPortals}=await import(`data:text/javascript,${encodeURIComponent(prefix+selectSource)}`);

class Node {
  children=[];attributes=new Map();listeners=new Map();style={};dataset={};disabled=false;readOnly=false;selected=false;indeterminate=false;isConnected=true;
  constructor(doc,name='div'){this.ownerDocument=doc;this.localName=name;const classes=new Set();this.classList={add:(...names)=>names.forEach(name=>classes.add(name)),remove:(...names)=>names.forEach(name=>classes.delete(name)),contains:name=>classes.has(name)};Object.defineProperty(this,'className',{get:()=>[...classes].join(' '),set:value=>{classes.clear();String(value).split(/\s+/).filter(Boolean).forEach(name=>classes.add(name));}});}
  get value(){return this.currentValue??'';}set value(value){this.currentValue=String(value);}
  get textContent(){return (this.text||'')+this.children.map(child=>child.textContent).join('');}set textContent(value){this.text=String(value);this.replaceChildren();}
  get labels(){const label=this.closest('label');return label?[label]:[];}
  get validationMessage(){return this.customError||'';}get validity(){return {valid:!this.customError,customError:Boolean(this.customError)};}
  setCustomValidity(value){this.customError=String(value);}reportValidity(){return this.validity.valid;}
  setAttribute(key,value){this.attributes.set(key,String(value));}getAttribute(key){return this.attributes.get(key)??null;}removeAttribute(key){this.attributes.delete(key);}hasAttribute(key){return this.attributes.has(key);}
  toggleAttribute(key,value){const selected=value??!this.hasAttribute(key);selected?this.setAttribute(key,''):this.removeAttribute(key);return selected;}
  append(...nodes){for(const node of nodes){node.remove();this.children.push(node);node.parentElement=this;}}
  before(node){const parent=this.parentElement,index=parent.children.indexOf(this);node.remove();parent.children.splice(index,0,node);node.parentElement=parent;}
  after(node){const parent=this.parentElement,index=parent.children.indexOf(this);node.remove();parent.children.splice(index+1,0,node);node.parentElement=parent;}
  remove(){if(this.parentElement){this.parentElement.children.splice(this.parentElement.children.indexOf(this),1);this.parentElement=null;}}
  replaceChildren(...nodes){for(const child of [...this.children])child.remove();this.append(...nodes);}
  replaceWith(node){const parent=this.parentElement,index=parent.children.indexOf(this);node.remove();parent.children.splice(index,1,node);node.parentElement=parent;this.parentElement=null;}
  contains(node){return node===this||this.children.some(child=>child.contains(node));}
  matches(selector){if(selector.includes(','))return selector.split(',').some(part=>this.matches(part));if(selector===':disabled')return this.disabled;if(selector==='button:not(:disabled)')return this.localName==='button'&&!this.disabled;if(selector==='[role=option]:not(:disabled)')return this.getAttribute('role')==='option'&&!this.disabled;if(selector==='[role=option]')return this.getAttribute('role')==='option';if(selector==='[role=treeitem]')return this.getAttribute('role')==='treeitem';if(selector.startsWith('.'))return this.classList.contains(selector.slice(1));return this.localName===selector;}
  closest(selector){for(let node=this;node;node=node.parentElement)if(node.matches(selector))return node;return null;}
  querySelectorAll(selector){return this.children.flatMap(child=>[...(child.matches(selector)?[child]:[]),...child.querySelectorAll(selector)]);}
  querySelector(selector){return this.querySelectorAll(selector)[0]||null;}
  addEventListener(type,handler){const listeners=this.listeners.get(type)||new Set();listeners.add(handler);this.listeners.set(type,listeners);}
  removeEventListener(type,handler){this.listeners.get(type)?.delete(handler);}
  dispatchEvent(event){event.target??=this;for(const handler of this.listeners.get(event.type)||[])handler(event);if(event.bubbles&&!event.stopped)this.parentElement?.dispatchEvent(event);return true;}
  emit(type,options={}){const event={type,bubbles:true,preventDefault(){this.prevented=true;},stopPropagation(){this.stopped=true;},...options};this.dispatchEvent(event);return event;}
  focus(){if(this.ownerDocument.portalNotRendered&&this.closest('.tblu-panel'))return;this.ownerDocument.activeElement=this;}scrollIntoView(){}
  getBoundingClientRect(){return {width:240};}
  get listenerCount(){return [...this.listeners.values()].reduce((count,items)=>count+items.size,0);}
}
function documentBoundary(){const doc={createElement:name=>new Node(doc,name)};doc.defaultView={queueMicrotask,setTimeout,clearTimeout,Event:class{constructor(type,options){this.type=type;Object.assign(this,options);}},CustomEvent:class{constructor(type,options){this.type=type;Object.assign(this,options);}}};doc.body=doc.createElement('body');return doc;}
function comboBoundary({sourceError='',...options}={}){const doc=documentBoundary(),label=doc.createElement('label'),caption=doc.createElement('span'),source=doc.createElement('input'),form=doc.createElement('form');source.form=form;caption.textContent='Categories';source.name='categories';source.value=options.multiple?'["design"]':'design';source.setCustomValidity(sourceError);label.append(caption,source);form.append(label);doc.body.append(form);const api=mountCombobox(source,{options:[{value:'design',label:'Design'},{value:'research',label:'Research'},{value:'engineering',label:'Engineering'},{value:'archive',label:'Archive',disabled:true}],...options});return {doc,label,source,form,api,query:source.parentElement.querySelector('.tblu-combobox-query')};}

test('combobox ArrowUp starts at the final enabled option and wraps consistently',()=>{
  const {query,api}=comboBoundary({multiple:true});query.emit('focus');query.emit('keydown',{key:'ArrowUp'});
  const rows=portals.at(-1).querySelectorAll('button:not(:disabled)');assert.equal(query.getAttribute('aria-activedescendant'),rows.at(-1).id);
  query.emit('keydown',{key:'ArrowDown'});assert.equal(query.getAttribute('aria-activedescendant'),rows[0].id);api.destroy();
});

test('discarding a pending combobox query clears its transient validity without losing selected values',()=>{
  const {query,source,api}=comboBoundary({multiple:true});query.value='Uncommitted query';query.emit('input');assert.equal(source.validity.valid,false);
  query.emit('keydown',{key:'Tab'});assert.equal(query.value,'');assert.equal(source.value,'["design"]');assert.equal(source.validity.valid,true);
  query.value='Another pending query';query.emit('input');query.emit('keydown',{key:'Escape'});assert.equal(source.validity.valid,true);assert.equal(query.value,'');
  source.setCustomValidity('Host validation must remain');query.emit('keydown',{key:'Tab'});assert.equal(source.validationMessage,'Host validation must remain');api.destroy();
});

test('tree selection hydrates from IDs, mirrors programmatic/reset values and tears down bridges',async()=>{
  const doc=documentBoundary(),form=doc.createElement('form'),field=doc.createElement('input'),tree=doc.createElement('div'),branch=doc.createElement('div'),design=doc.createElement('div'),research=doc.createElement('div');
  tree.setAttribute('role','tree');for(const item of [branch,design,research])item.setAttribute('role','treeitem');
  field.form=form;field.value='["design"]';tree.selection='multiple';design.dataset.value='design';research.dataset.value='research';branch.append(design,research);tree.append(branch);form.append(tree,field);doc.body.append(form);const changes=[];
  const api=mountTreeSelect(tree,{field,onChange:value=>changes.push(value)});assert.equal(design.selected,true);assert.equal(research.selected,false);assert.equal(branch.indeterminate,true);assert.deepEqual(changes,[]);
  field.value='["design","research"]';assert.equal(research.selected,true);assert.equal(branch.selected,true);assert.equal(branch.indeterminate,false);assert.deepEqual(changes,[]);
  design.selected=false;tree.emit('tblu-selection-change',{detail:{selection:[research]}});assert.equal(field.value,'["research"]');assert.deepEqual(changes,[['research']]);
  field.currentValue='["design"]';form.emit('reset');await Promise.resolve();assert.equal(design.selected,true);assert.equal(research.selected,false);assert.deepEqual(changes,[['research']]);
  api.setValue(['research']);assert.equal(research.selected,true);assert.equal(design.selected,false);assert.deepEqual(api.value,['research']);assert.equal(Object.hasOwn(field,'value'),true);
  api.destroy();assert.equal(Object.hasOwn(field,'value'),false);assert.equal(tree.listenerCount+field.listenerCount+form.listenerCount,0);field.value='[]';assert.equal(research.selected,true);
});

test('combobox typing, commit, reset and teardown preserve host-owned validation errors',async()=>{
  const initial=comboBoundary({sourceError:'Host policy rejects this value'});initial.query.value='Research';initial.query.emit('input');assert.equal(initial.source.validationMessage,'Host policy rejects this value');initial.api.setValue('research',{emit:true});assert.equal(initial.source.validationMessage,'Host policy rejects this value');initial.api.destroy();assert.equal(initial.source.validationMessage,'Host policy rejects this value');
  const later=comboBoundary({multiple:true});later.query.value='Pending query';later.query.emit('input');later.source.setCustomValidity('New host policy');later.api.setValue(['research'],{emit:true});assert.equal(later.source.validationMessage,'New host policy');later.form.emit('reset');await Promise.resolve();assert.equal(later.source.validationMessage,'New host policy');later.api.destroy();assert.equal(later.source.validationMessage,'New host policy');
  const owned=comboBoundary();owned.query.value='Pending';owned.query.emit('input');assert.equal(owned.source.validity.customError,true);owned.api.destroy();assert.equal(owned.source.validity.valid,true,'teardown removes only adapter-owned typing validity');
});

class SelectNode extends Node {
  get options(){return this.children.filter(child=>child.localName==='option');}
  get selectedOptions(){return this.options.filter(option=>option.selected);}
  get value(){return this.selectedOptions[0]?.value||'';}set value(value){for(const option of this.options)option.selected=option.value===String(value);}
  get selectedIndex(){return this.options.findIndex(option=>option.selected);}set selectedIndex(value){this.options.forEach((option,index)=>option.selected=index===Number(value));}
  get required(){return this.hasAttribute('required');}set required(value){this.toggleAttribute('required',value);}
  get validity(){return {customError:Boolean(this.customError),valid:!this.customError&&(!this.required||Boolean(this.value))};}
  get validationMessage(){return this.customError||(!this.validity.valid?'Please select an item in the list.':'');}
}
function selectBoundary(){const doc=documentBoundary(),form=doc.createElement('form'),label=doc.createElement('label'),source=new SelectNode(doc,'select');source.form=form;source.required=true;source.setAttribute('aria-describedby','host-help');for(const [value,text]of [['','Choose a category'],['ready','Ready']]){const option=doc.createElement('option');option.value=value;option.textContent=text;source.append(option);}source.selectedIndex=0;label.append(source);form.append(label);doc.body.append(form);const api=mountSelect(source,{getLabel:()=> 'Category'}),trigger=api.element.querySelector('button'),error=label.querySelector('.tblu-control-error');return {doc,form,label,source,api,trigger,error};}

test('select invalid state survives refresh with a visible accessible message until corrected',()=>{
  const {source,api,trigger,error}=selectBoundary();const invalid=source.emit('invalid');assert.equal(invalid.prevented,true);assert.equal(trigger.getAttribute('aria-invalid'),'true');assert.equal(error.hidden,false);assert.equal(error.textContent,'Please select an item in the list.');assert.ok(trigger.getAttribute('aria-describedby').split(' ').includes(error.id));
  error.textContent='Translated validation message';api.refresh();api.refresh();assert.equal(error.textContent,'Translated validation message','unchanged source errors do not continually rewrite translated DOM');assert.equal(trigger.getAttribute('aria-invalid'),'true');
  source.value='ready';assert.equal(error.hidden,true);assert.equal(trigger.getAttribute('aria-invalid'),null);assert.equal(trigger.getAttribute('aria-describedby'),'host-help');api.destroy();assert.equal(source.getAttribute('aria-describedby'),'host-help');
});

test('select reset clears its reported state without changing authored validation and teardown removes its message',async()=>{
  const {source,api,trigger,error,form,label}=selectBoundary();source.value='ready';source.setCustomValidity('Host policy');source.setAttribute('aria-invalid','true');source.emit('invalid');assert.equal(error.textContent,'Host policy');source.setCustomValidity('Updated host policy');api.refresh();assert.equal(error.textContent,'Updated host policy');
  form.emit('reset');await Promise.resolve();assert.equal(error.hidden,true);assert.equal(trigger.getAttribute('aria-invalid'),'true');assert.equal(source.validationMessage,'Updated host policy');
  api.destroy();assert.equal(label.querySelector('.tblu-control-error'),null);assert.equal(source.validationMessage,'Updated host policy');assert.equal(source.getAttribute('aria-invalid'),'true');assert.equal(form.listenerCount+source.listenerCount,0);
});

test('open select invalidates stale options and restores focus without committing a new value',()=>{
  const {doc,source,api,trigger}=selectBoundary();let changes=0;source.addEventListener('change',()=>changes++);
  trigger.emit('click');let popup=selectPortals.at(-1);assert.equal(doc.activeElement.getAttribute('role'),'option');
  source.options[1].textContent='Renamed option';api.refresh();assert.equal(popup.parentElement,null);assert.equal(doc.activeElement,trigger);assert.equal(source.value,'');assert.equal(changes,0);
  trigger.emit('click');popup=selectPortals.at(-1);assert.equal(popup.querySelectorAll('[role=option]')[1].textContent,'Renamed option');
  source.multiple=true;api.refresh();assert.equal(popup.parentElement,null);
  trigger.emit('click');popup=selectPortals.at(-1);source.disabled=true;api.refresh();assert.equal(popup.parentElement,null);assert.equal(trigger.disabled,true);assert.equal(changes,0);api.destroy();
});

test('Home and End open at the requested edge while arrows retain the selected option',()=>{
  const {doc,source,api,trigger}=selectBoundary();source.value='ready';
  trigger.emit('keydown',{key:'Home'});assert.equal(doc.activeElement.textContent,'Choose a category');trigger.emit('click');
  source.value='';trigger.emit('keydown',{key:'End'});assert.equal(doc.activeElement.textContent,'Ready');trigger.emit('click');
  trigger.emit('keydown',{key:'ArrowDown'});assert.equal(doc.activeElement.textContent,'Choose a category');api.destroy();
});

test('select initial focus waits for portal rendering and never steals focus after dismissal',async()=>{
  const {doc,api,trigger}=selectBoundary();let ready;doc.portalNotRendered=true;doc.portalUpdate=new Promise(resolve=>ready=resolve);trigger.focus();trigger.emit('keydown',{key:'End'});
  assert.equal(doc.activeElement,trigger);doc.portalNotRendered=false;ready(true);await Promise.resolve();assert.equal(doc.activeElement.textContent,'Ready');trigger.emit('click');
  doc.portalNotRendered=true;doc.portalUpdate=new Promise(resolve=>ready=resolve);trigger.emit('click');trigger.emit('click');const outside=doc.createElement('button');doc.body.append(outside);outside.focus();doc.portalNotRendered=false;ready(true);await Promise.resolve();assert.equal(doc.activeElement,outside);api.destroy();
});
