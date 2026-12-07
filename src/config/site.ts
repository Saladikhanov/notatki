import type { Locale } from '../i18n/locales.ts';

// Site settings. Absolute URLs come from Astro.site (set in astro.config.mjs).
export const site = {
  name: 'Notatki',
  bio: {
    en: 'Frontend team lead, 8+ years, Lisbon (remote-friendly)',
    // uk: needs native review
    uk: 'Тімлід фронтенду, понад 8 років досвіду, Лісабон (можлива віддалена робота)',
  } satisfies Record<Locale, string>,
  // Contact links stay null until the owner gives the real URLs. Never invent them.
  links: {
    linkedin: null as string | null,
    github: null as string | null,
    email: null as string | null,
  },
  // Stays null until a real measurement exists (CI, feature 006).
  quality: {
    lighthouse: null as number | null,
  },
};

export type ContactLink = { kind: 'linkedin' | 'github' | 'email'; href: string };

// A null link renders nothing. It never renders a made-up address.
export function contactLinks(links: typeof site.links = site.links): ContactLink[] {
  const result: ContactLink[] = [];
  if (links.linkedin) result.push({ kind: 'linkedin', href: links.linkedin });
  if (links.github) result.push({ kind: 'github', href: links.github });
  if (links.email) result.push({ kind: 'email', href: `mailto:${links.email}` });
  return result;
}
