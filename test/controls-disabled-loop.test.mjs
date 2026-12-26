import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

test('DOM controls sync guards disabled, checked, and data-disabled writes against MutationObserver microtask loops', () => {
  const controlsSource = readFileSync(new URL('../src/dom/controls.js', import.meta.url), 'utf8')
  const rangeSource = readFileSync(new URL('../src/dom/continuous-range.js', import.meta.url), 'utf8')

  assert.match(controlsSource, /if\s*\(\s*control\.disabled\s*!==\s*nextDisabled\s*\)\s*control\.disabled\s*=\s*nextDisabled/)
  assert.match(controlsSource, /if\s*\(\s*control\.checked\s*!==\s*source\.checked\s*\)\s*control\.checked\s*=\s*source\.checked/)
  assert.match(controlsSource, /if\s*\(\s*entry\.wrapper\.hasAttribute\('data-disabled'\)\s*!==\s*nextDisabled\s*\)\s*entry\.wrapper\.toggleAttribute\('data-disabled',\s*nextDisabled\)/)
  assert.match(rangeSource, /if\s*\(\s*wrapper\.dataset\.disabled\s*!==\s*nextDisabled\s*\)\s*wrapper\.dataset\.disabled\s*=\s*nextDisabled/)
})
