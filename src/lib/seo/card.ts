import type { Locale } from '../../i18n/locales.ts';
import type { Shape } from './glyphs.ts';
import { GLYPH_BOX, GLYPH_STROKE } from './glyphs.ts';

// The share card (feature 005): a 1200 by 630 picture as a tree for satori. Pure: tests import this file
// without Astro or the renderer. Contract: specs/005-seo-and-sharing/contracts/og-card.md.

export const CARD_WIDTH = 1200;
export const CARD_HEIGHT = 630;

// Colours: graphite Aqua with the iPod screen look. Contrast pairs are listed in scripts/check-contrast.ts.
export const cardColors = {
  page: '#151517',
  panel: '#1c1c1e',
  panelBorder: '#3a3a3c',
  headerTop: '#505054',
  headerBottom: '#323234',
  tile: '#2a2d34',
  glyph: '#8fc1ff',
  title: '#ffffff',
  text: '#f2f2f7',
  muted: '#aeaeb2',
} as const;

export const SANS = ['Source Sans 3', 'Source Sans 3 Cyrillic'];
export const MONO = ['JetBrains Mono', 'JetBrains Mono Cyrillic'];

// The title box is 744 px wide at 56 px, three lines at most. About 24 Cyrillic or 26 Latin characters fit
// on a line, so 66 characters (including the ellipsis) fill three lines at the worst case.
export const TITLE_MAX_CHARS = 56;

// The header row holds the type, the author and the date. About 26 characters of the author name fit between
// the type and the date in Cyrillic at 24 px (the longest type label is short).
export const AUTHOR_MAX_CHARS = 26;

// Cuts at a word boundary and adds an ellipsis. One very long word is cut inside the word.
export function fitTitle(text: string, max: number = TITLE_MAX_CHARS): string {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (clean.length <= max) return clean;
  const room = max - 1; // the ellipsis takes one character
  const cut = clean.slice(0, room + 1);
  const space = cut.lastIndexOf(' ');
  const base = space > 0 ? cut.slice(0, space) : clean.slice(0, room);
  return base.replace(/[\s,;:.\-–—]+$/, '') + '…';
}

export interface CardData {
  title: string;
  typeLabel: string; // "Note", "Гайд"
  date: string; // already formatted in the post language
  authorName?: string | undefined; // shown after the date; cut by fitTitle
  glyph: Shape[];
  glyphOffset?: readonly [number, number]; // from glyphOffsets
  siteName: string;
  domain: string; // "notatki.dev"
  locale: Locale;
}

type Node = { type: string; props: Record<string, unknown> };

const el = (type: string, props: Record<string, unknown>): Node => ({ type, props });
const box = (style: Record<string, unknown>, children?: unknown): Node =>
  el('div', { style: { display: 'flex', ...style }, ...(children === undefined ? {} : { children }) });

function glyphSvg(shapes: Shape[], size: number, offset: readonly [number, number]): Node {
  const children = shapes.map((s) => {
    if (s.t === 'path') return el('path', { d: s.d, fill: s.fill ? cardColors.glyph : 'none' });
    if (s.t === 'circle') return el('circle', { cx: s.cx, cy: s.cy, r: s.r, fill: s.fill ? cardColors.glyph : 'none' });
    return el('rect', {
      x: s.x,
      y: s.y,
      width: s.w,
      height: s.h,
      rx: s.rx ?? 0,
      fill: s.fill ? cardColors.glyph : 'none',
      ...(s.dash ? { 'stroke-dasharray': s.dash } : {}),
    });
  });
  return el('svg', {
    width: size,
    height: size,
    viewBox: `${offset[0]} ${offset[1]} ${GLYPH_BOX} ${GLYPH_BOX}`,
    fill: 'none',
    stroke: cardColors.glyph,
    'stroke-width': GLYPH_STROKE,
    'stroke-linecap': 'round',
    'stroke-linejoin': 'round',
    children,
  });
}

// All text sits at least 96 px from every card edge (panel inset 48 plus padding 48): the safe area is 64 px.
export function cardTree(data: CardData): Node {
  const header = box(
    {
      height: 64,
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '0 48px',
      backgroundImage: `linear-gradient(180deg, ${cardColors.headerTop}, ${cardColors.headerBottom})`,
    },
    [
      box({ fontFamily: SANS, fontWeight: 600, fontSize: 28, color: cardColors.text }, data.typeLabel),
      ...(data.authorName
        ? [box({ flex: 1, minWidth: 0, justifyContent: 'center', padding: '0 24px', fontFamily: SANS, fontWeight: 600, fontSize: 24, color: cardColors.text }, fitTitle(data.authorName, AUTHOR_MAX_CHARS))]
        : []),
      box({ fontFamily: MONO, fontWeight: 400, fontSize: 24, color: cardColors.text }, data.date),
    ],
  );

  const body = box({ flex: 1, alignItems: 'center', padding: '0 48px', gap: 48 }, [
    box(
      { width: 264, height: 264, flexShrink: 0, alignItems: 'center', justifyContent: 'center', borderRadius: 24, backgroundColor: cardColors.tile },
      glyphSvg(data.glyph, 180, data.glyphOffset ?? [0, 0]),
    ),
    box(
      {
        flex: 1,
        minWidth: 0,
        wordBreak: 'break-word',
        fontFamily: SANS,
        fontWeight: 700,
        fontSize: 56,
        lineHeight: 1.15,
        color: cardColors.title,
        lineClamp: 3,
      },
      fitTitle(data.title),
    ),
  ]);

  const footer = box({ height: 76, alignItems: 'center', justifyContent: 'space-between', padding: '0 48px' }, [
    box({ fontFamily: SANS, fontWeight: 600, fontSize: 30, color: cardColors.text }, data.siteName),
    box({ fontFamily: MONO, fontWeight: 400, fontSize: 24, color: cardColors.muted }, data.domain),
  ]);

  return box({ width: CARD_WIDTH, height: CARD_HEIGHT, padding: 48, boxSizing: 'border-box', backgroundColor: cardColors.page }, [
    box(
      {
        flex: 1,
        flexDirection: 'column',
        overflow: 'hidden',
        borderRadius: 28,
        border: `2px solid ${cardColors.panelBorder}`,
        backgroundColor: cardColors.panel,
      },
      [header, body, footer],
    ),
  ]);
}
