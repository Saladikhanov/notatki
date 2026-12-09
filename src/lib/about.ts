import type { Locale } from '../i18n/locales.ts';
import { locales } from '../i18n/locales.ts';

// About page content model. Pure functions: tests import this file without Astro.
// Files live at src/content/about/<section>/<item>.<locale>.md (see specs/007-about-ipod/contracts).

// Menu order (spec clarification). `contact` has no files; it is generated from the site links.
export const aboutSectionIds = ['about-me', 'done', 'talks', 'uses', 'blog', 'music', 'contact'] as const;
export type AboutSectionId = (typeof aboutSectionIds)[number];

const fileSectionIds = aboutSectionIds.filter((id) => id !== 'contact');

export interface AboutEntryLike {
  id: string; // "talks/my-talk.uk"
  data: {
    title: string;
    meta?: string | undefined;
    order?: number | undefined;
    audio?: string | undefined;
    links?: { label: string; href: string }[];
  };
  body?: string | undefined; // the Markdown text; music items need credit text or a source link
}

export const MAX_TRACKS = 4;

export interface AboutItem {
  id: string;
  entryId: string;
  title: string;
  meta?: string;
  audio?: string; // music items only: a path under /audio/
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

// Music rules: audio only in music, every track has audio and a credit, at most MAX_TRACKS.
function checkMusic(entries: AboutEntryLike[], fileExists?: (path: string) => boolean): void {
  const parsed = parse(entries);
  for (const p of parsed) {
    const where = `About: section "${p.section}", item "${p.item}"`;
    const { audio, links } = p.entry.data;
    if (p.section !== 'music') {
      if (audio) throw new Error(`${where}: audio is only allowed in music.`);
      continue;
    }
    if (!audio || !/^\/audio\/[^/]+\.(mp3|m4a|ogg)$/.test(audio)) throw new Error(`${where}: missing audio file path.`);
    if (!p.entry.body?.trim() && !(links && links.length)) throw new Error(`${where}: missing licence credit or source link.`);
    if (fileExists && !fileExists(audio)) throw new Error(`${where}: audio file not found.`);
  }
  for (const locale of locales) {
    const count = parsed.filter((p) => p.section === 'music' && p.locale === locale).length;
    if (count > MAX_TRACKS) throw new Error(`About: section "music": ${count} tracks in "${locale}", the limit is ${MAX_TRACKS}.`);
  }
}

// Sections for one language, in menu order. A section with no items is dropped.
// `hasContact` adds the generated contact section (last).
// `fileExists` (optional) checks that each audio path points at a real file in public/.
export function loadAbout(
  entries: AboutEntryLike[],
  locale: Locale,
  hasContact = false,
  fileExists?: (path: string) => boolean,
): AboutSection[] {
  checkAboutParity(entries);
  checkMusic(entries, fileExists);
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
        if (p.entry.data.audio) item.audio = p.entry.data.audio;
        return item;
      });
    if (items.length === 0) continue;
    sections.push({ id, kind: items.length === 1 ? 'text' : 'list', items });
  }
  if (hasContact) sections.push({ id: 'contact', kind: 'contact', items: [] });
  return sections;
}
