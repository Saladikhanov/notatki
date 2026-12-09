// Checks the built site (dist/) against the SEO and sharing rules of feature 005.
// Run after a build:  npm run build && node scripts/check-seo.ts [dist-folder]
// Exit code 1 when any rule fails. Every failure names the file.
import { readdirSync, readFileSync, statSync, existsSync } from 'node:fs';
import { join, relative } from 'node:path';

const dist = process.argv[2] ?? 'dist';
const failures: string[] = [];
const fail = (file: string, message: string) => failures.push(`${file}: ${message}`);

function walk(dir: string, out: string[] = []): string[] {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) walk(path, out);
    else out.push(path);
  }
  return out;
}

if (!existsSync(dist)) {
  console.error(`No ${dist} folder. Run "npm run build" first.`);
  process.exit(1);
}

const files = walk(dist);
const pages = files.filter((f) => f.endsWith('.html'));
const rel = (f: string) => relative(dist, f);
const is404 = (f: string) => rel(f) === '404.html' || rel(f) === join('uk', '404', 'index.html');

// Reads one tag's value: attr="content" pairs in any order.
function metas(html: string, tag: 'meta' | 'link'): Record<string, string>[] {
  return [...html.matchAll(new RegExp(`<${tag}\\b([^>]*)>`, 'g'))].map((m) => {
    const attrs: Record<string, string> = {};
    for (const a of (m[1] ?? '').matchAll(/([a-zA-Z:-]+)="([^"]*)"/g)) attrs[a[1] as string] = a[2] as string;
    return attrs;
  });
}


// Structured data: every block parses; home has WebSite, About has Person (no email), a post has BlogPosting.
function checkJsonLd(name: string, head: string): void {
  const blocks: Record<string, unknown>[] = [];
  for (const m of head.matchAll(/<script type="application\/ld\+json">([^<]*)<\/script>/g)) {
    try {
      blocks.push(JSON.parse(m[1] as string) as Record<string, unknown>);
    } catch {
      fail(name, 'a JSON-LD block does not parse');
    }
  }
  const types = blocks.map((b) => b['@type']);
  const path = name.replace(/index\.html$/, '').replace(/^uk\//, '');
  const isHome = path === '';
  const isAbout = path === 'about/';
  const isPost = /^posts\/[^/]+\/$/.test(path);
  const expected = isHome ? 'WebSite' : isAbout ? 'Person' : isPost ? 'BlogPosting' : undefined;
  if (expected && !types.includes(expected)) fail(name, `missing ${expected} structured data`);
  if (!expected && blocks.length) fail(name, `unexpected structured data: ${types.join(', ')}`);
  for (const b of blocks) {
    const text = JSON.stringify(b);
    if (b['@context'] !== 'https://schema.org') fail(name, 'JSON-LD @context must be https://schema.org');
    if (/mailto:|@[a-z0-9-]+\.[a-z]{2,}/i.test(text)) fail(name, 'JSON-LD must not contain an email address');
    if (b['@type'] === 'Person') {
      for (const key of ['name', 'jobTitle', 'address', 'sameAs']) if (!b[key]) fail(name, `Person is missing ${key}`);
    }
    if (b['@type'] === 'BlogPosting') {
      for (const key of ['headline', 'description', 'datePublished', 'dateModified', 'inLanguage', 'author', 'mainEntityOfPage']) {
        if (!b[key]) fail(name, `BlogPosting is missing ${key}`);
      }
    }
  }
}

const SITE = /^https:\/\/notatki\.dev\//;
const canonicals = new Set<string>();

for (const file of pages) {
  const name = rel(file);
  const html = readFileSync(file, 'utf8');
  const head = html.slice(0, html.indexOf('</head>'));
  const m = metas(head, 'meta');
  const l = metas(head, 'link');
  const meta = (key: string) => m.find((x) => x.name === key || x.property === key)?.content;

  if (/localhost/.test(html)) fail(name, 'contains "localhost"');

  if (is404(file)) {
    if (!m.some((x) => x.name === 'robots' && x.content === 'noindex')) fail(name, 'missing noindex');
    if (l.some((x) => x.rel === 'canonical' || x.rel === 'alternate')) fail(name, '404 page must have no canonical, hreflang or feed link');
    if (m.some((x) => (x.property ?? '').startsWith('og:') || (x.name ?? '').startsWith('twitter:'))) {
      fail(name, '404 page must have no Open Graph or Twitter tags');
    }
    continue;
  }

  // Redirect pages are not indexable pages (none exist yet).
  if (!/<title>[^<]+<\/title>/.test(head)) fail(name, 'missing title');
  const description = meta('description');
  if (!description) fail(name, 'missing description');

  const canonical = l.find((x) => x.rel === 'canonical')?.href;
  if (!canonical || !SITE.test(canonical)) fail(name, `canonical missing or not absolute: ${canonical}`);
  if (canonical) canonicals.add(canonical);

  const alternates = l.filter((x) => x.rel === 'alternate' && x.hreflang);
  for (const lang of ['en', 'uk', 'x-default']) {
    const a = alternates.find((x) => x.hreflang === lang);
    if (!a || !SITE.test(a.href ?? '')) fail(name, `hreflang ${lang} missing or not absolute`);
  }
  const xDefault = alternates.find((x) => x.hreflang === 'x-default')?.href;
  const english = alternates.find((x) => x.hreflang === 'en')?.href;
  if (xDefault !== english) fail(name, 'x-default must point to the English page');

  for (const key of ['og:title', 'og:description', 'og:url', 'og:site_name', 'og:type', 'og:locale', 'og:locale:alternate']) {
    if (!meta(key)) fail(name, `missing ${key}`);
  }
  for (const key of ['twitter:card', 'twitter:title', 'twitter:description']) {
    if (!meta(key)) fail(name, `missing ${key}`);
  }
  if (meta('og:url') !== canonical) fail(name, 'og:url differs from the canonical URL');

  checkJsonLd(name, head);

  // Home: the blog is software engineering, not frontend only (FR-003).
  if (name === 'index.html' || name === join('uk', 'index.html')) {
    const d = (description ?? '').toLowerCase();
    for (const word of ['software engineering', 'system design', 'ai']) {
      if (!d.includes(word)) fail(name, `home description should name "${word}"`);
    }
    if (!/(architecture|архітектур)/.test(d)) fail(name, 'home description should name architecture');
    if (/frontend|фронтенд/.test(d)) fail(name, 'home description must not use the word "frontend" (FR-003)');
  }
  // About: says who the author is (FR-004).
  if (name === join('about', 'index.html') || name === join('uk', 'about', 'index.html')) {
    if (/Who writes Notatki|Хто пише Notatki/.test(description ?? '')) fail(name, 'About description is still the generic text');
    if (!/Software engineer/.test(description ?? '')) fail(name, 'About description should say who the author is');
  }
}


// Sitemap: lists exactly the indexable pages (every canonical), so no draft and no 404 page is in it.
const sitemapPath = join(dist, 'sitemap.xml');
if (!existsSync(sitemapPath)) {
  fail('sitemap.xml', 'missing');
} else {
  const xml = readFileSync(sitemapPath, 'utf8');
  const listed = new Set([...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1] as string));
  for (const url of canonicals) if (!listed.has(url)) fail('sitemap.xml', `does not list ${url}`);
  for (const url of listed) if (!canonicals.has(url)) fail('sitemap.xml', `lists ${url}, which is not a built page`);
  if (/\/404/.test(xml)) fail('sitemap.xml', 'lists a 404 page');
}

const robotsPath = join(dist, 'robots.txt');
if (!existsSync(robotsPath)) {
  fail('robots.txt', 'missing');
} else {
  const robots = readFileSync(robotsPath, 'utf8');
  if (!/^Allow: \/$/m.test(robots)) fail('robots.txt', 'must allow crawling');
  if (!/^Sitemap: https:\/\/notatki\.dev\/sitemap\.xml$/m.test(robots)) fail('robots.txt', 'must name the absolute sitemap URL');
}

for (const file of files.filter((f) => /\.(xml|txt)$/.test(f))) {
  if (/localhost/.test(readFileSync(file, 'utf8'))) fail(rel(file), 'contains "localhost"');
}

if (failures.length) {
  console.error(`SEO check failed (${failures.length}):`);
  for (const f of failures) console.error(`  ${f}`);
  process.exit(1);
}
console.log(`SEO check passed: ${pages.length} HTML pages (${pages.filter(is404).length} of them 404 pages).`);
