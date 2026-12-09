import { test } from 'node:test';
import assert from 'node:assert/strict';
import { back, initial, open, selectSection, setScroll, step, tourAction } from '../src/scripts/ipod/machine.ts';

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

test('tour: steps on the menu and in a list, scrolls when reading, and stops at the end', () => {
  assert.equal(tourAction(initial(0), counts, false), 'step');
  assert.equal(tourAction(initial(2), counts, false), 'stop');
  const list = open(initial(1), counts);
  assert.equal(tourAction(list, counts, false), 'step');
  assert.equal(tourAction(step(list, counts, 2), counts, false), 'stop');
  const reading = open(initial(0), counts);
  assert.equal(tourAction(reading, counts, false), 'scroll');
  assert.equal(tourAction(reading, counts, true), 'stop');
});
