import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildFeed } from '../src/lib/seo/feed.ts';

const channel = {
  title: 'Notatki',
  link: 'https://notatki.dev/',
  description: 'A blog',
  language: 'en',
  selfUrl: 'https://notatki.dev/rss.xml',
};
const item = (slug: string, date: string, extra = {}) => ({
  title: `Post ${slug}`,
  link: `https://notatki.dev/posts/${slug}/`,
  date: new Date(date),
  summary: 'Summary.',
  tags: ['performance'],
  author: 'A Person',
  ...extra,
});

test('items come newest first whatever the input order', () => {
  const xml = buildFeed(channel, [item('old', '2026-01-01'), item('new', '2026-12-09'), item('mid', '2026-06-01')]);
  const order = [...xml.matchAll(/<link>https:\/\/notatki\.dev\/posts\/([a-z]+)\//g)].map((m) => m[1]);
  assert.deepEqual(order, ['new', 'mid', 'old']);
});

test('the channel names its language, its own address and the newest date', () => {
  const xml = buildFeed(channel, [item('a', '2026-12-09')]);
  assert.match(xml, /<language>en<\/language>/);
  assert.match(xml, /<atom:link href="https:\/\/notatki\.dev\/rss\.xml" rel="self" type="application\/rss\+xml" \/>/);
  assert.match(xml, /<lastBuildDate>Wed, 09 Dec 2026 00:00:00 GMT<\/lastBuildDate>/);
});

test('an item has guid equal to link, an RFC 822 date, the summary and one category per tag', () => {
  const xml = buildFeed(channel, [item('a', '2026-12-09', { tags: ['performance', 'accessibility'] })]);
  assert.match(xml, /<guid isPermaLink="true">https:\/\/notatki\.dev\/posts\/a\/<\/guid>/);
  assert.match(xml, /<pubDate>Wed, 09 Dec 2026 00:00:00 GMT<\/pubDate>/);
  assert.match(xml, /<description>Summary\.<\/description>/);
  assert.equal((xml.match(/<category>/g) ?? []).length, 2);
});

test('text is escaped', () => {
  const xml = buildFeed(channel, [item('a', '2026-12-09', { title: 'A & B <tag> "q"', summary: "it's <b>" })]);
  assert.match(xml, /<title>A &amp; B &lt;tag&gt; &quot;q&quot;<\/title>/);
  assert.match(xml, /<description>it&apos;s &lt;b&gt;<\/description>/);
  assert.ok(!xml.includes('<tag>'));
});

test('no posts gives a valid channel with no item and no lastBuildDate', () => {
  const xml = buildFeed(channel, []);
  assert.ok(!xml.includes('<item>'));
  assert.ok(!xml.includes('lastBuildDate'));
  assert.match(xml, /<\/channel>\s*<\/rss>/);
});

test('the channel declares the dc namespace and each item names its author', () => {
  const xml = buildFeed(channel, [item('a', '2026-12-09'), item('b', '2026-12-08', { author: 'Б & В' })]);
  assert.match(xml, /xmlns:dc="http:\/\/purl\.org\/dc\/elements\/1\.1\/"/);
  assert.equal((xml.match(/<dc:creator>/g) ?? []).length, 2);
  assert.match(xml, /<dc:creator>A Person<\/dc:creator>/);
  assert.match(xml, /<dc:creator>Б &amp; В<\/dc:creator>/);
  assert.doesNotMatch(xml, /@[a-z0-9-]+\.[a-z]/i);
});
