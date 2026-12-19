// One-off: draws the podcast album art (feature 013) as a 3000 by 3000 PNG. Original art, no borrowed shapes.
// A waveform that has played to the left and waits to the right, like the Now Playing progress bar.
// Run by hand; the output is committed:
//
//     node scripts/make-podcast-cover.ts
//
// Fonts come from src/assets/card-fonts (static TTF instances of the site fonts).
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { Resvg } from '@resvg/resvg-js';

const root = process.cwd();
const fonts = join(root, 'src', 'assets', 'card-fonts');
const out = join(root, 'src', 'assets', 'podcast-cover.png');

const SIZE = 1000; // drawing units; the PNG is scaled to 3000 px
const colors = {
  top: '#1d3557',
  bottom: '#121214',
  played: '#8fc1ff',
  waiting: '#3d4f6e',
  title: '#ffffff',
  muted: '#aeaeb2',
} as const;

// 27 bars. The heights follow a fixed rule, so a rerun gives the same picture.
const BARS = 27;
const BAR_W = 18;
const GAP = 14;
const PLAYED = 13; // bars that have played; the playhead sits after the last one
const MID_Y = 430;
const heights = Array.from({ length: BARS }, (_, i) => {
  const t = i / (BARS - 1);
  const envelope = Math.sin(Math.PI * t) ** 0.8; // low at the ends, high in the middle
  const voice = 0.55 + 0.45 * Math.abs(Math.sin(i * 1.9) * Math.cos(i * 0.65));
  return Math.round(40 + 330 * envelope * voice);
});
const total = BARS * BAR_W + (BARS - 1) * GAP;
const x0 = (SIZE - total) / 2;

const bars = heights
  .map((h, i) => {
    const x = x0 + i * (BAR_W + GAP) + BAR_W / 2;
    const color = i < PLAYED ? colors.played : colors.waiting;
    return `<line x1="${x}" y1="${MID_Y - h / 2}" x2="${x}" y2="${MID_Y + h / 2}" stroke="${color}" stroke-width="${BAR_W}" stroke-linecap="round"/>`;
  })
  .join('\n  ');

const headX = x0 + PLAYED * (BAR_W + GAP) - GAP / 2;
const playhead = `<line x1="${headX}" y1="${MID_Y - 230}" x2="${headX}" y2="${MID_Y + 230}" stroke="${colors.title}" stroke-width="5" stroke-linecap="round"/>
  <circle cx="${headX}" cy="${MID_Y + 230}" r="15" fill="${colors.title}"/>`;

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${SIZE}" height="${SIZE}" viewBox="0 0 ${SIZE} ${SIZE}">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${colors.top}"/>
      <stop offset="1" stop-color="${colors.bottom}"/>
    </linearGradient>
  </defs>
  <rect width="${SIZE}" height="${SIZE}" fill="url(#bg)"/>
  ${bars}
  ${playhead}
  <text x="80" y="140" font-family="JetBrains Mono" font-size="36" fill="${colors.muted}">notatki.dev</text>
  <text x="76" y="842" font-family="Source Sans 3" font-weight="700" font-size="170" fill="${colors.title}">Notatki</text>
  <text x="82" y="930" font-family="Source Sans 3" font-weight="600" font-size="64" fill="${colors.muted}">Podcast</text>
</svg>`;

const png = new Resvg(svg, {
  fitTo: { mode: 'width', value: 3000 },
  font: {
    loadSystemFonts: false,
    fontFiles: [
      join(fonts, 'source-sans-3-latin-600.ttf'),
      join(fonts, 'source-sans-3-latin-700.ttf'),
      join(fonts, 'jetbrains-mono-latin-400.ttf'),
    ],
  },
}).render().asPng();

writeFileSync(out, png);
console.log(`wrote ${out} (${png.length} bytes)`);
