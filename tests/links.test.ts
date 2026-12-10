import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  collectRefs,
  collectIds,
  classify,
  resolveRef,
  pathToFile,
  fileToPageUrl,
  checkPage,
} from '../src/lib/links.ts';

const HOST = 'notatki.dev';
const files = new Set([
  'index.html',
  'posts/index.html',
  'uk/index.html',
  'rss.xml',
  '_astro/app.abc.css',
  '404.html',
]);
const idsByFile: Record<string, string[]> = {
  'index.html': ['main', 'start'],
  'posts/index.html': ['list'],
};
const idsOf = (f: string) => new Set(idsByFile[f] ?? []);
const run = (html: string, pageUrl = '/') => checkPage({ pageUrl, html, siteHost: HOST, files, idsOf });

test('collectRefs reads href and src from real tags only', () => {
  const html = `<a href="/posts/">x</a><img src='/a.png'><code>&lt;a href="/nope/"&gt;</code>
    <script>var s = '<a href="/in-script/">';</script><!-- <a href="/comment/"> --><script src="/app.js"></script>`;
  assert.deepEqual(
    collectRefs(html).map((r) => r.value),
    ['/posts/', '/a.png', '/app.js'],
  );
});

test('a ">" inside a quoted attribute does not end the tag', () => {
  const refs = collectRefs('<a title="a > b" href="/posts/">x</a>');
  assert.deepEqual(refs.map((r) => r.value), ['/posts/']);
});

test('collectIds finds ids and legacy anchor names', () => {
  assert.deepEqual([...collectIds('<h2 id="a">x</h2><a name="b"></a><p class="id">')].sort(), ['a', 'b']);
});

test('classify separates internal, external and ignored', () => {
  assert.equal(classify('/posts/', HOST), 'internal');
  assert.equal(classify('../x/', HOST), 'internal');
  assert.equal(classify('#main', HOST), 'internal');
  assert.equal(classify('https://notatki.dev/about/', HOST), 'internal');
  assert.equal(classify('https://github.com/x', HOST), 'external');
  assert.equal(classify('//example.com/x', HOST), 'external');
  for (const v of ['mailto:a@b.c', 'tel:+1', 'data:image/png;base64,AA', 'javascript:void(0)', '']) {
    assert.equal(classify(v, HOST), 'ignored');
  }
});

test('pathToFile and fileToPageUrl', () => {
  assert.equal(pathToFile('/'), 'index.html');
  assert.equal(pathToFile('/posts/'), 'posts/index.html');
  assert.equal(pathToFile('/posts'), 'posts/index.html');
  assert.equal(pathToFile('/rss.xml'), 'rss.xml');
  assert.equal(fileToPageUrl('index.html'), '/');
  assert.equal(fileToPageUrl('uk/about/index.html'), '/uk/about/');
  assert.equal(fileToPageUrl('404.html'), '/404.html');
});

test('resolveRef handles relative paths, queries and fragments', () => {
  assert.deepEqual(resolveRef('../posts/?q=1#list', '/uk/about/'), { path: '/uk/posts/', fragment: 'list' });
  assert.deepEqual(resolveRef('https://notatki.dev/posts/', '/'), { path: '/posts/', fragment: null });
});

test('valid directory link, asset and feed pass', () => {
  const r = run('<a href="/posts/">p</a><link href="/_astro/app.abc.css"><a href="/rss.xml">r</a><a href="/uk/">u</a>');
  assert.deepEqual(r.problems, []);
});

test('a broken link is reported with the page and the missing file', () => {
  const r = run('<a href="/missing/">x</a>', '/posts/');
  assert.equal(r.problems.length, 1);
  assert.equal(r.problems[0].page, '/posts/');
  assert.match(r.problems[0].reason, /missing\/index\.html/);
});

test('a fragment that exists passes and one that does not fails', () => {
  assert.deepEqual(run('<a href="/posts/#list">x</a>').problems, []);
  const bad = run('<a href="/posts/#nope">x</a>');
  assert.equal(bad.problems.length, 1);
  assert.match(bad.problems[0].reason, /nope/);
});

test('same-page fragments are checked against the page; #top and # always pass', () => {
  assert.deepEqual(run('<a href="#main">x</a><a href="#top">t</a><a href="#">h</a>', '/').problems, []);
  assert.equal(run('<a href="#gone">x</a>', '/').problems.length, 1);
});

test('external links are collected, not checked; ignored schemes are skipped', () => {
  const r = run('<a href="https://github.com/x">g</a><a href="mailto:a@b.c">m</a><img src="data:image/png;base64,AA">');
  assert.deepEqual(r.problems, []);
  assert.deepEqual(r.external, ['https://github.com/x']);
});

test('query string is ignored and paths are case sensitive', () => {
  assert.deepEqual(run('<a href="/posts/?x=1">x</a>').problems, []);
  assert.equal(run('<a href="/Posts/">x</a>').problems.length, 1);
});
