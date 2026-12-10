import type { Locale } from '../../i18n/locales.ts';
import { localeInfo } from '../../i18n/locales.ts';
import { routes } from '../../i18n/routes.ts';
import { t } from '../../i18n/utils.ts';
import { getPosts } from '../posts-data.ts';
import { buildFeed, feedPath } from './feed.ts';

// The feed of one language: published posts of that language only (drafts are already left out by getPosts at build time).
export async function feedResponse(locale: Locale, site: URL): Promise<Response> {
  const abs = (path: string) => new URL(path, site).href;
  const posts = (await getPosts()).filter((p) => p.locale === locale && !p.draft);
  const xml = buildFeed(
    {
      title: t(locale, 'site.name'),
      link: abs(routes.home[locale] as string),
      description: t(locale, 'home.description'),
      language: localeInfo[locale].tag,
      selfUrl: abs(feedPath(locale)),
    },
    posts.map((p) => ({ title: p.title, link: abs(p.href), date: p.date, summary: p.summary, tags: p.tags, author: p.authorName ?? p.author })),
  );
  return new Response(xml, { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' } });
}
