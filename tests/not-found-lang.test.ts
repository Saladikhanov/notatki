import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

// The root 404 file serves every unknown address. This script shows the Ukrainian text on /uk/ addresses.
const code = readFileSync(new URL('../src/scripts/not-found-lang.js', import.meta.url), 'utf8');

function run(pathname: string) {
  const en = { hidden: false };
  const uk = { hidden: true, getAttribute: (name: string) => (name === 'data-title' ? 'Сторінку не знайдено | Notatki' : null) };
  const document = {
    title: 'Page not found | Notatki',
    documentElement: { lang: 'en' },
    querySelector: (selector: string) => (selector === '[data-nf=en]' ? en : selector === '[data-nf=uk]' ? uk : null),
  };
  vm.runInNewContext(code, { location: { pathname }, document });
  return { en, uk, document };
}

test('an English address keeps the English text', () => {
  for (const path of ['/nope/', '/nope', '/posts/nope/', '/ukraine/', '/']) {
    const { en, uk, document } = run(path);
    assert.equal(en.hidden, false, path);
    assert.equal(uk.hidden, true, path);
    assert.equal(document.documentElement.lang, 'en', path);
    assert.equal(document.title, 'Page not found | Notatki', path);
  }
});

test('a /uk/ address shows the Ukrainian text, language and title', () => {
  for (const path of ['/uk/nope/', '/uk/posts/nope/', '/uk/x']) {
    const { en, uk, document } = run(path);
    assert.equal(en.hidden, true, path);
    assert.equal(uk.hidden, false, path);
    assert.equal(document.documentElement.lang, 'uk', path);
    assert.equal(document.title, 'Сторінку не знайдено | Notatki', path);
  }
});
