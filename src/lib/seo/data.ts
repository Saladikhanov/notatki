import { getCollection } from 'astro:content';
import type { Locale } from '../../i18n/locales.ts';
import { localeInfo } from '../../i18n/locales.ts';
import { routes } from '../../i18n/routes.ts';
import { site } from '../../config/site.ts';
import type { JsonLd } from './jsonld.ts';
import { blogPosting, person, website } from './jsonld.ts';
import type { AuthorProfile } from '../authors.ts';
import { authorPath } from '../authors.ts';
import { liveAuthors } from '../posts-data.ts';
import type { Post } from '../posts.ts';
import { projectSites } from './about-links.ts';

// Astro wrappers: read the site settings and the About content, return ready JSON-LD for the head.

const absolute = (path: string, siteUrl: URL) => new URL(path, siteUrl).href;

export function websiteJsonLd(locale: Locale, siteUrl: URL): JsonLd {
  const url = absolute(routes.home[locale] as string, siteUrl);
  return website({ name: site.name, url, inLanguage: localeInfo[locale].tag, publisher: { name: site.name, url } });
}

export async function personJsonLd(locale: Locale, siteUrl: URL): Promise<JsonLd> {
  const about = await getCollection('about');
  const sameAs = [site.links.linkedin, site.links.github, ...projectSites(about)].filter((v): v is string => Boolean(v));
  // The About block merges with the owner's author page only when that page exists in this language.
  const ownerLive = (await liveAuthors(locale)).some((a) => a.id === site.ownerAuthorId);
  return person({
    id: ownerLive ? absolute(authorPath(site.ownerAuthorId, locale), siteUrl) : undefined,
    name: site.author.name,
    jobTitle: site.author.jobTitle,
    city: site.author.city,
    url: absolute(routes.about[locale] as string, siteUrl),
    sameAs,
  });
}

// BlogPosting for one post. `image` is the absolute preview image URL once it exists.
export function blogPostingJsonLd(post: Post, siteUrl: URL, image?: string): JsonLd {
  return blogPosting({
    headline: post.title,
    description: post.summary,
    published: post.date,
    modified: post.updated ?? post.date,
    inLanguage: localeInfo[post.locale].tag,
    url: absolute(post.href, siteUrl),
    author: { name: post.authorName ?? post.author, url: absolute(authorPath(post.author, post.locale), siteUrl) },
    image,
  });
}

// Person for one author page. Only facts the author gave: name, role, https links, photo. Never the email.
export function authorJsonLd(author: AuthorProfile, locale: Locale, siteUrl: URL, image?: string): JsonLd {
  const url = absolute(authorPath(author.id, locale), siteUrl);
  return person({
    id: url,
    name: author.name,
    jobTitle: author.role,
    url,
    sameAs: author.links.map((l) => l.href).filter((h) => h.startsWith('https://')),
    image,
  });
}
