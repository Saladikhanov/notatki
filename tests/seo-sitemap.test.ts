import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildSitemap, buildRobots } from '../src/lib/seo/sitemap.ts';

const home = { urls: { en: 'https://notatki.dev/', uk: 'https://notatki.dev/uk/' } };

test('each page gives one url per language with all alternates and x-default', () => {
  const xml = buildSitemap([home]);
  assert.equal((xml.match(/<url>/g) ?? []).length, 2);
  assert.match(xml, /<loc>https:\/\/notatki\.dev\/<\/loc>/);
  assert.match(xml, /<loc>https:\/\/notatki\.dev\/uk\/<\/loc>/);
  assert.equal((xml.match(/hreflang="en" href="https:\/\/notatki\.dev\/"/g) ?? []).length, 2);
  assert.equal((xml.match(/hreflang="uk" href="https:\/\/notatki\.dev\/uk\/"/g) ?? []).length, 2);
  assert.equal((xml.match(/hreflang="x-default" href="https:\/\/notatki\.dev\/"/g) ?? []).length, 2);
});

test('lastmod shows only when given, as a UTC day', () => {
  const xml = buildSitemap([{ ...home, lastmod: new Date('2026-12-09T22:00:00Z') }, { urls: { en: 'https://notatki.dev/about/', uk: 'https://notatki.dev/uk/about/' } }]);
  assert.equal((xml.match(/<lastmod>2026-12-09<\/lastmod>/g) ?? []).length, 2);
  assert.equal((xml.match(/<lastmod>/g) ?? []).length, 2);
});

test('a page with one language has one url and no alternate for the missing one', () => {
  const xml = buildSitemap([{ urls: { uk: 'https://notatki.dev/uk/x/' } }]);
  assert.equal((xml.match(/<url>/g) ?? []).length, 1);
  assert.doesNotMatch(xml, /hreflang="en"/);
  assert.match(xml, /hreflang="x-default" href="https:\/\/notatki\.dev\/uk\/x\/"/);
});

test('urls are escaped and an empty list is a valid empty urlset', () => {
  assert.match(buildSitemap([{ urls: { en: 'https://notatki.dev/a?b=1&c=2' } }]), /a\?b=1&amp;c=2/);
  const empty = buildSitemap([]);
  assert.match(empty, /<urlset[^>]*>\n<\/urlset>/);
});

test('robots allows crawling and names the sitemap', () => {
  assert.equal(buildRobots('https://notatki.dev/sitemap.xml'), 'User-agent: *\nAllow: /\n\nSitemap: https://notatki.dev/sitemap.xml\n');
});
