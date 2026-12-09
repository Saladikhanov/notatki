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
    // Optional share image. Replaces the generated card. Size rules are in src/lib/posts.ts.
    cover: image().optional(),
  }),
});

export const collections = { about, posts };
