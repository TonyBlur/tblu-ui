import {test} from 'node:test'
import assert from 'node:assert/strict'
import {liquidOptics,liquidEdge} from '../next/src/glass/liquid-material.ts'
import {studioCardMaterial,defaultOptics} from '../next/src/studio/materials.ts'
test('glass preview follows the renderer and retains the original fine rim',()=>{
  const {optics}=studioCardMaterial('glass',defaultOptics)
  for(const key of ['dispersion','rim','refraction']) assert.equal(optics[key],liquidOptics[key])
  assert.equal(liquidOptics.borderWidth,liquidEdge.width)
  assert.equal(liquidOptics.outlineAlpha,0)
})
test('solid and frosted surfaces disable the live lens, zero dispersion stays zero',()=>{
  for(const mode of ['solid','frosted'])assert.equal(studioCardMaterial(mode,defaultOptics).refraction,false)
  assert.equal(studioCardMaterial('glass',{...defaultOptics,dispersion:0}).optics.dispersion,0)
})
