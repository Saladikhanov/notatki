// Lists which page types the build contains (feature 006, FR-003).
// Run after a build:  node scripts/list-page-types.ts [dist-folder]
// With --urls prints one audit URL per line. Appends a summary to $GITHUB_STEP_SUMMARY when set.
import { appendFileSync, existsSync, readdirSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { auditUrls, listPageTypes } from '../src/lib/page-types.ts';

const args = process.argv.slice(2);
const dist = args.find((a) => !a.startsWith('--')) ?? 'dist';

if (!existsSync(dist)) {
  console.error(`No ${dist} folder. Run "npm run build" first.`);
  process.exit(1);
}

function walk(dir: string, out: string[] = []): string[] {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) walk(path, out);
    else out.push(path);
  }
  return out;
}

const files = walk(dist).map((f) => relative(dist, f).split(sep).join('/'));

if (args.includes('--urls')) {
  for (const url of auditUrls(files)) console.log(url);
  process.exit(0);
}

const entries = listPageTypes(files);
const audited = entries.filter((e) => e.url !== null);
const skipped = entries.filter((e) => e.url === null);

console.log(`Audited page types (${audited.length}):`);
for (const e of audited) console.log(`  ${e.locale} ${e.type}: ${e.url}`);
console.log(`Skipped, not built (${skipped.length}):`);
for (const e of skipped) console.log(`  ${e.locale} ${e.type}`);

if (process.env.GITHUB_STEP_SUMMARY) {
  const lines = [
    '### Page types',
    '',
    `Audited (${audited.length}): ${audited.map((e) => `${e.locale} ${e.type}`).join(', ') || 'none'}`,
    '',
    `Skipped, not built (${skipped.length}): ${skipped.map((e) => `${e.locale} ${e.type}`).join(', ') || 'none'}`,
    '',
  ];
  appendFileSync(process.env.GITHUB_STEP_SUMMARY, lines.join('\n'));
}
