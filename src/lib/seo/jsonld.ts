// Structured data builders (feature 005). Pure: tests import this file without Astro.
import { isoDuration } from '../podcast.ts';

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
  // The publication: name and url (no logo, no address). With `id`, other blocks can point to it.
  // `founder` is the owner: the publication has a person behind it.
  publisher?: { name: string; url: string; id?: string | undefined; founder?: PersonRef | undefined } | undefined;
  creator?: PersonRef | undefined; // who made the site: the same owner
}

// A short Person reference: the @id merges it with the full Person block of the About page.
export interface PersonRef {
  id: string;
  name: string;
  url: string;
}

function personRef(ref: PersonRef): JsonLd {
  return { '@type': 'Person', '@id': ref.id, name: ref.name, url: ref.url };
}

function organization(pub: { name: string; url: string; id?: string | undefined; founder?: PersonRef | undefined }): JsonLd {
  return {
    '@type': 'Organization',
    ...(pub.id ? { '@id': pub.id } : {}),
    name: pub.name,
    url: pub.url,
    ...(pub.founder ? { founder: personRef(pub.founder) } : {}),
  };
}

export function website(input: WebsiteInput): JsonLd {
  return {
    '@context': CONTEXT,
    '@type': 'WebSite',
    name: input.name,
    url: input.url,
    inLanguage: input.inLanguage,
    ...(input.creator ? { creator: personRef(input.creator) } : {}),
    ...(input.publisher ? { publisher: organization(input.publisher) } : {}),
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
  description?: string | undefined;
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
    ...(input.description ? { description: input.description } : {}),
  };
}

// The About page: it is about the owner, who is the main entity of the page.
export interface AboutPageInput {
  name: string;
  url: string;
  inLanguage: string;
  mainEntity: JsonLd; // a Person block
}

export function aboutPage(input: AboutPageInput): JsonLd {
  const { '@context': _context, ...entity } = input.mainEntity;
  return {
    '@context': CONTEXT,
    '@type': 'AboutPage',
    name: input.name,
    url: input.url,
    inLanguage: input.inLanguage,
    mainEntity: entity,
  };
}

export interface BlogPostingInput {
  headline: string;
  description: string;
  published: Date;
  modified: Date; // `updated`, or the publish date when the post was never updated
  inLanguage: string;
  url: string; // canonical
  author: { name: string; url: string; id?: string | undefined };
  publisher?: { name: string; url: string; id?: string | undefined } | undefined;
  image?: string | undefined; // absolute
  // Topic labels in the page language and the post's order (feature 012). One is a string, two or three a list.
  sections?: string[] | undefined;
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
    author: { '@type': 'Person', ...(input.author.id ? { '@id': input.author.id } : {}), name: input.author.name, url: input.author.url },
    ...(input.publisher ? { publisher: organization(input.publisher) } : {}),
    mainEntityOfPage: input.url,
    url: input.url,
    ...(input.image ? { image: input.image } : {}),
    ...(input.sections && input.sections.length > 0
      ? { articleSection: input.sections.length === 1 ? input.sections[0] : [...input.sections] }
      : {}),
  };
}

export interface PodcastSeriesInput {
  name: string;
  url: string; // the podcast page of this language
  description: string;
  image?: string | undefined; // absolute: the podcast album art
}

// The show (feature 013). The audio is English only, so inLanguage is "en" on every page.
export function podcastSeries(input: PodcastSeriesInput): JsonLd {
  return {
    '@context': CONTEXT,
    '@type': 'PodcastSeries',
    name: input.name,
    url: input.url,
    description: input.description,
    inLanguage: 'en',
    ...(input.image ? { image: input.image } : {}),
  };
}

export interface PodcastEpisodeInput {
  name: string; // the post title in the page language
  description: string; // the post summary in the page language
  published: Date; // the post date
  url: string; // canonical: the episode page
  author: { name: string; url: string };
  series: { name: string; url: string };
  audio: { url: string; seconds: number; bytes: number };
  basedOn: string; // the post address
  image?: string | undefined; // absolute: the share image of the post
}

// One episode (feature 013): the audio file with its length and size, and the post it is based on.
export function podcastEpisode(input: PodcastEpisodeInput): JsonLd {
  return {
    '@context': CONTEXT,
    '@type': 'PodcastEpisode',
    name: input.name,
    description: input.description,
    url: input.url,
    datePublished: input.published.toISOString(),
    inLanguage: 'en',
    author: { '@type': 'Person', name: input.author.name, url: input.author.url },
    partOfSeries: { '@type': 'PodcastSeries', name: input.series.name, url: input.series.url },
    associatedMedia: {
      '@type': 'AudioObject',
      contentUrl: input.audio.url,
      encodingFormat: 'audio/mp4',
      duration: isoDuration(input.audio.seconds),
      contentSize: String(input.audio.bytes),
    },
    isBasedOn: input.basedOn,
    ...(input.image ? { image: input.image } : {}),
  };
}
