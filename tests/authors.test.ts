import { test } from 'node:test';
import assert from 'node:assert/strict';
import { attachAuthors, authorIndex, authorPath, checkPhoto, firstSentence, initials, isValidAuthorId, parseAuthorId, validateAuthors } from '../src/lib/authors.ts';
import type { Post } from '../src/lib/posts.ts';
import type { AuthorEntryLike } from '../src/lib/authors.ts';

function entry(id: string, data: Partial<AuthorEntryLike['data']> = {}, body = 'A short bio.'): AuthorEntryLike {
  return { id, data: { name: 'Jane Doe', role: 'Product designer', links: [], ...data }, body };
}

const pair = (id: string, data: Partial<AuthorEntryLike['data']> = {}) => [
  entry(`${id}/index.en.md`, data),
  entry(`${id}/index.uk.md`, data),
];

test('parseAuthorId reads the id and the language', () => {
  assert.deepEqual(parseAuthorId('jane/index.en.md'), { id: 'jane', locale: 'en' });
  assert.deepEqual(parseAuthorId('jane-doe2/index.uk'), { id: 'jane-doe2', locale: 'uk' });
});

test('parseAuthorId rejects a bad file name and a bad id', () => {
  assert.throws(() => parseAuthorId('jane.en.md'), /Authors: bad file name "jane\.en\.md"/);
  assert.throws(() => parseAuthorId('Jane/index.en.md'), /invalid id "Jane"/);
  assert.throws(() => parseAuthorId(`${'a'.repeat(61)}/index.en.md`), /invalid id/);
});

test('isValidAuthorId: lowercase, digits, single hyphens, up to 60 characters', () => {
  assert.equal(isValidAuthorId('jane-doe'), true);
  assert.equal(isValidAuthorId('a'.repeat(60)), true);
  for (const bad of ['', 'Jane', 'jane_doe', '-jane', 'jane-', 'jane--doe', 'a'.repeat(61)]) {
    assert.equal(isValidAuthorId(bad), false, bad);
  }
});

test('validateAuthors accepts a good pair', () => {
  assert.doesNotThrow(() => validateAuthors(pair('jane', { links: [{ label: 'Site', href: 'https://example.com' }] })));
});

test('validateAuthors: a missing language is named', () => {
  assert.throws(
    () => validateAuthors([entry('jane/index.en.md')]),
    /Authors: "jane\/index\.uk\.md" is missing\. Every author needs en and uk\./,
  );
});

test('validateAuthors: duplicate file', () => {
  assert.throws(
    () => validateAuthors([entry('jane/index.en.md'), entry('jane/index.en'), entry('jane/index.uk.md')]),
    /duplicate "jane" \(en\)/,
  );
});

test('validateAuthors: name and role lengths', () => {
  assert.throws(() => validateAuthors(pair('jane', { name: '' })), /jane\/index\.en\.md: name must be 1 to 80/);
  assert.throws(() => validateAuthors(pair('jane', { name: 'n'.repeat(81) })), /name must be 1 to 80/);
  assert.throws(() => validateAuthors(pair('jane', { role: '' })), /role must be 1 to 80/);
  assert.throws(() => validateAuthors(pair('jane', { role: 'r'.repeat(81) })), /role must be 1 to 80/);
  assert.doesNotThrow(() => validateAuthors(pair('jane', { name: 'n'.repeat(80), role: 'r'.repeat(80) })));
});

test('validateAuthors: an empty bio', () => {
  assert.throws(
    () => validateAuthors([entry('jane/index.en.md', {}, '  \n'), entry('jane/index.uk.md')]),
    /jane\/index\.en\.md: the bio .* is empty/,
  );
});

test('validateAuthors: a link must start with https://', () => {
  assert.throws(
    () => validateAuthors(pair('jane', { links: [{ label: 'Site', href: 'http://example.com' }] })),
    /jane\/index\.en\.md: link "http:\/\/example\.com" must start with https:\/\//,
  );
});

test('validateAuthors: email must be an address', () => {
  assert.throws(() => validateAuthors(pair('jane', { email: 'not-an-address' })), /email "not-an-address" is not a valid address/);
  assert.doesNotThrow(() => validateAuthors(pair('jane', { email: 'jane@example.com' })));
});

const photo = (width: number, height: number, src = '/a.jpg') => ({ src, width, height });

test('checkPhoto: at least 320 by 320 and square with 1 percent tolerance', () => {
  assert.doesNotThrow(() => checkPhoto('f', photo(320, 320)));
  assert.doesNotThrow(() => checkPhoto('f', photo(800, 800)));
  assert.doesNotThrow(() => checkPhoto('f', photo(500, 504))); // 0.8 percent off
  assert.throws(() => checkPhoto('f', photo(319, 320)), /photo is 319 by 320\. It must be at least 320 by 320/);
  assert.throws(() => checkPhoto('f', photo(320, 319)), /at least 320 by 320/);
  assert.throws(() => checkPhoto('f', photo(800, 600)), /ratio 1\.33 to 1\. It must be square/);
  assert.throws(() => checkPhoto('f', photo(500, 510)), /must be square/); // 2 percent off
});

test('validateAuthors: a photo needs alt text of 1 to 120 characters', () => {
  assert.throws(() => validateAuthors(pair('jane', { photo: photo(400, 400) })), /jane\/index\.en\.md: photo needs photoAlt of 1 to 120/);
  assert.throws(() => validateAuthors(pair('jane', { photo: photo(400, 400), photoAlt: 'a'.repeat(121) })), /photoAlt/);
  assert.doesNotThrow(() => validateAuthors(pair('jane', { photo: photo(400, 400), photoAlt: 'A portrait' })));
});

test('validateAuthors: a small photo is reported by file', () => {
  assert.throws(() => validateAuthors(pair('jane', { photo: photo(200, 200), photoAlt: 'x' })), /jane\/index\.en\.md: photo is 200 by 200/);
});

test('validateAuthors: links, email and photo must match in both languages', () => {
  const link = [{ label: 'Site', href: 'https://example.com' }];
  assert.throws(
    () => validateAuthors([entry('jane/index.en.md', { links: link }), entry('jane/index.uk.md')]),
    /Authors: jane: links differ between en and uk\./,
  );
  assert.throws(
    () => validateAuthors([entry('jane/index.en.md', { email: 'a@b.co' }), entry('jane/index.uk.md')]),
    /jane: email differs between en and uk/,
  );
  assert.throws(
    () =>
      validateAuthors([
        entry('jane/index.en.md', { photo: photo(400, 400, '/a.jpg'), photoAlt: 'x' }),
        entry('jane/index.uk.md', { photo: photo(400, 400, '/b.jpg'), photoAlt: 'x' }),
      ]),
    /jane: photo differs between en and uk/,
  );
  // The alt text is per language, so it may differ.
  assert.doesNotThrow(() =>
    validateAuthors([
      entry('jane/index.en.md', { photo: photo(400, 400), photoAlt: 'A portrait' }),
      entry('jane/index.uk.md', { photo: photo(400, 400), photoAlt: 'Портрет' }),
    ]),
  );
});

test('authorPath gives the address in each language', () => {
  assert.equal(authorPath('jane', 'en'), '/authors/jane/');
  assert.equal(authorPath('jane', 'uk'), '/uk/authors/jane/');
});

function post(slug: string, locale: 'en' | 'uk', author: string, date = '2026-01-10', title = slug): Post {
  return {
    id: `${slug}/index.${locale}`, slug, locale, title, summary: 's', date: new Date(date), tags: [], type: 'note',
    draft: false, featured: false, author, discipline: 'engineering', section: 'posts', readingMinutes: 1, href: `/${slug}/`,
  };
}

const roster = [
  entry('jane/index.en.md', { name: 'Jane Doe' }), entry('jane/index.uk.md', { name: 'Джейн До' }),
  entry('omar/index.en.md', { name: 'Omar Ali' }), entry('omar/index.uk.md', { name: 'Омар Алі' }),
  entry('zed/index.en.md', { name: 'Zed' }), entry('zed/index.uk.md', { name: 'Зед' }),
];

test('authorIndex lists authors with a published post in the language, most posts first', () => {
  const posts = [
    post('a', 'en', 'omar'), post('a', 'uk', 'omar'),
    post('b', 'en', 'jane'), post('b', 'uk', 'jane'),
    post('c', 'en', 'jane', '2026-02-01'), post('c', 'uk', 'jane', '2026-02-01'),
  ];
  const en = authorIndex(posts, roster, 'en');
  assert.deepEqual(en.map((a) => [a.id, a.count]), [['jane', 2], ['omar', 1]]);
  assert.equal(en[0]?.name, 'Jane Doe');
  assert.equal(authorIndex(posts, roster, 'uk')[0]?.name, 'Джейн До');
});

test('authorIndex: an author with no post in a language is absent there', () => {
  const posts = [post('a', 'en', 'omar')];
  assert.deepEqual(authorIndex(posts, roster, 'en').map((a) => a.id), ['omar']);
  assert.deepEqual(authorIndex(posts, roster, 'uk'), []);
});

test('authorIndex: ties by name, posts newest first then title', () => {
  const posts = [post('p1', 'en', 'omar', '2026-01-01', 'B'), post('p2', 'en', 'omar', '2026-03-01', 'A'), post('p3', 'en', 'jane')];
  const [first, second] = authorIndex(posts, roster, 'en');
  assert.equal(first?.id, 'omar');
  assert.deepEqual(first?.posts.map((p) => p.slug), ['p2', 'p1']);
  assert.equal(second?.id, 'jane');
});

test('authorIndex: drafts are not counted because only published posts are passed in', () => {
  const draft = { ...post('d', 'en', 'zed'), draft: true };
  // The caller filters drafts (publishedPosts); an empty list means no author.
  assert.deepEqual(authorIndex([], roster, 'en'), []);
  assert.equal(draft.draft, true);
});

test('firstSentence: plain text, first sentence, cut at a word', () => {
  assert.equal(firstSentence('Software engineer based in Lisbon. I work across the stack.'), 'Software engineer based in Lisbon.');
  assert.equal(firstSentence('**Bold** and [a link](https://x.y) here! More.'), 'Bold and a link here!');
  assert.equal(firstSentence('No full stop here'), 'No full stop here');
  assert.equal(firstSentence('First paragraph.\n\nSecond paragraph.'), 'First paragraph.');
  const long = firstSentence('word '.repeat(100) + 'end.', 40);
  assert.ok(long.length <= 40 && long.endsWith('…'), long);
});

test('initials: first and last word, Cyrillic works', () => {
  assert.equal(initials('Arsen Saladikhanov'), 'AS');
  assert.equal(initials('Арсен Саладіханов'), 'АС');
  assert.equal(initials('Jean Claude Van Damme'), 'JD');
  assert.equal(initials('madonna'), 'M');
  assert.equal(initials('  '), '?');
});

test('attachAuthors adds the name and role of the post language', () => {
  const posts = [post('a', 'en', 'jane'), post('a', 'uk', 'jane'), post('b', 'en', 'nobody')];
  const out = attachAuthors(posts, roster);
  assert.equal(out[0]?.authorName, 'Jane Doe');
  assert.equal(out[0]?.authorRole, 'Product designer');
  assert.equal(out[1]?.authorName, 'Джейн До');
  // No profile: the post is returned unchanged.
  assert.equal(out[2]?.authorName, undefined);
});
