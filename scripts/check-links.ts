// Checks internal links and anchors of the built site (feature 006, FR-002).
// Run after a build:  node scripts/check-links.ts [dist-folder] [--external]
// Exit code 1 when an internal link or anchor is broken. External links are only
// checked with --external, and a failure there is a warning, never an exit code.
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { checkPage, collectIds, fileToPageUrl } from '../src/lib/links.ts';
import { DEFAULT_SITE_URL } from '../src/config/site-url.ts';

const args = process.argv.slice(2);
const withExternal = args.includes('--external');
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

const files = new Set(walk(dist).map((f) => relative(dist, f).split(sep).join('/')));
const htmlFiles = [...files].filter((f) => f.endsWith('.html')).sort();
const siteHost = new URL(process.env.PUBLIC_SITE_URL || DEFAULT_SITE_URL).host.toLowerCase();

const idCache = new Map<string, Set<string>>();
const idsOf = (file: string) => {
  let ids = idCache.get(file);
  if (!ids) {
    ids = collectIds(readFileSync(join(dist, file), 'utf8'));
    idCache.set(file, ids);
  }
  return ids;
};

const problems: string[] = [];
const external = new Map<string, string>(); // url -> first page
let checked = 0;

for (const file of htmlFiles) {
  const pageUrl = fileToPageUrl(file);
  const result = checkPage({ pageUrl, html: readFileSync(join(dist, file), 'utf8'), siteHost, files, idsOf });
  checked++;
  for (const p of result.problems) problems.push(`${p.page}: ${p.value} (${p.reason})`);
  for (const url of result.external) if (!external.has(url)) external.set(url, pageUrl);
}

if (withExternal) {
  for (const [url, page] of external) {
    try {
      const res = await fetch(url, { method: 'GET', redirect: 'follow', signal: AbortSignal.timeout(10_000) });
      if (!res.ok) console.warn(`warning: ${page}: ${url} (HTTP ${res.status})`);
    } catch (error) {
      console.warn(`warning: ${page}: ${url} (${error instanceof Error ? error.message : error})`);
    }
  }
}

if (problems.length > 0) {
  console.error(`check-links: ${problems.length} broken internal link(s):`);
  for (const p of problems) console.error(`  ${p}`);
  process.exit(1);
}
console.log(
  `check-links: ${checked} pages, no broken internal links or anchors` +
    (withExternal ? `, ${external.size} external links tried` : `, ${external.size} external links not checked`),
);
