import test from 'node:test'
import assert from 'node:assert/strict'
import { resolveStepStatus } from '../src/stepper.tsx'

test('resolveStepStatus derives completed, active, and pending states from current index', () => {
  assert.equal(resolveStepStatus(0, 0), 'active')
  assert.equal(resolveStepStatus(1, 0), 'pending')
  assert.equal(resolveStepStatus(0, 2), 'completed')
  assert.equal(resolveStepStatus(1, 2), 'completed')
  assert.equal(resolveStepStatus(2, 2), 'active')
  assert.equal(resolveStepStatus(2, 3), 'completed')
})

test('resolveStepStatus honors explicit status overrides and guards non-finite current values', () => {
  assert.equal(resolveStepStatus(1, 1, 'error'), 'error')
  assert.equal(resolveStepStatus(0, 2, 'pending'), 'pending')
  assert.equal(resolveStepStatus(0, Number.NaN), 'active')
  assert.equal(resolveStepStatus(1, Number.NaN), 'pending')
})
