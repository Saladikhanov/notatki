// Pure rules of the internal link check (feature 006, FR-002).
// No file access here: callers pass HTML text and a set of file paths.

export type LinkKind = 'internal' | 'external' | 'ignored';

export interface Ref {
  attr: 'href' | 'src';
  value: string;
}

const IGNORED = /^(mailto:|tel:|data:|javascript:|sms:|blob:)/i;

// Finds real tags only. Quoted attribute values may contain ">" without ending the tag,
// and text such as `href="x"` inside escaped code (&lt;a href=...) is not a tag.
const TAG = /<([a-zA-Z][a-zA-Z0-9-]*)((?:"[^"]*"|'[^']*'|[^'">])*)>/g;
const ATTR = /([a-zA-Z_:][-a-zA-Z0-9_:.]*)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g;

function stripBlocks(html: string): string {
  // Remove comments and the text inside <script> and <style>, but keep the opening tags
  // (a script's src is a reference).
  return html
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/(<script\b[^>]*>)[\s\S]*?(<\/script\s*>)/gi, '$1$2')
    .replace(/(<style\b[^>]*>)[\s\S]*?(<\/style\s*>)/gi, '$1$2');
}

function attrsOf(source: string): Map<string, string> {
  const out = new Map<string, string>();
  for (const m of source.matchAll(ATTR)) {
    const name = m[1].toLowerCase();
    if (!out.has(name)) out.set(name, decodeEntities(m[2] ?? m[3] ?? m[4] ?? ''));
  }
  return out;
}

function decodeEntities(value: string): string {
  return value
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>');
}

/** Every href and src value on real tags, in document order. */
export function collectRefs(html: string): Ref[] {
  const refs: Ref[] = [];
  for (const m of stripBlocks(html).matchAll(TAG)) {
    const attrs = attrsOf(m[2]);
    for (const attr of ['href', 'src'] as const) {
      const value = attrs.get(attr);
      if (value !== undefined) refs.push({ attr, value: value.trim() });
    }
  }
  return refs;
}

/** Every element id (and legacy <a name>) on the page. */
export function collectIds(html: string): Set<string> {
  const ids = new Set<string>();
  for (const m of stripBlocks(html).matchAll(TAG)) {
    const attrs = attrsOf(m[2]);
    const id = attrs.get('id');
    if (id) ids.add(id);
    const name = attrs.get('name');
    if (name && m[1].toLowerCase() === 'a') ids.add(name);
  }
  return ids;
}

export function classify(value: string, siteHost: string): LinkKind {
  if (value === '' || IGNORED.test(value)) return 'ignored';
  if (value.startsWith('//')) return hostOf('https:' + value) === siteHost ? 'internal' : 'external';
  if (/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(value)) {
    if (!/^https?:/i.test(value)) return 'ignored';
    return hostOf(value) === siteHost ? 'internal' : 'external';
  }
  return 'internal';
}

function hostOf(url: string): string {
  try {
    return new URL(url).host.toLowerCase();
  } catch {
    return '';
  }
}

export interface Target {
  /** Absolute path on the site, starting with "/", query and fragment removed. */
  path: string;
  /** Fragment without "#"; null when the link has none. */
  fragment: string | null;
}

/**
 * Resolves an internal reference found on `pageUrl` (a site path like "/posts/") to a site
 * path and fragment. Absolute URLs on the site host are reduced to their path.
 */
export function resolveRef(value: string, pageUrl: string): Target {
  const base = 'http://site.invalid';
  const url = new URL(value.startsWith('//') ? 'https:' + value : value, base + pageUrl);
  const hash = url.hash.startsWith('#') ? url.hash.slice(1) : null;
  let fragment: string | null = hash === null ? null : safeDecode(hash);
  if (fragment === '') fragment = null;
  return { path: safeDecode(url.pathname), fragment };
}

function safeDecode(value: string): string {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

/**
 * Maps a site path to the file it is served from, relative to dist/ with "/" separators.
 * "/" gives "index.html", "/posts/" gives "posts/index.html", "/rss.xml" stays,
 * "/about" (no extension) gives "about/index.html".
 */
export function pathToFile(path: string): string {
  const clean = path.replace(/^\/+/, '');
  if (clean === '') return 'index.html';
  if (clean.endsWith('/')) return clean + 'index.html';
  const last = clean.split('/').pop() ?? '';
  return last.includes('.') ? clean : clean + '/index.html';
}

/** The site path a built HTML file answers to. "uk/about/index.html" gives "/uk/about/". */
export function fileToPageUrl(file: string): string {
  const f = file.split('\\').join('/');
  if (f === 'index.html') return '/';
  if (f.endsWith('/index.html')) return '/' + f.slice(0, -'index.html'.length);
  return '/' + f;
}

export interface LinkProblem {
  page: string;
  value: string;
  reason: string;
}

export interface CheckInput {
  /** Site path of the page that holds the references. */
  pageUrl: string;
  html: string;
  /** Host of the site, for example "notatki.dev". */
  siteHost: string;
  /** All files in dist/, relative, "/" separators. */
  files: ReadonlySet<string>;
  /** Returns the ids of an HTML file in dist/; called only for fragment checks. */
  idsOf: (file: string) => ReadonlySet<string>;
}

/** Checks the internal references of one page. External links are returned separately. */
export function checkPage(input: CheckInput): { problems: LinkProblem[]; external: string[] } {
  const problems: LinkProblem[] = [];
  const external: string[] = [];
  for (const ref of collectRefs(input.html)) {
    const kind = classify(ref.value, input.siteHost);
    if (kind === 'ignored') continue;
    if (kind === 'external') {
      if (ref.attr === 'href') external.push(ref.value);
      continue;
    }
    const target = resolveRef(ref.value, input.pageUrl);
    // A bare "#" or "#top" always works in browsers.
    const file = ref.value.startsWith('#') ? pathToFile(input.pageUrl) : pathToFile(target.path);
    if (!input.files.has(file)) {
      problems.push({ page: input.pageUrl, value: ref.value, reason: `no file ${file}` });
      continue;
    }
    if (target.fragment !== null && target.fragment.toLowerCase() !== 'top') {
      if (!file.endsWith('.html')) continue;
      if (!input.idsOf(file).has(target.fragment)) {
        problems.push({
          page: input.pageUrl,
          value: ref.value,
          reason: `no element with id "${target.fragment}" in ${file}`,
        });
      }
    }
  }
  return { problems, external };
}
