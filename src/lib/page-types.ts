// Page types of the site, found from the built file paths (feature 006, FR-003).
// Pure: callers pass the relative paths of dist/ with "/" separators.

export type Locale = 'en' | 'uk';
export type PageType = 'home' | 'posts' | 'guides' | 'life' | 'tags' | 'about' | 'post' | 'tag' | 'authors' | 'author' | 'topic' | 'contribute' | 'privacy';

export const pageTypes: readonly PageType[] = ['home', 'posts', 'guides', 'life', 'tags', 'about', 'post', 'tag', 'authors', 'author', 'topic', 'contribute', 'privacy'];
export const locales: readonly Locale[] = ['en', 'uk'];

const listFolders: Record<Exclude<PageType, 'home' | 'post' | 'tag' | 'author' | 'topic'>, string> = {
  posts: 'posts',
  guides: 'guides',
  life: 'life',
  tags: 'tags',
  about: 'about',
  authors: 'authors',
  contribute: 'contribute',
  privacy: 'privacy',
};

// Detail pages: a folder directly below a parent folder.
const childFolders = { post: 'posts', tag: 'tags', author: 'authors', topic: 'topics' } as const;

export interface PageTypeEntry {
  type: PageType;
  locale: Locale;
  /** Site path of one page of this type, or null when none was built. */
  url: string | null;
}

function toUrl(file: string): string {
  return file === 'index.html' ? '/' : '/' + file.slice(0, -'index.html'.length);
}

/** One entry per page type and language: the first built page of that type, or null. */
export function listPageTypes(files: readonly string[]): PageTypeEntry[] {
  const indexes = files.filter((f) => f === 'index.html' || f.endsWith('/index.html')).sort();
  const out: PageTypeEntry[] = [];
  for (const locale of locales) {
    const prefix = locale === 'uk' ? 'uk/' : '';
    for (const type of pageTypes) {
      let file: string | undefined;
      if (type === 'home') {
        file = indexes.find((f) => f === `${prefix}index.html`);
      } else if (type === 'post' || type === 'tag' || type === 'author' || type === 'topic') {
        // A folder directly below the parent: /posts/<slug>/, /tags/<tag>/, /authors/<id>/, /topics/<id>/ (and /uk/...).
        const base = `${prefix}${childFolders[type]}/`;
        file = indexes.find((f) => f.startsWith(base) && /^[^/]+\/index\.html$/.test(f.slice(base.length)));
      } else {
        file = indexes.find((f) => f === `${prefix}${listFolders[type]}/index.html`);
      }
      out.push({ type, locale, url: file ? toUrl(file) : null });
    }
  }
  return out;
}

/** Pages the performance audit skips: the two 404 pages are noindex on purpose. */
export function isAuditExcluded(file: string): boolean {
  return file === '404.html' || file === 'uk/404/index.html';
}

/** Site paths for the audit: one per present page type, no duplicates, no 404 pages. */
export function auditUrls(files: readonly string[]): string[] {
  const urls = listPageTypes(files)
    .map((e) => e.url)
    .filter((u): u is string => u !== null);
  return [...new Set(urls)];
}
