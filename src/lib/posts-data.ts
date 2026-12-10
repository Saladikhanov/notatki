import { getCollection, getEntry, render } from 'astro:content';
import { getImage } from 'astro:assets';
import { COVER_HEIGHT, COVER_WIDTH } from './posts.ts';
import type { Locale } from '../i18n/locales.ts';
import type { Post, PostEntryLike } from './posts.ts';
import { neighbours, publishedPosts, validatePosts } from './posts.ts';
import { tagIndex, tagPath } from './tags.ts';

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
  validatePosts(entries);
  return publishedPosts(entries, { includeDrafts: import.meta.env.DEV });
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
