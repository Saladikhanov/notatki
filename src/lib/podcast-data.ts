import { existsSync } from 'node:fs';
import { getImage } from 'astro:assets';
import cover from '../assets/podcast-cover.png';
import { site } from '../config/site.ts';
import type { Locale } from '../i18n/locales.ts';
import { otherLocale } from '../i18n/locales.ts';
import { episodePath, routes } from '../i18n/routes.ts';
import { devAudioSrc, episodesFor, listedEpisodes } from './podcast.ts';
import { getPosts } from './posts-data.ts';
import type { Post } from './posts.ts';

// Astro side of feature 013: the episodes of a language, the album art, and the static paths of the rest routes.

export async function getEpisodes(locale: Locale): Promise<Post[]> {
  return episodesFor(await getPosts(), locale);
}

// The one album art: 700 px for the iPod screen, 1400 px (PNG) for structured data and share previews.
export async function podcastCovers() {
  const small = await getImage({ src: cover, width: 700, height: 700, format: 'webp' });
  const large = await getImage({ src: cover, width: 1400, height: 1400, format: 'png' });
  return { ipod: small.src, large: large.src };
}

// What the page plays. In the dev server a local file in podcast-audio/ replaces the audio host address.
export function playableSrc(url: string): string {
  if (!import.meta.env.DEV) return url;
  return devAudioSrc(url, site.podcast.audioHost, (file) => existsSync(`podcast-audio/${file}`));
}

// getStaticPaths for /podcast/[...slug]/ and /uk/podcast/[...slug]/. With no episode nothing is built (R15).
// slug undefined is the index page. An episode also gets the paths of both languages for hreflang.
export async function podcastStaticPaths(locale: Locale) {
  const all = await getEpisodes(locale);
  if (all.length === 0) return [];
  const episodes = listedEpisodes(all); // the iPod lists a shared episode once
  const other = otherLocale(locale);
  const otherSlugs = new Set((await getEpisodes(other)).map((p) => p.slug));
  return [
    { params: { slug: undefined }, props: { episodes, current: undefined } },
    ...all.map((post) => ({
      params: { slug: post.slug },
      props: {
        episodes,
        current: post,
        paths: {
          [locale]: episodePath(post.slug, locale),
          ...(otherSlugs.has(post.slug) ? { [other]: episodePath(post.slug, other) } : {}),
        },
      },
    })),
  ];
}

export const podcastIndexPath = (locale: Locale) => routes.podcast[locale] as string;
