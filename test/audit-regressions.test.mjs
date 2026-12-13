import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {validateWizardStep} from '../next/src/dom/patterns-workflow.js';
import {mountManagedEngine,validateGridData,gridSearchPredicate} from '../next/src/dom/engines.js';

test('wizard only validates fields reachable at the current step',()=>{
 const values={name:'Example',email:'',accept:false};
 assert.equal(validateWizardStep(values,0),null);
 assert.equal(validateWizardStep(values,1).field,'email');
 assert.equal(validateWizardStep({...values,email:'qa@example.com'},1),null);
 assert.equal(validateWizardStep({...values,email:'qa@example.com'},2).field,'accept');
 assert.equal(validateWizardStep({...values,email:'qa@example.com',accept:true},2),null);
 assert.throws(()=>validateWizardStep(values,3));
});
test('optional styles cannot reorder material and component layers',()=>{
 const first=fs.readFileSync(new URL('../next/src/dom/engines.css',import.meta.url),'utf8').split('\n')[0].trim();
 assert.equal(first,'@layer app, tblu.tokens, tblu.base, tblu.material, tblu.components;');
});
function fixture(){const doc={defaultView:{},createElement(){return {className:'',isConnected:true,remove(){this.isConnected=false;}};}};const host={ownerDocument:doc,isConnected:true,append(node){this.child=node;}};return host;}
test('late engine creation after abort is destroyed exactly once',async()=>{
 const host=fixture(),abort=new AbortController();let finish,calls=0;
 const pending=mountManagedEngine(host,{signal:abort.signal},()=>new Promise(resolve=>finish=resolve));
 abort.abort();finish({destroy(){calls++;}});await assert.rejects(pending,{name:'AbortError'});assert.equal(calls,1);assert.equal(host.child.isConnected,false);
});

test('late engine creation after host disconnection is destroyed exactly once',async()=>{
 const host=fixture();let finish,calls=0;
 const pending=mountManagedEngine(host,{},()=>new Promise(resolve=>finish=resolve));
 host.child.remove();finish({destroy(){calls++;}});
 await assert.rejects(pending,{name:'AbortError'});assert.equal(calls,1);assert.equal(host.child.isConnected,false);
});

test('a failed engine disposer is not invoked again by mount error cleanup',async()=>{
 const host=fixture();let finish,calls=0;
 const pending=mountManagedEngine(host,{},()=>new Promise(resolve=>finish=resolve));
 host.child.remove();finish({destroy(){calls++;throw new Error('disposer failed');}});
 await assert.rejects(pending,/disposer failed/);assert.equal(calls,1);assert.equal(host.child.isConnected,false);
});
test('engine teardown is idempotent and failed factories release their host',async()=>{
 let calls=0;const host=fixture(),api=await mountManagedEngine(host,{},()=>({destroy(){calls++;}}));api.destroy();api.destroy();assert.equal(calls,1);
 const failed=fixture();await assert.rejects(mountManagedEngine(failed,{},()=>{throw Error('failed');}));assert.equal(failed.child.isConnected,false);
});
test('grid identity is stable across nested rows and rejects malformed trees',()=>{
 const valid=[{id:'root',children:[{id:'leaf'}]}];assert.equal(validateGridData(valid),valid);
 assert.throws(()=>validateGridData([{id:1},{id:1}]));assert.throws(()=>validateGridData([{name:'Missing ID'}]));assert.throws(()=>validateGridData([{id:Infinity}]));
 assert.throws(()=>validateGridData([{id:'a',children:{}}]));const cyclic={id:'cycle'};cyclic.children=[cyclic];assert.throws(()=>validateGridData([cyclic]));
});

test('grid identity rejects distinct IDs that Tabulator would resolve ambiguously',()=>{
 for(const pair of [[1,'1'],[1,'01'],[100,'1e2'],['01','1']])assert.throws(()=>validateGridData(pair.map(id=>({id}))),/unique/);
 assert.throws(()=>validateGridData([{id:'  '}]),/IDs/);assert.doesNotThrow(()=>validateGridData([{id:'research'},{id:'design'},{id:2}]));
});

test('tree grid search retains matching descendants and their ancestors without unrelated siblings',()=>{
 const leaf={id:2,name:'Research notes'},unrelated={id:3,name:'Accessibility audit'},root={id:1,name:'Design system',children:[leaf,unrelated]},match=gridSearchPredicate('  RESEARCH ',{tree:true});
 assert.equal(match(root),true);assert.equal(match(leaf),true);assert.equal(match(unrelated),false);assert.equal(match({id:4,name:'Engineering'}),false);
 assert.equal(gridSearchPredicate('Research')(root),false);assert.equal(gridSearchPredicate('')({id:5}),true);
 assert.equal(gridSearchPredicate('design',{field:'owner'})({id:6,owner:'Design team'}),true);
});
