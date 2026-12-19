import { test } from 'node:test';
import assert from 'node:assert/strict';
import { listPageTypes, auditUrls, isAuditExcluded } from '../src/lib/page-types.ts';

const noPosts = [
  '404.html',
  'index.html',
  'about/index.html',
  'authors/index.html',
  'contribute/index.html',
  'guides/index.html',
  'life/index.html',
  'posts/index.html',
  'privacy/index.html',
  'tags/index.html',
  'uk/404/index.html',
  'uk/index.html',
  'uk/about/index.html',
  'uk/authors/index.html',
  'uk/contribute/index.html',
  'uk/guides/index.html',
  'uk/life/index.html',
  'uk/posts/index.html',
  'uk/privacy/index.html',
  'uk/tags/index.html',
  'rss.xml',
];

test('with no detail pages, only the detail types are missing in both languages and the rest is present', () => {
  const entries = listPageTypes(noPosts);
  const missing = entries.filter((e) => e.url === null).map((e) => `${e.locale}:${e.type}`);
  assert.deepEqual(missing, [
    'en:post', 'en:tag', 'en:author', 'en:topic',
    'uk:post', 'uk:tag', 'uk:author', 'uk:topic',
  ]);
  assert.equal(entries.length, 26);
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
  assert.equal(urls.length, 18);
  assert.equal(auditUrls([...noPosts, 'tags/a/index.html', 'uk/tags/a/index.html']).length, 20);
  assert.ok(urls.includes('/') && urls.includes('/uk/about/'));
  assert.ok(!urls.some((u) => u.includes('404')));
});

test('isAuditExcluded matches the two 404 pages only', () => {
  assert.equal(isAuditExcluded('404.html'), true);
  assert.equal(isAuditExcluded('uk/404/index.html'), true);
  assert.equal(isAuditExcluded('uk/index.html'), false);
});

test('author and topic pages are found below their folders, not mistaken for the index pages', () => {
  const files = [...noPosts, 'authors/a-b/index.html', 'uk/authors/a-b/index.html', 'topics/design/index.html', 'uk/topics/design/index.html'];
  const entries = listPageTypes(files);
  assert.deepEqual(entries.filter((e) => e.type === 'author').map((e) => e.url), ['/authors/a-b/', '/uk/authors/a-b/']);
  assert.deepEqual(entries.filter((e) => e.type === 'topic').map((e) => e.url), ['/topics/design/', '/uk/topics/design/']);
  assert.equal(entries.find((e) => e.type === 'authors' && e.locale === 'en')?.url, '/authors/');
});
