import { test } from 'node:test';
import assert from 'node:assert/strict';
import { accumulate, angleDelta, angleOf, STEP_DEGREES, WHEEL_DELTA_PER_STEP } from '../src/scripts/ipod/wheel.ts';

test('angleOf: a point to the right is 0, below is 90 (clockwise grows)', () => {
  assert.equal(angleOf(0, 0, 10, 0), 0);
  assert.equal(angleOf(0, 0, 0, 10), 90);
  assert.equal(angleOf(0, 0, -10, 0), 180);
});

test('angleDelta wraps across the 180 degree seam', () => {
  assert.equal(angleDelta(170, -170), 20); // clockwise across the seam
  assert.equal(angleDelta(-170, 170), -20); // counter-clockwise across the seam
  assert.equal(angleDelta(10, 40), 30);
  assert.equal(angleDelta(40, 10), -30);
});

test('a clockwise turn gives positive steps, counter-clockwise negative', () => {
  assert.deepEqual(accumulate(0, 31, STEP_DEGREES), { rest: 1, steps: 1 });
  assert.deepEqual(accumulate(0, -61, STEP_DEGREES), { rest: -1, steps: -2 });
});

test('partial turns carry over until they make a step', () => {
  let rest = 0;
  let total = 0;
  for (let i = 0; i < 6; i++) {
    const r = accumulate(rest, 10, STEP_DEGREES);
    rest = r.rest;
    total += r.steps;
  }
  assert.equal(total, 2); // 6 x 10 degrees = 2 steps
  assert.equal(rest, 0);
});

test('a fast turn ends on the right count', () => {
  assert.equal(accumulate(0, 360, STEP_DEGREES).steps, 12);
  assert.equal(accumulate(0, -90, STEP_DEGREES).steps, -3);
});

test('turning back cancels the leftover instead of adding a step', () => {
  const a = accumulate(0, 20, STEP_DEGREES);
  const b = accumulate(a.rest, -20, STEP_DEGREES);
  assert.equal(a.steps + b.steps, 0);
});

test('wheel delta: one step per 100 units', () => {
  assert.equal(accumulate(0, 250, WHEEL_DELTA_PER_STEP).steps, 2);
  assert.equal(accumulate(0, -100, WHEEL_DELTA_PER_STEP).steps, -1);
  assert.equal(accumulate(0, 40, WHEEL_DELTA_PER_STEP).steps, 0);
});
