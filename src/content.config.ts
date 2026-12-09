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

export const collections = { about };
