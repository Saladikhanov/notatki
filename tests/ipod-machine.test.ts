import { test } from 'node:test';
import assert from 'node:assert/strict';
import { back, initial, open, sectionFromHash, selectSection, setScroll, step } from '../src/scripts/ipod/machine.ts';

const counts = [1, 3, 1]; // section 0 text, 1 list of 3, 2 text

test('menu: steps move the section and clamp at both ends', () => {
  let s = initial();
  s = step(s, counts, 1);
  assert.equal(s.sectionIndex, 1);
  s = step(s, counts, 10);
  assert.equal(s.sectionIndex, 2);
  s = step(s, counts, -10);
  assert.equal(s.sectionIndex, 0);
});

test('menu: a section with one item opens the reading screen', () => {
  const s = open(initial(0), counts);
  assert.equal(s.screen, 'reading');
  assert.deepEqual(s.stack, ['menu']);
});

test('menu: a section with several items opens the list, then reading', () => {
  let s = open(initial(1), counts);
  assert.equal(s.screen, 'list');
  s = step(s, counts, 2);
  assert.equal(s.itemIndex, 2);
  s = step(s, counts, 5);
  assert.equal(s.itemIndex, 2);
  s = open(s, counts);
  assert.equal(s.screen, 'reading');
  assert.equal(s.itemIndex, 2);
  assert.deepEqual(s.stack, ['menu', 'list']);
});

test('a section with no items does not open', () => {
  const s = initial(0);
  assert.deepEqual(open(s, [0]), s);
});

test('Menu goes back one screen and does nothing on the main menu', () => {
  let s = open(open(initial(1), counts), counts);
  s = back(s);
  assert.equal(s.screen, 'list');
  s = back(s);
  assert.equal(s.screen, 'menu');
  assert.deepEqual(back(s), s);
});

test('SC-004: the main menu is at most two Menu presses away', () => {
  const deep = open(open(initial(1), counts), counts);
  assert.equal(back(back(deep)).screen, 'menu');
  const shallow = open(initial(0), counts);
  assert.equal(back(shallow).screen, 'menu');
});

test('the reading screen ignores steps (the caller scrolls) and ignores open', () => {
  const s = open(initial(0), counts);
  assert.deepEqual(step(s, counts, 3), s);
  assert.deepEqual(open(s, counts), s);
});

test('opening again resets the item and scroll; selectSection resets to the menu', () => {
  let s = open(initial(1), counts);
  s = open(step(s, counts, 1), counts);
  s = setScroll(s, 0.5);
  assert.equal(s.scroll, 0.5);
  s = back(s);
  assert.equal(s.scroll, 0);
  const jumped = selectSection(2, counts);
  assert.equal(jumped.screen, 'menu');
  assert.equal(jumped.sectionIndex, 2);
  assert.deepEqual(jumped.stack, []);
  assert.equal(selectSection(99, counts).sectionIndex, 2);
});

test('setScroll clamps to 0..1', () => {
  assert.equal(setScroll(initial(), 3).scroll, 1);
  assert.equal(setScroll(initial(), -1).scroll, 0);
});

test('music items open the Now Playing screen; other sections open reading', () => {
  const counts = [1, 3, 3];
  const list = open(initial(2), counts, 2);
  assert.equal(list.screen, 'list');
  assert.equal(open(list, counts, 2).screen, 'playing');
  assert.equal(open(initial(1), counts, 2).screen, 'list');
  assert.equal(open(open(initial(1), counts, 2), counts, 2).screen, 'reading');
  assert.equal(open(initial(0), counts, 0).screen, 'playing');
  assert.equal(back(open(list, counts, 2)).screen, 'list');
  assert.equal(step(open(list, counts, 2), counts, 1).screen, 'playing');
});

test('links: select on a reading screen with links opens them; the wheel clamps; back returns', () => {
  const reading = open(initial(0), counts);
  assert.equal(open(reading, counts, -1, 0).screen, 'reading'); // no links: nothing opens
  let s = open(reading, counts, -1, 3);
  assert.equal(s.screen, 'links');
  assert.equal(s.linkIndex, 0);
  s = step(s, counts, 5, 3);
  assert.equal(s.linkIndex, 2);
  s = step(s, counts, -9, 3);
  assert.equal(s.linkIndex, 0);
  assert.equal(open(s, counts, -1, 3), s); // select on a link is handled by the caller
  s = back(s);
  assert.equal(s.screen, 'reading');
  assert.equal(back(s).screen, 'menu');
});

test('a leaf function can send an item straight to the links screen', () => {
  const leaf = (section: number) => (section === 2 ? 'links' : 'reading');
  assert.equal(open(initial(2), counts, leaf, 3).screen, 'links');
  assert.equal(open(initial(0), counts, leaf, 3).screen, 'reading');
});

test('hash: a known section id gives its index', () => {
  const ids = ['about-me', 'done', 'talks'];
  assert.equal(sectionFromHash('#talks', ids), 2);
  assert.equal(sectionFromHash('#about-me', ids), 0);
  assert.equal(sectionFromHash('done', ids), 1);
});

test('hash: empty, unknown, #plain and bad encoding give -1', () => {
  const ids = ['about-me', 'done', 'talks'];
  assert.equal(sectionFromHash('', ids), -1);
  assert.equal(sectionFromHash('#', ids), -1);
  assert.equal(sectionFromHash('#nonsense', ids), -1);
  assert.equal(sectionFromHash('#plain', ids), -1);
  assert.equal(sectionFromHash('#%E0%A4%A', ids), -1);
  assert.equal(sectionFromHash('#Talks', ids), -1);
});

test('hash: an encoded id is decoded', () => {
  assert.equal(sectionFromHash('#about%2Dme', ['about-me']), 0);
});
