// Checks the built site (dist/) against the podcast rules of feature 013 (quickstart section 4).
// Run after a build:  npm run build && node scripts/check-podcast.ts [dist-folder]
// With no episode the check passes when there are no podcast pages, no tab and no Listen link.
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { gzipSync } from 'node:zlib';

const dist = process.argv[2] ?? 'dist';
const failures: string[] = [];
const fail = (file: string, message: string) => failures.push(`${file}: ${message}`);
const BUDGET = 10.5 * 1024;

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

const pages = walk(dist).filter((f) => f.endsWith('.html'));
const read = (file: string) => readFileSync(join(dist, file), 'utf8');
const rel = (f: string) => relative(dist, f).split(sep).join('/');
const isRedirect = (html: string) => /<meta http-equiv="refresh"/.test(html);
const isNotFound = (name: string) => name === '404.html' || name === 'uk/404/index.html';

const episodeSlugs = (prefix: string): string[] => {
  const dir = join(dist, prefix, 'podcast');
  if (!existsSync(dir)) return [];
  return readdirSync(dir).filter((n) => statSync(join(dir, n)).isDirectory() && existsSync(join(dir, n, 'index.html')));
};

const langs = [
  { code: 'en', prefix: '', home: '/', podcast: '/podcast/', posts: '/posts/' },
  { code: 'uk', prefix: 'uk', home: '/uk/', podcast: '/uk/podcast/', posts: '/uk/posts/' },
] as const;

const minutesOf = (iso: string): number => {
  const m = /^PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?$/.exec(iso);
  const seconds = m ? Number(m[1] ?? 0) * 3600 + Number(m[2] ?? 0) * 60 + Number(m[3] ?? 0) : 0;
  return Math.ceil(seconds / 60);
};

const navTab = (html: string): { hasTab: boolean; current: boolean; afterGuides: boolean } => {
  const nav = /<ul class="nav__list">([\s\S]*?)<\/ul>/.exec(html)?.[1] ?? '';
  const links = [...nav.matchAll(/<a class="pill[^"]*" href="([^"]+)"([^>]*)>/g)].map((m) => ({ href: m[1] as string, attrs: m[2] as string }));
  const i = links.findIndex((l) => /\/podcast\/$/.test(l.href));
  const g = links.findIndex((l) => /\/guides\/$/.test(l.href));
  return { hasTab: i >= 0, current: i >= 0 && /aria-current="page"/.test(links[i]?.attrs ?? ''), afterGuides: i >= 0 && g >= 0 && i === g + 1 };
};

const slugsByLang = new Map<string, string[]>();
for (const l of langs) slugsByLang.set(l.code, episodeSlugs(l.prefix));
const total = langs.reduce((n, l) => n + (slugsByLang.get(l.code)?.length ?? 0), 0);

for (const l of langs) {
  const slugs = slugsByLang.get(l.code) ?? [];
  const indexFile = `${l.prefix ? l.prefix + '/' : ''}podcast/index.html`;
  const hasIndex = existsSync(join(dist, indexFile));
  if (slugs.length > 0 && !hasIndex) fail(indexFile, 'episodes exist but the podcast page is missing');
  if (slugs.length === 0 && hasIndex) fail(indexFile, 'podcast page built with no episode');

  // Every episode page: links to its post, opens the player on the episode, and the post shows the Listen link with the same minutes.
  for (const slug of slugs) {
    const file = `${l.prefix ? l.prefix + '/' : ''}podcast/${slug}/index.html`;
    const html = read(file);
    if (!html.includes(`href="${l.posts}${slug}/"`)) fail(file, `no link to the post ${l.posts}${slug}/`);
    const ld = [...html.matchAll(/<script type="application\/ld\+json">([^<]*)<\/script>/g)].map((m) => JSON.parse(m[1] as string));
    const episode = ld.find((b) => b['@type'] === 'PodcastEpisode');
    const minutes = minutesOf(episode?.associatedMedia?.duration ?? '');
    const postFile = `${l.prefix ? l.prefix + '/' : ''}posts/${slug}/index.html`;
    if (!existsSync(join(dist, postFile))) {
      fail(file, `the post page ${postFile} does not exist`);
      continue;
    }
    const post = read(postFile);
    const link = /<p class="listen"><a href="([^"]+)">[\s\S]*?(\d+)[ \u00a0](?:min|хв)/.exec(post);
    if (!link) fail(postFile, 'post has an episode but no Listen link');
    else {
      if (link[1] !== `${l.podcast}${slug}/`) fail(postFile, `Listen link goes to ${link[1]}`);
      if (Number(link[2]) !== minutes) fail(postFile, `Listen link says ${link[2]} min, the episode is ${minutes} min`);
    }
    if (/<audio[\s>]/.test(post) || /<podcast-player/.test(post)) fail(postFile, 'a post page must not hold a player or an audio element');
  }
}

// Posts without an episode have no Listen link.
for (const file of pages) {
  const name = rel(file);
  const html = read(name);
  if (isRedirect(html) || isNotFound(name)) continue;
  const m = /^(uk\/)?posts\/([^/]+)\/index\.html$/.exec(name);
  const lang = name.startsWith('uk/') ? 'uk' : 'en';
  if (m && !(slugsByLang.get(lang) ?? []).includes(m[2] as string) && /class="listen"/.test(html)) fail(name, 'Listen link on a post with no episode');
}

// The tab: after Guides, only in a language with an episode, current on podcast pages.
for (const file of pages) {
  const name = rel(file);
  const html = read(name);
  if (isRedirect(html) || isNotFound(name)) continue;
  const lang = name.startsWith('uk/') ? 'uk' : 'en';
  const has = (slugsByLang.get(lang) ?? []).length > 0;
  const tab = navTab(html);
  if (!/<ul class="nav__list">/.test(html)) continue;
  if (has && !tab.hasTab) fail(name, 'missing Podcast tab');
  if (!has && tab.hasTab) fail(name, 'Podcast tab with no episode');
  if (tab.hasTab && !tab.afterGuides) fail(name, 'Podcast tab is not right after Guides');
  const onPodcast = /^(uk\/)?podcast\//.test(name);
  if (tab.hasTab && onPodcast !== tab.current) fail(name, onPodcast ? 'Podcast tab is not marked as the current page' : 'Podcast tab marked as current on another page');
}

// Script budget: the podcast entry plus every chunk it imports, gzipped, is at most 10.5 KB. Post pages load no podcast script.
const scriptsOf = (html: string) => [...html.matchAll(/<script[^>]*type="module"[^>]*src="([^"]+)"/g)].map((m) => m[1] as string);
const chunkSize = (src: string, seen = new Set<string>()): number => {
  if (seen.has(src)) return 0;
  seen.add(src);
  const file = join(dist, src);
  if (!existsSync(file)) return 0;
  const code = readFileSync(file);
  let size = gzipSync(code).length;
  for (const m of code.toString().matchAll(/from"\.\/([^"]+\.js)"/g)) size += chunkSize(`/_astro/${m[1]}`, seen);
  return size;
};
const podcastPage = existsSync(join(dist, 'podcast/index.html')) ? read('podcast/index.html') : '';
const entry = scriptsOf(podcastPage).find((s) => /PodcastIpod/.test(s));
if (podcastPage && !entry) fail('podcast/index.html', 'the podcast script is not loaded');
if (entry) {
  const size = chunkSize(entry);
  if (size > BUDGET) fail('podcast/index.html', `podcast script is ${size} bytes gzipped, the budget is ${BUDGET}`);
  else console.log(`podcast script: ${size} bytes gzipped (budget ${BUDGET})`);
}
for (const file of pages) {
  const name = rel(file);
  if (/^(uk\/)?posts\//.test(name) && scriptsOf(read(name)).some((s) => /Podcast/.test(s))) fail(name, 'a post page loads a podcast script');
}

if (failures.length) {
  console.error(`Podcast check failed (${failures.length}):`);
  for (const f of failures) console.error(`  ${f}`);
  process.exit(1);
}
console.log(total === 0 ? 'Podcast check passed: no episode, no podcast pages, no tab.' : `Podcast check passed: ${total} episode page(s) in ${langs.filter((l) => (slugsByLang.get(l.code) ?? []).length).length} language(s).`);
