// Checks that the Ukrainian letters і ї є ґ fall inside the declared Cyrillic
// range of every shipped font. Run: node scripts/check-fonts.ts
// This checks the declared range only. The real glyphs are checked in the browser (task T042).
import { readFileSync } from 'node:fs';

const REQUIRED: Record<string, number> = {
  'і': 0x0456,
  'ї': 0x0457,
  'є': 0x0454,
  'ґ': 0x0491,
};

type Ranges = Record<string, { latin: string; cyrillic: string }>;

const file = new URL('../src/assets/fonts/unicode-ranges.json', import.meta.url);
const ranges = JSON.parse(readFileSync(file, 'utf8')) as Ranges;

function inRange(codePoint: number, spec: string): boolean {
  return spec.split(',').some((part) => {
    const [from, to] = part.trim().replace(/^U\+/i, '').split('-');
    const lo = parseInt(from, 16);
    const hi = to ? parseInt(to, 16) : lo;
    return codePoint >= lo && codePoint <= hi;
  });
}

const missing: string[] = [];
for (const [family, subsets] of Object.entries(ranges)) {
  for (const [letter, cp] of Object.entries(REQUIRED)) {
    if (!inRange(cp, subsets.cyrillic)) {
      missing.push(`${family}: ${letter} (U+${cp.toString(16).toUpperCase().padStart(4, '0')})`);
    }
  }
}

if (missing.length > 0) {
  console.error('Missing from the declared Cyrillic range:\n' + missing.join('\n'));
  process.exit(1);
}
console.log(`OK: і ї є ґ are inside the Cyrillic range of ${Object.keys(ranges).length} font families.`);
