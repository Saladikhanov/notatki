import type { Locale } from '../i18n/locales.ts';
import { locales } from '../i18n/locales.ts';
// Type only: posts.ts does not import this file.
import type { Post } from './posts.ts';

// Topic rules (feature 012, replaced disciplines). Pure functions: tests import this file without Astro.
// Files live at src/content/topics/<id>.<locale>.md. A topic is content, so a new one needs no code change.
// Not to be confused with src/lib/seo/topics.ts, which picks a share-card glyph from tags.

export interface TopicEntryLike {
  id: string; // "frontend.en.md"
  data: {
    label: string;
    description: string;
  };
}

// The extension is optional so tests can use short ids; the collection always includes it.
const idPattern = /^([^/.]+)\.(en|uk)(?:\.md)?$/;
// The same shape as a tag: it is also the address.
const addressPattern = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const MAX_LABEL = 40;
const MAX_DESCRIPTION = 160;

export function isValidTopicId(id: string): boolean {
  return addressPattern.test(id);
}

export function parseTopicId(id: string): { id: string; locale: Locale } {
  const m = idPattern.exec(id);
  if (!m) throw new Error(`Topics: bad file name "${id}". Use <id>.<locale>.md.`);
  const [, topicId, locale] = m as unknown as [string, string, Locale];
  if (!isValidTopicId(topicId)) {
    throw new Error(`Topics: invalid id "${topicId}" in ${id}. Use lowercase letters, digits and hyphens.`);
  }
  return { id: topicId, locale };
}

// Checks every file and every pair. Throws on the first problem; the message names the file.
export function validateTopics(entries: TopicEntryLike[]): void {
  const byId = new Map<string, Partial<Record<Locale, TopicEntryLike>>>();

  for (const entry of entries) {
    const { id, locale } = parseTopicId(entry.id);
    const group = byId.get(id) ?? {};
    if (group[locale]) throw new Error(`Topics: duplicate "${id}" (${locale}): ${group[locale]!.id}, ${entry.id}`);
    group[locale] = entry;
    byId.set(id, group);

    const { label, description } = entry.data;
    if (label.length < 1 || label.length > MAX_LABEL) {
      throw new Error(`Topics: ${entry.id}: label must be 1 to ${MAX_LABEL} characters.`);
    }
    if (description.length < 1 || description.length > MAX_DESCRIPTION) {
      throw new Error(`Topics: ${entry.id}: description must be 1 to ${MAX_DESCRIPTION} characters.`);
    }
  }

  for (const [id, group] of byId) {
    for (const locale of locales) {
      if (!group[locale]) throw new Error(`Topics: "${id}.${locale}.md" is missing. Every topic needs en and uk.`);
    }
  }
}

// /topics/<id>/ or /uk/topics/<id>/
export function topicPath(id: string, locale: Locale): string {
  return `${locale === 'uk' ? '/uk' : ''}/topics/${id}/`;
}

export interface TopicSummary {
  id: string;
  label: string;
  description: string;
  count: number;
  posts: Post[]; // newest first, then title
}

// Every topic used by a published non-life post of this language. Posts must already be published posts.
// A post counts once in every topic it lists. Order: most posts first, then the label.
// A topic with no published post in the language is absent.
export function topicIndex(posts: readonly Post[], topics: readonly TopicEntryLike[], locale: Locale): TopicSummary[] {
  const summaries: TopicSummary[] = [];
  for (const entry of topics) {
    const parsed = parseTopicId(entry.id);
    if (parsed.locale !== locale) continue;
    const own = posts
      .filter((p) => p.locale === locale && p.section === 'posts' && p.topics.includes(parsed.id))
      .sort((a, b) => b.date.getTime() - a.date.getTime() || a.title.localeCompare(b.title));
    if (own.length === 0) continue;
    summaries.push({ id: parsed.id, label: entry.data.label, description: entry.data.description, count: own.length, posts: own });
  }
  return summaries.sort((a, b) => b.count - a.count || a.label.localeCompare(b.label));
}

// Adds the topic labels, in the post's language and the post's order, to each post with topics.
export function attachTopics(posts: Post[], topics: readonly TopicEntryLike[]): Post[] {
  const labels = new Map<string, string>();
  for (const entry of topics) {
    const { id, locale } = parseTopicId(entry.id);
    labels.set(`${id}|${locale}`, entry.data.label);
  }
  return posts.map((post) => {
    if (post.topics.length === 0) return post;
    const topicLabels = post.topics.map((id) => labels.get(`${id}|${post.locale}`)).filter((l): l is string => !!l);
    return { ...post, topicLabels };
  });
}
