import type { Locale } from './locales.ts';
import { otherLocale } from './locales.ts';

export const pageKeys = ['home', 'posts', 'guides', 'about', 'tags', 'notFound'] as const;
export type PageKey = (typeof pageKeys)[number];

export type RouteTable = Record<PageKey, Partial<Record<Locale, string>>>;

// One source of truth for paths. Trailing slash always, except notFound (it builds to a file).
export const routes: RouteTable = {
  home: { en: '/', uk: '/uk/' },
  posts: { en: '/posts/', uk: '/uk/posts/' },
  guides: { en: '/guides/', uk: '/uk/guides/' },
  about: { en: '/about/', uk: '/uk/about/' },
  tags: { en: '/tags/', uk: '/uk/tags/' },
  notFound: { en: '/404', uk: '/uk/404' },
};

export function pathFor(key: PageKey, locale: Locale, table: RouteTable = routes): string | undefined {
  return table[key][locale];
}

// The path of the same page in the other language, or undefined if none exists.
export function alternateFor(key: PageKey, locale: Locale, table: RouteTable = routes): string | undefined {
  return pathFor(key, otherLocale(locale), table);
}
