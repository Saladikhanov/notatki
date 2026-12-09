import { getCollection, getEntry, render } from 'astro:content';
import type { Locale } from '../i18n/locales.ts';
import type { Post, PostEntryLike } from './posts.ts';
import { neighbours, publishedPosts, validatePosts } from './posts.ts';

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

// The rendered body of one post.
export async function renderPost(post: Post) {
  const entry = await getEntry('posts', post.id);
  if (!entry) throw new Error(`Posts: entry not found for ${post.id}`);
  return render(entry);
}
