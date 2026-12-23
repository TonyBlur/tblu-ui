import test from 'node:test';
import assert from 'node:assert/strict';
import { progressRatio, circularGeometry } from '../src/progress.tsx';

test('progressRatio distinguishes indeterminate values and clamps determinate progress', () => {
  assert.equal(progressRatio(undefined), null);
  assert.equal(progressRatio(Number.NaN), null);
  assert.equal(progressRatio(Number.POSITIVE_INFINITY), null);
  assert.equal(progressRatio(0), 0);
  assert.equal(progressRatio(50), 0.5);
  assert.equal(progressRatio(100), 1);
  assert.equal(progressRatio(-10), 0);
  assert.equal(progressRatio(140), 1);
  assert.equal(progressRatio(15, 30), 0.5);
  assert.equal(progressRatio(25, 0), 0.25);
});

test('circularGeometry computes valid stroke, radius, and circumference across named and custom sizes', () => {
  const sm = circularGeometry('sm');
  const md = circularGeometry('md');
  const lg = circularGeometry('lg');
  assert.equal(sm.size, 22);
  assert.equal(md.size, 38);
  assert.equal(lg.size, 56);
  assert.ok(sm.strokeWidth >= 2 && sm.radius > 0);
  assert.ok(lg.circumference > md.circumference && md.circumference > sm.circumference);
  assert.equal(Number(lg.circumference.toFixed(4)), Number((2 * Math.PI * lg.radius).toFixed(4)));

  const custom = circularGeometry(80, 6);
  assert.equal(custom.size, 80);
  assert.equal(custom.strokeWidth, 6);
  assert.equal(custom.center, 40);
  assert.equal(custom.radius, 37);

  const clamped = circularGeometry(8, 99);
  assert.equal(clamped.size, 12);
  assert.ok(clamped.strokeWidth <= 5 && clamped.radius >= 1);
});
