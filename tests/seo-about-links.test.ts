import { test } from 'node:test';
import assert from 'node:assert/strict';
import { projectSites } from '../src/lib/seo/about-links.ts';

const e = (id: string, links: { label: string; href: string }[] = []) => ({ id, data: { links } });

test('projectSites returns the Website link of each named item, in order', () => {
  const entries = [
    e('done/cutler.en', [{ label: 'Source on GitHub', href: 'https://github.com/x/c' }, { label: 'Website', href: 'https://cutler.example/en' }]),
    e('done/tlaloc.en', [{ label: 'Website', href: 'https://tlaloc.example/en' }]),
    e('done/tlaloc.uk', [{ label: 'Website', href: 'https://tlaloc.example/uk' }]),
  ];
  assert.deepEqual(projectSites(entries), ['https://tlaloc.example/en', 'https://cutler.example/en']);
});

test('a missing item or link is skipped, not invented', () => {
  assert.deepEqual(projectSites([e('done/tlaloc.en', [{ label: 'Source on GitHub', href: 'https://github.com/x' }])]), []);
  assert.deepEqual(projectSites([]), []);
});
