import type { Locale } from '../i18n/locales.ts';
import { locales } from '../i18n/locales.ts';
import { postPath } from '../i18n/routes.ts';
import { isValidTag } from './tags.ts';
import { validateEpisodes } from './podcast.ts';
import type { Episode } from './podcast.ts';

// Post rules. Pure functions: tests import this file without Astro.
// Files live at src/content/posts/<slug>/index.<locale>.mdx (see specs/002-post-pipeline/data-model.md).

export type PostType = 'note' | 'guide' | 'story';
export type PostSection = 'posts' | 'life';
export type PostListKind = 'posts' | 'guides' | 'life';

// The author's own share image (feature 005). Astro's image() gives its src and size.
export interface CoverImage {
  src: string;
  width: number;
  height: number;
}

export const COVER_WIDTH = 1200;
export const COVER_HEIGHT = 630;
const COVER_RATIO = 1.91;
const COVER_RATIO_TOLERANCE = 0.01;

// A cover must be at least 1200 by 630 with the ratio 1.91 to 1 (1 percent either way).
export function checkCover(id: string, cover: CoverImage): void {
  if (cover.width < COVER_WIDTH || cover.height < COVER_HEIGHT) {
    throw new Error(
      `Posts: cover of ${id} is ${cover.width} by ${cover.height}. It must be at least ${COVER_WIDTH} by ${COVER_HEIGHT}.`,
    );
  }
  const ratio = cover.width / cover.height;
  if (Math.abs(ratio - COVER_RATIO) / COVER_RATIO > COVER_RATIO_TOLERANCE) {
    throw new Error(`Posts: cover of ${id} has the ratio ${ratio.toFixed(2)} to 1. It must be 1.91 to 1.`);
  }
}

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
    author: string;
    topics?: string[] | undefined;
    // Replaced by topics (feature 012). Only read to reject a leftover field.
    discipline?: unknown;
    cover?: CoverImage | undefined;
    podcast?: Episode | undefined;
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
  author: string; // an author id
  authorName?: string | undefined; // filled from the author profile of the post's language (posts-data.ts)
  authorRole?: string | undefined;
  topicLabels?: string[] | undefined; // the labels in the post's language and order (posts-data.ts)
  topics: string[]; // topic ids, 1 to 3; a post tagged life may have none
  cover?: CoverImage | undefined;
  podcast?: Episode | undefined; // an English audio overview (feature 013)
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
const MAX_TOPICS = 3;

// The ids that authors (feature 011) and topics (feature 012) define. A post may only name an id from these sets.
export interface PostRefs {
  authorIds: ReadonlySet<string>;
  topicIds: ReadonlySet<string>;
  audioHost?: string; // the approved host of podcast audio (src/config/site.ts)
}

const list = (ids: ReadonlySet<string>) => ([...ids].sort().join(', ') || 'none');

// Checks every file and every pair. Throws on the first problem; the message names the file(s).
export function validatePosts(entries: PostEntryLike[], refs: PostRefs): void {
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
    for (const raw of entry.data.tags) {
      const tag = normaliseTag(raw);
      if (tag && !isValidTag(tag)) {
        throw new Error(
          `Posts: ${entry.id}: tag "${raw}" is not a valid address (use letters a-z, digits and hyphens).`,
        );
      }
    }
    if (!refs.authorIds.has(entry.data.author)) {
      throw new Error(
        `Posts: ${entry.id}: author "${entry.data.author}" does not exist. Defined authors: ${list(refs.authorIds)}.`,
      );
    }
    checkTopics(entry, refs);
    if (entry.data.cover) checkCover(entry.id, entry.data.cover);
    if (/!\[\s*\]\(/.test(entry.body ?? '')) {
      throw new Error(`Posts: image without alt text in ${entry.id}`);
    }
  }

  validateEpisodes(entries, refs.audioHost ?? '');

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
      if (a.data.author !== b.data.author) throw new Error(`Posts: "${slug}" differs in author: ${files}`);
      if ((a.data.topics ?? []).join(',') !== (b.data.topics ?? []).join(',')) {
        throw new Error(`Posts: "${slug}" differs in topics: ${files}. Use the same topics in the same order.`);
      }
    }
  }
}

// Topics (feature 012): 1 to 3 defined ids, no repeats. Only a post tagged life may leave them out.
function checkTopics(entry: PostEntryLike, refs: PostRefs): void {
  if (entry.data.discipline !== undefined) {
    const suggestion = typeof entry.data.discipline === 'string' ? entry.data.discipline : '<ids>';
    throw new Error(`Posts: ${entry.id}: "discipline" is replaced by "topics". Use topics: [${suggestion}].`);
  }
  const topics = entry.data.topics ?? [];
  if (topics.length === 0) {
    if (isLife(entry.data.tags)) return;
    throw new Error(
      `Posts: ${entry.id}: topics are missing. Defined topics: ${list(refs.topicIds)}. Only a post tagged life may leave them out.`,
    );
  }
  if (topics.length > MAX_TOPICS) {
    throw new Error(`Posts: ${entry.id}: ${topics.length} topics. Use 1 to ${MAX_TOPICS}.`);
  }
  const seen = new Set<string>();
  for (const id of topics) {
    if (!refs.topicIds.has(id)) {
      throw new Error(`Posts: ${entry.id}: topic "${id}" does not exist. Defined topics: ${list(refs.topicIds)}.`);
    }
    if (seen.has(id)) throw new Error(`Posts: ${entry.id}: topic "${id}" is listed twice.`);
    seen.add(id);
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
        author: e.data.author,
        topics: e.data.topics ?? [],
        cover: e.data.cover,
        podcast: e.data.podcast,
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
