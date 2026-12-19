// Checks the built site (dist/) against the SEO and sharing rules of feature 005.
// Run after a build:  npm run build && node scripts/check-seo.ts [dist-folder]
// Exit code 1 when any rule fails. Every failure names the file.
import { readdirSync, readFileSync, statSync, existsSync } from 'node:fs';
import { join, relative, sep } from 'node:path';

const dist = process.argv[2] ?? 'dist';
const failures: string[] = [];
// Tag pages seen in the page loop: own language, the other language's address (if any), post rows (feature 009).
const tagPages = new Map<string, { own: 'en' | 'uk'; otherHref: string | undefined; rows: number }>();
const fail = (file: string, message: string) => failures.push(`${file}: ${message}`);
// Redirect pages (feature 012): the former discipline addresses, written by Astro's `redirects` config.
const redirectPages: string[] = [];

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
  const isAuthor = /^authors\/[^/]+\/$/.test(path);
  const isPodcast = /^podcast\/$/.test(path);
  const isEpisode = /^podcast\/[^/]+\/$/.test(path) && !isPodcast;
  const expected = isHome ? 'WebSite' : isAbout ? 'AboutPage' : isAuthor ? 'Person' : isPost ? 'BlogPosting' : isPodcast ? 'PodcastSeries' : isEpisode ? 'PodcastEpisode' : undefined;
  if (expected && !types.includes(expected)) fail(name, `missing ${expected} structured data`);
  if (!expected && blocks.length) fail(name, `unexpected structured data: ${types.join(', ')}`);
  for (const b of blocks) {
    const text = JSON.stringify(b);
    if (b['@context'] !== 'https://schema.org') fail(name, 'JSON-LD @context must be https://schema.org');
    if (/mailto:|@[a-z0-9-]+\.[a-z]{2,}/i.test(text)) fail(name, 'JSON-LD must not contain an email address');
    if (b['@type'] === 'WebSite') {
      const pub = b.publisher as { '@type'?: string; name?: string; url?: string } | undefined;
      if (!pub || pub['@type'] !== 'Organization' || !pub.name || !pub.url) fail(name, 'WebSite is missing its publisher (Organization with name and url)');
      // The owner is named as creator and as founder, by the same @id as the About page.
      const founder = (pub as { founder?: { '@id'?: string } } | undefined)?.founder;
      const creator = b.creator as { '@id'?: string } | undefined;
      if (!creator?.['@id'] || creator['@id'] !== founder?.['@id']) fail(name, 'WebSite creator and publisher founder must be the same Person @id');
    }
    if (b['@type'] === 'AboutPage') {
      const main = b.mainEntity as { '@type'?: string; '@id'?: string; sameAs?: unknown; address?: unknown } | undefined;
      if (main?.['@type'] !== 'Person' || !main['@id'] || !main.sameAs || !main.address) fail(name, 'AboutPage mainEntity must be a Person with @id, address and sameAs');
    }
    if (b['@type'] === 'Person') {
      // The About block keeps the address; an author block has name, role and the author page as @id.
      for (const key of isAuthor ? ['name', 'jobTitle', '@id'] : ['name', 'jobTitle', 'address', 'sameAs']) if (!b[key]) fail(name, `Person is missing ${key}`);
      if (isAuthor && b['@id'] !== b.url) fail(name, 'author Person @id must equal its url');
    }
    if (b['@type'] === 'BlogPosting') {
      const pub = b.publisher as { '@type'?: string; '@id'?: string } | undefined;
      if (pub?.['@type'] !== 'Organization' || !pub['@id']) fail(name, 'BlogPosting is missing its publisher (Organization with @id)');
      if (!(b.author as { '@id'?: string } | undefined)?.['@id']) fail(name, 'BlogPosting author has no @id');
    }
    if (b['@type'] === 'BlogPosting') {
      for (const key of ['headline', 'description', 'datePublished', 'dateModified', 'inLanguage', 'author', 'mainEntityOfPage']) {
        if (!b[key]) fail(name, `BlogPosting is missing ${key}`);
      }
      // The credited author is the byline author, and the link leads to a built author page.
      const author = b.author as { name?: string; url?: string } | undefined;
      const byline = /<p class="byline">[\s\S]*?<a href="([^"]+)"[^>]*>([^<]+)<\/a>/.exec(readFileSync(join(dist, name), 'utf8'));
      if (!byline) fail(name, 'post has no byline link');
      else if (author?.name !== byline[2]?.trim()) fail(name, `BlogPosting author "${author?.name}" differs from the byline "${byline[2]}"`);
      if (author?.url) {
        const target = join(dist, new URL(author.url).pathname, 'index.html');
        if (!existsSync(target)) fail(name, `BlogPosting author link ${author.url} has no built page`);
        if (byline && new URL(author.url).pathname !== byline[1]) fail(name, 'BlogPosting author link differs from the byline link');
      } else fail(name, 'BlogPosting author has no url');
      // Topics (feature 012): articleSection names the topic links of the page, in the same order.
      const html = readFileSync(join(dist, name), 'utf8');
      const group = /<span class="meta__topics">([\s\S]*?)<\/span><span>/.exec(html)?.[1] ?? '';
      const links = [...group.matchAll(/<a href="(\/(?:uk\/)?topics\/[^"/]+\/)"[^>]*>([^<]+)<\/a>/g)];
      const section = b.articleSection;
      const sections = section === undefined ? [] : Array.isArray(section) ? section : [section];
      if (sections.length === 0) fail(name, 'BlogPosting is missing articleSection');
      if (sections.join('|') !== links.map((l) => (l[2] as string).trim()).join('|')) {
        fail(name, `BlogPosting articleSection (${sections.join(', ')}) differs from the topic links (${links.map((l) => l[2]).join(', ')})`);
      }
      if (sections.length === 1 && Array.isArray(section)) fail(name, 'articleSection with one topic must be a string');
      for (const l of links) if (!existsSync(join(dist, l[1] as string, 'index.html'))) fail(name, `topic link ${l[1]} has no built page`);
    }
  }
}

const SITE = /^https:\/\/notatki\.dev\//;
const canonicals = new Set<string>();

// Share image (FR-005, FR-006, FR-014): a post has one, it exists in dist/, at most 300 KB, 1200 by 630 (PNG or JPEG header).
// Every other page has none and uses twitter:card "summary".
function imageSize(bytes: Buffer): { width: number; height: number } | undefined {
  if (bytes.subarray(1, 4).toString() === 'PNG') return { width: bytes.readUInt32BE(16), height: bytes.readUInt32BE(20) };
  if (bytes[0] === 0xff && bytes[1] === 0xd8) {
    let i = 2;
    while (i + 9 < bytes.length) {
      if (bytes[i] !== 0xff) return undefined;
      const marker = bytes[i + 1] as number;
      if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)) {
        return { height: bytes.readUInt16BE(i + 5), width: bytes.readUInt16BE(i + 7) };
      }
      i += 2 + bytes.readUInt16BE(i + 2);
    }
  }
  return undefined;
}

// Paths of the images that post pages name in og:image. A card file that no post page names is an orphan (for example a card of a draft).
const usedImages = new Set<string>();

function checkImage(name: string, head: string, meta: (key: string) => string | undefined): void {
  // An episode page (feature 013) uses the share card of its post.
  const isPost = /^(uk\/)?(posts|podcast)\/[^/]+\/index\.html$/.test(name.split(sep).join('/'));
  const image = meta('og:image');
  if (!isPost) {
    if (image) fail(name, 'only posts have a share image');
    if (meta('twitter:card') !== 'summary') fail(name, 'twitter:card must be "summary" on a page without an image');
    return;
  }
  if (!image || !SITE.test(image)) {
    fail(name, `og:image missing or not absolute: ${image}`);
    return;
  }
  if (meta('twitter:card') !== 'summary_large_image') fail(name, 'twitter:card must be "summary_large_image" on a post');
  if (meta('twitter:image') !== image) fail(name, 'twitter:image differs from og:image');
  for (const key of ['og:image:width', 'og:image:height', 'og:image:alt', 'twitter:image:alt']) {
    if (!meta(key)) fail(name, `missing ${key}`);
  }
  if (meta('og:image:width') !== '1200' || meta('og:image:height') !== '630') fail(name, 'og:image size tags must be 1200 and 630');
  const ld = [...head.matchAll(/<script type="application\/ld\+json">([^<]*)<\/script>/g)].map((m) => JSON.parse(m[1] as string));
  const posting = ld.find((b) => b['@type'] === 'BlogPosting');
  if (posting && posting.image !== image) fail(name, 'BlogPosting image differs from og:image');
  usedImages.add(new URL(image).pathname);
  const file = join(dist, new URL(image).pathname);
  if (!existsSync(file)) {
    fail(name, `image file not in dist: ${new URL(image).pathname}`);
    return;
  }
  const bytes = readFileSync(file);
  if (bytes.length > 300 * 1024) fail(name, `image is ${(bytes.length / 1024).toFixed(0)} KB, the limit is 300 KB`);
  const size = imageSize(bytes);
  if (!size) fail(name, 'image is not a readable PNG or JPEG');
  else if (size.width !== 1200 || size.height !== 630) fail(name, `image is ${size.width} by ${size.height}, must be 1200 by 630`);
}

for (const file of pages) {
  const name = rel(file);
  const html = readFileSync(file, 'utf8');
  const head = html.slice(0, html.indexOf('</head>'));
  const m = metas(head, 'meta');
  const l = metas(head, 'link');
  const meta = (key: string) => m.find((x) => x.name === key || x.property === key)?.content;

  // A development address must not leak into the head or into a link or image address. The word itself may
  // appear in text: a post can be about localhost.
  if (/localhost/.test(head)) fail(name, 'head contains "localhost"');
  if (/\s(?:href|src|srcset|action)="[^"]*localhost/.test(html)) fail(name, 'a link or image address contains "localhost"');

  if (is404(file)) {
    if (!m.some((x) => x.name === 'robots' && x.content === 'noindex')) fail(name, 'missing noindex');
    if (l.some((x) => x.rel === 'canonical' || x.rel === 'alternate')) fail(name, '404 page must have no canonical, hreflang or feed link');
    if (m.some((x) => (x.property ?? '').startsWith('og:') || (x.name ?? '').startsWith('twitter:'))) {
      fail(name, '404 page must have no Open Graph or Twitter tags');
    }
    continue;
  }

  // Redirect pages (feature 012) are not indexable pages: a meta refresh to a built page, noindex, nothing else checked.
  const refresh = /<meta http-equiv="refresh" content="\d+;url=([^"]+)"/.exec(head);
  if (refresh) {
    redirectPages.push(name);
    const target = refresh[1] as string;
    if (!target.startsWith('/') || !existsSync(join(dist, target, 'index.html'))) fail(name, `redirect target ${target} is not a built page`);
    if (!m.some((x) => x.name === 'robots' && x.content === 'noindex')) fail(name, 'redirect page is missing noindex');
    continue;
  }

  if (!/<title>[^<]+<\/title>/.test(head)) fail(name, 'missing title');
  const description = meta('description');
  if (!description) fail(name, 'missing description');

  const canonical = l.find((x) => x.rel === 'canonical')?.href;
  if (!canonical || !SITE.test(canonical)) fail(name, `canonical missing or not absolute: ${canonical}`);
  if (canonical) canonicals.add(canonical);

  const alternates = l.filter((x) => x.rel === 'alternate' && x.hreflang);
  const posixName = name.split(sep).join('/');
  const own = posixName.startsWith('uk/') ? 'uk' : 'en';
  const other = own === 'uk' ? 'en' : 'uk';
  // A tag page (feature 009) and a topic page (feature 012) can exist in one language only. Every other page has both.
  const isTagPage = /^(uk\/)?tags\/[^/]+\/index\.html$/.test(posixName);
  const isTopicPage = /^(uk\/)?topics\/[^/]+\/index\.html$/.test(posixName);
  const oneLanguageOk = isTagPage || isTopicPage;
  const hreflangOf = (lang: string) => alternates.find((x) => x.hreflang === lang)?.href;
  for (const lang of [own, 'x-default', ...(oneLanguageOk ? [] : [other])]) {
    const href = hreflangOf(lang);
    if (!href || !SITE.test(href)) fail(name, `hreflang ${lang} missing or not absolute`);
  }
  if (oneLanguageOk) {
    if (hreflangOf(own) !== canonical) fail(name, `hreflang ${own} must be the page itself`);
    const expectedDefault = hreflangOf('en') ?? canonical;
    if (hreflangOf('x-default') !== expectedDefault) fail(name, 'x-default must point to the English page, or to the page itself when only this language exists');
  }
  if (isTagPage) {
    tagPages.set(posixName, {
      own,
      otherHref: hreflangOf(other),
      rows: (html.match(/<li><article>/g) ?? []).length,
    });
  } else if (!isTopicPage && hreflangOf('x-default') !== hreflangOf('en')) {
    fail(name, 'x-default must point to the English page');
  }
  // The alternate locale is named only when that page exists.
  const hasOther = Boolean(hreflangOf(other));
  if (hasOther !== Boolean(meta('og:locale:alternate'))) {
    fail(name, hasOther ? 'missing og:locale:alternate' : 'og:locale:alternate names a language that has no page');
  }

  for (const key of ['og:title', 'og:description', 'og:url', 'og:site_name', 'og:type', 'og:locale']) {
    if (!meta(key)) fail(name, `missing ${key}`);
  }
  for (const key of ['twitter:card', 'twitter:title', 'twitter:description']) {
    if (!meta(key)) fail(name, `missing ${key}`);
  }
  if (meta('og:url') !== canonical) fail(name, 'og:url differs from the canonical URL');

  checkJsonLd(name, head);
  checkImage(name, head, meta);

  // Podcast pages (feature 013): the index names the series; an episode names the episode, its audio file and the post.
  const isPodcastIndex = /^(uk\/)?podcast\/index\.html$/.test(posixName);
  const isEpisodePage = /^(uk\/)?podcast\/[^/]+\/index\.html$/.test(posixName) && !isPodcastIndex;
  if (isPodcastIndex || isEpisodePage) {
    const blocks = [...head.matchAll(/<script type="application\/ld\+json">([^<]*)<\/script>/g)].map((x) => JSON.parse(x[1] as string));
    if (!blocks.some((b) => b['@type'] === 'PodcastSeries')) fail(name, 'missing PodcastSeries JSON-LD');
    if (isEpisodePage) {
      const episode = blocks.find((b) => b['@type'] === 'PodcastEpisode');
      const audio = meta('og:audio');
      if (!episode) fail(name, 'missing PodcastEpisode JSON-LD');
      else if (!audio || episode.associatedMedia?.contentUrl !== audio) fail(name, 'og:audio must equal the AudioObject contentUrl');
      if (audio && !/^https:\/\/[^/]+\/[a-z0-9-]+\.m4a$/.test(audio)) fail(name, `og:audio is not an https .m4a address: ${audio}`);
      if (!/<podcast-player[^>]* data-episode="[a-z0-9-]+"/.test(html)) fail(name, 'episode page does not open the player on its episode');
    }
    if (/<audio[^>]*\ssrc=/.test(html) === false && isEpisodePage) fail(name, 'episode page has no audio fallback element');
  }

  // Feed link (FR-019): the feed of the page's own language, and the file exists.
  const feedHref = l.find((x) => x.rel === 'alternate' && x.type === 'application/rss+xml')?.href;
  const ownFeed = name.startsWith('uk/') ? '/uk/rss.xml' : '/rss.xml';
  if (!feedHref || !SITE.test(feedHref) || new URL(feedHref).pathname !== ownFeed) fail(name, `feed link missing or wrong: ${feedHref}`);
  else if (!existsSync(join(dist, ownFeed))) fail(name, `feed file not in dist: ${ownFeed}`);

  // Home: the publication of everyone who builds software (feature 011, FR-008). The words "frontend only" stay out (FR-003 of 005).
  if (name === 'index.html' || name === join('uk', 'index.html')) {
    const d = (description ?? '').toLowerCase();
    if (!/(software|софт)/.test(d)) fail(name, 'home description should name software');
    if (!/(designers|дизайнер)/.test(d)) fail(name, 'home description should name designers');
    if (!/(qa)/.test(d)) fail(name, 'home description should name QA');
    if (/frontend|фронтенд/.test(d)) fail(name, 'home description must not use the word "frontend" (FR-003)');
  }
  // No page may call the site a personal blog (feature 011, SC-002).
  if (/personal blog|особист\S*\s+блог/i.test(description ?? '')) fail(name, 'description calls the site a personal blog');
  // About: the owner as the builder of the platform (feature 011, FR-012).
  if (name === join('about', 'index.html') || name === join('uk', 'about', 'index.html')) {
    if (/Who writes Notatki|Хто пише Notatki/.test(description ?? '')) fail(name, 'About description is still the generic text');
    if (!/(Arsen Saladikhanov|Арсен\S* Саладіханов\S*)/.test(description ?? '')) fail(name, 'About description should name the owner');
    if (!/Notatki/.test(description ?? '')) fail(name, 'About description should name Notatki');
  }
}


// Feeds (SC-005): well formed, one item per published post of the language (no draft, so no item without a post page), newest first.
for (const [lang, path, prefix] of [['en', 'rss.xml', 'posts/'], ['uk', join('uk', 'rss.xml'), 'uk/posts/']] as const) {
  const file = join(dist, path);
  if (!existsSync(file)) {
    fail(path, 'feed file missing');
    continue;
  }
  const xml = readFileSync(file, 'utf8');
  const open = (tag: string) => (xml.match(new RegExp(`<${tag}[ >]`, 'g')) ?? []).length;
  const close = (tag: string) => (xml.match(new RegExp(`</${tag}>`, 'g')) ?? []).length;
  if (!xml.startsWith('<?xml') || !/<rss version="2.0"/.test(xml)) fail(path, 'not an RSS 2.0 document');
  for (const tag of ['channel', 'item', 'title', 'link', 'guid', 'pubDate', 'description']) {
    if (open(tag) !== close(tag)) fail(path, `unbalanced <${tag}>`);
  }
  const itemCount = open('item');
  if ((xml.match(/<dc:creator>[^<]+<\/dc:creator>/g) ?? []).length !== itemCount) fail(path, 'every item needs a <dc:creator> with the author name');
  if (itemCount > 0 && !xml.includes('xmlns:dc="http://purl.org/dc/elements/1.1/"')) fail(path, 'the dc namespace is not declared');
  if (!new RegExp(`<language>${lang}</language>`).test(xml)) fail(path, `language must be ${lang}`);
  if (!xml.includes(`<atom:link href="${new URL('/' + path.split(sep).join('/'), [...canonicals][0]).href}" rel="self"`)) fail(path, 'atom:link rel=self missing or wrong');
  const links = [...xml.matchAll(/<item>[\s\S]*?<link>([^<]*)<\/link>/g)].map((m) => m[1] as string);
  const posts = [...canonicals].filter((c) => new URL(c).pathname.startsWith(`/${prefix}`) && new URL(c).pathname !== `/${prefix}`);
  const postLinks = posts.filter((c) => /\/posts\/[^/]+\/$/.test(new URL(c).pathname));
  if ([...links].sort().join('|') !== [...postLinks].sort().join('|')) fail(path, `items (${links.length}) differ from the post pages (${postLinks.length})`);
  const dates = [...xml.matchAll(/<item>[\s\S]*?<pubDate>([^<]*)<\/pubDate>/g)].map((m) => Date.parse(m[1] as string));
  if (dates.some((d) => Number.isNaN(d))) fail(path, 'an item has a bad pubDate');
  if (dates.some((d, i) => i > 0 && (dates[i - 1] as number) < d)) fail(path, 'items are not newest first');
}

// Cards (FR-014): every file in og/ and uk/og/ is named by a post page, so a draft or a deleted post leaves no card behind.
for (const file of files) {
  const path = '/' + rel(file).split(sep).join('/');
  if (/^\/(uk\/)?og\/[^/]+\.png$/.test(path) && !usedImages.has(path)) fail(rel(file), 'card belongs to no published post page');
}

// Tag pages (feature 009): the tags page lists each built tag page once, the count equals the post rows, and a
// language alternate exists exactly when the same tag has a page in the other language.
for (const [prefix, lang] of [['', 'en'], ['uk/', 'uk']] as const) {
  const indexFile = join(dist, `${prefix}tags`, 'index.html');
  if (!existsSync(indexFile)) {
    fail(`${prefix}tags/index.html`, 'tags page missing');
    continue;
  }
  const html = readFileSync(indexFile, 'utf8');
  const listed = new Map<string, number>(); // tag page path -> count shown
  for (const m of html.matchAll(/<li><a href="(\/(?:uk\/)?tags\/[^"/]+\/)"[^>]*>[^<]*<\/a><span class="taglist__count">(\d+)[^<]*<\/span><\/li>/g)) {
    if (listed.has(m[1] as string)) fail(`${prefix}tags/index.html`, `lists ${m[1]} twice`);
    listed.set(m[1] as string, Number(m[2]));
  }
  const built = [...tagPages].filter(([, v]) => v.own === lang);
  for (const [path, count] of listed) {
    const page = tagPages.get(path.replace(/^\//, '') + 'index.html');
    if (!page) fail(`${prefix}tags/index.html`, `links ${path}, which is not a built tag page`);
    else if (page.rows !== count) fail(`${prefix}tags/index.html`, `${path} shows ${count} posts but the tag page has ${page.rows} rows`);
  }
  for (const [file] of built) {
    if (!listed.has('/' + file.replace(/index\.html$/, ''))) fail(file, `not linked from ${prefix}tags/index.html`);
  }
  if (listed.size === 0 && !/class="note"/.test(html)) fail(`${prefix}tags/index.html`, 'no tags and no written empty message');
}
for (const [file, page] of tagPages) {
  const tag = file.split('/').slice(-2)[0] as string;
  const twin = `${page.own === 'en' ? 'uk/' : ''}tags/${tag}/index.html`;
  const twinExists = tagPages.has(twin);
  if (twinExists && !page.otherHref) fail(file, 'the same tag exists in the other language but there is no hreflang for it');
  if (!twinExists && page.otherHref) fail(file, 'hreflang names a page that was not built');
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
  if (/\/disciplines\//.test(xml)) fail('sitemap.xml', 'lists a former /disciplines/ address (feature 012)');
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

// The site is a publication: the phrase "personal blog" appears nowhere in built HTML (feature 011, SC-001).
for (const file of pages) {
  if (/personal blog|особист\S*\s+блог/i.test(readFileSync(file, 'utf8').replace(/<script[\s\S]*?<\/script>/g, ''))) {
    fail(rel(file), 'the text calls the site a personal blog');
  }
}

// Privacy page (feature 015): both languages exist; while analytics is on no page claims "0 trackers";
// while it is off the privacy page does not mention the banner or the footer button.
{
  const text = (file: string) =>
    readFileSync(file, 'utf8').replace(/<(script|style)\b[\s\S]*?<\/\1>/g, '').replace(/<[^>]+>/g, ' ');
  const analyticsOn = pages.some((f) => readFileSync(f, 'utf8').includes('<analytics-consent'));
  for (const path of [join(dist, 'privacy', 'index.html'), join(dist, 'uk', 'privacy', 'index.html')]) {
    if (!existsSync(path)) {
      fail(relative(dist, path), 'the privacy page is missing');
      continue;
    }
    if (!analyticsOn && /Analytics choice|Вибір щодо аналітики/.test(text(path))) {
      fail(relative(dist, path), 'analytics is off but the privacy page names the Analytics choice button');
    }
  }
  if (analyticsOn) {
    for (const file of pages) {
      if (/\b0 trackers\b|\bno trackers\b|без трекер/i.test(text(file))) fail(rel(file), 'claims "0 trackers" while analytics is on');
    }
  }
}

// Release builds only: the contributor guide must not still carry the licence placeholder.
if (process.env.RELEASE_BUILD === '1') {
  for (const file of pages.filter((f) => /(^|\/)contribute\/index\.html$/.test(rel(f)))) {
    if (readFileSync(file, 'utf8').includes('LICENCE-WORDING-PENDING')) fail(rel(file), 'the guide still has the LICENCE-WORDING-PENDING marker');
  }
}

if (failures.length) {
  console.error(`SEO check failed (${failures.length}):`);
  for (const f of failures) console.error(`  ${f}`);
  process.exit(1);
}
console.log(
  `SEO check passed: ${pages.length} HTML pages (${pages.filter(is404).length} of them 404 pages, ${redirectPages.length} redirect pages).`,
);
