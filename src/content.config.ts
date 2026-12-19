import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// About page content: src/content/about/<section>/<item>.<locale>.md
// Both languages must exist for every item. src/lib/about.ts checks that at build time.
const about = defineCollection({
  loader: glob({
    pattern: '**/*.md',
    base: './src/content/about',
    // Keep the path (without .md) as the id, for example "talks/my-talk.uk".
    generateId: ({ entry }) => entry.replace(/\.md$/, ''),
  }),
  schema: z.object({
    title: z.string().min(1).max(80),
    meta: z.string().max(100).optional(),
    order: z.number().int().optional(),
    // Music items only (src/lib/about.ts enforces it): a file under public/audio/.
    audio: z.string().optional(),
    links: z
      .array(z.object({ label: z.string().min(1), href: z.string().startsWith('https://') }))
      .default([]),
  }),
});

// Posts: src/content/posts/<slug>/index.<locale>.mdx (or .md). The language comes from the file name.
// src/lib/posts.ts checks slugs, pairs and alt text at build time.
const posts = defineCollection({
  loader: glob({
    pattern: '**/*.{md,mdx}',
    base: './src/content/posts',
    // Keep the whole path as the id, for example "my-post/index.uk.mdx". With the extension kept,
    // index.en.md and index.en.mdx stay two entries, and posts.ts reports the duplicate instead of
    // Astro silently keeping one.
    generateId: ({ entry }) => entry,
  }),
  schema: ({ image }) => z.object({
    title: z.string().min(1).max(120),
    summary: z.string().min(1).max(200),
    date: z.coerce.date(),
    updated: z.coerce.date().optional(),
    tags: z.array(z.string()).default([]),
    type: z.enum(['note', 'guide', 'story']),
    draft: z.boolean().default(false),
    featured: z.boolean().default(false),
    // An author id (src/content/authors) and 1 to 3 topic ids (src/content/topics).
    // src/lib/posts.ts checks both. A post tagged life needs no topics.
    author: z.string().min(1),
    topics: z.array(z.string().min(1)).optional(),
    // Replaced by topics (feature 012). Accepted here only so src/lib/posts.ts can reject it with a clear message.
    discipline: z.unknown().optional(),
    // Optional share image. Replaces the generated card. Size rules are in src/lib/posts.ts.
    cover: image().optional(),
    // An English audio overview of the post (feature 013). The audio is on the audio host, never in the repo.
    // Both language files carry the same values. src/lib/podcast.ts checks the host, the file type and the pair.
    podcast: z
      .object({
        audio: z.string().startsWith('https://'),
        duration: z.number().int().min(1), // seconds
        bytes: z.number().int().min(1), // file size
        title: z.string().min(1).optional(), // series title when posts share one episode; per language
      })
      .optional(),
  }),
});

// Authors: src/content/authors/<id>/index.<locale>.md. Name, role and the bio (the text) are per language;
// links, email and photo must match in both files. src/lib/authors.ts checks this at build time.
const authors = defineCollection({
  loader: glob({
    pattern: '**/*.md',
    base: './src/content/authors',
    // Keep the whole path as the id, for example "jane/index.uk.md".
    generateId: ({ entry }) => entry,
  }),
  schema: ({ image }) => z.object({
    name: z.string().min(1).max(80),
    role: z.string().min(1).max(80),
    links: z.array(z.object({ label: z.string().min(1), href: z.string() })).default([]),
    email: z.string().optional(),
    photo: image().optional(),
    photoAlt: z.string().max(120).optional(),
  }),
});

// Topics: src/content/topics/<id>.<locale>.md (feature 012, replaced disciplines). Open list: a new file pair
// adds one, with no code change. src/lib/topics.ts checks the files.
const topics = defineCollection({
  loader: glob({
    pattern: '**/*.md',
    base: './src/content/topics',
    generateId: ({ entry }) => entry,
  }),
  schema: z.object({
    label: z.string().min(1).max(40),
    description: z.string().min(1).max(160),
  }),
});

// Guides: src/content/docs/<name>.<locale>.md. Today only the contributor guide (feature 011), in both languages.
const docs = defineCollection({
  loader: glob({
    pattern: '**/*.md',
    base: './src/content/docs',
    // Keep the whole file name without .md, for example "contribute.uk".
    generateId: ({ entry }) => entry.replace(/\.md$/, ''),
  }),
  schema: z.object({
    title: z.string().min(1).max(80),
    description: z.string().min(1).max(200),
  }),
});

export const collections = { about, posts, authors, topics, docs };
