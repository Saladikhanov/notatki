import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  clock, ended, failed, idle, next, previous, remaining, select, toggle,
} from '../src/scripts/ipod/player.ts';

test('idle: no track and paused', () => {
  assert.deepEqual(idle(), { track: null, playing: false, elapsed: 0 });
});

test('toggle with no track starts track 1; then it pauses and resumes', () => {
  const started = toggle(idle(), 3);
  assert.equal(started.track, 0);
  assert.equal(started.playing, true);
  assert.equal(toggle(started, 3).playing, false);
  assert.equal(toggle(toggle(started, 3), 3).playing, true);
  assert.equal(toggle(idle(), 0).track, null);
});

test('select starts a track from 0; the current track only resumes', () => {
  const p = { ...select(idle(), 1, 3), elapsed: 40, playing: false };
  assert.deepEqual(select(p, 1, 3), { ...p, playing: true });
  const other = select(p, 2, 3);
  assert.equal(other.track, 2);
  assert.equal(other.elapsed, 0);
  assert.equal(select(idle(), 9, 3).track, 2);
});

test('next moves on; on the last track it stops and resets', () => {
  const p = { ...select(idle(), 0, 3), elapsed: 10 };
  assert.deepEqual([next(p, 3).track, next(p, 3).elapsed, next(p, 3).playing], [1, 0, true]);
  const last = { ...select(idle(), 2, 3), elapsed: 50 };
  assert.deepEqual(next(last, 3), { ...last, playing: false, elapsed: 0 });
  assert.equal(next(idle(), 3).track, null);
});

test('ended behaves like next', () => {
  const p = select(idle(), 0, 3);
  assert.deepEqual(ended(p, 3), next(p, 3));
});

test('previous restarts after 3 seconds, else goes back, and stays on the first', () => {
  const at = (track: number, elapsed: number) => ({ ...select(idle(), track, 3), elapsed });
  assert.deepEqual([previous(at(2, 3.1)).track, previous(at(2, 3.1)).elapsed], [2, 0]);
  assert.deepEqual([previous(at(2, 3)).track, previous(at(2, 3)).elapsed], [1, 0]);
  assert.deepEqual([previous(at(0, 1)).track, previous(at(0, 1)).elapsed], [0, 0]);
  assert.equal(previous(idle()).track, null);
});

test('failed stops and resets the time', () => {
  assert.deepEqual(failed({ ...select(idle(), 1, 3), elapsed: 9 }), { ...select(idle(), 1, 3), playing: false, elapsed: 0 });
});

test('time format', () => {
  assert.equal(clock(0), '0:00');
  assert.equal(clock(7.9), '0:07');
  assert.equal(clock(192), '3:12');
  assert.equal(clock(Number.NaN), '0:00');
  assert.equal(clock(-4), '0:00');
  // From one hour the clock shows hours (podcast episodes can be long).
  assert.equal(clock(3599), '59:59');
  assert.equal(clock(3600), '1:00:00');
  assert.equal(clock(3735), '1:02:15');
  assert.equal(remaining(8, 60), '-0:52');
  assert.equal(remaining(0, Number.NaN), '-0:00');
  assert.equal(remaining(70, 60), '-0:00');
  assert.equal(remaining(0, 3735), '-1:02:15');
});
