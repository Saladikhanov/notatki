import type { Locale } from '../../i18n/locales.ts';
import { t, formatDate } from '../../i18n/utils.ts';
import { site } from '../../config/site.ts';
import type { Post } from '../posts.ts';
import { getPosts } from '../posts-data.ts';
import { glyphs, glyphOffsets } from './glyphs.ts';
import { topicFor } from './topics.ts';
import { renderCard } from './card-render.ts';

// getStaticPaths for /og/<slug>.png and /uk/og/<slug>.png: published posts of this language without their own cover.
export async function cardStaticPaths(locale: Locale) {
  const posts = (await getPosts()).filter((p) => p.locale === locale && !p.cover);
  return posts.map((post) => ({ params: { slug: post.slug }, props: { post } }));
}

export async function cardResponse(post: Post, locale: Locale, siteUrl: URL | string): Promise<Response> {
  const topic = topicFor(post.tags);
  const png = await renderCard({
    title: post.title,
    typeLabel: t(locale, `post.type.${post.type}`),
    date: formatDate(post.date, locale),
    authorName: post.authorName,
    glyph: glyphs[topic],
    glyphOffset: glyphOffsets[topic],
    siteName: site.name,
    domain: new URL(siteUrl).host,
    locale,
  });
  return new Response(png as unknown as BodyInit, { headers: { 'Content-Type': 'image/png' } });
}
