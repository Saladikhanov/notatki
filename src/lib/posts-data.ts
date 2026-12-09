import { getCollection } from 'astro:content';
import type { Post, PostEntryLike } from './posts.ts';
import { publishedPosts, validatePosts } from './posts.ts';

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
