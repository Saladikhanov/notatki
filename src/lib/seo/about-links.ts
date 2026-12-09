// Which project sites the About page names, for the Person data (feature 005). Pure.
// The deployed sites are the "Website" links of two About items; the owner allowed naming them (2026-12-09).
export const PROJECT_ITEMS = ['done/tlaloc', 'done/cutler'] as const;

interface EntryLike {
  id: string; // "done/tlaloc.en"
  data: { links?: { label: string; href: string }[] };
}

// The "Website" link of each named item, in order. A missing item or link is skipped, never invented.
export function projectSites(entries: EntryLike[], items: readonly string[] = PROJECT_ITEMS): string[] {
  const out: string[] = [];
  for (const item of items) {
    const entry = entries.find((e) => e.id === `${item}.en`);
    const href = entry?.data.links?.find((l) => l.label === 'Website')?.href;
    if (href) out.push(href);
  }
  return out;
}
