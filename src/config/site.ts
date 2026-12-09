import type { Locale } from '../i18n/locales.ts';

// Site settings. Absolute URLs come from Astro.site (set in astro.config.mjs).
export const site = {
  name: 'Notatki',
  bio: {
    en: 'Software engineer, Lisbon (remote-friendly)',
    // uk: needs native review
    uk: 'Software engineer, Лісабон (можлива віддалена робота)',
  } satisfies Record<Locale, string>,
  // The author, for structured data (feature 005). The name was given by the owner on 2026-12-09.
  author: {
    name: 'Arsen Saladikhanov',
    jobTitle: 'Software engineer',
    city: 'Lisbon',
  },
  // Contact links come from the owner (2026-12-07). A null link renders nothing. Never invent one.
  links: {
    linkedin: 'https://www.linkedin.com/in/saladikhanov' as string | null,
    github: 'https://github.com/Saladikhanov' as string | null,
    email: 'saladikhanov@gmail.com' as string | null,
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
