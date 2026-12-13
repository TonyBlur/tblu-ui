import test from 'node:test'
import assert from 'node:assert/strict'
import {componentCatalog,categories} from '../next/src/dom/catalog.mjs'
import {catalogZh as messages} from '../next/src/studio/catalog-zh.js'
import {nativeRoutes} from '../next/src/studio/coverage.ts'
test('every directory group and component has a Chinese display label',()=>{
  for (const key of [...categories.map(c=>c.title),...componentCatalog.map(c=>c.type)])
    assert.ok(messages[key],key)
})
test('native examples link to a catalogue item and a unique named section',()=>{
  for(const [id,route] of nativeRoutes){
    assert.ok(componentCatalog.some(c=>c.id===id))
    assert.match(route,/^#\/[a-z-]+\/[a-z-]+$/)
  }
})
