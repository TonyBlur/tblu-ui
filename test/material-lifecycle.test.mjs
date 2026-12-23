import {test} from 'node:test'
import assert from 'node:assert/strict'
import {createMaterial} from '../src/dom/material.js'
function boundary(){
  const observed=new Set(), resources=new Set(), listeners=new Set(), frames=new Set(), styles=[]
  class Observer {
    constructor(){resources.add(this)}
    observe(node){observed.add(node)}
    unobserve(node){observed.delete(node)}
    disconnect(){resources.delete(this)}
  }
  const doc={head:{append(el){styles.push(el)}},createElement:()=>({dataset:{}}),defaultView:{
    matchMedia:()=>({matches:false,addEventListener(_,f){listeners.add(f)},removeEventListener(_,f){listeners.delete(f)}}),
    IntersectionObserver:Observer,MutationObserver:Observer,
    requestAnimationFrame(f){frames.add(f);return f},cancelAnimationFrame(f){frames.delete(f)}
  }}
  const mounted={isConnected:true,matches:()=>true}, child={isConnected:true,matches:()=>false}
  const items=[mounted,child]
  const root={ownerDocument:doc,dataset:{tbluMaterial:'solid'},matches:()=>false,querySelectorAll:()=>items}
  return {root,child,mounted,items,observed,resources,listeners,frames,styles}
}
test('DOM material does not attach a second renderer over a React host',()=>{
  const {root,mounted,observed,child,styles}=boundary()
  const ui=createMaterial({root})
  assert.ok(!observed.has(mounted));assert.ok(observed.has(child))
  assert.equal(createMaterial({root}),ui);assert.equal(styles.length,1);ui.destroy()
})
test('material refreshes coalesce and unobserve removed nodes',()=>{
  const {root,items,observed,child,frames}=boundary()
  const ui=createMaterial({root});items.pop();ui.refresh();ui.refresh()
  assert.equal(frames.size,1);for(const frame of frames)frame()
  assert.ok(!observed.has(child));ui.destroy()
})
test('destroy disconnects observers and permits an independent remount',()=>{
  const {root,resources,frames,listeners,styles}=boundary()
  const ui=createMaterial({root});ui.refresh();ui.destroy()
  assert.equal(resources.size+frames.size+listeners.size,0)
  const next=createMaterial({root});assert.notEqual(next,ui);assert.equal(styles.length,1);next.destroy()
})
test('frosted material tracks DOM surfaces without attaching WebGL refraction canvases',()=>{
  const {root,child,observed}=boundary()
  root.dataset.tbluMaterial='frosted'
  let createdCanvases=0
  root.ownerDocument.createElement=tag=>{if(tag==='canvas')createdCanvases++;return {dataset:{},style:{},setAttribute(){}}}
  const ui=createMaterial({root})
  assert.ok(observed.has(child))
  assert.equal(createdCanvases,0)
  ui.destroy()
})
