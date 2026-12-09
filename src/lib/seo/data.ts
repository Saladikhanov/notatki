import { getCollection } from 'astro:content';
import type { Locale } from '../../i18n/locales.ts';
import { localeInfo } from '../../i18n/locales.ts';
import { routes } from '../../i18n/routes.ts';
import { site } from '../../config/site.ts';
import type { JsonLd } from './jsonld.ts';
import { blogPosting, person, website } from './jsonld.ts';
import type { Post } from '../posts.ts';
import { projectSites } from './about-links.ts';

// Astro wrappers: read the site settings and the About content, return ready JSON-LD for the head.

const absolute = (path: string, siteUrl: URL) => new URL(path, siteUrl).href;

export function websiteJsonLd(locale: Locale, siteUrl: URL): JsonLd {
  return website({ name: site.name, url: absolute(routes.home[locale] as string, siteUrl), inLanguage: localeInfo[locale].tag });
}

export async function personJsonLd(locale: Locale, siteUrl: URL): Promise<JsonLd> {
  const about = await getCollection('about');
  const sameAs = [site.links.linkedin, site.links.github, ...projectSites(about)].filter((v): v is string => Boolean(v));
  return person({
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
    author: { name: site.author.name, url: absolute(routes.about[post.locale] as string, siteUrl) },
    image,
  });
}
