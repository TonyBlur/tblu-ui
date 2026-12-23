import {test} from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {liquidOptics,liquidEdge} from '../src/glass/liquid-material.ts'
import {studioCardMaterial,defaultOptics} from '../src/studio/materials.ts'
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
test('frosted hover edge lighting aligns on bordered hosts, animates smoothly, and avoids ::before collisions',()=>{
  const surfaceCss = fs.readFileSync(new URL('../src/glass/surface-light.css', import.meta.url), 'utf8')
  const stylesCss = fs.readFileSync(new URL('../src/styles.css', import.meta.url), 'utf8')
  const domTokensCss = fs.readFileSync(new URL('../src/dom/tokens.css', import.meta.url), 'utf8')
  assert.match(surfaceCss, /@property --tblu-direct-light/)
  assert.match(surfaceCss, /inset:\s*var\(--tblu-light-inset/)
  assert.match(surfaceCss, /--tblu-light-inset:\s*-1px/)
  assert.match(surfaceCss, /--tblu-hover-light-color/)
  assert.match(surfaceCss, /--tblu-color-accent/)
  assert.match(surfaceCss, /transition:.*--tblu-direct-light/)
  assert.doesNotMatch(stylesCss, /\.tblu-record(?::hover|\[data-selected\])?::before/)
  assert.match(stylesCss, /\.tblu-record::after/)
  assert.match(stylesCss, /--tblu-hover-light-color:/)
  assert.match(domTokensCss, /--tblu-hover-light-color:color-mix\(in srgb,var\(--tblu-color-accent\)/)
})
