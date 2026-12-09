import type { Locale } from '../i18n/locales.ts';
import { locales } from '../i18n/locales.ts';
import { postPath } from '../i18n/routes.ts';

// Post rules. Pure functions: tests import this file without Astro.
// Files live at src/content/posts/<slug>/index.<locale>.mdx (see specs/002-post-pipeline/data-model.md).

export type PostType = 'note' | 'guide' | 'story';
export type PostSection = 'posts' | 'life';
export type PostListKind = 'posts' | 'guides' | 'life';

export interface PostEntryLike {
  id: string; // "my-post/index.en"
  data: {
    title: string;
    summary: string;
    date: Date;
    updated?: Date | undefined;
    tags: string[];
    type: PostType;
    draft: boolean;
    featured: boolean;
  };
  body?: string | undefined;
}

export interface Post {
  id: string;
  slug: string;
  locale: Locale;
  title: string;
  summary: string;
  date: Date;
  updated?: Date | undefined;
  tags: string[]; // normalised
  type: PostType;
  draft: boolean;
  featured: boolean;
  section: PostSection;
  readingMinutes: number;
  href: string;
}

// The extension is optional so tests can use short ids; the collection always includes it.
const idPattern = /^([^/]+)\/index\.(en|uk)(?:\.mdx?)?$/;
const slugPattern = /^[a-z0-9-]{1,80}$/;
const WORDS_PER_MINUTE = 200;
const LIFE_TAG = 'life';

export function parsePostId(id: string): { slug: string; locale: Locale } {
  const m = idPattern.exec(id);
  if (!m) throw new Error(`Posts: bad file name "${id}". Use <slug>/index.<locale>.mdx.`);
  const [, slug, locale] = m as unknown as [string, string, Locale];
  if (!slugPattern.test(slug)) {
    throw new Error(`Posts: invalid slug "${slug}" in ${id}. Use 1 to 80 lowercase letters, digits or hyphens.`);
  }
  return { slug, locale };
}

// Trim, lowercase, spaces and underscores to hyphens, collapse repeats.
export function normaliseTag(tag: string): string {
  return tag
    .trim()
    .toLowerCase()
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function normaliseTags(tags: string[]): string[] {
  return [...new Set(tags.map(normaliseTag).filter(Boolean))];
}

// Words are runs of letters and digits, so Cyrillic counts too. Minimum one minute.
export function readingMinutes(body: string): number {
  const words = body.match(/[\p{L}\p{N}]+/gu)?.length ?? 0;
  return Math.max(1, Math.ceil(words / WORDS_PER_MINUTE));
}

const isLife = (tags: string[]) => normaliseTags(tags).includes(LIFE_TAG);

// Checks every file and every pair. Throws on the first problem; the message names the file(s).
export function validatePosts(entries: PostEntryLike[]): void {
  const bySlug = new Map<string, Partial<Record<Locale, PostEntryLike>>>();

  for (const entry of entries) {
    const { slug, locale } = parsePostId(entry.id);
    const group = bySlug.get(slug) ?? {};
    const existing = group[locale];
    if (existing) {
      throw new Error(`Posts: duplicate slug "${slug}" (${locale}): ${existing.id}, ${entry.id}`);
    }
    group[locale] = entry;
    bySlug.set(slug, group);

    const { date, updated } = entry.data;
    if (updated && updated.getTime() < date.getTime()) {
      throw new Error(`Posts: ${entry.id}: updated is before date.`);
    }
    if (/!\[\s*\]\(/.test(entry.body ?? '')) {
      throw new Error(`Posts: image without alt text in ${entry.id}`);
    }
  }

  for (const [slug, group] of bySlug) {
    const present = locales.map((l) => group[l]).filter((e): e is PostEntryLike => Boolean(e));
    const published = present.some((e) => !e.data.draft);
    for (const locale of locales) {
      if (!group[locale] && published) throw new Error(`Posts: "${slug}" has no ${locale} version`);
    }
    if (present.length === 2) {
      const [a, b] = present as [PostEntryLike, PostEntryLike];
      const files = `${a.id}, ${b.id}`;
      if (a.data.draft !== b.data.draft) throw new Error(`Posts: "${slug}" differs in draft: ${files}`);
      if (a.data.type !== b.data.type) throw new Error(`Posts: "${slug}" differs in type: ${files}`);
      if (isLife(a.data.tags) !== isLife(b.data.tags)) throw new Error(`Posts: "${slug}" differs in life: ${files}`);
    }
  }
}

export function publishedPosts(entries: PostEntryLike[], options: { includeDrafts: boolean }): Post[] {
  return entries
    .filter((e) => options.includeDrafts || !e.data.draft)
    .map((e) => {
      const { slug, locale } = parsePostId(e.id);
      const tags = normaliseTags(e.data.tags);
      return {
        id: e.id,
        slug,
        locale,
        title: e.data.title,
        summary: e.data.summary,
        date: e.data.date,
        updated: e.data.updated,
        tags,
        type: e.data.type,
        draft: e.data.draft,
        featured: e.data.featured,
        section: tags.includes(LIFE_TAG) ? 'life' : 'posts',
        readingMinutes: readingMinutes(e.body ?? ''),
        href: postPath(slug, locale),
      } satisfies Post;
    });
}

// Newest first, ties by slug.
const byDateThenSlug = (a: Post, b: Post) => b.date.getTime() - a.date.getTime() || a.slug.localeCompare(b.slug);

export function listFor(posts: Post[], locale: Locale, kind: PostListKind): Post[] {
  return posts
    .filter((p) => {
      if (p.locale !== locale) return false;
      if (kind === 'life') return p.section === 'life';
      if (p.section !== 'posts') return false;
      return kind === 'guides' ? p.type === 'guide' : true;
    })
    .sort(byDateThenSlug);
}

// Previous is older, next is newer, inside one section and one language.
export function neighbours(posts: Post[], post: Post): { previous: Post | undefined; next: Post | undefined } {
  const same = posts.filter((p) => p.locale === post.locale && p.section === post.section).sort(byDateThenSlug);
  const i = same.findIndex((p) => p.id === post.id);
  return { previous: same[i + 1], next: i > 0 ? same[i - 1] : undefined };
}
