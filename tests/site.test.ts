import { test } from 'node:test';
import assert from 'node:assert/strict';
import { contactLinks, site } from '../src/config/site.ts';

test('with all links null, the contact list is empty', () => {
  assert.deepEqual(contactLinks({ linkedin: null, github: null, email: null }), []);
});

test('the shipped links are the ones the owner gave', () => {
  assert.deepEqual(contactLinks(site.links), [
    { kind: 'linkedin', href: 'https://www.linkedin.com/in/saladikhanov' },
    { kind: 'github', href: 'https://github.com/Saladikhanov' },
    { kind: 'email', href: 'mailto:saladikhanov@gmail.com' },
  ]);
});

test('the Lighthouse score stays null until it is measured', () => {
  assert.equal(site.quality.lighthouse, null);
});

test('a given value renders as a link, and email uses mailto', () => {
  const links = contactLinks({ linkedin: 'https://example.test/in/x', github: null, email: 'a@example.test' });
  assert.deepEqual(links, [
    { kind: 'linkedin', href: 'https://example.test/in/x' },
    { kind: 'email', href: 'mailto:a@example.test' },
  ]);
});

test('the bio line is set in both languages and does not claim openness to roles', () => {
  for (const locale of ['en', 'uk'] as const) {
    assert.ok(site.bio[locale].length > 0);
    assert.doesNotMatch(site.bio[locale], /open to roles/i);
  }
  assert.equal(site.bio.en, 'Software engineer, Lisbon (remote-friendly)');
});

test('the tagline is set in both languages and is the owner decision of 2026-12-10', () => {
  assert.equal(site.tagline.en, 'Notes from everyone who builds software');
  assert.equal(site.tagline.uk, 'Нотатки тих, хто створює софт');
});

test('the repository address is the one the owner confirmed on 2026-12-10, and is https', () => {
  assert.equal(site.repoUrl, 'https://github.com/Saladikhanov/notatki');
});
