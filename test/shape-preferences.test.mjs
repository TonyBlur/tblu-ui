import test from 'node:test'
import assert from 'node:assert/strict'
import {normalizeRadii,radiusDefaults} from '../next/src/dom/theme.mjs'
test('single-line and multi-line controls retain independent defaults',()=>{
  assert.equal(radiusDefaults.input,'pill')
  assert.equal(typeof radiusDefaults.textarea,'number')
  const radii=normalizeRadii({checkbox:'pill',input:13,textarea:17})
  assert.deepEqual([radii.input,radii.textarea,radii.checkbox],[13,17,'pill'])
})
test('menu rows keep their own curvature when button corners change',()=>{
  const radii=normalizeRadii({button:13,iconButton:13})
  assert.equal(radii.menuItem,radiusDefaults.menuItem)
  assert.equal(radii.menu,radiusDefaults.menu)
})
