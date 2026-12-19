import type { APIRoute } from 'astro';
import { locales } from '../i18n/locales.ts';
import type { Locale } from '../i18n/locales.ts';
import { pageKeys, routes } from '../i18n/routes.ts';
import { getPosts, liveAuthors, liveTopics } from '../lib/posts-data.ts';
import { topicPath } from '../lib/topics.ts';
import { authorPath } from '../lib/authors.ts';
import { buildSitemap } from '../lib/seo/sitemap.ts';
import { episodePath } from '../i18n/routes.ts';
import { episodesFor } from '../lib/podcast.ts';
import { tagIndex, tagPath } from '../lib/tags.ts';
import type { SitemapPage } from '../lib/seo/sitemap.ts';

// Every public page in both languages, with alternates. The 404 page and drafts are never listed.
export const GET: APIRoute = async ({ site }) => {
  const absolute = (path: string) => new URL(path, site).href;
  const pages: SitemapPage[] = [];

  // The podcast page exists only when an episode is published (feature 013), so it is listed with the episodes, not here.
  for (const key of pageKeys.filter((k) => k !== 'notFound' && k !== 'podcast')) {
    const urls: Partial<Record<Locale, string>> = {};
    for (const locale of locales) {
      const path = routes[key][locale];
      if (path) urls[locale] = absolute(path);
    }
    pages.push({ urls });
  }

  const posts = (await getPosts()).filter((p) => !p.draft);
  const slugs = [...new Set(posts.map((p) => p.slug))];
  for (const slug of slugs) {
    const group = posts.filter((p) => p.slug === slug);
    const urls: Partial<Record<Locale, string>> = {};
    for (const post of group) urls[post.locale] = absolute(post.href);
    const lastmod = new Date(Math.max(...group.map((p) => (p.updated ?? p.date).getTime())));
    pages.push({ urls, lastmod });
  }

  // One entry per tag, in the languages where a published post uses it.
  const tags = new Set(locales.flatMap((l) => tagIndex(posts, l).map((e) => e.tag)));
  for (const tag of [...tags].sort()) {
    const urls: Partial<Record<Locale, string>> = {};
    for (const locale of locales) {
      if (tagIndex(posts, locale).some((e) => e.tag === tag)) urls[locale] = absolute(tagPath(tag, locale));
    }
    pages.push({ urls });
  }

  // One entry per author, in the languages where a published post names them.
  const live = { en: await liveAuthors('en'), uk: await liveAuthors('uk') };
  const authorIds = new Set(locales.flatMap((l) => live[l].map((a) => a.id)));
  for (const id of [...authorIds].sort()) {
    const urls: Partial<Record<Locale, string>> = {};
    for (const locale of locales) {
      if (live[locale].some((a) => a.id === id)) urls[locale] = absolute(authorPath(id, locale));
    }
    pages.push({ urls });
  }

  // One entry per topic, in the languages where a published non-life post lists it (feature 012).
  const liveT = { en: await liveTopics('en'), uk: await liveTopics('uk') };
  const topicIds = new Set(locales.flatMap((l) => liveT[l].map((d) => d.id)));
  for (const id of [...topicIds].sort()) {
    const urls: Partial<Record<Locale, string>> = {};
    for (const locale of locales) {
      if (liveT[locale].some((d) => d.id === id)) urls[locale] = absolute(topicPath(id, locale));
    }
    pages.push({ urls });
  }

  // The podcast page and one page per episode, only in languages that have an episode (feature 013).
  const eps = { en: episodesFor(posts, 'en'), uk: episodesFor(posts, 'uk') };
  if (eps.en.length + eps.uk.length > 0) {
    const index: Partial<Record<Locale, string>> = {};
    for (const locale of locales) if (eps[locale].length) index[locale] = absolute(routes.podcast[locale] as string);
    pages.push({ urls: index });
    const epSlugs = new Set(locales.flatMap((l) => eps[l].map((p) => p.slug)));
    for (const slug of [...epSlugs].sort()) {
      const urls: Partial<Record<Locale, string>> = {};
      for (const locale of locales) if (eps[locale].some((p) => p.slug === slug)) urls[locale] = absolute(episodePath(slug, locale));
      pages.push({ urls });
    }
  }

  return new Response(buildSitemap(pages), { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
