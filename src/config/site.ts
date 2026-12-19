import type { Locale } from '../i18n/locales.ts';

// Site settings. Absolute URLs come from Astro.site (set in astro.config.mjs).
export const site = {
  name: 'Notatki',
  // The tagline of the publication (owner decision 2026-12-10). It is the lead on the home page and in the footer.
  tagline: {
    en: 'Notes from everyone who builds software',
    // uk: needs native review
    uk: 'Нотатки тих, хто створює софт',
  } satisfies Record<Locale, string>,
  // The owner's line. It describes the owner, not the site: it stays on the About page and the owner's author profile.
  bio: {
    en: 'Software engineer, Lisbon (remote-friendly)',
    // uk: needs native review
    uk: 'Software engineer, Лісабон (можлива віддалена робота)',
  } satisfies Record<Locale, string>,
  // What the owner is to the publication, for structured data. Both lines come from the About page ("I built Notatki and I edit it").
  founderLine: {
    en: 'Founder and editor of Notatki. Software engineer in Lisbon.',
    // uk: needs native review
    uk: 'Засновник і редактор Notatki. Software engineer, Лісабон.',
  } satisfies Record<Locale, string>,
  // The id of the owner's author profile (src/content/authors). The About page shares its identity with that profile.
  ownerAuthorId: 'arsen-saladikhanov',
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
  // Podcast episodes (feature 013). The audio lives on Cloudflare R2 behind this host (owner decision 2026-12-18).
  // The owner binds the bucket to the host in Cloudflare. src/lib/podcast.ts rejects any other audio address.
  podcast: {
    audioHost: 'https://media.notatki.dev',
  },
  // The public repository, for the pull request steps of the contributor guide (confirmed by the owner 2026-12-10).
  // The guide shows the link only when it is set.
  repoUrl: 'https://github.com/Saladikhanov/notatki' as string | null,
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
