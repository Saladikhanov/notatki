import type { Locale } from '../i18n/locales.ts';
import { locales } from '../i18n/locales.ts';
// Type only: posts.ts does not import this file.
import type { Post } from './posts.ts';

// Author rules (feature 011). Pure functions: tests import this file without Astro.
// Files live at src/content/authors/<id>/index.<locale>.md (see specs/011-multi-author/data-model.md).

export interface AuthorPhoto {
  src: string;
  width: number;
  height: number;
}

export interface AuthorLink {
  label: string;
  href: string;
}

export interface AuthorEntryLike {
  id: string; // "arsen-saladikhanov/index.en.md"
  data: {
    name: string;
    role: string;
    links?: AuthorLink[] | undefined;
    email?: string | undefined;
    photo?: AuthorPhoto | undefined;
    photoAlt?: string | undefined;
  };
  body?: string | undefined;
}

// The extension is optional so tests can use short ids; the collection always includes it.
const idPattern = /^([^/]+)\/index\.(en|uk)(?:\.md)?$/;
const authorIdPattern = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const MAX_ID = 60;
const MAX_NAME = 80;
const MAX_ROLE = 80;
const MAX_ALT = 120;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// A photo is square, at least 320 by 320, with 1 percent tolerance on the ratio.
export const PHOTO_MIN = 320;
const PHOTO_TOLERANCE = 0.01;

export function isValidAuthorId(id: string): boolean {
  return id.length >= 1 && id.length <= MAX_ID && authorIdPattern.test(id);
}

export function parseAuthorId(id: string): { id: string; locale: Locale } {
  const m = idPattern.exec(id);
  if (!m) throw new Error(`Authors: bad file name "${id}". Use <id>/index.<locale>.md.`);
  const [, authorId, locale] = m as unknown as [string, string, Locale];
  if (!isValidAuthorId(authorId)) {
    throw new Error(
      `Authors: invalid id "${authorId}" in ${id}. Use 1 to ${MAX_ID} lowercase letters, digits or hyphens.`,
    );
  }
  return { id: authorId, locale };
}

export function checkPhoto(file: string, photo: AuthorPhoto): void {
  if (photo.width < PHOTO_MIN || photo.height < PHOTO_MIN) {
    throw new Error(
      `Authors: ${file}: photo is ${photo.width} by ${photo.height}. It must be at least ${PHOTO_MIN} by ${PHOTO_MIN}.`,
    );
  }
  const ratio = photo.width / photo.height;
  if (Math.abs(ratio - 1) > PHOTO_TOLERANCE) {
    throw new Error(`Authors: ${file}: photo has the ratio ${ratio.toFixed(2)} to 1. It must be square.`);
  }
}

const same = (a: unknown, b: unknown) => JSON.stringify(a ?? null) === JSON.stringify(b ?? null);

// Checks every file and every pair. Throws on the first problem; the message names the file(s).
export function validateAuthors(entries: AuthorEntryLike[]): void {
  const byId = new Map<string, Partial<Record<Locale, AuthorEntryLike>>>();

  for (const entry of entries) {
    const { id, locale } = parseAuthorId(entry.id);
    const group = byId.get(id) ?? {};
    if (group[locale]) throw new Error(`Authors: duplicate "${id}" (${locale}): ${group[locale]!.id}, ${entry.id}`);
    group[locale] = entry;
    byId.set(id, group);

    const { name, role, links = [], email, photo, photoAlt } = entry.data;
    if (name.length < 1 || name.length > MAX_NAME) {
      throw new Error(`Authors: ${entry.id}: name must be 1 to ${MAX_NAME} characters.`);
    }
    if (role.length < 1 || role.length > MAX_ROLE) {
      throw new Error(`Authors: ${entry.id}: role must be 1 to ${MAX_ROLE} characters.`);
    }
    if (!(entry.body ?? '').trim()) throw new Error(`Authors: ${entry.id}: the bio (the text below the frontmatter) is empty.`);
    for (const link of links) {
      if (!link.href.startsWith('https://')) {
        throw new Error(`Authors: ${entry.id}: link "${link.href}" must start with https://.`);
      }
    }
    if (email !== undefined && !EMAIL.test(email)) {
      throw new Error(`Authors: ${entry.id}: email "${email}" is not a valid address.`);
    }
    if (photo) {
      checkPhoto(entry.id, photo);
      if (!photoAlt || photoAlt.length < 1 || photoAlt.length > MAX_ALT) {
        throw new Error(`Authors: ${entry.id}: photo needs photoAlt of 1 to ${MAX_ALT} characters.`);
      }
    }
  }

  for (const [id, group] of byId) {
    for (const locale of locales) {
      if (!group[locale]) throw new Error(`Authors: "${id}/index.${locale}.md" is missing. Every author needs en and uk.`);
    }
    const [en, uk] = [group.en, group.uk] as [AuthorEntryLike, AuthorEntryLike];
    if (!same(en.data.links, uk.data.links)) throw new Error(`Authors: ${id}: links differ between en and uk.`);
    if (!same(en.data.email, uk.data.email)) throw new Error(`Authors: ${id}: email differs between en and uk.`);
    if (!same(en.data.photo?.src, uk.data.photo?.src)) throw new Error(`Authors: ${id}: photo differs between en and uk.`);
  }
}

// /authors/<id>/ or /uk/authors/<id>/
export function authorPath(id: string, locale: Locale): string {
  return `${locale === 'uk' ? '/uk' : ''}/authors/${id}/`;
}

export interface AuthorProfile {
  id: string;
  name: string;
  role: string;
  bio: string; // the Markdown text of this language
  links: AuthorLink[];
  email: string | undefined;
  photo: AuthorPhoto | undefined;
  photoAlt: string | undefined;
  count: number;
  posts: Post[]; // newest first, then title
}

// Every author with at least one published post in this language. Posts must already be published posts.
// Order: most posts first, then the name. An author with no published post in the language is absent.
export function authorIndex(posts: readonly Post[], authors: readonly AuthorEntryLike[], locale: Locale): AuthorProfile[] {
  const profiles: AuthorProfile[] = [];
  for (const entry of authors) {
    const parsed = parseAuthorId(entry.id);
    if (parsed.locale !== locale) continue;
    const own = posts
      .filter((p) => p.locale === locale && p.author === parsed.id)
      .sort((a, b) => b.date.getTime() - a.date.getTime() || a.title.localeCompare(b.title));
    if (own.length === 0) continue;
    profiles.push({
      id: parsed.id,
      name: entry.data.name,
      role: entry.data.role,
      bio: entry.body ?? '',
      links: entry.data.links ?? [],
      email: entry.data.email,
      photo: entry.data.photo,
      photoAlt: entry.data.photoAlt,
      count: own.length,
      posts: own,
    });
  }
  return profiles.sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
}

// The first sentence of a Markdown text, as plain text, cut at a word boundary with an ellipsis when it exceeds max.
export function firstSentence(markdown: string, max = 160): string {
  const paragraph = markdown.replace(/\r/g, '').trim().split(/\n\s*\n/)[0] ?? '';
  const plain = paragraph
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/[*_`#>]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  const match = /^(.+?[.!?])(\s|$)/u.exec(plain);
  const sentence = match?.[1] ?? plain;
  if (sentence.length <= max) return sentence;
  const cut = sentence.slice(0, max - 1);
  const space = cut.lastIndexOf(' ');
  return (space > 0 ? cut.slice(0, space) : cut).replace(/[\s,;:.\-–—]+$/, '') + '…';
}

// Up to two initials, for the drawn tile: the first letters of the first and last word. Works for Cyrillic.
export function initials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return '?';
  const first = Array.from(words[0] as string)[0] ?? '';
  const last = words.length > 1 ? (Array.from(words[words.length - 1] as string)[0] ?? '') : '';
  return (first + last).toLocaleUpperCase();
}

// Adds the author's name and role, in the post's language, to each post. A post whose author has no profile in that
// language is left without them (validation makes that impossible in a real build).
export function attachAuthors(posts: Post[], authors: readonly AuthorEntryLike[]): Post[] {
  const byKey = new Map<string, { name: string; role: string }>();
  for (const entry of authors) {
    const { id, locale } = parseAuthorId(entry.id);
    byKey.set(`${id}|${locale}`, { name: entry.data.name, role: entry.data.role });
  }
  return posts.map((post) => {
    const author = byKey.get(`${post.author}|${post.locale}`);
    return author ? { ...post, authorName: author.name, authorRole: author.role } : post;
  });
}
