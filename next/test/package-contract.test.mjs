import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { componentCatalog, categories, filterCatalog } from '../src/dom/catalog.mjs';
import { nativeRoutes } from '../src/studio/coverage.ts';
import { formatColor, parseColor, hexToHsv, toHex } from '../src/color-formats.ts';

test('next package.json exports resolve to existing built files when library is built', () => {
  const pkg = JSON.parse(fs.readFileSync(new URL('../package.json', import.meta.url), 'utf8'));
  const libraryDir = new URL('../library/', import.meta.url);
  assert.ok(fs.existsSync(libraryDir), 'Expected next/library to exist after build:library');
  for (const [subpath, target] of Object.entries(pkg.exports)) {
    const targets = typeof target === 'string' ? [target] : Object.values(target);
    for (const rel of targets) {
      assert.ok(fs.existsSync(new URL(`../${rel}`, import.meta.url)), `Missing export target for ${subpath}: ${rel}`);
    }
  }
});

test('studio nativeRoutes map uniquely to canonical catalog items', () => {
  assert.equal(componentCatalog.length, 112);
  assert.equal(categories.length, 9);
  assert.ok(nativeRoutes.size > 0);
  const byId = new Map(componentCatalog.map(item => [item.id, item]));
  for (const [id, route] of nativeRoutes.entries()) {
    assert.ok(byId.has(id), `nativeRoutes references unknown component id ${id}`);
    assert.match(route, /^#\/[a-z]+\/[a-z-]+$/);
  }
  assert.ok(filterCatalog({ query: 'timeline' }).some(item => item.id === '97'));
});

test('color format helpers round-trip hex, rgb, hsl, and hsv', () => {
  assert.equal(formatColor('#3291ff', 'hex'), '#3291FF');
  assert.equal(formatColor('#3291ff', 'rgb'), 'rgb(50, 145, 255)');
  assert.equal(parseColor('rgb(50, 145, 255)', 'rgb'), '#3291ff');
  assert.equal(parseColor('#3291FF', 'hex'), '#3291ff');
  assert.equal(parseColor('not-a-color', 'hex'), undefined);
  assert.equal(parseColor('rgb(300, 0, 0)', 'rgb'), undefined);
  const hsl = formatColor('#3291ff', 'hsl');
  assert.match(hsl, /^hsl\(\d+, \d+%, \d+%\)$/);
  assert.ok(parseColor(hsl, 'hsl')?.startsWith('#'));
  const [h, s, v] = hexToHsv('#ff0000');
  assert.equal(h, 0);
  assert.equal(s, 1);
  assert.equal(v, 1);
  assert.equal(toHex([0, 255, 16]), '#00ff10');
});
