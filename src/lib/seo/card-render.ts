import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import satori from 'satori';
import { Resvg } from '@resvg/resvg-js';
import { CARD_HEIGHT, CARD_WIDTH, cardTree } from './card.ts';
import type { CardData } from './card.ts';

// Draws one card as a PNG. Build time only (feature 005, FR-022): satori lays it out, resvg draws it.
// Latin and Cyrillic files have their own names; the card asks for both in a list (research R-03).
// Read from the project folder, not from this file: after bundling, this file moves into dist/.
const dir = join(process.cwd(), 'src', 'assets', 'card-fonts');
const file = (name: string) => readFileSync(join(dir, name));

let fonts: Parameters<typeof satori>[1]['fonts'] | undefined;
function loadFonts() {
  fonts ??= [
    { name: 'Source Sans 3', data: file('source-sans-3-latin-600.ttf'), weight: 600, style: 'normal' },
    { name: 'Source Sans 3', data: file('source-sans-3-latin-700.ttf'), weight: 700, style: 'normal' },
    { name: 'Source Sans 3 Cyrillic', data: file('source-sans-3-cyrillic-600.ttf'), weight: 600, style: 'normal' },
    { name: 'Source Sans 3 Cyrillic', data: file('source-sans-3-cyrillic-700.ttf'), weight: 700, style: 'normal' },
    { name: 'JetBrains Mono', data: file('jetbrains-mono-latin-400.ttf'), weight: 400, style: 'normal' },
    { name: 'JetBrains Mono Cyrillic', data: file('jetbrains-mono-cyrillic-400.ttf'), weight: 400, style: 'normal' },
  ];
  return fonts;
}

export async function renderCard(data: CardData): Promise<Uint8Array> {
  // The tree matches satori's element shape; the cast keeps card.ts free of satori types.
  const svg = await satori(cardTree(data) as unknown as Parameters<typeof satori>[0], {
    width: CARD_WIDTH,
    height: CARD_HEIGHT,
    fonts: loadFonts(),
  });
  return new Resvg(svg, { fitTo: { mode: 'width', value: CARD_WIDTH } }).render().asPng();
}
