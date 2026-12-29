import test from 'node:test'
import assert from 'node:assert/strict'
import { filterDroppedFiles } from '../src/dropzone.tsx'
import { clampSplit } from '../src/splitter.tsx'

function fakeFile(name, size, type) {
  return { name, size, type }
}

test('filterDroppedFiles validates accept patterns, maxSize, and maxFiles accurately', () => {
  const files = [
    fakeFile('photo.png', 1024, 'image/png'),
    fakeFile('huge.jpg', 5000, 'image/jpeg'),
    fakeFile('notes.txt', 200, 'text/plain'),
    fakeFile('cover.webp', 800, 'image/webp'),
    fakeFile('extra.png', 500, 'image/png'),
  ]
  const { accepted, rejected } = filterDroppedFiles(files, {
    accept: 'image/*,.md',
    maxSize: 2048,
    maxFiles: 2,
  })
  assert.deepEqual(accepted.map((f) => f.name), ['photo.png', 'cover.webp'])
  assert.deepEqual(
    rejected.map((r) => [r.file.name, r.reason]),
    [
      ['huge.jpg', 'size'],
      ['notes.txt', 'type'],
      ['extra.png', 'limit'],
    ],
  )
})

test('clampSplit enforces bounds and guards non-finite inputs cleanly', () => {
  assert.equal(clampSplit(42, 20, 80), 42)
  assert.equal(clampSplit(5, 20, 80), 20)
  assert.equal(clampSplit(99, 20, 80), 80)
  assert.equal(clampSplit(Number.NaN, 20, 80), 50)
  assert.equal(clampSplit(Number.POSITIVE_INFINITY, 30, 70), 50)
})
