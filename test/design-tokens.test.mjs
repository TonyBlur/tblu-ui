import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {
  lightPalette,
  darkPalette,
  spacingScale,
  typeScale,
  motionDurations,
  requiredSharedTokens,
  contrastRatio,
} from '../src/tokens/foundation.mjs';
import {
  liquidOptics,
  liquidContentOptics,
  liquidTint,
  liquidContentTint,
} from '../src/glass/liquid-material.ts';

function extractTokens(cssBlock) {
  const map = new Map();
  for (const match of cssBlock.matchAll(/(--tblu-[a-z0-9-]+)\s*:\s*([^;{}]+);/gi)) {
    map.set(match[1], match[2].trim().replace(/\s+/g, ' '));
  }
  return map;
}

function normalizeColorValue(value) {
  return value.toLowerCase().replace(/\s+/g, ' ').replace(/\b0\./g, '.');
}

test('React src/styles.css and DOM src/dom/tokens.css share the exact canonical foundation palette, spacing, type scale, and motion tokens', () => {
  const reactSource = fs.readFileSync(new URL('../src/styles.css', import.meta.url), 'utf8');
  const domSource = fs.readFileSync(new URL('../src/dom/tokens.css', import.meta.url), 'utf8');

  const reactLightMatch = reactSource.match(/:root\s*\{([\s\S]*?)\}/);
  const reactDarkMatch = reactSource.match(/:root\[data-theme="dark"\]\s*\{([\s\S]*?)\}/);
  const domLightMatch = domSource.match(/\.tblu-root\s*\{([\s\S]*?)\}/);
  const domDarkMatch = domSource.match(/\.tblu-root\[data-tblu-theme=dark\]\s*\{([\s\S]*?)\}/);

  assert.ok(reactLightMatch && reactDarkMatch, 'Expected :root light and dark blocks in src/styles.css');
  assert.ok(domLightMatch && domDarkMatch, 'Expected .tblu-root light and dark blocks in src/dom/tokens.css');

  const reactLight = extractTokens(reactLightMatch[1]);
  const reactDark = extractTokens(reactDarkMatch[1]);
  const domLight = extractTokens(domLightMatch[1]);
  const domDark = extractTokens(domDarkMatch[1]);

  for (const token of requiredSharedTokens) {
    assert.ok(reactLight.has(token), `src/styles.css :root is missing required token ${token}`);
    assert.ok(domLight.has(token), `src/dom/tokens.css .tblu-root is missing required token ${token}`);
  }

  for (const [token, expected] of Object.entries({ ...lightPalette, ...spacingScale, ...typeScale, ...motionDurations })) {
    assert.equal(normalizeColorValue(reactLight.get(token)), normalizeColorValue(expected), `React light ${token} must match foundation`);
    assert.equal(normalizeColorValue(domLight.get(token)), normalizeColorValue(expected), `DOM light ${token} must match foundation`);
  }

  for (const [token, expected] of Object.entries(darkPalette)) {
    assert.equal(normalizeColorValue(reactDark.get(token)), normalizeColorValue(expected), `React dark ${token} must match foundation`);
    assert.equal(normalizeColorValue(domDark.get(token)), normalizeColorValue(expected), `DOM dark ${token} must match foundation`);
  }
});

test('Light and dark typography and semantic colors meet WCAG 2.1 AA/AAA contrast thresholds on base surfaces', () => {
  // Light theme against --tblu-surface-base (#f8f9fc)
  const lightSurface = lightPalette['--tblu-surface-base'];
  assert.ok(contrastRatio(lightPalette['--tblu-ink-primary'], lightSurface) >= 7.0, 'Light primary ink must meet AAA (>= 7.0:1)');
  assert.ok(contrastRatio(lightPalette['--tblu-ink-secondary'], lightSurface) >= 4.5, 'Light secondary ink must meet AA (>= 4.5:1)');
  assert.ok(contrastRatio(lightPalette['--tblu-ink-tertiary'], lightSurface) >= 4.5, 'Light tertiary ink must meet AA (>= 4.5:1)');
  assert.ok(contrastRatio(lightPalette['--tblu-success'], lightSurface) >= 4.5, 'Light success ink must meet AA (>= 4.5:1)');
  assert.ok(contrastRatio(lightPalette['--tblu-warning'], lightSurface) >= 4.5, 'Light warning ink must meet AA (>= 4.5:1)');
  assert.ok(contrastRatio(lightPalette['--tblu-danger'], lightSurface) >= 4.5, 'Light danger ink must meet AA (>= 4.5:1)');

  // Dark theme against --tblu-surface-base (#151a27)
  const darkSurface = darkPalette['--tblu-surface-base'];
  assert.ok(contrastRatio(darkPalette['--tblu-ink-primary'], darkSurface) >= 7.0, 'Dark primary ink must meet AAA (>= 7.0:1)');
  assert.ok(contrastRatio(darkPalette['--tblu-ink-secondary'], darkSurface) >= 4.5, 'Dark secondary ink must meet AA (>= 4.5:1)');
  assert.ok(contrastRatio(darkPalette['--tblu-ink-tertiary'], darkSurface) >= 4.5, 'Dark tertiary ink must meet AA (>= 4.5:1)');
  assert.ok(contrastRatio(darkPalette['--tblu-success'], darkSurface) >= 4.5, 'Dark success ink must meet AA (>= 4.5:1)');
  assert.ok(contrastRatio(darkPalette['--tblu-warning'], darkSurface) >= 4.5, 'Dark warning ink must meet AA (>= 4.5:1)');
  assert.ok(contrastRatio(darkPalette['--tblu-danger'], darkSurface) >= 4.5, 'Dark danger ink must meet AA (>= 4.5:1)');
});

test('Built library/styles.css and library/dom-styles.css both emit the unified surface, semantic, shadow, and type tokens', () => {
  const reactBuilt = fs.readFileSync(new URL('../library/styles.css', import.meta.url), 'utf8');
  const domBuilt = fs.readFileSync(new URL('../library/dom-styles.css', import.meta.url), 'utf8');
  for (const token of [
    '--tblu-surface-canvas:',
    '--tblu-surface-sunken:',
    '--tblu-surface-base:',
    '--tblu-surface-elevated:',
    '--tblu-border-subtle:',
    '--tblu-border-default:',
    '--tblu-border-strong:',
    '--tblu-highlight-top:',
    '--tblu-shadow-1:',
    '--tblu-shadow-2:',
    '--tblu-shadow-3:',
    '--tblu-success:',
    '--tblu-warning:',
    '--tblu-danger:',
    '--tblu-text-sm:',
    '--tblu-text-base:',
    '--tblu-text-lg:',
    '--tblu-text-2xl:',
    '--tblu-frost-sheen:',
    '--tblu-focus-ring:',
  ]) {
    assert.ok(reactBuilt.includes(token), `library/styles.css must emit ${token}`);
    assert.ok(domBuilt.includes(token), `library/dom-styles.css must emit ${token}`);
  }
  assert.ok(reactBuilt.includes('saturate(1.42)'), 'library/styles.css must emit upgraded Frosted saturate(1.42)');
  assert.ok(domBuilt.includes('saturate(1.42)'), 'library/dom-styles.css must emit upgraded Frosted saturate(1.42)');
  assert.ok(reactBuilt.includes('.tblu-glass-card-shadow'), 'library/styles.css must control card shadow via .tblu-glass-card-shadow');
});

test('Liquid Glass separates calm content-layer optics from vibrant control/chrome optics', () => {
  assert.ok(liquidContentTint > liquidTint, 'Content cards must carry a calmer tint floor than floating controls');
  assert.ok(liquidContentOptics.refraction < liquidOptics.refraction, 'Content refraction must be calmer than chrome');
  assert.ok(liquidContentOptics.dispersion < liquidOptics.dispersion, 'Content dispersion must be calmer than chrome');
  assert.ok(liquidContentOptics.rim < liquidOptics.rim, 'Content rim intensity must be calmer than chrome');
  assert.ok(liquidContentOptics.fresnel < liquidOptics.fresnel, 'Content fresnel must be calmer than chrome');
  assert.ok(liquidContentOptics.mirror < liquidOptics.mirror, 'Content mirror reflection must be calmer than chrome');

  const domMaterialSource = fs.readFileSync(new URL('../src/dom/material.js', import.meta.url), 'utf8');
  assert.match(domMaterialSource, /liquidContentOptics/, 'DOM material engine must apply liquidContentOptics to content cards');
  assert.match(domMaterialSource, /liquidContentTint/, 'DOM material engine must apply liquidContentTint to content cards');
});
