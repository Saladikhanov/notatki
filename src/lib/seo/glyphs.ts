import type { GlyphId } from './topics.ts';

// Original line drawings for the share cards, in the style of the iPod menu covers
// (src/components/ipod/CoverGlyph.astro): flat, one stroke weight, round ends, 100 by 100 box.
// Data, not markup, so the card builder and a preview can both draw them.

export type Shape =
  | { t: 'path'; d: string; fill?: boolean }
  | { t: 'circle'; cx: number; cy: number; r: number; fill?: boolean }
  | { t: 'rect'; x: number; y: number; w: number; h: number; rx?: number; fill?: boolean; dash?: string };

export const GLYPH_BOX = 100;
export const GLYPH_STROKE = 5;

// Performance, accessibility and postmortems were approved by the owner on 2026-12-09 as samples.
// Optical centring: where each drawing's visual centre sits relative to the middle of the box (measured on the render).
// The card shifts the viewBox by this much so every glyph looks centred in its tile.
export const glyphOffsets: Record<GlyphId, readonly [number, number]> = {
  performance: [0, 5],
  accessibility: [0, 0],
  postmortems: [0, 9],
  architecture: [0, 0],
  'system-design': [0, 0],
  ai: [-1.5, 0],
  leadership: [0, 2.5],
  neutral: [0, 0],
};

export const glyphs: Record<GlyphId, Shape[]> = {
  // A gauge with a needle.
  performance: [
    { t: 'path', d: 'M14 72a36 36 0 1 1 72 0' },
    { t: 'path', d: 'M50 72l20-26' },
    { t: 'circle', cx: 50, cy: 72, r: 6, fill: true },
    { t: 'path', d: 'M22 42l6 4M50 22v7M78 42l-6 4' },
    { t: 'path', d: 'M20 88h60' },
  ],
  // A control with a dashed focus ring around it.
  accessibility: [
    { t: 'rect', x: 8, y: 24, w: 84, h: 52, rx: 12, dash: '9 9' },
    { t: 'rect', x: 24, y: 38, w: 52, h: 24, rx: 12 },
    { t: 'path', d: 'M40 50l7 6 13-13' },
  ],
  // A pulse that spikes, then goes flat, with a bar for the timeline under it.
  postmortems: [
    { t: 'path', d: 'M8 56h20l9-26 12 48 10-34 6 12h27' },
    { t: 'path', d: 'M8 88h84' },
    { t: 'circle', cx: 88, cy: 56, r: 4, fill: true },
  ],
  // Layers: one block on top, two below, joined by a bus line.
  architecture: [
    { t: 'rect', x: 32, y: 10, w: 36, h: 22, rx: 6 },
    { t: 'rect', x: 8, y: 68, w: 36, h: 22, rx: 6 },
    { t: 'rect', x: 56, y: 68, w: 36, h: 22, rx: 6 },
    { t: 'path', d: 'M50 32v18M26 68V50h48v18' },
  ],
  // Services joined to a central one.
  'system-design': [
    { t: 'path', d: 'M26 26l18 18M74 26L56 44M26 74l18-18M74 74L56 56' },
    { t: 'circle', cx: 50, cy: 50, r: 11, fill: true },
    { t: 'circle', cx: 20, cy: 20, r: 9 },
    { t: 'circle', cx: 80, cy: 20, r: 9 },
    { t: 'circle', cx: 20, cy: 80, r: 9 },
    { t: 'circle', cx: 80, cy: 80, r: 9 },
  ],
  // A large and a small spark.
  ai: [
    { t: 'path', d: 'M44 14C48 38 58 48 82 52C58 56 48 66 44 90C40 66 30 56 6 52C30 48 40 38 44 14z' },
    { t: 'path', d: 'M80 10v16M72 18h16' },
    { t: 'path', d: 'M84 70v14M77 77h14' },
  ],
  // One person in front of two others.
  leadership: [
    { t: 'circle', cx: 50, cy: 32, r: 13 },
    { t: 'path', d: 'M24 86c0-20 11-30 26-30s26 10 26 30z' },
    { t: 'circle', cx: 16, cy: 42, r: 8 },
    { t: 'circle', cx: 84, cy: 42, r: 8 },
    { t: 'path', d: 'M6 80c0-12 5-20 12-20M94 80c0-12-5-20-12-20' },
  ],
  // A plain note: no topic.
  neutral: [
    { t: 'rect', x: 22, y: 10, w: 56, h: 80, rx: 8 },
    { t: 'path', d: 'M34 34h32M34 50h32M34 66h20' },
  ],
};
