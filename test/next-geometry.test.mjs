import test from 'node:test'
import assert from 'node:assert/strict'
import {iconNames,icon} from '../next/src/dom/icons.js'
import {readFileSync} from 'node:fs'

test('Lucide size overrides affect the outer SVG only', () => {
  for (const name of iconNames) {
    const svg = icon(name,{size:17})
    assert.match(svg,/^<svg width="17" height="17"/,name)
    for (const [rect] of svg.matchAll(/<rect[^>]*>/g)) {
      assert.match(rect,/width="[1-9]/,name)
      assert.match(rect,/height="[1-9]/,name)
    }
  }
})
test('the single source tree has no retired UI or font imports', () => {
  for(const path of ['../next/src/styles.css','../next/src/dom/styles.css','../next/package.json']) {
    const data=readFileSync(new URL(path,import.meta.url),'utf8')
    assert.doesNotMatch(data,/mingcute|fonts[.]googleapis|Manrope|DM Sans/i)
  }
})
