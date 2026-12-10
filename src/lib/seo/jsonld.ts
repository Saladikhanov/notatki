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
  publisher?: { name: string; url: string } | undefined; // the publication; name and url only (no logo, no address)
}

export function website(input: WebsiteInput): JsonLd {
  return {
    '@context': CONTEXT,
    '@type': 'WebSite',
    name: input.name,
    url: input.url,
    inLanguage: input.inLanguage,
    ...(input.publisher ? { publisher: { '@type': 'Organization', name: input.publisher.name, url: input.publisher.url } } : {}),
  };
}

export interface PersonInput {
  name: string;
  jobTitle: string;
  city?: string | undefined; // omitted from the output when empty
  url: string; // the About page or the author page of this language
  sameAs: string[]; // profile and project URLs; no email
  id?: string | undefined; // "@id": the author page URL, so the About and author blocks merge
  image?: string | undefined; // absolute
}

// No email, phone or street address, on purpose.
export function person(input: PersonInput): JsonLd {
  return {
    '@context': CONTEXT,
    '@type': 'Person',
    ...(input.id ? { '@id': input.id } : {}),
    name: input.name,
    jobTitle: input.jobTitle,
    ...(input.city ? { address: { '@type': 'PostalAddress', addressLocality: input.city } } : {}),
    url: input.url,
    sameAs: input.sameAs,
    ...(input.image ? { image: input.image } : {}),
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
