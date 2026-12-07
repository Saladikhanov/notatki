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
