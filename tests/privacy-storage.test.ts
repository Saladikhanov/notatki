import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { storageItems } from '../src/config/storage-items.ts';
import { ui } from '../src/i18n/ui.ts';
import type { UiKey } from '../src/i18n/ui.ts';

function walk(dir: string, out: string[] = []): string[] {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) walk(path, out);
    else if (/\.(ts|js|astro)$/.test(name)) out.push(path);
  }
  return out;
}

test('every file under src/ that writes browser storage is in the privacy registry', () => {
  const writers = walk('src')
    .filter((f) => /\b(?:local|session)Storage\b/.test(readFileSync(f, 'utf8')) || /\bsetItem\(/.test(readFileSync(f, 'utf8')))
    .filter((f) => /\bsetItem\(/.test(readFileSync(f, 'utf8')))
    .map((f) => f.split('\\').join('/'))
    .sort();
  const listed = [...new Set(storageItems.map((i) => i.file))].sort();
  assert.deepEqual(writers, listed, 'a file writes storage without being listed in src/config/storage-items.ts (or the reverse): update the registry and the privacy page text');
});

test('each registered key appears in its file', () => {
  for (const item of storageItems) {
    assert.ok(readFileSync(item.file, 'utf8').includes(item.key), `${item.file} does not contain the key ${item.key}`);
  }
});

test('every item has a name and a purpose in both languages', () => {
  for (const item of storageItems) for (const locale of ['en', 'uk'] as const) for (const part of ['name', 'purpose']) {
    const text = ui[locale][`privacy.item.${item.id}.${part}` as UiKey];
    assert.ok(text && text.length > (part === 'name' ? 3 : 10), `privacy.item.${item.id}.${part} is missing in ${locale}`);
  }
});

test('the privacy documents exist in both languages', () => {
  for (const id of ['privacy', 'privacy-analytics']) for (const locale of ['en', 'uk']) {
    assert.ok(readFileSync(`src/content/docs/${id}.${locale}.md`, 'utf8').includes('title:'));
  }
});

test('the withdrawal button is named the same in the page text and in the footer, in both languages', () => {
  for (const locale of ['en', 'uk'] as const) {
    const label = ui[locale]['analytics.choice'];
    const text = readFileSync(`src/content/docs/privacy-analytics.${locale}.md`, 'utf8');
    assert.ok(text.includes(locale === 'en' ? 'Analytics choice' : 'Вибір щодо аналітики'), `the page does not name the button in ${locale}`);
    assert.ok(label === (locale === 'en' ? 'Analytics choice' : 'Вибір щодо аналітики'));
  }
});
