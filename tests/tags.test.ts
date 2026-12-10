import { test } from 'node:test';
import assert from 'node:assert/strict';
import { isValidTag, tagIndex, tagPath, countForm, countText, tagMeta } from '../src/lib/tags.ts';
import type { Post } from '../src/lib/posts.ts';

function post(slug: string, locale: 'en' | 'uk', tags: string[], date = '2026-01-10', title = slug): Post {
  return {
    id: `${slug}/index.${locale}`,
    slug,
    locale,
    title,
    summary: 's',
    date: new Date(date),
    tags,
    type: 'note',
    draft: false,
    featured: false,
    author: 'jane',
    discipline: 'engineering',
    section: 'posts',
    readingMinutes: 1,
    href: `/${slug}/`,
  };
}

test('isValidTag accepts letters, digits and single hyphens only', () => {
  for (const ok of ['bff', 'api', 'ci-cd', 'web3', 'a1-b2-c3']) assert.equal(isValidTag(ok), true, ok);
  for (const bad of ['', 'Привіт', 'a--b', '-a', 'a-', 'a b', 'a_b', 'A', 'a/b', 'é']) assert.equal(isValidTag(bad), false, bad);
});

test('tagIndex orders by count, then tag; posts newest first', () => {
  const posts = [
    post('a', 'en', ['x', 'y'], '2026-01-01'),
    post('b', 'en', ['x'], '2026-03-01'),
    post('c', 'en', ['z'], '2026-02-01'),
    post('d', 'en', ['y'], '2026-04-01'),
  ];
  const index = tagIndex(posts, 'en');
  assert.deepEqual(index.map((e) => [e.tag, e.count]), [['x', 2], ['y', 2], ['z', 1]]);
  assert.deepEqual(index[0]!.posts.map((p) => p.slug), ['b', 'a']);
  assert.deepEqual(index[1]!.posts.map((p) => p.slug), ['d', 'a']);
});

test('posts with the same date are ordered by title', () => {
  const posts = [post('b', 'en', ['x'], '2026-01-01', 'Beta'), post('a', 'en', ['x'], '2026-01-01', 'Alpha')];
  assert.deepEqual(tagIndex(posts, 'en')[0]!.posts.map((p) => p.title), ['Alpha', 'Beta']);
});

test('a duplicate tag in one post counts once', () => {
  const index = tagIndex([post('a', 'en', ['x', 'x'])], 'en');
  assert.equal(index[0]!.count, 1);
});

test('a tag exists per language: only posts of that language count', () => {
  const posts = [post('a', 'en', ['x', 'only-en']), post('a', 'uk', ['x'])];
  assert.deepEqual(tagIndex(posts, 'en').map((e) => e.tag).sort(), ['only-en', 'x']);
  assert.deepEqual(tagIndex(posts, 'uk').map((e) => e.tag), ['x']);
  assert.deepEqual(tagIndex([], 'en'), []);
});

test('tagPath gives the address in each language', () => {
  assert.equal(tagPath('bff', 'en'), '/tags/bff/');
  assert.equal(tagPath('bff', 'uk'), '/uk/tags/bff/');
});

test('plural forms: English', () => {
  assert.deepEqual([0, 1, 2, 5].map((n) => countForm('en', n)), ['other', 'one', 'other', 'other']);
  assert.equal(countText('en', 1), '1\u00a0post');
  assert.equal(countText('en', 2), '2\u00a0posts');
  assert.equal(countText('en', 0), '0\u00a0posts');
});

test('plural forms: Ukrainian', () => {
  assert.deepEqual(
    [0, 1, 2, 5, 11, 21, 22].map((n) => countForm('uk', n)),
    ['many', 'one', 'few', 'many', 'many', 'one', 'few'],
  );
  assert.equal(countText('uk', 1), '1\u00a0допис');
  assert.equal(countText('uk', 2), '2\u00a0дописи');
  assert.equal(countText('uk', 5), '5\u00a0дописів');
  assert.equal(countText('uk', 21), '21\u00a0допис');
});

test('tagMeta names the tag and the count in each language', () => {
  assert.deepEqual(tagMeta('bff', 2, 'en'), {
    title: 'bff | Tags | Notatki',
    description: 'Posts tagged “bff”: 2 posts.',
  });
  assert.deepEqual(tagMeta('bff', 5, 'uk'), {
    title: 'bff | Теги | Notatki',
    description: 'Дописи з тегом «bff»: 5 дописів.',
  });
  assert.notEqual(tagMeta('a', 1, 'en').title, tagMeta('b', 1, 'en').title);
});
