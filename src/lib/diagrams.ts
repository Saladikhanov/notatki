// Pure rules for post diagrams (feature 010). No Astro import: tested with node --test.
// A diagram is registered once, with labels in both languages. The build stops when a text is missing.

export type DiagramLocale = 'en' | 'uk';

export interface DiagramLabels {
  title: string;
  caption: string;
  description: string[];
  labels: Record<string, string>;
}

export type DiagramRegistry<N extends string = string> = Record<N, Record<DiagramLocale, DiagramLabels>>;

const LOCALES: DiagramLocale[] = ['en', 'uk'];
const MIN_SENTENCES = 3;
const MAX_TITLE = 80;

/** Labels of one diagram in one language. Throws for a name that is not registered. */
export function diagramLabels<N extends string>(
  registry: DiagramRegistry<N>,
  name: string,
  locale: DiagramLocale,
): DiagramLabels {
  if (!Object.prototype.hasOwnProperty.call(registry, name)) {
    throw new Error(`Diagrams: unknown diagram "${name}"`);
  }
  const entry = registry[name as N][locale];
  if (!entry) throw new Error(`Diagrams: "${name}" has no title in ${locale}`);
  return entry;
}

/** Throws on the first broken diagram. Checks every diagram in both languages. */
export function assertDiagrams(registry: DiagramRegistry): void {
  for (const name of Object.keys(registry)) {
    const entry = registry[name]!;
    for (const locale of LOCALES) {
      const labels = entry[locale];
      const title = labels?.title?.trim();
      if (!title) throw new Error(`Diagrams: "${name}" has no title in ${locale}`);
      if (title.length > MAX_TITLE) {
        throw new Error(`Diagrams: "${name}" title in ${locale} is longer than ${MAX_TITLE} characters`);
      }
      if (!labels.caption?.trim()) throw new Error(`Diagrams: "${name}" has no caption in ${locale}`);
      const sentences = (labels.description ?? []).filter((s) => s.trim());
      if (sentences.length === 0) throw new Error(`Diagrams: "${name}" has no description in ${locale}`);
      if (sentences.length < MIN_SENTENCES) {
        throw new Error(`Diagrams: "${name}" description in ${locale} needs at least ${MIN_SENTENCES} sentences`);
      }
      for (const [key, value] of Object.entries(labels.labels ?? {})) {
        if (!value.trim()) throw new Error(`Diagrams: "${name}" has an empty label "${key}" in ${locale}`);
      }
    }
    const en = Object.keys(entry.en.labels ?? {}).sort().join('|');
    const uk = Object.keys(entry.uk.labels ?? {}).sort().join('|');
    if (en !== uk) throw new Error(`Diagrams: "${name}" has different label keys in en and uk`);
  }
}

// Names that are the same in both languages. A drawing wraps them in translate="no" so browser
// translation leaves them alone (spec FR-007).
const KEEP = /(?<![\p{L}\p{N}])(BFF|JWT|HTTPS|localhost|sessionActive|httpOnly|401|pod|AI|ADR|METR|Cui et al\.|Redux|TanStack Query|invalidateQueries)(?![\p{L}\p{N}])/gu;

export interface LabelPart {
  text: string;
  keep: boolean;
}

/** Splits a label into plain text and names that must not be translated. */
export function splitNames(text: string): LabelPart[] {
  const parts: LabelPart[] = [];
  let last = 0;
  for (const match of text.matchAll(KEEP)) {
    const index = match.index ?? 0;
    if (index > last) parts.push({ text: text.slice(last, index), keep: false });
    parts.push({ text: match[0], keep: true });
    last = index + match[0].length;
  }
  if (last < text.length) parts.push({ text: text.slice(last), keep: false });
  return parts;
}
