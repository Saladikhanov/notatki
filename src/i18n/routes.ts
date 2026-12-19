import type { Locale } from './locales.ts';
import { otherLocale } from './locales.ts';

export const pageKeys = ['home', 'posts', 'guides', 'life', 'about', 'tags', 'authors', 'contribute', 'privacy', 'podcast', 'notFound'] as const;
export type PageKey = (typeof pageKeys)[number];

export type RouteTable = Record<PageKey, Partial<Record<Locale, string>>>;

// One source of truth for paths. Trailing slash always, except notFound (it builds to a file).
export const routes: RouteTable = {
  home: { en: '/', uk: '/uk/' },
  posts: { en: '/posts/', uk: '/uk/posts/' },
  guides: { en: '/guides/', uk: '/uk/guides/' },
  life: { en: '/life/', uk: '/uk/life/' },
  about: { en: '/about/', uk: '/uk/about/' },
  tags: { en: '/tags/', uk: '/uk/tags/' },
  authors: { en: '/authors/', uk: '/uk/authors/' },
  contribute: { en: '/contribute/', uk: '/uk/contribute/' },
  privacy: { en: '/privacy/', uk: '/uk/privacy/' },
  podcast: { en: '/podcast/', uk: '/uk/podcast/' },
  notFound: { en: '/404', uk: '/uk/404' },
};

// A map from language to path for one page, for pages not in the table (posts).
export type PagePaths = Partial<Record<Locale, string>>;

// The route table with one page's paths replaced.
export function tableWith(key: PageKey, paths: PagePaths, table: RouteTable = routes): RouteTable {
  return { ...table, [key]: paths };
}

export function pathFor(key: PageKey, locale: Locale, table: RouteTable = routes): string | undefined {
  return table[key][locale];
}

// The path of the same page in the other language, or undefined if none exists.
export function alternateFor(key: PageKey, locale: Locale, table: RouteTable = routes): string | undefined {
  return pathFor(key, otherLocale(locale), table);
}

// The x-default page: English when it exists, otherwise the page that does exist (a one-language page).
export function xDefaultPath(table: RouteTable, key: PageKey): string | undefined {
  return table[key].en ?? table[key].uk;
}

// Path of one post page: /posts/<slug>/ or /uk/posts/<slug>/.
export function postPath(slug: string, locale: Locale): string {
  return `${routes.posts[locale]}${slug}/`;
}

// Path of one podcast episode page: /podcast/<slug>/ or /uk/podcast/<slug>/ (feature 013). The slug is the post slug.
export function episodePath(slug: string, locale: Locale): string {
  return `${routes.podcast[locale]}${slug}/`;
}
