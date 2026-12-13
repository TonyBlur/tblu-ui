import fs from 'node:fs'
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {componentCatalog} from '../next/src/dom/catalog.mjs'
import {detailSections,nativeRoutes} from '../next/src/studio/coverage.ts'
test('all 112 components have exactly one studio source',()=>{
  const expected=componentCatalog.map(row=>row.id).sort()
  const actual=[...nativeRoutes.keys()].sort()
  assert.deepEqual(actual,expected)
})
test('migrated workflow, input and date examples use the shared controls',()=>{
  for(const [id,path] of [['31','forms/quantity'],['32','forms/password'],['51','temporal/schedule'],['101','workflow/messages']])
    assert.equal(nativeRoutes.get(id),'#/'+path)
})

test('each additional example has one named route and no hidden recipe fallback',()=>{
  const seen=new Set()
  for(const [family,section,ids] of detailSections){
    assert.match(section,/^[a-z]+(?:-[a-z]+)*$/)
    assert.ok(!seen.has(section),section)
    seen.add(section)
    for(const id of ids.split(','))assert.equal(nativeRoutes.get(id),'#/'+family+'/'+section)
  }
  for(const href of nativeRoutes.values())assert.doesNotMatch(href,/recipes|example-|\/\d+$/)
})

test('category pages render UI Next controls without loading a second set of templates',()=>{
  const folder = new URL('../next/src/studio/', import.meta.url)
  const modules = fs.readdirSync(folder,{recursive:true}).filter(file=>file.endsWith('.tsx'))
  assert.ok(modules.includes('studio.tsx'))
  for(const file of modules){
    const source=fs.readFileSync(new URL(file.replaceAll('\\','/'),folder),'utf8')
    assert.doesNotMatch(source,/mountUI\(|\/recipes\/|mountDataGrid\(|<table\b|<input[^>]*type=['"]checkbox|<wa-/i,file)
  }
  assert.equal(nativeRoutes.get('62'),'#/collections/grid')
  assert.equal(nativeRoutes.get('64'),nativeRoutes.get('62'))
  for(const obsolete of ['recipes/recipes.tsx','../dom/patterns-form-examples.js']){
    assert.equal(fs.existsSync(new URL(obsolete,folder)),false)
  }
})
