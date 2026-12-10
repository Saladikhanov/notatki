import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

// The contributor guide (feature 011) names every field a contributor writes, in both languages, and keeps in
// step with the schema in src/content.config.ts: a new field there must be mentioned in the guide.

const guide = (locale: 'en' | 'uk') => readFileSync(`src/content/docs/contribute.${locale}.md`, 'utf8');
const config = readFileSync('src/content.config.ts', 'utf8');

const required = [
  'name', 'role', 'links', 'label', 'href', 'email', 'photo', 'photoAlt',
  'description', 'author', 'discipline', 'title', 'summary', 'date', 'tags', 'type',
];

// Field names of one collection schema: keys at the top level of its z.object({ ... }).
function schemaFields(collection: string): string[] {
  const start = config.indexOf(`const ${collection} = defineCollection`);
  assert.ok(start >= 0, `collection ${collection} not found`);
  const end = config.indexOf('\n});', start);
  const block = config.slice(start, end);
  const obj = block.slice(block.indexOf('z.object({'));
  return [...obj.matchAll(/^ {4}(\w+):/gm)].map((m) => m[1] as string);
}

for (const locale of ['en', 'uk'] as const) {
  test(`guide (${locale}): frontmatter has a title and a description`, () => {
    const text = guide(locale);
    assert.match(text, /^---\ntitle: ".+"\ndescription: ".+"\n---/);
  });

  test(`guide (${locale}): names every required field`, () => {
    const text = guide(locale);
    for (const field of required) assert.ok(text.includes(`\`${field}\``), `${locale}: field "${field}" is not mentioned`);
  });

  test(`guide (${locale}): names the licence, the review, the canonical link and the pull request`, () => {
    const text = guide(locale);
    assert.match(text, /CC BY/);
    assert.match(text, /pull request/i);
    assert.match(text, /canonical|канонічн/i);
    assert.match(text, /CC BY 4\.0/);
    assert.doesNotMatch(text, /LICENCE-WORDING-PENDING/);
  });

  test(`guide (${locale}): every schema field of authors, posts and disciplines is mentioned`, () => {
    const text = guide(locale);
    for (const collection of ['authors', 'posts', 'disciplines']) {
      for (const field of schemaFields(collection)) {
        assert.ok(text.includes(`\`${field}\``), `${locale}: schema field "${collection}.${field}" is not in the guide`);
      }
    }
  });

  // Writing standard: sentences stay short. A long sentence is a warning, not a failure, below 30 words.
  test(`guide (${locale}): no sentence is longer than 30 words`, () => {
    const prose = guide(locale)
      .replace(/^---[\s\S]*?---/, '')
      .replace(/```[\s\S]*?```/g, '')
      .replace(/`[^`]*`/g, 'x');
    const long = prose
      .split(/(?<=[.!?])\s+|\n+/)
      .map((s) => s.trim())
      .filter((s) => s.split(/\s+/).length > 30);
    assert.deepEqual(long, []);
  });
}

test('both guides have the same headings structure', () => {
  const count = (l: 'en' | 'uk') => (guide(l).match(/^#{2,3} /gm) ?? []).length;
  assert.equal(count('en'), count('uk'));
});
