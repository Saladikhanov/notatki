import type { Locale } from '../i18n/locales.ts';
import { locales } from '../i18n/locales.ts';

// About page content model. Pure functions: tests import this file without Astro.
// Files live at src/content/about/<section>/<item>.<locale>.md (see specs/007-about-ipod/contracts).

// Menu order (spec clarification). `contact` has no files; it is generated from the site links.
export const aboutSectionIds = ['about-me', 'done', 'talks', 'uses', 'blog', 'contact'] as const;
export type AboutSectionId = (typeof aboutSectionIds)[number];

const fileSectionIds = aboutSectionIds.filter((id) => id !== 'contact');

export interface AboutEntryLike {
  id: string; // "talks/my-talk.uk"
  data: { title: string; meta?: string | undefined; order?: number | undefined; links?: { label: string; href: string }[] };
}

export interface AboutItem {
  id: string;
  entryId: string;
  title: string;
  meta?: string;
  links: { label: string; href: string }[];
}

export interface AboutSection {
  id: AboutSectionId;
  // text: one item, opens the reading screen. list: several items. contact: generated links.
  kind: 'text' | 'list' | 'contact';
  items: AboutItem[];
}

const entryId = /^([a-z0-9-]+)\/([a-z0-9-]+)\.(en|uk)$/;

interface Parsed {
  section: string;
  item: string;
  locale: Locale;
  entry: AboutEntryLike;
}

function parse(entries: AboutEntryLike[]): Parsed[] {
  return entries.map((entry) => {
    const m = entryId.exec(entry.id);
    if (!m) throw new Error(`About: bad file name "${entry.id}". Use <section>/<item>.<locale>.md.`);
    const [, section, item, locale] = m as unknown as [string, string, string, Locale];
    if (!(fileSectionIds as readonly string[]).includes(section)) {
      throw new Error(`About: unknown section folder "${section}". Allowed: ${fileSectionIds.join(', ')}.`);
    }
    return { section, item, locale, entry };
  });
}

// Throws when an item exists in one language only, or an item id repeats.
export function checkAboutParity(entries: AboutEntryLike[]): void {
  const parsed = parse(entries);
  const seen = new Set<string>();
  const byItem = new Map<string, Set<Locale>>();
  for (const p of parsed) {
    const key = `${p.section}/${p.item}`;
    const dupe = `${key}.${p.locale}`;
    if (seen.has(dupe)) throw new Error(`About: section "${p.section}": duplicate item "${p.item}" (${p.locale}).`);
    seen.add(dupe);
    const set = byItem.get(key) ?? new Set<Locale>();
    set.add(p.locale);
    byItem.set(key, set);
  }
  for (const [key, set] of byItem) {
    for (const locale of locales) {
      if (!set.has(locale)) {
        const [section, item] = key.split('/');
        throw new Error(`About: section "${section}", item "${item}": missing language "${locale}".`);
      }
    }
  }
}

// Sections for one language, in menu order. A section with no items is dropped.
// `hasContact` adds the generated contact section (last).
export function loadAbout(entries: AboutEntryLike[], locale: Locale, hasContact = false): AboutSection[] {
  checkAboutParity(entries);
  const parsed = parse(entries).filter((p) => p.locale === locale);
  const sections: AboutSection[] = [];
  for (const id of fileSectionIds) {
    const items = parsed
      .filter((p) => p.section === id)
      .sort((a, b) => {
        const oa = a.entry.data.order ?? Number.POSITIVE_INFINITY;
        const ob = b.entry.data.order ?? Number.POSITIVE_INFINITY;
        return oa === ob ? a.item.localeCompare(b.item) : oa - ob;
      })
      .map<AboutItem>((p) => {
        const item: AboutItem = {
          id: p.item,
          entryId: p.entry.id,
          title: p.entry.data.title,
          links: p.entry.data.links ?? [],
        };
        if (p.entry.data.meta) item.meta = p.entry.data.meta;
        return item;
      });
    if (items.length === 0) continue;
    sections.push({ id, kind: items.length === 1 ? 'text' : 'list', items });
  }
  if (hasContact) sections.push({ id: 'contact', kind: 'contact', items: [] });
  return sections;
}
