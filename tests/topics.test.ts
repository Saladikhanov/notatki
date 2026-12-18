import { test } from 'node:test';
import assert from 'node:assert/strict';
import { attachTopics, topicIndex, topicPath, isValidTopicId, parseTopicId, validateTopics } from '../src/lib/topics.ts';
import type { TopicEntryLike } from '../src/lib/topics.ts';
import { publishedPosts } from '../src/lib/posts.ts';
import type { Post, PostEntryLike } from '../src/lib/posts.ts';

function entry(id: string, data: Partial<TopicEntryLike['data']> = {}): TopicEntryLike {
  return { id, data: { label: 'Frontend', description: 'Web interfaces.', ...data } };
}

const pair = (id: string, data: Partial<TopicEntryLike['data']> = {}) => [
  entry(`${id}.en.md`, data),
  entry(`${id}.uk.md`, data),
];

test('parseTopicId reads the id and the language', () => {
  assert.deepEqual(parseTopicId('frontend.en.md'), { id: 'frontend', locale: 'en' });
  assert.deepEqual(parseTopicId('ux-research.uk'), { id: 'ux-research', locale: 'uk' });
});

test('parseTopicId rejects a bad file name and a bad id', () => {
  assert.throws(() => parseTopicId('frontend.md'), /Topics: bad file name "frontend\.md"/);
  assert.throws(() => parseTopicId('Frontend.en.md'), /invalid id "Frontend"/);
  assert.throws(() => parseTopicId('a_b.en.md'), /invalid id "a_b"/);
});

test('isValidTopicId has the same shape as a tag', () => {
  assert.equal(isValidTopicId('ai'), true);
  assert.equal(isValidTopicId('ux-research'), true);
  for (const bad of ['', 'AI', 'a--b', '-a', 'a-', 'a b']) assert.equal(isValidTopicId(bad), false, bad);
});

test('validateTopics accepts a good pair', () => {
  assert.doesNotThrow(() => validateTopics(pair('frontend')));
});

test('validateTopics: a missing language is named', () => {
  assert.throws(
    () => validateTopics([entry('frontend.en.md')]),
    /Topics: "frontend\.uk\.md" is missing\. Every topic needs en and uk\./,
  );
});

test('validateTopics: duplicate file', () => {
  assert.throws(
    () => validateTopics([entry('frontend.en.md'), entry('frontend.en'), entry('frontend.uk.md')]),
    /duplicate "frontend" \(en\)/,
  );
});

test('validateTopics: label and description lengths', () => {
  assert.throws(() => validateTopics(pair('ai', { label: '' })), /ai\.en\.md: label must be 1 to 40/);
  assert.throws(() => validateTopics(pair('ai', { label: 'l'.repeat(41) })), /label must be 1 to 40/);
  assert.throws(() => validateTopics(pair('ai', { description: '' })), /description must be 1 to 160/);
  assert.throws(() => validateTopics(pair('ai', { description: 'd'.repeat(161) })), /description must be 1 to 160/);
  assert.doesNotThrow(() => validateTopics(pair('ai', { label: 'l'.repeat(40), description: 'd'.repeat(160) })));
});

test('topicPath gives the address in each language', () => {
  assert.equal(topicPath('ai', 'en'), '/topics/ai/');
  assert.equal(topicPath('ai', 'uk'), '/uk/topics/ai/');
});

function post(slug: string, locale: 'en' | 'uk', topics: string[], over: Partial<Post> = {}): Post {
  return {
    id: `${slug}/index.${locale}`, slug, locale, title: slug, summary: 's', date: new Date('2026-01-10'), tags: [], type: 'note',
    draft: false, featured: false, author: 'jane', topics, section: 'posts', readingMinutes: 1, href: `/${slug}/`, ...over,
  };
}

const defs = [
  entry('ai.en.md', { label: 'AI' }), entry('ai.uk.md', { label: 'AI' }),
  entry('qa.en.md', { label: 'QA' }), entry('qa.uk.md', { label: 'QA' }),
  entry('design.en.md', { label: 'Design' }), entry('design.uk.md', { label: 'Дизайн' }),
  entry('mobile.en.md', { label: 'Mobile' }), entry('mobile.uk.md', { label: 'Мобільна розробка' }),
];

test('topicIndex: a post with two topics counts once in each', () => {
  const posts = [post('a', 'en', ['ai', 'qa']), post('b', 'en', ['qa'])];
  const en = topicIndex(posts, defs, 'en');
  assert.deepEqual(en.map((t) => [t.id, t.count]), [['qa', 2], ['ai', 1]]);
  assert.deepEqual(en.find((t) => t.id === 'ai')?.posts.map((p) => p.slug), ['a']);
  assert.deepEqual(en.find((t) => t.id === 'qa')?.posts.map((p) => p.slug), ['a', 'b']);
});

test('topicIndex: only topics with a post in the language; most posts first, then label; newest first', () => {
  const posts = [
    post('a', 'en', ['qa']), post('b', 'en', ['design']), post('c', 'en', ['design'], { date: new Date('2026-03-01') }),
    post('a', 'uk', ['qa']),
  ];
  const en = topicIndex(posts, defs, 'en');
  assert.deepEqual(en.map((t) => [t.id, t.count]), [['design', 2], ['qa', 1]]);
  assert.deepEqual(en[0]?.posts.map((p) => p.slug), ['c', 'b']); // newest first
  assert.deepEqual(topicIndex(posts, defs, 'uk').map((t) => t.id), ['qa']); // design has no uk post
  assert.equal(en.some((t) => t.id === 'mobile'), false); // defined, but no post
});

test('topicIndex: ties by label in the page language', () => {
  const posts = [post('a', 'uk', ['qa']), post('b', 'uk', ['mobile']), post('c', 'uk', ['ai'])];
  assert.deepEqual(topicIndex(posts, defs, 'uk').map((t) => t.label), ['AI', 'QA', 'Мобільна розробка']);
});

test('topicIndex: a life post and a post without topics are not counted', () => {
  const posts = [post('a', 'en', ['design'], { section: 'life' }), post('b', 'en', [])];
  assert.deepEqual(topicIndex(posts, defs, 'en'), []);
});

test('topicIndex: a draft post is not counted and does not make a topic live', () => {
  const raw = (id: string, topics: string[], draft: boolean): PostEntryLike => ({
    id,
    data: { title: id, summary: 's', date: new Date('2026-01-10'), tags: [], type: 'note', draft, featured: false, author: 'jane', topics },
    body: 'words',
  });
  // The same call posts-data.ts makes in a build.
  const published = publishedPosts([raw('a/index.en', ['ai'], false), raw('d/index.en', ['mobile', 'ai'], true)], { includeDrafts: false });
  const en = topicIndex(published, defs, 'en');
  assert.deepEqual(en.map((t) => [t.id, t.count]), [['ai', 1]]);
  assert.equal(en.some((t) => t.id === 'mobile'), false);
});

test('attachTopics adds the labels of the post language, in the post order', () => {
  const [en, uk, none] = attachTopics(
    [post('a', 'en', ['qa', 'design']), post('a', 'uk', ['qa', 'design']), post('b', 'en', [])],
    defs,
  );
  assert.deepEqual(en?.topicLabels, ['QA', 'Design']);
  assert.deepEqual(uk?.topicLabels, ['QA', 'Дизайн']);
  assert.equal(none?.topicLabels, undefined);
});
