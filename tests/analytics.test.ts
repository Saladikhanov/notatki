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
