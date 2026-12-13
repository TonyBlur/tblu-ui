import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mountResponsiveDrawer} from '../next/src/dom/responsive-drawer.js';
test('drawers switch placement at the breakpoint and release their listener on cleanup',()=>{
 const query=Object.assign(new EventTarget(),{matches:false});let attribute='start';
 const drawer={placement:'start',dataset:{},ownerDocument:{defaultView:{matchMedia:()=>query}},getAttribute:()=>attribute,setAttribute:(_,v)=>{attribute=v;},removeAttribute:()=>{attribute=null;}};
 const api=mountResponsiveDrawer(drawer);assert.equal(drawer.placement,'start');
 query.matches=true;query.dispatchEvent(new Event('change'));assert.equal(drawer.placement,'bottom');assert.equal(drawer.dataset.tbluDrawerMode,'sheet');
 query.matches=false;query.dispatchEvent(new Event('change'));assert.equal(drawer.placement,'start');
 api.destroy();query.matches=true;query.dispatchEvent(new Event('change'));assert.equal(drawer.placement,'start');assert.equal(attribute,'start');assert.deepEqual(drawer.dataset,{});
});
