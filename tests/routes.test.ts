import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pageKeys, routes, alternateFor, episodePath } from '../src/i18n/routes.ts';
import { locales } from '../src/i18n/locales.ts';

test('every page key has a path in both locales', () => {
  for (const key of pageKeys) {
    for (const locale of locales) {
      assert.ok(routes[key][locale], `${key} has no ${locale} path`);
    }
  }
});

test('alternateFor is symmetric', () => {
  for (const key of pageKeys) {
    const uk = alternateFor(key, 'en');
    const en = alternateFor(key, 'uk');
    assert.equal(en, routes[key].en);
    assert.equal(uk, routes[key].uk);
    assert.equal(alternateFor(key, 'uk'), routes[key].en);
  }
});

test('English paths never start with /uk/, Ukrainian paths always do', () => {
  for (const key of pageKeys) {
    assert.ok(!routes[key].en!.startsWith('/uk/'), `${key} en`);
    assert.ok(routes[key].uk!.startsWith('/uk/'), `${key} uk`);
  }
});

test('paths start with / and end with / except notFound', () => {
  for (const key of pageKeys) {
    for (const locale of locales) {
      const path = routes[key][locale]!;
      assert.ok(path.startsWith('/'), `${key} ${locale} start`);
      if (key !== 'notFound') assert.ok(path.endsWith('/'), `${key} ${locale} end`);
    }
  }
  assert.equal(routes.notFound.en, '/404');
  assert.equal(routes.notFound.uk, '/uk/404');
});

test('life has a path in both languages and postPath builds post URLs', async () => {
  const { postPath } = await import('../src/i18n/routes.ts');
  assert.equal(routes.life.en, '/life/');
  assert.equal(routes.life.uk, '/uk/life/');
  assert.equal(postPath('my-post', 'en'), '/posts/my-post/');
  assert.equal(postPath('my-post', 'uk'), '/uk/posts/my-post/');
});

test('xDefaultPath is English when it exists, else the page that exists', async () => {
  const { xDefaultPath } = await import('../src/i18n/routes.ts');
  const both = { ...routes, tags: { en: '/tags/x/', uk: '/uk/tags/x/' } };
  const onlyUk = { ...routes, tags: { uk: '/uk/tags/x/' } };
  const onlyEn = { ...routes, tags: { en: '/tags/x/' } };
  assert.equal(xDefaultPath(both, 'tags'), '/tags/x/');
  assert.equal(xDefaultPath(onlyUk, 'tags'), '/uk/tags/x/');
  assert.equal(xDefaultPath(onlyEn, 'tags'), '/tags/x/');
  assert.equal(xDefaultPath(routes, 'home'), '/');
});

test('the podcast page has a path in both languages and episodePath follows the post slug', () => {
  assert.equal(routes.podcast.en, '/podcast/');
  assert.equal(routes.podcast.uk, '/uk/podcast/');
  assert.equal(episodePath('my-post', 'en'), '/podcast/my-post/');
  assert.equal(episodePath('my-post', 'uk'), '/uk/podcast/my-post/');
});
