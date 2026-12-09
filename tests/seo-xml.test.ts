import { test } from 'node:test';
import assert from 'node:assert/strict';
import { escapeXml, rfc822, isoDate } from '../src/lib/seo/xml.ts';

test('escapeXml escapes the five XML characters', () => {
  assert.equal(escapeXml(`a & b < c > d " e ' f`), 'a &amp; b &lt; c &gt; d &quot; e &apos; f');
  assert.equal(escapeXml('Привіт, ґанок'), 'Привіт, ґанок');
});

test('rfc822 writes a UTC date', () => {
  assert.equal(rfc822(new Date('2026-12-09T00:00:00Z')), 'Wed, 09 Dec 2026 00:00:00 GMT');
  assert.equal(rfc822(new Date('2027-01-02T13:05:09Z')), 'Sat, 02 Jan 2027 13:05:09 GMT');
});

test('isoDate writes the UTC day', () => {
  assert.equal(isoDate(new Date('2026-12-09T23:59:59Z')), '2026-12-09');
});
