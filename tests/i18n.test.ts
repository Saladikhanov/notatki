import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ui } from '../src/i18n/ui.ts';

test('en and uk have the same UI keys', () => {
  const en = Object.keys(ui.en).sort();
  const uk = Object.keys(ui.uk).sort();
  assert.deepEqual(uk, en);
});

test('no UI string is empty', () => {
  for (const locale of ['en', 'uk'] as const) {
    for (const [key, value] of Object.entries(ui[locale])) {
      assert.ok(value.trim().length > 0, `${locale}.${key} is empty`);
    }
  }
});

test('formatDate writes a plain day in each language and ignores the time zone', async () => {
  const { formatDate } = await import('../src/i18n/utils.ts');
  const date = new Date('2026-12-09');
  assert.equal(formatDate(date, 'en'), 'December 9, 2026');
  assert.match(formatDate(date, 'uk'), /^9 грудня 2026/);
  assert.equal(formatDate(new Date('2026-01-01T00:00:00Z'), 'en'), 'January 1, 2026');
});

test('reading time and code strings exist in both languages', () => {
  for (const locale of ['en', 'uk'] as const) {
    assert.ok(ui[locale]['post.readingTime'].includes('{n}'), `${locale} reading time slot`);
    for (const key of ['code.copy', 'code.copied', 'code.manual', 'nav.life', 'life.title'] as const) {
      assert.ok(ui[locale][key], `${locale}.${key}`);
    }
  }
});

test('tag strings exist in both languages and carry their slots', () => {
  for (const locale of ['en', 'uk'] as const) {
    for (const form of ['one', 'few', 'many', 'other'] as const) {
      assert.ok(ui[locale][`tags.count.${form}`].includes('{n}'), `${locale} tags.count.${form} slot`);
    }
    assert.ok(ui[locale]['tags.pageDescription'].includes('{tag}'), `${locale} description slot tag`);
    assert.ok(ui[locale]['tags.pageDescription'].includes('{count}'), `${locale} description slot count`);
    for (const key of ['tags.all', 'tags.empty', 'tags.lead'] as const) assert.ok(ui[locale][key], `${locale}.${key}`);
  }
  assert.doesNotMatch(ui.en['tags.lead'], /will list/);
});
