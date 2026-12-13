import test from 'node:test'
import assert from 'node:assert/strict'
import {liveValue, snapValue} from '../next/src/glass/controls/drag-value.ts'

test('single slider emits while dragging, skips repeat steps and restores on cancellation', () => {
  const report = liveValue(0.1)
  const events = []
  const move = n => report(snapValue(n, 0.1, 1, 0.2), value => events.push(value))
  move(0.1)
  move(0.29)
  move(0.30)
  assert.deepEqual(events, [0.3])
  move(0.51)
  move(1)
  move(1)
  move(0.1)
  assert.deepEqual(events, [0.3, 0.5, 1, 0.1])
})

test('interval events use the two endpoints, not array identity', () => {
  const events = []
  const report = liveValue([20,75])
  const emit = value => events.push(value)
  report([20,75], emit)
  report([25,80], emit)
  report([25,80], emit)
  report([25,85], emit)
  report([20,75], emit)
  assert.deepEqual(events, [[25,80],[25,85],[20,75]])
})
