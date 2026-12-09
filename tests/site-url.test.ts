import test from 'node:test';
import assert from 'node:assert/strict';
import { DEFAULT_SITE_URL, resolveSiteUrl } from '../src/config/site-url.ts';

test('the default site URL is the canonical apex domain over https, without a trailing slash', () => {
  assert.equal(DEFAULT_SITE_URL, 'https://notatki.dev');
  assert.equal(resolveSiteUrl(undefined), DEFAULT_SITE_URL);
  assert.equal(resolveSiteUrl('  '), DEFAULT_SITE_URL);
});

test('an override is trimmed and loses trailing slashes', () => {
  assert.equal(resolveSiteUrl(' http://localhost:4321/// '), 'http://localhost:4321');
});
