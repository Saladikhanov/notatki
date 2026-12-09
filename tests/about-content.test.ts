import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadAbout, checkAboutParity } from '../src/lib/about.ts';
import type { AboutEntryLike } from '../src/lib/about.ts';

const e = (id: string, title = 'T', extra: Partial<AboutEntryLike['data']> = {}): AboutEntryLike => ({
  id,
  data: { title, ...extra },
});

test('a missing language fails and names the section, item and language', () => {
  assert.throws(
    () => checkAboutParity([e('talks/x.en')]),
    { message: 'About: section "talks", item "x": missing language "uk".' },
  );
  assert.throws(
    () => checkAboutParity([e('talks/x.uk')]),
    { message: 'About: section "talks", item "x": missing language "en".' },
  );
});

test('an unknown section folder fails', () => {
  assert.throws(() => checkAboutParity([e('foo/x.en'), e('foo/x.uk')]), /unknown section folder "foo"/);
  assert.throws(() => checkAboutParity([e('contact/x.en'), e('contact/x.uk')]), /unknown section folder "contact"/);
});

test('a bad file name fails', () => {
  assert.throws(() => checkAboutParity([e('talks/x')]), /bad file name/);
  assert.throws(() => checkAboutParity([e('talks/X.en')]), /bad file name/);
});

test('a repeated item fails', () => {
  assert.throws(() => checkAboutParity([e('talks/x.en'), e('talks/x.en'), e('talks/x.uk')]), /duplicate item "x" \(en\)/);
});

test('a section with no items is dropped, and contact is added last only when asked', () => {
  const entries = [e('blog/index.en'), e('blog/index.uk')];
  assert.deepEqual(loadAbout(entries, 'en').map((s) => s.id), ['blog']);
  assert.deepEqual(loadAbout(entries, 'en', true).map((s) => s.id), ['blog', 'contact']);
  assert.deepEqual(loadAbout([], 'en'), []);
});

test('one item gives a text section, several give a list', () => {
  const entries = [
    e('about-me/index.en'),
    e('about-me/index.uk'),
    e('talks/a.en'),
    e('talks/a.uk'),
    e('talks/b.en'),
    e('talks/b.uk'),
  ];
  const sections = loadAbout(entries, 'uk');
  assert.equal(sections.find((s) => s.id === 'about-me')?.kind, 'text');
  assert.equal(sections.find((s) => s.id === 'talks')?.kind, 'list');
});

test('sections follow the menu order, whatever the file order', () => {
  const ids = ['blog', 'uses', 'talks', 'done', 'about-me'];
  const entries = ids.flatMap((s) => [e(`${s}/index.en`), e(`${s}/index.uk`)]);
  assert.deepEqual(loadAbout(entries, 'en', true).map((s) => s.id), [
    'about-me', 'done', 'talks', 'uses', 'blog', 'contact',
  ]);
});

test('items sort by order, then by name; titles come from the chosen language', () => {
  const entries = [
    e('talks/b.en', 'B en', { order: 1 }),
    e('talks/b.uk', 'B uk', { order: 1 }),
    e('talks/a.en', 'A en'),
    e('talks/a.uk', 'A uk'),
    e('talks/c.en', 'C en'),
    e('talks/c.uk', 'C uk'),
  ];
  const talks = loadAbout(entries, 'uk').find((s) => s.id === 'talks');
  assert.deepEqual(talks?.items.map((i) => i.title), ['B uk', 'A uk', 'C uk']);
  assert.equal(talks?.items[0]?.entryId, 'talks/b.uk');
});

test('meta and links carry over', () => {
  const entries = [
    e('talks/x.en', 'X', { meta: 'Meetup, 2025', links: [{ label: 'Slides', href: 'https://example.test/s' }] }),
    e('talks/x.uk', 'X'),
  ];
  const item = loadAbout(entries, 'en')[0]?.items[0];
  assert.equal(item?.meta, 'Meetup, 2025');
  assert.deepEqual(item?.links, [{ label: 'Slides', href: 'https://example.test/s' }]);
  assert.deepEqual(loadAbout(entries, 'uk')[0]?.items[0]?.links, []);
});

const track = (id: string, extra: Partial<AboutEntryLike['data']> = {}, body = 'Credit.'): AboutEntryLike => ({
  id,
  data: { title: 'T', meta: 'Artist', audio: '/audio/a.m4a', ...extra },
  body,
});

test('music sits between blog and contact', () => {
  const entries = [e('blog/index.en'), e('blog/index.uk'), track('music/a.en'), track('music/a.uk')];
  assert.deepEqual(loadAbout(entries, 'en', true).map((s) => s.id), ['blog', 'music', 'contact']);
  assert.equal(loadAbout(entries, 'en')[1]?.items[0]?.audio, '/audio/a.m4a');
});

test('music: missing audio, audio elsewhere, missing credit, missing file', () => {
  const pair = (make: (l: string) => AboutEntryLike) => [make('en'), make('uk')];
  assert.throws(
    () => loadAbout(pair((l) => track(`music/x.${l}`, { audio: undefined })), 'en'),
    { message: 'About: section "music", item "x": missing audio file path.' },
  );
  assert.throws(
    () => loadAbout(pair((l) => track(`music/x.${l}`, { audio: '/elsewhere/a.mp3' })), 'en'),
    /missing audio file path/,
  );
  assert.throws(
    () => loadAbout(pair((l) => track(`talks/x.${l}`)), 'en'),
    { message: 'About: section "talks", item "x": audio is only allowed in music.' },
  );
  assert.throws(
    () => loadAbout(pair((l) => track(`music/x.${l}`, {}, '  ')), 'en'),
    { message: 'About: section "music", item "x": missing licence credit or source link.' },
  );
  assert.doesNotThrow(() =>
    loadAbout(pair((l) => track(`music/x.${l}`, { links: [{ label: 'S', href: 'https://example.test' }] }, '')), 'en'),
  );
  assert.throws(
    () => loadAbout(pair((l) => track(`music/x.${l}`)), 'en', false, () => false),
    { message: 'About: section "music", item "x": audio file not found.' },
  );
});

test('music: more than 4 tracks fail', () => {
  const entries = ['a', 'b', 'c', 'd', 'e'].flatMap((n) => [track(`music/${n}.en`), track(`music/${n}.uk`)]);
  assert.throws(() => loadAbout(entries, 'en'), /5 tracks/);
});
