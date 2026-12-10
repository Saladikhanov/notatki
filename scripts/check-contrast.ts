// Checks WCAG contrast of every text and background pair in both themes.
// Run: node scripts/check-contrast.ts
// - Normal text needs 4.5:1. UI parts (focus ring) need 3:1.
// - White text on the jelly gradient is the documented exception (constitution v1.4.1: the active pill, the primary button and the iPod selected row):
//   it is reported, and it does not fail the run.
// - The two dark blocks in tokens.css must have identical values.
import { readFileSync } from 'node:fs';
import { cardColors } from '../src/lib/seo/card.ts';
import { darkPalette, lightPalette } from '../src/config/shiki/themes.ts';

const css = readFileSync(new URL('../src/styles/tokens.css', import.meta.url), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');

// Return the text between the braces that follow `header`, matching nested braces.
function block(source: string, header: string): string {
  const start = source.indexOf(header);
  if (start === -1) throw new Error(`Block not found: ${header}`);
  const open = source.indexOf('{', start);
  let depth = 0;
  for (let i = open; i < source.length; i++) {
    if (source[i] === '{') depth++;
    if (source[i] === '}') depth--;
    if (depth === 0) return source.slice(open + 1, i);
  }
  throw new Error(`Unclosed block: ${header}`);
}

function tokens(body: string): Record<string, string> {
  const result: Record<string, string> = {};
  for (const match of body.matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)) result[match[1]] = match[2].trim();
  return result;
}

const light = tokens(block(css, ':root {'));
const darkMedia = tokens(block(block(css, '@media (prefers-color-scheme: dark)'), ':root:not('));
const darkManual = tokens(block(css, ":root[data-theme='dark']"));
const dark = { ...light, ...darkManual };

const failures: string[] = [];

// The two dark blocks must match.
for (const key of new Set([...Object.keys(darkMedia), ...Object.keys(darkManual)])) {
  if (darkMedia[key] !== darkManual[key]) {
    failures.push(`Dark blocks differ for ${key}: media="${darkMedia[key]}" manual="${darkManual[key]}"`);
  }
}

function channel(v: number): number {
  const c = v / 255;
  return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
}
function luminance(hex: string): number {
  const h = hex.replace('#', '');
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}
function ratio(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

type Pair = { fg: string; bg: string; min: number; label: string };
const text = 4.5;
const ui = 3;
const pairs: Pair[] = [
  { fg: '--c-text', bg: '--c-surface', min: text, label: 'text on surface' },
  { fg: '--c-text', bg: '--c-window', min: text, label: 'text on window' },
  { fg: '--c-text', bg: '--c-pinstripe-a', min: text, label: 'text on pinstripe a' },
  { fg: '--c-text', bg: '--c-pinstripe-b', min: text, label: 'text on pinstripe b' },
  { fg: '--c-text', bg: '--c-chrome', min: text, label: 'text on title bar' },
  { fg: '--c-text', bg: '--c-hover', min: text, label: 'text on hovered pill' },
  { fg: '--c-muted', bg: '--c-surface', min: text, label: 'muted on surface (use on surface only)' },
  { fg: '--c-link', bg: '--c-surface', min: text, label: 'link on surface' },
  { fg: '--c-link', bg: '--c-window', min: text, label: 'link on window' },
  { fg: '--c-focus', bg: '--c-surface', min: ui, label: 'focus ring on surface' },
  { fg: '--c-focus', bg: '--c-window', min: ui, label: 'focus ring on window' },
  { fg: '--c-focus', bg: '--c-pinstripe-a', min: ui, label: 'focus ring on pinstripe a' },
  { fg: '--c-focus', bg: '--c-pinstripe-b', min: ui, label: 'focus ring on pinstripe b' },
  { fg: '--c-focus', bg: '--c-chrome', min: ui, label: 'focus ring on title bar' },
  // Post diagrams (feature 010). Lines and box borders are graphics (3:1); their text pairs are the rows above.
  // Inside a pod, the link labels and the title use the page text colour (text on window, above), because
  // muted on the window colour is below 4.5:1 (4.49 light, 4.06 dark); the stylesheet does this on purpose.
  { fg: '--c-muted', bg: '--c-surface', min: ui, label: 'diagram line and box border on the page' },
  { fg: '--c-muted', bg: '--c-window', min: ui, label: 'diagram line and box border inside a pod' },
  { fg: '--c-link', bg: '--c-surface', min: ui, label: 'diagram accent border on the page' },
  { fg: '--c-link', bg: '--c-window', min: ui, label: 'diagram accent border inside a pod' },
  // iPod screens (feature 007). Gradients are checked at their lightest and darkest stops.
  { fg: '--ipod-header-text', bg: '--ipod-header-hi', min: text, label: 'iPod header text on light stop' },
  { fg: '--ipod-header-text', bg: '--ipod-header-lo', min: text, label: 'iPod header text on dark stop' },
  { fg: '--ipod-row-text', bg: '--ipod-list-top', min: text, label: 'iPod row text on list top' },
  { fg: '--ipod-row-text', bg: '--ipod-list-bottom', min: text, label: 'iPod row text on list bottom' },
  { fg: '--ipod-row-meta', bg: '--ipod-list-top', min: text, label: 'iPod row meta on list top' },
  { fg: '--ipod-row-meta', bg: '--ipod-list-bottom', min: text, label: 'iPod row meta on list bottom' },
  { fg: '--ipod-link', bg: '--ipod-list-top', min: text, label: 'link on iPod list top' },
  { fg: '--ipod-link', bg: '--ipod-list-bottom', min: text, label: 'link on iPod list bottom' },
  { fg: '--ipod-wheel-label', bg: '--ipod-wheel-hi', min: text, label: 'wheel label on wheel (light stop)' },
  { fg: '--ipod-wheel-label', bg: '--ipod-wheel-lo', min: text, label: 'wheel label on wheel (dark stop)' },
  { fg: '--c-focus', bg: '--ipod-body-hi', min: ui, label: 'focus ring on iPod body (light stop)' },
  { fg: '--c-focus', bg: '--ipod-body-lo', min: ui, label: 'focus ring on iPod body (dark stop)' },
  { fg: '--c-focus', bg: '--ipod-wheel-hi', min: ui, label: 'focus ring on wheel (light stop)' },
  { fg: '--c-focus', bg: '--ipod-wheel-lo', min: ui, label: 'focus ring on wheel (dark stop)' },
  { fg: '--ipod-cover-text', bg: '--ipod-cover-1', min: text, label: 'cover letter on cover 1' },
  { fg: '--ipod-cover-text', bg: '--ipod-cover-2', min: text, label: 'cover letter on cover 2' },
  { fg: '--ipod-cover-text', bg: '--ipod-cover-3', min: text, label: 'cover letter on cover 3' },
  { fg: '--ipod-cover-text', bg: '--ipod-cover-4', min: text, label: 'cover letter on cover 4' },
  { fg: '--ipod-cover-text', bg: '--ipod-cover-5', min: text, label: 'cover letter on cover 5' },
];

for (const [name, theme] of [['light', light], ['dark', dark]] as const) {
  console.log(`\n${name} theme`);
  for (const p of pairs) {
    const r = ratio(theme[p.fg], theme[p.bg]);
    const ok = r >= p.min;
    console.log(`  ${ok ? 'pass' : 'FAIL'}  ${r.toFixed(2).padStart(5)}:1  (needs ${p.min})  ${p.label}  ${theme[p.fg]} on ${theme[p.bg]}`);
    if (!ok) failures.push(`${name}: ${p.label} is ${r.toFixed(2)}:1, needs ${p.min}`);
  }
}

// Share card (feature 005): fixed colours, dark in both themes.
console.log('\nshare card');
const cardPairs: [string, string, string][] = [
  ['title on panel', cardColors.title, cardColors.panel],
  ['text on panel', cardColors.text, cardColors.panel],
  ['muted (domain) on panel', cardColors.muted, cardColors.panel],
  ['label on header light stop', cardColors.text, cardColors.headerTop],
  ['label on header dark stop', cardColors.text, cardColors.headerBottom],
  ['glyph on tile', cardColors.glyph, cardColors.tile],
];
for (const [label, fg, bg] of cardPairs) {
  const r = ratio(fg, bg);
  const ok = r >= text;
  console.log(`  ${ok ? 'pass' : 'FAIL'}  ${r.toFixed(2).padStart(5)}:1  (needs ${text})  card ${label}  ${fg} on ${bg}`);
  if (!ok) failures.push(`card: ${label} is ${r.toFixed(2)}:1, needs ${text}`);
}

// Code blocks (feature 002): every code colour on the surface, the highlight and both diff backgrounds.
for (const [name, theme, palette] of [['light', light, lightPalette], ['dark', dark, darkPalette]] as const) {
  console.log(`\n${name} code colours`);
  for (const [role, fg] of Object.entries(palette)) {
    for (const bgToken of ['--c-surface', '--code-mark', '--code-add', '--code-del']) {
      const r = ratio(fg, theme[bgToken]);
      const ok = r >= text;
      if (!ok) failures.push(`${name}: code ${role} ${fg} on ${bgToken} is ${r.toFixed(2)}:1, needs ${text}`);
      console.log(`  ${ok ? 'pass' : 'FAIL'}  ${r.toFixed(2).padStart(5)}:1  (needs ${text})  code ${role} on ${bgToken}`);
    }
  }
  // Diff gutter signs and the 3px highlight bar use the page text and link colours.
  for (const bgToken of ['--code-mark', '--code-add', '--code-del']) {
    const r = ratio(theme['--c-text'], theme[bgToken]);
    if (r < text) failures.push(`${name}: text on ${bgToken} is ${r.toFixed(2)}:1`);
  }
  const bar = ratio(theme['--c-link'], theme['--c-surface']);
  if (bar < ui) failures.push(`${name}: highlight bar is ${bar.toFixed(2)}:1, needs ${ui}`);
}

// Documented exception: white text on each jelly stop. Reported, never failing.
console.log('\nDocumented exception: white text on the jelly gradient (same in both themes)');
for (const stop of ['--jelly-1', '--jelly-2', '--jelly-3', '--jelly-4']) {
  const r = ratio('#ffffff', light[stop]);
  console.log(`  info  ${r.toFixed(2).padStart(5)}:1  white on ${stop} ${light[stop]}${r >= text ? '' : '  (below AA, accepted)'}`);
}

if (failures.length > 0) {
  console.error('\nFAILED:\n' + failures.join('\n'));
  process.exit(1);
}
console.log('\nOK: all pairs pass except the documented jelly exception. Dark blocks match.');
