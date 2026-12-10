import { test } from 'node:test';
import assert from 'node:assert/strict';
import { routes } from '../src/i18n/routes.ts';
import type { RouteTable } from '../src/i18n/routes.ts';
import { switcherState, localeFromPath } from '../src/i18n/utils.ts';

test('a page with a translation gives a link to the other language', () => {
  const state = switcherState('about', 'en');
  assert.deepEqual(state, { kind: 'link', href: '/uk/about/', lang: 'uk', label: 'Українська' });
  const back = switcherState('about', 'uk');
  assert.deepEqual(back, { kind: 'link', href: '/about/', lang: 'en', label: 'English' });
});

test('a page with no translation gives a message, not a link', () => {
  const table: RouteTable = { ...routes, posts: { en: '/posts/' } };
  const state = switcherState('posts', 'en', table);
  assert.equal(state.kind, 'none');
  if (state.kind === 'none') assert.equal(state.message, 'This page is not translated yet.');
});

test('localeFromPath reads the /uk prefix', () => {
  assert.equal(localeFromPath('/'), 'en');
  assert.equal(localeFromPath('/about/'), 'en');
  assert.equal(localeFromPath('/uk/'), 'uk');
  assert.equal(localeFromPath('/uk/about/'), 'uk');
  assert.equal(localeFromPath('/ukulele/'), 'en');
});

test('a page with its own paths uses them for the switcher', async () => {
  const { tableWith } = await import('../src/i18n/routes.ts');
  const table = tableWith('posts', { en: '/posts/a/', uk: '/uk/posts/a/' });
  assert.deepEqual(switcherState('posts', 'en', table), { kind: 'link', href: '/uk/posts/a/', lang: 'uk', label: 'Українська' });
  assert.deepEqual(switcherState('posts', 'uk', table), { kind: 'link', href: '/posts/a/', lang: 'en', label: 'English' });
});

test('a locale missing from the paths gives the not translated state', async () => {
  const { tableWith } = await import('../src/i18n/routes.ts');
  const table = tableWith('posts', { en: '/posts/a/' });
  assert.equal(switcherState('posts', 'en', table).kind, 'none');
  assert.equal(switcherState('posts', 'uk', table).kind, 'link');
});

test('a missing pair gives a link to the fallback when the page names one', () => {
  const table: RouteTable = { ...routes, tags: { en: '/tags/only-en/' } };
  const state = switcherState('tags', 'en', table, '/uk/tags/');
  assert.deepEqual(state, { kind: 'link', href: '/uk/tags/', lang: 'uk', label: 'Українська' });
  assert.equal(switcherState('tags', 'en', table).kind, 'none');
});

test('a pair that exists wins over the fallback', () => {
  const state = switcherState('about', 'en', routes, '/uk/tags/');
  assert.equal(state.kind === 'link' && state.href, '/uk/about/');
});
