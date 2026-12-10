import type { Locale } from '../i18n/locales.ts';
import { locales } from '../i18n/locales.ts';
// Type only: posts.ts does not import this file.
import type { Post } from './posts.ts';

// Discipline rules (feature 011). Pure functions: tests import this file without Astro.
// Files live at src/content/disciplines/<id>.<locale>.md. A discipline is content, so a new one needs no code change.

export interface DisciplineEntryLike {
  id: string; // "design.en.md"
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

export function isValidDisciplineId(id: string): boolean {
  return addressPattern.test(id);
}

export function parseDisciplineId(id: string): { id: string; locale: Locale } {
  const m = idPattern.exec(id);
  if (!m) throw new Error(`Disciplines: bad file name "${id}". Use <id>.<locale>.md.`);
  const [, disciplineId, locale] = m as unknown as [string, string, Locale];
  if (!isValidDisciplineId(disciplineId)) {
    throw new Error(`Disciplines: invalid id "${disciplineId}" in ${id}. Use lowercase letters, digits and hyphens.`);
  }
  return { id: disciplineId, locale };
}

// Checks every file and every pair. Throws on the first problem; the message names the file.
export function validateDisciplines(entries: DisciplineEntryLike[]): void {
  const byId = new Map<string, Partial<Record<Locale, DisciplineEntryLike>>>();

  for (const entry of entries) {
    const { id, locale } = parseDisciplineId(entry.id);
    const group = byId.get(id) ?? {};
    if (group[locale]) throw new Error(`Disciplines: duplicate "${id}" (${locale}): ${group[locale]!.id}, ${entry.id}`);
    group[locale] = entry;
    byId.set(id, group);

    const { label, description } = entry.data;
    if (label.length < 1 || label.length > MAX_LABEL) {
      throw new Error(`Disciplines: ${entry.id}: label must be 1 to ${MAX_LABEL} characters.`);
    }
    if (description.length < 1 || description.length > MAX_DESCRIPTION) {
      throw new Error(`Disciplines: ${entry.id}: description must be 1 to ${MAX_DESCRIPTION} characters.`);
    }
  }

  for (const [id, group] of byId) {
    for (const locale of locales) {
      if (!group[locale]) throw new Error(`Disciplines: "${id}.${locale}.md" is missing. Every discipline needs en and uk.`);
    }
  }
}

// /disciplines/<id>/ or /uk/disciplines/<id>/
export function disciplinePath(id: string, locale: Locale): string {
  return `${locale === 'uk' ? '/uk' : ''}/disciplines/${id}/`;
}

export interface DisciplineSummary {
  id: string;
  label: string;
  description: string;
  count: number;
  posts: Post[]; // newest first, then title
}

// Every discipline used by a published non-life post of this language. Posts must already be published posts.
// Order: most posts first, then the label. A discipline with no published post in the language is absent.
export function disciplineIndex(
  posts: readonly Post[],
  disciplines: readonly DisciplineEntryLike[],
  locale: Locale,
): DisciplineSummary[] {
  const summaries: DisciplineSummary[] = [];
  for (const entry of disciplines) {
    const parsed = parseDisciplineId(entry.id);
    if (parsed.locale !== locale) continue;
    const own = posts
      .filter((p) => p.locale === locale && p.section === 'posts' && p.discipline === parsed.id)
      .sort((a, b) => b.date.getTime() - a.date.getTime() || a.title.localeCompare(b.title));
    if (own.length === 0) continue;
    summaries.push({ id: parsed.id, label: entry.data.label, description: entry.data.description, count: own.length, posts: own });
  }
  return summaries.sort((a, b) => b.count - a.count || a.label.localeCompare(b.label));
}

// Adds the discipline label, in the post's language, to each post that has a discipline.
export function attachDisciplines(posts: Post[], disciplines: readonly DisciplineEntryLike[]): Post[] {
  const labels = new Map<string, string>();
  for (const entry of disciplines) {
    const { id, locale } = parseDisciplineId(entry.id);
    labels.set(`${id}|${locale}`, entry.data.label);
  }
  return posts.map((post) => {
    const label = post.discipline ? labels.get(`${post.discipline}|${post.locale}`) : undefined;
    return label ? { ...post, disciplineLabel: label } : post;
  });
}
