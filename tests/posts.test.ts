import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  parsePostId,
  normaliseTag,
  readingMinutes,
  validatePosts,
  publishedPosts,
  listFor,
  neighbours,
  checkCover,
} from '../src/lib/posts.ts';
import type { PostEntryLike } from '../src/lib/posts.ts';

// The ids that authors and topics define in these tests.
const refs = { authorIds: new Set(['jane', 'omar']), topicIds: new Set(['frontend', 'design', 'ai', 'qa']) };

function entry(id: string, data: Partial<PostEntryLike['data']> = {}, body = 'Some words here.'): PostEntryLike {
  return {
    id,
    data: {
      title: 'A title',
      summary: 'A summary.',
      date: new Date('2026-01-10'),
      tags: [],
      type: 'note',
      draft: false,
      featured: false,
      author: 'jane',
      topics: ['frontend'],
      ...data,
    },
    body,
  };
}

const pair = (slug: string, data: Partial<PostEntryLike['data']> = {}) => [
  entry(`${slug}/index.en`, data),
  entry(`${slug}/index.uk`, data),
];

test('parsePostId reads slug and locale', () => {
  assert.deepEqual(parsePostId('my-post/index.en'), { slug: 'my-post', locale: 'en' });
  assert.deepEqual(parsePostId('a1/index.uk'), { slug: 'a1', locale: 'uk' });
});

test('parsePostId rejects bad file names', () => {
  for (const id of ['my-post.en', 'my-post/index', 'my-post/other.en', 'my-post/index.fr', 'a/b/index.en']) {
    assert.throws(() => parsePostId(id), /^Error: Posts: bad file name/, id);
  }
});

test('parsePostId rejects invalid slugs (FR-003)', () => {
  for (const slug of ['My-Post', 'my_post', 'my post', 'тест']) {
    assert.throws(() => parsePostId(`${slug}/index.en`), /Posts: invalid slug/, slug);
  }
  assert.throws(() => parsePostId(`${'a'.repeat(81)}/index.en`), /Posts: invalid slug/);
  assert.throws(() => parsePostId('My-Post/index.en'), /Posts: invalid slug "My-Post"/);
  assert.equal(parsePostId(`${'a'.repeat(80)}/index.en`).slug.length, 80);
});

test('normaliseTag trims, lowercases and joins words with hyphens', () => {
  assert.equal(normaliseTag('  System Design '), 'system-design');
  assert.equal(normaliseTag('web_performance'), 'web-performance');
  assert.equal(normaliseTag('a  --  b'), 'a-b');
  assert.equal(normaliseTag('Життя'), 'життя');
});

test('readingMinutes: words / 200 rounded up, minimum 1, counts Cyrillic', () => {
  assert.equal(readingMinutes(''), 1);
  assert.equal(readingMinutes('one two three'), 1);
  assert.equal(readingMinutes(Array(200).fill('word').join(' ')), 1);
  assert.equal(readingMinutes(Array(201).fill('word').join(' ')), 2);
  assert.equal(readingMinutes(Array(450).fill('слово').join(' ')), 3);
  // Letters and digits runs count as words: "it's" is two.
  assert.equal(readingMinutes("it's ".repeat(100)), 1);
  assert.equal(readingMinutes("it's ".repeat(101)), 2);
});

test('validatePosts accepts a good pair and a one-language draft', () => {
  const draftOnly = entry('wip/index.en', { draft: true });
  assert.doesNotThrow(() => validatePosts([...pair('good'), draftOnly], refs));
});

test('a published post missing a language fails and names the language', () => {
  assert.throws(
    () => validatePosts([entry('solo/index.en')], refs),
    /Posts: "solo" has no uk version/,
  );
  assert.throws(
    () => validatePosts([entry('solo/index.uk')], refs),
    /Posts: "solo" has no en version/,
  );
});

test('the same slug twice in one language fails and names both files', () => {
  assert.throws(
    () => validatePosts([entry('dup/index.en'), entry('dup/index.en'), entry('dup/index.uk')], refs),
    /Posts: duplicate slug "dup" \(en\): dup\/index\.en, dup\/index\.en/,
  );
});

test('index.en.md and index.en.mdx for one slug count as a duplicate and name both files', () => {
  assert.throws(
    () => validatePosts([entry('dup/index.en.md'), entry('dup/index.en.mdx'), entry('dup/index.uk.mdx')], refs),
    /Posts: duplicate slug "dup" \(en\): dup\/index\.en\.md, dup\/index\.en\.mdx/,
  );
  assert.deepEqual(parsePostId('a/index.uk.mdx'), { slug: 'a', locale: 'uk' });
  assert.throws(() => parsePostId('a/index.en.txt'), /Posts: bad file name/);
});

test('a pair that differs in draft, type or life fails and names both files', () => {
  assert.throws(
    () => validatePosts([entry('p/index.en', { draft: true }), entry('p/index.uk')], refs),
    /Posts: "p" differs in draft: p\/index\.en, p\/index\.uk/,
  );
  assert.throws(
    () => validatePosts([entry('p/index.en', { type: 'guide' }), entry('p/index.uk')], refs),
    /Posts: "p" differs in type/,
  );
  assert.throws(
    () => validatePosts([entry('p/index.en', { tags: ['Life'] }), entry('p/index.uk')], refs),
    /Posts: "p" differs in life/,
  );
});

test('a pair may differ in date, tags and featured', () => {
  assert.doesNotThrow(() =>
    validatePosts([
      entry('p/index.en', { date: new Date('2026-01-01'), tags: ['a'], featured: true }),
      entry('p/index.uk', { date: new Date('2026-02-01'), tags: ['b'], featured: false }),
    ], refs),
  );
});

test('updated before date fails', () => {
  assert.throws(
    () => validatePosts(pair('p', { updated: new Date('2025-01-01') }), refs),
    /Posts: p\/index\.(en|uk): updated is before date/,
  );
});

test('an image without alt text fails and names the file', () => {
  const bad = entry('p/index.en', {}, 'Text ![](/x.png) more');
  assert.throws(
    () => validatePosts([bad, entry('p/index.uk')], refs),
    /Posts: image without alt text in p\/index\.en/,
  );
  assert.doesNotThrow(() => validatePosts([entry('p/index.en', {}, '![ok](/x.png)'), entry('p/index.uk')], refs));
});

test('publishedPosts adds section, reading time, normalised tags and href', () => {
  const posts = publishedPosts(
    [
      entry('a/index.en', { tags: ['System Design', 'system_design'] }, 'x '.repeat(450)),
      entry('a/index.uk', { tags: ['Life'] }),
    ].map((e) => e),
    { includeDrafts: false },
  );
  const en = posts.find((p) => p.locale === 'en')!;
  assert.deepEqual(en.tags, ['system-design']);
  assert.equal(en.section, 'posts');
  assert.equal(en.readingMinutes, 3);
  assert.equal(en.href, '/posts/a/');
  const uk = posts.find((p) => p.locale === 'uk')!;
  assert.equal(uk.section, 'life');
  assert.equal(uk.href, '/uk/posts/a/');
});

test('drafts are dropped unless includeDrafts is set', () => {
  const entries = [...pair('pub'), entry('wip/index.en', { draft: true })];
  assert.equal(publishedPosts(entries, { includeDrafts: false }).length, 2);
  assert.equal(publishedPosts(entries, { includeDrafts: true }).length, 3);
});

test('lists: posts, guides, life by language, sorted by date then slug', () => {
  const entries = [
    ...pair('old', { date: new Date('2026-01-01') }),
    ...pair('new', { date: new Date('2026-03-01'), type: 'guide' }),
    ...pair('same-b', { date: new Date('2026-02-01') }),
    ...pair('same-a', { date: new Date('2026-02-01') }),
    ...pair('mine', { date: new Date('2026-04-01'), tags: ['life'] }),
  ];
  const posts = publishedPosts(entries, { includeDrafts: false });
  assert.deepEqual(listFor(posts, 'en', 'posts').map((p) => p.slug), ['new', 'same-a', 'same-b', 'old']);
  assert.deepEqual(listFor(posts, 'uk', 'guides').map((p) => p.slug), ['new']);
  assert.deepEqual(listFor(posts, 'en', 'life').map((p) => p.slug), ['mine']);
  assert.ok(listFor(posts, 'en', 'posts').every((p) => p.locale === 'en'));
});

test('a life guide is not in the Guides list', () => {
  const posts = publishedPosts(pair('g', { type: 'guide', tags: ['life'] }), { includeDrafts: false });
  assert.equal(listFor(posts, 'en', 'guides').length, 0);
  assert.equal(listFor(posts, 'en', 'life').length, 1);
});

test('neighbours: previous is older, next is newer, within one section and language', () => {
  const entries = [
    ...pair('a', { date: new Date('2026-01-01') }),
    ...pair('b', { date: new Date('2026-02-01') }),
    ...pair('c', { date: new Date('2026-03-01') }),
    ...pair('l', { date: new Date('2026-02-15'), tags: ['life'] }),
  ];
  const posts = publishedPosts(entries, { includeDrafts: false });
  const b = posts.find((p) => p.slug === 'b' && p.locale === 'en')!;
  const n = neighbours(posts, b);
  assert.equal(n.previous?.slug, 'a');
  assert.equal(n.next?.slug, 'c');
  const a = posts.find((p) => p.slug === 'a' && p.locale === 'en')!;
  assert.equal(neighbours(posts, a).previous, undefined);
  const l = posts.find((p) => p.slug === 'l' && p.locale === 'en')!;
  assert.deepEqual(neighbours(posts, l), { previous: undefined, next: undefined });
});

test('a cover must be at least 1200 by 630 with the ratio 1.91 to 1', () => {
  const cover = (width: number, height: number) => ({ src: '/c.jpg', width, height });
  assert.doesNotThrow(() => checkCover('p/index.en', cover(1200, 630)));
  assert.doesNotThrow(() => checkCover('p/index.en', cover(2400, 1256)));
  assert.throws(() => checkCover('p/index.en', cover(1000, 524)), /cover of p\/index\.en is 1000 by 524/);
  assert.throws(() => checkCover('p/index.en', cover(1200, 800)), /ratio 1\.50/);
  assert.throws(() => checkCover('p/index.en', cover(2400, 1200)), /ratio 2\.00/);
});

test('a bad cover fails validation and names the file', () => {
  const bad = entry('p/index.en', { cover: { src: '/c.jpg', width: 800, height: 400 } });
  assert.throws(() => validatePosts([bad, entry('p/index.uk')], refs), /Posts: cover of p\/index\.en/);
  const good = entry('p/index.en', { cover: { src: '/c.jpg', width: 1200, height: 630 } });
  assert.doesNotThrow(() => validatePosts([good, entry('p/index.uk')], refs));
});

test('a tag that is not a valid address fails and names the file and the tag (FR-015)', () => {
  assert.throws(
    () => validatePosts(pair('t', { tags: ['Привіт'] }), refs),
    /Posts: t\/index\.en: tag "Привіт" is not a valid address/,
  );
  assert.throws(() => validatePosts(pair('t', { tags: ['a_b c!'] }), refs), /tag "a_b c!" is not a valid address/);
});

test('current style tags pass; a tag that normalises to nothing is dropped, not an error', () => {
  assert.doesNotThrow(() => validatePosts(pair('t', { tags: ['architecture', 'BFF ', 'ci cd', '  ', '--'] }), refs));
});

test('validatePosts: author must exist and the message lists the defined authors', () => {
  assert.throws(
    () => validatePosts(pair('a', { author: 'nobody' }), refs),
    /Posts: a\/index\.en: author "nobody" does not exist\. Defined authors: jane, omar\./,
  );
});

test('validatePosts: a topic must exist and the message lists the defined topics', () => {
  assert.throws(
    () => validatePosts(pair('a', { topics: ['frontend', 'ops'] }), refs),
    /Posts: a\/index\.en: topic "ops" does not exist\. Defined topics: ai, design, frontend, qa\./,
  );
});

test('validatePosts: a post without topics fails unless it is tagged life', () => {
  assert.throws(() => validatePosts(pair('a', { topics: undefined }), refs), /topics are missing/);
  assert.throws(() => validatePosts(pair('a', { topics: [] }), refs), /topics are missing/);
  assert.doesNotThrow(() => validatePosts(pair('a', { topics: undefined, tags: ['life'] }), refs));
  // A life post that lists a topic still needs a defined one.
  assert.throws(() => validatePosts(pair('a', { topics: ['ops'], tags: ['life'] }), refs), /topic "ops"/);
});

test('validatePosts: a topic may not repeat', () => {
  assert.throws(() => validatePosts(pair('a', { topics: ['ai', 'ai'] }), refs), /topic "ai" is listed twice/);
});

test('validatePosts: 1 to 3 topics', () => {
  assert.doesNotThrow(() => validatePosts(pair('a', { topics: ['ai', 'qa', 'design'] }), refs));
  assert.throws(
    () => validatePosts(pair('a', { topics: ['ai', 'qa', 'design', 'frontend'] }), refs),
    /a\/index\.en: 4 topics\. Use 1 to 3\./,
  );
});

test('validatePosts: a leftover discipline fails with a message that names topics', () => {
  assert.throws(
    () => validatePosts(pair('a', { discipline: 'qa' }), refs),
    /a\/index\.en: "discipline" is replaced by "topics"\. Use topics: \[qa\]\./,
  );
});

test('validatePosts: the two languages of a post name the same author and topics', () => {
  assert.throws(
    () => validatePosts([entry('p/index.en', { author: 'omar' }), entry('p/index.uk')], refs),
    /"p" differs in author: p\/index\.en, p\/index\.uk/,
  );
  assert.throws(
    () => validatePosts([entry('p/index.en', { topics: ['design'] }), entry('p/index.uk')], refs),
    /"p" differs in topics: p\/index\.en, p\/index\.uk/,
  );
  // Same topics, different order.
  assert.throws(
    () => validatePosts([entry('p/index.en', { topics: ['ai', 'qa'] }), entry('p/index.uk', { topics: ['qa', 'ai'] })], refs),
    /"p" differs in topics/,
  );
});

test('publishedPosts carries author and topics', () => {
  const [post] = publishedPosts([entry('p/index.en', { author: 'omar', topics: ['ai', 'qa'] })], { includeDrafts: false });
  assert.equal(post?.author, 'omar');
  assert.deepEqual(post?.topics, ['ai', 'qa']);
  const [life] = publishedPosts([entry('l/index.en', { topics: undefined, tags: ['life'] })], { includeDrafts: false });
  assert.deepEqual(life?.topics, []);
});
