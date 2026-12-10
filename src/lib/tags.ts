import type { Locale } from '../i18n/locales.ts';
import { localeInfo } from '../i18n/locales.ts';
import { ui } from '../i18n/ui.ts';
// Type only: posts.ts imports isValidTag from this file, so no runtime import back.
import type { Post } from './posts.ts';

// Tag rules (feature 009). Pure: tests import this file without Astro.

// After normalisation a tag is also its address, so it must be safe without encoding and equal in both languages.
const ADDRESS = /^[a-z0-9]+(-[a-z0-9]+)*$/;

export function isValidTag(tag: string): boolean {
  return ADDRESS.test(tag);
}

export interface TagEntry {
  tag: string;
  count: number;
  posts: Post[]; // newest first
}

// Every tag used by a published post of this language. Posts must already be published posts with normalised tags.
// Order: most posts first, then the tag in code-point order. Posts: newest first, then title.
export function tagIndex(posts: readonly Post[], locale: Locale): TagEntry[] {
  const byTag = new Map<string, Post[]>();
  for (const post of posts) {
    if (post.locale !== locale) continue;
    for (const tag of new Set(post.tags)) {
      const list = byTag.get(tag) ?? [];
      list.push(post);
      byTag.set(tag, list);
    }
  }
  const entries: TagEntry[] = [...byTag].map(([tag, list]) => {
    const sorted = [...list].sort((a, b) => b.date.getTime() - a.date.getTime() || a.title.localeCompare(b.title));
    return { tag, count: sorted.length, posts: sorted };
  });
  return entries.sort((a, b) => b.count - a.count || (a.tag < b.tag ? -1 : a.tag > b.tag ? 1 : 0));
}

// /tags/<tag>/ or /uk/tags/<tag>/
export function tagPath(tag: string, locale: Locale): string {
  return `${locale === 'uk' ? '/uk' : ''}/tags/${tag}/`;
}

export type CountForm = 'one' | 'few' | 'many' | 'other';

// The plural form of a count in a language (en: one, other; uk: one, few, many, other).
export function countForm(locale: Locale, n: number): CountForm {
  return new Intl.PluralRules(localeInfo[locale].tag).select(n) as CountForm;
}

// "1 post", "2 дописи", "5 дописів".
export function countText(locale: Locale, n: number): string {
  return ui[locale][`tags.count.${countForm(locale, n)}`].replace('{n}', String(n));
}

// Title and description of one tag page, in the page language.
export function tagMeta(tag: string, count: number, locale: Locale): { title: string; description: string } {
  const text = ui[locale];
  return {
    title: `${tag} | ${text['tags.title']} | ${text['site.name']}`,
    // A normal space in the description: the count text keeps a non-breaking space for the page layout only.
    description: text['tags.pageDescription'].replace('{tag}', tag).replace('{count}', countText(locale, count).replace('\u00a0', ' ')),
  };
}
