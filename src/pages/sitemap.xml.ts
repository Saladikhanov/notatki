import type { APIRoute } from 'astro';
import { locales } from '../i18n/locales.ts';
import type { Locale } from '../i18n/locales.ts';
import { pageKeys, routes } from '../i18n/routes.ts';
import { getPosts } from '../lib/posts-data.ts';
import { buildSitemap } from '../lib/seo/sitemap.ts';
import { tagIndex, tagPath } from '../lib/tags.ts';
import type { SitemapPage } from '../lib/seo/sitemap.ts';

// Every public page in both languages, with alternates. The 404 page and drafts are never listed.
export const GET: APIRoute = async ({ site }) => {
  const absolute = (path: string) => new URL(path, site).href;
  const pages: SitemapPage[] = [];

  for (const key of pageKeys.filter((k) => k !== 'notFound')) {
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

  return new Response(buildSitemap(pages), { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
