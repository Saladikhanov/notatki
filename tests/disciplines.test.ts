import { test } from 'node:test';
import assert from 'node:assert/strict';
import { attachDisciplines, disciplineIndex, disciplinePath, isValidDisciplineId, parseDisciplineId, validateDisciplines } from '../src/lib/disciplines.ts';
import type { DisciplineEntryLike } from '../src/lib/disciplines.ts';
import type { Post } from '../src/lib/posts.ts';

function entry(id: string, data: Partial<DisciplineEntryLike['data']> = {}): DisciplineEntryLike {
  return { id, data: { label: 'Design', description: 'Product and interface design.', ...data } };
}

const pair = (id: string, data: Partial<DisciplineEntryLike['data']> = {}) => [
  entry(`${id}.en.md`, data),
  entry(`${id}.uk.md`, data),
];

test('parseDisciplineId reads the id and the language', () => {
  assert.deepEqual(parseDisciplineId('design.en.md'), { id: 'design', locale: 'en' });
  assert.deepEqual(parseDisciplineId('ux-research.uk'), { id: 'ux-research', locale: 'uk' });
});

test('parseDisciplineId rejects a bad file name and a bad id', () => {
  assert.throws(() => parseDisciplineId('design.md'), /Disciplines: bad file name "design\.md"/);
  assert.throws(() => parseDisciplineId('Design.en.md'), /invalid id "Design"/);
  assert.throws(() => parseDisciplineId('a_b.en.md'), /invalid id "a_b"/);
});

test('isValidDisciplineId has the same shape as a tag', () => {
  assert.equal(isValidDisciplineId('qa'), true);
  assert.equal(isValidDisciplineId('ux-research'), true);
  for (const bad of ['', 'QA', 'a--b', '-a', 'a-', 'a b']) assert.equal(isValidDisciplineId(bad), false, bad);
});

test('validateDisciplines accepts a good pair', () => {
  assert.doesNotThrow(() => validateDisciplines(pair('design')));
});

test('validateDisciplines: a missing language is named', () => {
  assert.throws(
    () => validateDisciplines([entry('design.en.md')]),
    /Disciplines: "design\.uk\.md" is missing\. Every discipline needs en and uk\./,
  );
});

test('validateDisciplines: duplicate file', () => {
  assert.throws(
    () => validateDisciplines([entry('design.en.md'), entry('design.en'), entry('design.uk.md')]),
    /duplicate "design" \(en\)/,
  );
});

test('validateDisciplines: label and description lengths', () => {
  assert.throws(() => validateDisciplines(pair('design', { label: '' })), /design\.en\.md: label must be 1 to 40/);
  assert.throws(() => validateDisciplines(pair('design', { label: 'l'.repeat(41) })), /label must be 1 to 40/);
  assert.throws(() => validateDisciplines(pair('design', { description: '' })), /description must be 1 to 160/);
  assert.throws(() => validateDisciplines(pair('design', { description: 'd'.repeat(161) })), /description must be 1 to 160/);
  assert.doesNotThrow(() => validateDisciplines(pair('design', { label: 'l'.repeat(40), description: 'd'.repeat(160) })));
});

test('disciplinePath gives the address in each language', () => {
  assert.equal(disciplinePath('design', 'en'), '/disciplines/design/');
  assert.equal(disciplinePath('design', 'uk'), '/uk/disciplines/design/');
});

function post(slug: string, locale: 'en' | 'uk', discipline: string | undefined, over: Partial<Post> = {}): Post {
  return {
    id: `${slug}/index.${locale}`, slug, locale, title: slug, summary: 's', date: new Date('2026-01-10'), tags: [], type: 'note',
    draft: false, featured: false, author: 'jane', discipline, section: 'posts', readingMinutes: 1, href: `/${slug}/`, ...over,
  };
}

const defs = [
  entry('design.en.md', { label: 'Design' }), entry('design.uk.md', { label: 'Дизайн' }),
  entry('qa.en.md', { label: 'QA' }), entry('qa.uk.md', { label: 'QA' }),
  entry('mobile.en.md', { label: 'Mobile' }), entry('mobile.uk.md', { label: 'Мобільна розробка' }),
];

test('disciplineIndex: only disciplines with a published post in the language, most posts first', () => {
  const posts = [
    post('a', 'en', 'qa'), post('b', 'en', 'design'), post('c', 'en', 'design', { date: new Date('2026-03-01') }),
    post('a', 'uk', 'qa'),
  ];
  const en = disciplineIndex(posts, defs, 'en');
  assert.deepEqual(en.map((d) => [d.id, d.count]), [['design', 2], ['qa', 1]]);
  assert.deepEqual(en[0]?.posts.map((p) => p.slug), ['c', 'b']); // newest first
  assert.deepEqual(disciplineIndex(posts, defs, 'uk').map((d) => d.id), ['qa']); // design has no uk post
  assert.equal(en.some((d) => d.id === 'mobile'), false); // defined, but no post
});

test('disciplineIndex: a life post and a post without a discipline are not counted', () => {
  const posts = [post('a', 'en', 'design', { section: 'life' }), post('b', 'en', undefined)];
  assert.deepEqual(disciplineIndex(posts, defs, 'en'), []);
});

test('disciplineIndex: uses the label of the language; ties by label', () => {
  const posts = [post('a', 'uk', 'qa'), post('b', 'uk', 'mobile')];
  assert.deepEqual(disciplineIndex(posts, defs, 'uk').map((d) => d.label), ['QA', 'Мобільна розробка']);
});

test('attachDisciplines adds the label of the post language', () => {
  const [en, uk, none] = attachDisciplines([post('a', 'en', 'design'), post('a', 'uk', 'design'), post('b', 'en', undefined)], defs);
  assert.equal(en?.disciplineLabel, 'Design');
  assert.equal(uk?.disciplineLabel, 'Дизайн');
  assert.equal(none?.disciplineLabel, undefined);
});
