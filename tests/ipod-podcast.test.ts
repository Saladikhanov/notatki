import { test } from 'node:test';
import assert from 'node:assert/strict';
import { idle } from '../src/scripts/ipod/player.ts';
import type { Player } from '../src/scripts/ipod/player.ts';
import { finished, openEpisode } from '../src/scripts/ipod/podcast-rules.ts';

// Podcast player rules (feature 013). Pure functions, no DOM, no Audio.

const playing = (track: number, elapsed = 0): Player => ({ track, playing: true, elapsed });
const paused = (track: number, elapsed = 0): Player => ({ track, playing: false, elapsed });

test('openEpisode: from idle, opens the episode paused at the start', () => {
  assert.deepEqual(openEpisode(idle(), 2, 5), paused(2));
});

test('openEpisode: a different episode stops the current one and starts at 0, paused', () => {
  assert.deepEqual(openEpisode(playing(1, 120), 3, 5), paused(3));
  assert.deepEqual(openEpisode(paused(1, 120), 0, 5), paused(0));
});

test('openEpisode: the same episode keeps its state (playing stays playing, position stays)', () => {
  const p = playing(1, 120);
  assert.equal(openEpisode(p, 1, 5), p);
  const q = paused(1, 45);
  assert.equal(openEpisode(q, 1, 5), q);
});

test('openEpisode: an index out of range is clamped, no episodes leaves the player as it is', () => {
  assert.deepEqual(openEpisode(idle(), 9, 3), paused(2));
  assert.deepEqual(openEpisode(idle(), -4, 3), paused(0));
  const p = idle();
  assert.equal(openEpisode(p, 0, 0), p);
});

test('finished: stops at the end, keeps the episode and the position', () => {
  assert.deepEqual(finished(playing(2, 1324)), paused(2, 1324));
});

import { SPEEDS, nextSpeed, readStore, resumeAt, savePosition, seek, writeStore, STORE_KEY } from '../src/scripts/ipod/podcast-rules.ts';
import { previous } from '../src/scripts/ipod/player.ts';

test('nextSpeed cycles and maps an unknown value to 1', () => {
  assert.deepEqual(SPEEDS.map((s) => nextSpeed(s)), [1.25, 1.5, 2, 1]);
  assert.equal(nextSpeed(3), 1);
});

test('seek: +30 s forward, -15 s back, clamped', () => {
  assert.equal(seek(100, 1, 1000), 130);
  assert.equal(seek(100, 2, 1000), 160);
  assert.equal(seek(100, -1, 1000), 85);
  assert.equal(seek(10, -1, 1000), 0);
  assert.equal(seek(990, 1, 1000), 1000);
  assert.equal(seek(5, 1, Number.NaN), 35);
});

test('resumeAt keeps a position only inside the episode, not in the last 10 seconds', () => {
  assert.equal(resumeAt(462, 1324), 462);
  assert.equal(resumeAt(0, 1324), 0);
  assert.equal(resumeAt(undefined, 1324), 0);
  assert.equal(resumeAt(1314, 1324), 0);
  assert.equal(resumeAt(1313, 1324), 1313);
});

test('readStore falls back for missing, invalid or wrong-shape data and a blocked storage', () => {
  const def = { speed: 1, positions: {} };
  assert.deepEqual(readStore(undefined), def);
  assert.deepEqual(readStore({ getItem: () => null }), def);
  assert.deepEqual(readStore({ getItem: () => '{nope' }), def);
  assert.deepEqual(readStore({ getItem: () => '{"speed":2}' }), def);
  assert.deepEqual(readStore({ getItem: () => { throw new Error('blocked'); } }), def);
  assert.deepEqual(readStore({ getItem: () => '{"speed":1.5,"positions":{"a":462,"b":"x"}}' }), { speed: 1.5, positions: { a: 462 } });
  assert.equal(readStore({ getItem: () => '{"speed":7,"positions":{}}' }).speed, 1);
});

test('writeStore swallows a storage error and writes under the key', () => {
  assert.doesNotThrow(() => writeStore({ setItem: () => { throw new Error('full'); } }, { speed: 1, positions: {} }));
  let key = '';
  writeStore({ setItem: (k) => (key = k) }, { speed: 1, positions: {} });
  assert.equal(key, STORE_KEY);
});

test('savePosition keeps a position and deletes it near the end', () => {
  const s = { speed: 1.5, positions: { a: 100 } };
  assert.deepEqual(savePosition(s, 'b', 200.7, 1000).positions, { a: 100, b: 200 });
  assert.deepEqual(savePosition(s, 'a', 995, 1000).positions, {});
  assert.deepEqual(savePosition(s, 'a', 0, 1000).positions, {});
  assert.equal(savePosition(s, 'a', 5, 1000).speed, 1.5);
});

test('previous after a resume restarts the episode when more than 3 s were played', () => {
  assert.deepEqual(previous({ track: 1, playing: false, elapsed: 462 }), { track: 1, playing: false, elapsed: 0 });
  assert.deepEqual(previous({ track: 1, playing: false, elapsed: 2 }), { track: 0, playing: false, elapsed: 0 });
});
