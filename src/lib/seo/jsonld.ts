// Structured data builders (feature 005). Pure: tests import this file without Astro.

export type JsonLd = Record<string, unknown>;

// One block for the page head. "<" is escaped so a title with "</script>" cannot end the block.
export function serializeJsonLd(data: JsonLd): string {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}

const CONTEXT = 'https://schema.org';

export interface WebsiteInput {
  name: string;
  url: string; // the home page of this language
  inLanguage: string; // "en" or "uk"
}

export function website(input: WebsiteInput): JsonLd {
  return { '@context': CONTEXT, '@type': 'WebSite', name: input.name, url: input.url, inLanguage: input.inLanguage };
}

export interface PersonInput {
  name: string;
  jobTitle: string;
  city: string;
  url: string; // the About page of this language
  sameAs: string[]; // profile and project URLs; no email
}

// No email, phone or street address, on purpose.
export function person(input: PersonInput): JsonLd {
  return {
    '@context': CONTEXT,
    '@type': 'Person',
    name: input.name,
    jobTitle: input.jobTitle,
    address: { '@type': 'PostalAddress', addressLocality: input.city },
    url: input.url,
    sameAs: input.sameAs,
  };
}

export interface BlogPostingInput {
  headline: string;
  description: string;
  published: Date;
  modified: Date; // `updated`, or the publish date when the post was never updated
  inLanguage: string;
  url: string; // canonical
  author: { name: string; url: string };
  image?: string | undefined; // absolute
}

export function blogPosting(input: BlogPostingInput): JsonLd {
  return {
    '@context': CONTEXT,
    '@type': 'BlogPosting',
    headline: input.headline,
    description: input.description,
    datePublished: input.published.toISOString(),
    dateModified: input.modified.toISOString(),
    inLanguage: input.inLanguage,
    author: { '@type': 'Person', name: input.author.name, url: input.author.url },
    mainEntityOfPage: input.url,
    url: input.url,
    ...(input.image ? { image: input.image } : {}),
  };
}
