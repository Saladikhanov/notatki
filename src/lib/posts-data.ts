import { getCollection, getEntry, render } from 'astro:content';
import { getImage } from 'astro:assets';
import { COVER_HEIGHT, COVER_WIDTH } from './posts.ts';
import type { Locale } from '../i18n/locales.ts';
import type { Post, PostEntryLike } from './posts.ts';
import { neighbours, publishedPosts, validatePosts } from './posts.ts';
import { tagIndex, tagPath } from './tags.ts';
import type { AuthorEntryLike } from './authors.ts';
import { attachAuthors, authorIndex, authorPath, validateAuthors, parseAuthorId } from './authors.ts';
import type { DisciplineEntryLike } from './disciplines.ts';
import { attachDisciplines, disciplineIndex, disciplinePath, validateDisciplines, parseDisciplineId } from './disciplines.ts';

// Astro wrapper around the pure rules in posts.ts. Reads the collection once per build, checks it
// (the build fails on a bad file name, a missing language, a mismatched pair or an image without alt text),
// and returns typed posts. Drafts show only in the dev server.
let cache: Promise<Post[]> | undefined;

export function getPosts(): Promise<Post[]> {
  cache ??= load();
  return cache;
}

async function load(): Promise<Post[]> {
  const entries = (await getCollection('posts')) as unknown as PostEntryLike[];
  const { authorIds, disciplineIds, authorEntries, disciplineEntries } = await loadRefs();
  validatePosts(entries, { authorIds, disciplineIds });
  const published = publishedPosts(entries, { includeDrafts: import.meta.env.DEV });
  return attachDisciplines(attachAuthors(published, authorEntries), disciplineEntries);
}

// Authors and disciplines are checked once, before the posts that name them (feature 011).
let refsCache: Promise<{ authorIds: Set<string>; disciplineIds: Set<string>; authorEntries: AuthorEntryLike[]; disciplineEntries: DisciplineEntryLike[] }> | undefined;

function loadRefs() {
  refsCache ??= (async () => {
    const authors = (await getCollection('authors')) as unknown as AuthorEntryLike[];
    const disciplines = (await getCollection('disciplines')) as unknown as DisciplineEntryLike[];
    validateAuthors(authors);
    validateDisciplines(disciplines);
    return {
      authorEntries: authors,
      disciplineEntries: disciplines,
      authorIds: new Set(authors.map((a) => parseAuthorId(a.id).id)),
      disciplineIds: new Set(disciplines.map((d) => parseDisciplineId(d.id).id)),
    };
  })();
  return refsCache;
}

// The checked author and discipline entries, for the pages of later slices.
export async function getAuthors() {
  await loadRefs();
  return getCollection('authors');
}

export async function getDisciplines() {
  await loadRefs();
  return getCollection('disciplines');
}

export type PostPaths = Partial<Record<Locale, string>>;

// getStaticPaths for /posts/<slug>/ and /uk/posts/<slug>/. Each page also gets the paths of the pair,
// so the language switcher and hreflang point at the same slug (a missing language is left out).
export async function postStaticPaths(locale: Locale) {
  const all = await getPosts();
  return all
    .filter((p) => p.locale === locale)
    .map((post) => {
      const paths: PostPaths = {};
      for (const other of all.filter((p) => p.slug === post.slug)) paths[other.locale] = other.href;
      return { params: { slug: post.slug }, props: { post, paths, neighbours: neighbours(all, post) } };
    });
}

// getStaticPaths for /tags/<tag>/ and /uk/tags/<tag>/. A tag has a page in a language only when a published post
// of that language uses it. Each page also gets the paths of the tag in both languages (a missing one is left out),
// so hreflang and the sitemap list only pages that exist.
export async function tagStaticPaths(locale: Locale) {
  const all = await getPosts();
  const other = locale === 'en' ? 'uk' : 'en';
  const otherTags = new Set(tagIndex(all, other).map((e) => e.tag));
  return tagIndex(all, locale).map(({ tag, count, posts }) => {
    const paths: PostPaths = { [locale]: tagPath(tag, locale) };
    if (otherTags.has(tag)) paths[other] = tagPath(tag, other);
    return { params: { tag }, props: { tag, count, posts, paths } };
  });
}

// The rendered body of one post.
export async function renderPost(post: Post) {
  const entry = await getEntry('posts', post.id);
  if (!entry) throw new Error(`Posts: entry not found for ${post.id}`);
  return render(entry);
}

export interface Preview {
  url: string; // absolute
  width: number;
  height: number;
  alt: string;
}

// The share image of a post: its own cover (a 1200 by 630 JPEG made by Astro) or the generated card (feature 005).
export async function previewFor(post: Post, siteUrl: URL): Promise<Preview> {
  if (post.cover) {
    const img = await getImage({
      src: post.cover as unknown as ImageMetadata,
      width: COVER_WIDTH,
      height: COVER_HEIGHT,
      format: 'jpeg',
      fit: 'cover',
    });
    return { url: new URL(img.src, siteUrl).href, width: COVER_WIDTH, height: COVER_HEIGHT, alt: post.title };
  }
  const prefix = post.locale === 'uk' ? '/uk' : '';
  return { url: new URL(`${prefix}/og/${post.slug}.png`, siteUrl).href, width: COVER_WIDTH, height: COVER_HEIGHT, alt: post.title };
}

// The authors who are live in a language: at least one published post of that language names them (feature 011).
export async function liveAuthors(locale: Locale) {
  const entries = (await getAuthors()) as unknown as AuthorEntryLike[];
  return authorIndex(await getPosts(), entries, locale);
}

// getStaticPaths for /authors/<id>/ and /uk/authors/<id>/. An author has a page in a language only when a published
// post of that language names them. Each page also gets the paths of the author in both languages (a missing one is
// left out), so hreflang and the language switcher point at pages that exist. The bio is rendered here.
export async function authorStaticPaths(locale: Locale) {
  const other = locale === 'en' ? 'uk' : 'en';
  const live = await liveAuthors(locale);
  const otherIds = new Set((await liveAuthors(other)).map((a) => a.id));
  return Promise.all(
    live.map(async (author) => {
      const entry = await getEntry('authors', `${author.id}/index.${locale}.md`);
      if (!entry) throw new Error(`Authors: entry not found for ${author.id} (${locale})`);
      const { Content } = await render(entry);
      const paths: PostPaths = { [locale]: authorPath(author.id, locale) };
      if (otherIds.has(author.id)) paths[other] = authorPath(author.id, other);
      return { params: { id: author.id }, props: { author, Content, paths } };
    }),
  );
}

// The disciplines that are live in a language: a published non-life post of that language uses them (feature 011).
export async function liveDisciplines(locale: Locale) {
  const entries = (await getDisciplines()) as unknown as DisciplineEntryLike[];
  return disciplineIndex(await getPosts(), entries, locale);
}

// getStaticPaths for /disciplines/<id>/ and /uk/disciplines/<id>/. A discipline has a page in a language only when it is
// live there. Each page also gets the paths of the discipline in both languages (a missing one is left out), the list of
// live disciplines for the filter row, and its own posts.
export async function disciplineStaticPaths(locale: Locale) {
  const other = locale === 'en' ? 'uk' : 'en';
  const live = await liveDisciplines(locale);
  const otherIds = new Set((await liveDisciplines(other)).map((d) => d.id));
  return live.map((discipline) => {
    const paths: PostPaths = { [locale]: disciplinePath(discipline.id, locale) };
    if (otherIds.has(discipline.id)) paths[other] = disciplinePath(discipline.id, other);
    return { params: { id: discipline.id }, props: { discipline, all: live, paths } };
  });
}
