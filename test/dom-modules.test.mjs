import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizeTheme, normalizeRadii, radiusDefaults, radiusToken } from '../src/dom/theme.mjs';
import { bevelProfile, fillBevelPixels, normalizeRadii as normalizeCornerRadii, geometryKey, fillSurfacePixels } from '../src/dom/material-math.mjs';
import { parseISODate, addDateDays, addDateMonths, dateAllowed, nearestDate, parseTime, formatTime, timeConstraints, timeAllowed } from '../src/dom/temporal-math.mjs';
import { normalColor, equivalentValue } from '../src/dom/control-helpers.mjs';
import { snapRangeValue } from '../src/dom/continuous-range.js';
import { formatMediaTime } from '../src/dom/media-playback.js';

test('theme normalization validates lighting, material, motion, and independent radii', () => {
  const defaults = normalizeTheme();
  assert.equal(defaults.theme, 'system');
  assert.equal(defaults.material, 'liquid');
  assert.equal(defaults.motion, 'full');
  assert.equal(defaults.lighting, true);
  assert.deepEqual(defaults.radii, radiusDefaults);

  const custom = normalizeTheme({ lighting: false, material: 'frosted', radii: { button: 13, menu: 24 } });
  assert.equal(custom.lighting, false);
  assert.equal(custom.material, 'frosted');
  assert.equal(normalizeTheme({ material: 'solid' }).material, 'solid');
  assert.equal(custom.radii.button, 13);
  assert.equal(custom.radii.menu, 24);
  assert.equal(custom.radii.sidebarItem, radiusDefaults.sidebarItem);

  assert.throws(() => normalizeTheme({ lighting: 'yes' }), TypeError);
  assert.throws(() => normalizeTheme({ blur: 99 }), TypeError);
  assert.equal(radiusToken('sidebarItem'), '--tblu-radius-sidebar-item');
  assert.deepEqual(normalizeRadii(), radiusDefaults);
});

test('material math keeps neutral interior and deterministic bevel geometry keys', () => {
  const profile = bevelProfile(120, 48, 24);
  assert.equal(profile.range, 24);
  assert.ok(profile.scale > 0);
  const corners = normalizeCornerRadii(['50%', '50%', '50%', '50%'], 40, 40);
  assert.deepEqual(corners, [[20, 20], [20, 20], [20, 20], [20, 20]]);
  assert.equal(geometryKey(40, 40, corners), '40:40:20:20:20:20:20:20:20:20');

  const pixels = new Uint8Array(40 * 40 * 4);
  fillSurfacePixels(pixels, 40, 40, 40, 40, corners, 1, profile);
  const centerIdx = (20 * 40 + 20) * 4;
  assert.deepEqual([...pixels.slice(centerIdx, centerIdx + 4)], [128, 128, 128, 255]);

  const bevelPixels = new Uint8Array(40 * 40 * 4);
  fillBevelPixels(bevelPixels, 40, 40, 40, 40, 20, 1);
  assert.deepEqual([...bevelPixels.slice(centerIdx, centerIdx + 4)], [128, 128, 128, 255]);
});

test('temporal math validates Gregorian dates and time constraints', () => {
  assert.ok(parseISODate('2024-02-29'));
  assert.equal(parseISODate('2025-02-29'), null);
  assert.equal(addDateDays('2026-12-31', 1), '2027-01-01');
  assert.equal(addDateMonths('2024-01-31', 1), '2024-02-29');
  assert.equal(dateAllowed('2026-10-16', { min: '2026-10-10', max: '2026-10-20', step: 2 }), true);
  assert.equal(dateAllowed('2026-10-17', { min: '2026-10-10', max: '2026-10-20', step: 2 }), false);
  assert.equal(nearestDate('2026-10-17', { min: '2026-10-10', max: '2026-10-20', step: 2 }), '2026-10-18');

  const seconds = parseTime('09:35:00.5');
  assert.equal(seconds, 9 * 3600 + 35 * 60 + 0.5);
  assert.equal(formatTime(seconds, { seconds: true }), '09:35:00.5');
  const constraints = timeConstraints({ min: '22:00', max: '02:00', step: 300 });
  assert.equal(timeAllowed(parseTime('23:00'), constraints), true);
  assert.equal(timeAllowed(parseTime('12:00'), constraints), false);
});

test('control, range, and media helpers preserve bounds and normalization', () => {
  assert.equal(normalColor('#09F'), '#0099ff');
  assert.equal(normalColor('rgb(0,0,0)'), null);
  assert.equal(equivalentValue(['a', 'b'], ['a', 'b']), true);
  assert.equal(equivalentValue(['a'], ['b']), false);

  assert.equal(snapRangeValue(0.37, { min: 0, max: 1, step: 0.25 }), 0.25);
  assert.equal(snapRangeValue(9.99, { min: 0, max: 10, step: 0.3 }), 9.9);
  assert.throws(() => snapRangeValue(5, { min: 10, max: 5 }), RangeError);

  assert.equal(formatMediaTime(NaN), '--:--');
  assert.equal(formatMediaTime(65), '1:05');
  assert.equal(formatMediaTime(3661), '1:01:01');
});
