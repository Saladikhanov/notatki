// The blog's topics and the tags that map to them (feature 005). Pure: tests import this file without Astro.
// Adding a topic is one entry here plus one drawing in glyphs.ts.

export const topicIds = [
  'architecture',
  'system-design',
  'ai',
  'performance',
  'accessibility',
  'leadership',
  'postmortems',
] as const;
export type TopicId = (typeof topicIds)[number];
export type GlyphId = TopicId | 'neutral';

export interface Topic {
  id: TopicId;
  // Normalised tags (lowercase, hyphens: see normaliseTag in posts.ts) that belong to this topic.
  tags: readonly string[];
  label: { en: string; uk: string };
}

export const topics: readonly Topic[] = [
  { id: 'architecture', tags: ['architecture'], label: { en: 'Architecture', uk: 'Архітектура' } },
  { id: 'system-design', tags: ['system-design'], label: { en: 'System design', uk: 'System design' } },
  { id: 'ai', tags: ['ai'], label: { en: 'AI', uk: 'AI' } },
  { id: 'performance', tags: ['performance'], label: { en: 'Performance', uk: 'Продуктивність' } },
  { id: 'accessibility', tags: ['accessibility'], label: { en: 'Accessibility', uk: 'Доступність' } },
  { id: 'leadership', tags: ['leadership', 'hiring'], label: { en: 'Leadership and hiring', uk: 'Лідерство та найм' } },
  { id: 'postmortems', tags: ['postmortem', 'postmortems'], label: { en: 'Postmortems', uk: 'Постмортеми' } },
];

// The first tag of the post that belongs to a topic decides. No match gives 'neutral'.
export function topicFor(tags: readonly string[]): GlyphId {
  for (const tag of tags) {
    const hit = topics.find((t) => t.tags.includes(tag));
    if (hit) return hit.id;
  }
  return 'neutral';
}
