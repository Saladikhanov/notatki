import { test } from 'node:test';
import assert from 'node:assert/strict';
import { listPageTypes, auditUrls, isAuditExcluded } from '../src/lib/page-types.ts';

const noPosts = [
  '404.html',
  'index.html',
  'about/index.html',
  'guides/index.html',
  'life/index.html',
  'posts/index.html',
  'tags/index.html',
  'uk/404/index.html',
  'uk/index.html',
  'uk/about/index.html',
  'uk/guides/index.html',
  'uk/life/index.html',
  'uk/posts/index.html',
  'uk/tags/index.html',
  'rss.xml',
];

test('with no posts or tag pages, "post" and "tag" are missing in both languages and the rest is present', () => {
  const entries = listPageTypes(noPosts);
  const missing = entries.filter((e) => e.url === null).map((e) => `${e.locale}:${e.type}`);
  assert.deepEqual(missing, ['en:post', 'en:tag', 'uk:post', 'uk:tag']);
  assert.equal(entries.length, 16);
});

test('a post page is found in each language and the list page is not mistaken for it', () => {
  const files = [...noPosts, 'posts/first/index.html', 'uk/posts/first/index.html'];
  const post = listPageTypes(files).filter((e) => e.type === 'post');
  assert.deepEqual(post.map((e) => e.url), ['/posts/first/', '/uk/posts/first/']);
});

test('a tag page below /tags/ is a tag, not a post', () => {
  const files = [...noPosts, 'tags/leadership/index.html', 'uk/tags/leadership/index.html'];
  const entries = listPageTypes(files);
  assert.equal(entries.find((e) => e.type === 'post' && e.locale === 'en')?.url, null);
  assert.deepEqual(entries.filter((e) => e.type === 'tag').map((e) => e.url), ['/tags/leadership/', '/uk/tags/leadership/']);
});

test('the tags page itself is not a tag page', () => {
  assert.equal(listPageTypes(noPosts).find((e) => e.type === 'tag' && e.locale === 'en')?.url, null);
});

test('auditUrls lists present types once and leaves out both 404 pages', () => {
  const urls = auditUrls(noPosts);
  assert.equal(urls.length, 12);
  assert.equal(auditUrls([...noPosts, 'tags/a/index.html', 'uk/tags/a/index.html']).length, 14);
  assert.ok(urls.includes('/') && urls.includes('/uk/about/'));
  assert.ok(!urls.some((u) => u.includes('404')));
});

test('isAuditExcluded matches the two 404 pages only', () => {
  assert.equal(isAuditExcluded('404.html'), true);
  assert.equal(isAuditExcluded('uk/404/index.html'), true);
  assert.equal(isAuditExcluded('uk/index.html'), false);
});
