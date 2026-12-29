import test from 'node:test'
import assert from 'node:assert/strict'
import { paginationWindow } from '../src/pagination.tsx'

test('paginationWindow returns every page for short ranges without ellipsis', () => {
  assert.deepEqual(paginationWindow(1, 1), [1])
  assert.deepEqual(paginationWindow(3, 5), [1, 2, 3, 4, 5])
  assert.deepEqual(paginationWindow(4, 7), [1, 2, 3, 4, 5, 6, 7])
})

test('paginationWindow adds trailing, both, and leading ellipsis cleanly on long ranges', () => {
  assert.deepEqual(paginationWindow(1, 12), [1, 2, 'ellipsis', 12])
  assert.deepEqual(paginationWindow(2, 12), [1, 2, 3, 'ellipsis', 12])
  assert.deepEqual(paginationWindow(6, 12), [1, 'ellipsis', 5, 6, 7, 'ellipsis', 12])
  assert.deepEqual(paginationWindow(11, 12), [1, 'ellipsis', 10, 11, 12])
  assert.deepEqual(paginationWindow(12, 12), [1, 'ellipsis', 11, 12])
})

test('paginationWindow clamps out-of-range page numbers and respects siblingCount', () => {
  assert.deepEqual(paginationWindow(-5, 10), [1, 2, 'ellipsis', 10])
  assert.deepEqual(paginationWindow(99, 10), [1, 'ellipsis', 9, 10])
  assert.deepEqual(paginationWindow(6, 15, 2), [1, 'ellipsis', 4, 5, 6, 7, 8, 'ellipsis', 15])
})

test('paginationWindow handles non-finite inputs gracefully without producing NaN', () => {
  assert.deepEqual(paginationWindow(Number.NaN, 10), [1, 2, 'ellipsis', 10])
  assert.deepEqual(paginationWindow(3, Number.NaN), [1])
  assert.deepEqual(paginationWindow(Number.POSITIVE_INFINITY, Number.POSITIVE_INFINITY, Number.NaN), [1])
})
