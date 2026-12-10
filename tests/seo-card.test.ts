import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cardTree, fitTitle, AUTHOR_MAX_CHARS, TITLE_MAX_CHARS, CARD_WIDTH, CARD_HEIGHT } from '../src/lib/seo/card.ts';
import { glyphs } from '../src/lib/seo/glyphs.ts';

test('a short title stays as it is, with spaces cleaned', () => {
  assert.equal(fitTitle('A theme that does not flash'), 'A theme that does not flash');
  assert.equal(fitTitle('  two   words \n here '), 'two words here');
});

test('a long title is cut at a word boundary with an ellipsis, within the limit', () => {
  const long = 'A very long title about system design and how a small team keeps a large platform fast and calm over many years';
  const out = fitTitle(long);
  assert.ok(out.endsWith('…'));
  assert.ok(out.length <= TITLE_MAX_CHARS, `${out.length} characters`);
  assert.ok(long.startsWith(out.slice(0, -1)), 'the cut keeps the start of the title');
  assert.equal(long[out.length - 1], ' ', 'the cut falls on a word boundary');
  assert.doesNotMatch(out, / …$/);
});

test('one very long word is cut inside the word', () => {
  const out = fitTitle('x'.repeat(200));
  assert.equal(out.length, TITLE_MAX_CHARS);
  assert.ok(out.endsWith('…'));
});

test('a 200-character Ukrainian title ends in an ellipsis within the limit', () => {
  const uk = 'Перемикач мови, який зсував сторінку: як шрифт, що прийшов пізніше за решту сторінки, змінив ширину кнопок і зсунув усе поруч, і чому два файли шрифту, завантажені наперед, прибрали проблему повністю';
  assert.ok(uk.length >= 190);
  const out = fitTitle(uk);
  assert.ok(out.endsWith('…'));
  assert.ok(out.length <= TITLE_MAX_CHARS);
});

test('punctuation before the cut is dropped, so the ellipsis follows a word', () => {
  const out = fitTitle('Alpha beta gamma delta epsilon zeta eta theta iota kappa lambda, mu nu xi omicron pi rho sigma');
  assert.doesNotMatch(out, /[,;:.\-–—]…$/);
});

test('the card tree has the card size and keeps text out of the safe area', () => {
  const tree = cardTree({
    title: 'T',
    typeLabel: 'Note',
    date: '9 December 2026',
    glyph: glyphs.performance,
    siteName: 'Notatki',
    domain: 'notatki.dev',
    locale: 'en',
  });
  const style = tree.props.style as Record<string, number>;
  assert.equal(style.width, CARD_WIDTH);
  assert.equal(style.height, CARD_HEIGHT);
  // Panel inset 48 plus header, body and footer padding of at least 36 puts text 84 px or more from every edge.
  assert.ok(style.padding + 36 >= 64);
});

const textsOf = (node: unknown): string[] => {
  const n = node as { props?: { children?: unknown } };
  const c = n?.props?.children;
  if (typeof c === 'string') return [c];
  if (Array.isArray(c)) return c.flatMap(textsOf);
  return c ? textsOf(c) : [];
};

test('the header shows the author name between the type and the date, cut to fit', () => {
  const data = { title: 'T', typeLabel: 'Note', date: '9 December 2026', glyph: glyphs.performance, siteName: 'Notatki', domain: 'notatki.dev', locale: 'en' as const };
  assert.deepEqual(textsOf(cardTree({ ...data, authorName: 'Arsen Saladikhanov' })).slice(0, 3), ['Note', 'Arsen Saladikhanov', '9 December 2026']);
  assert.ok(!textsOf(cardTree(data)).includes('undefined'));
  const long = textsOf(cardTree({ ...data, authorName: 'Олександра-Марія Прізвище-Дуже-Довге-Подвійне' })).find((t) => t.startsWith('Олександра'));
  assert.ok(long && long.length <= AUTHOR_MAX_CHARS && long.endsWith('…'));
});
