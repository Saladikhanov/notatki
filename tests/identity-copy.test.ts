import { test } from 'node:test';
import assert from 'node:assert/strict';
import { site } from '../src/config/site.ts';
import { ui } from '../src/i18n/ui.ts';
import { locales } from '../src/i18n/locales.ts';

// Feature 011, US4: no page presents Notatki as one person's blog, and nothing says "Open to roles".
// First-person wording on home, footer and descriptions is read by hand (specs/011-multi-author/review/us4).
const banned = [/personal blog/i, /особист\S*\s+блог/i, /open to roles/i];

test('no UI string, tagline or bio line calls the site a personal blog or says Open to roles', () => {
  for (const locale of locales) {
    const texts = [...Object.entries(ui[locale]), ['tagline', site.tagline[locale]], ['bio', site.bio[locale]]] as [string, string][];
    for (const [key, text] of texts) {
      for (const re of banned) assert.doesNotMatch(text, re, `${locale} ${key}`);
    }
  }
});

test('the home and about meta descriptions fit a search snippet', () => {
  for (const locale of locales) {
    for (const key of ['home.description', 'about.description', 'posts.description', 'life.description'] as const) {
      assert.ok(ui[locale][key].length <= 160, `${locale} ${key} is ${ui[locale][key].length} characters`);
    }
  }
});
