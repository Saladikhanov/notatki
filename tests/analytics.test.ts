import test from 'node:test';
import assert from 'node:assert/strict';
import { parseMeasurementId } from '../src/config/analytics.ts';

test('a valid GA4 measurement ID is accepted, trimmed and upper-cased', () => {
  assert.equal(parseMeasurementId(' g-ab12cd34ef '), 'G-AB12CD34EF');
});

test('empty or malformed values turn analytics off', () => {
  for (const bad of [undefined, '', '  ', 'UA-12345-1', 'G-', 'G-<script>', 'GTM-ABC1234']) {
    assert.equal(parseMeasurementId(bad), null);
  }
});

test('the consent banner comes right after the skip link, so keyboard users reach it first', async () => {
  const { readFile } = await import('node:fs/promises');
  const base = await readFile(new URL('../src/layouts/Base.astro', import.meta.url), 'utf8');
  const skip = base.indexOf('<SkipLink');
  const banner = base.indexOf('<Analytics');
  const windowStart = base.indexOf('<div class="window">');
  assert.ok(skip !== -1 && skip < banner && banner < windowStart);
});
