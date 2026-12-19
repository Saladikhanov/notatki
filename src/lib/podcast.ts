import type { Locale } from '../i18n/locales.ts';
import type { Post } from './posts.ts';

// Podcast episode rules (feature 013). Pure functions: tests import this file without Astro.
// An episode is one English audio overview of a post. The audio lives on the audio host (Cloudflare R2),
// never in the repository. Rules: specs/013-post-podcast/data-model.md (V1 to V4).

export interface Episode {
  audio: string; // https address on the audio host, ends in .m4a
  duration: number; // seconds, a whole number of 1 or more
  bytes: number; // file size, a whole number of 1 or more
  title?: string | undefined; // optional episode title (a series); defaults to the post title. May differ per language.
}

// The part of a post file this module reads. The id looks like "my-post/index.en" (the extension is optional).
export interface EpisodeEntryLike {
  id: string;
  data: { podcast?: Episode | undefined };
}

const idPattern = /^([^/]+)\/index\.(en|uk)(?:\.mdx?)?$/;
const FIELDS = ['audio', 'duration', 'bytes'] as const;

const isWhole = (n: unknown): n is number => typeof n === 'number' && Number.isInteger(n) && n >= 1;

// Checks every file and every language pair. Throws on the first problem; the message names the post.
// An empty audio host (not configured) fails any episode: nothing can be published without it.
export function validateEpisodes(entries: EpisodeEntryLike[], audioHost: string): void {
  const bySlug = new Map<string, Partial<Record<Locale, EpisodeEntryLike>>>();

  for (const entry of entries) {
    const m = idPattern.exec(entry.id);
    if (!m) continue; // a bad id is reported by validatePosts
    const slug = m[1] as string;
    const locale = m[2] as Locale;
    const group = bySlug.get(slug) ?? {};
    group[locale] = entry;
    bySlug.set(slug, group);

    const episode = entry.data.podcast;
    if (!episode) continue;
    if (!isWhole(episode.duration)) {
      throw new Error(`Posts: ${entry.id}: podcast.duration must be a whole number of seconds, 1 or more (got ${episode.duration}).`);
    }
    if (!isWhole(episode.bytes)) {
      throw new Error(`Posts: ${entry.id}: podcast.bytes must be a whole number of bytes, 1 or more (got ${episode.bytes}).`);
    }
    if (!audioHost) {
      throw new Error(`Posts: ${entry.id}: podcast needs the audio host. Set podcast.audioHost in src/config/site.ts.`);
    }
    if (!episode.audio.startsWith(`${audioHost}/`)) {
      throw new Error(`Posts: ${entry.id}: podcast.audio "${episode.audio}" must be on the audio host ${audioHost}/.`);
    }
    if (!episode.audio.endsWith('.m4a')) {
      throw new Error(`Posts: ${entry.id}: podcast.audio "${episode.audio}" must be an .m4a file.`);
    }
  }

  for (const [slug, group] of bySlug) {
    const en = group.en;
    const uk = group.uk;
    if (!en || !uk) continue; // a missing language is reported by validatePosts
    const a = en.data.podcast;
    const b = uk.data.podcast;
    if (!a && !b) continue;
    const files = `${en.id}, ${uk.id}`;
    if (!a || !b) {
      throw new Error(`Posts: "${slug}" has podcast in one language file only: ${files}. Put the same podcast block in both files.`);
    }
    if (Boolean(a.title) !== Boolean(b.title)) {
      throw new Error(`Posts: "${slug}" has podcast.title in one language file only: ${files}. Add it to both files (the text may differ).`);
    }
    for (const field of FIELDS) {
      if (a[field] !== b[field]) {
        throw new Error(`Posts: "${slug}" differs in podcast.${field}: ${files}. Use the same value in both files.`);
      }
    }
  }
}

// What the iPod and the episode page call an episode: the episode title when set, else the post title.
export const episodeTitle = (post: Post): string => post.podcast?.title ?? post.title;

// Whole minutes, rounded up: 22 min 4 s shows as 23 min.
export function episodeMinutes(seconds: number): number {
  return Math.ceil(seconds / 60);
}

// ISO 8601 duration for structured data: 845 gives PT14M5S, 3600 gives PT1H.
export function isoDuration(seconds: number): string {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  return `PT${h ? `${h}H` : ''}${m ? `${m}M` : ''}${s ? `${s}S` : ''}` || 'PT0S';
}

// Published posts of one language that have an episode: newest post first, ties by slug.
export function episodesFor(posts: Post[], locale: Locale): Post[] {
  return posts
    .filter((p) => p.locale === locale && !p.draft && p.podcast !== undefined)
    .sort((a, b) => b.date.getTime() - a.date.getTime() || a.slug.localeCompare(b.slug));
}

// Posts may share one episode (a series with one audio overview: the same podcast block in each post).
// The iPod lists a shared episode once, under its earliest post (ties by title, so "part 1" comes first).
// Every post keeps its own episode page. Order of the input is kept.
export function listedEpisodes(episodes: Post[]): Post[] {
  const first = new Map<string, Post>();
  for (const p of episodes) {
    const key = p.podcast!.audio;
    const kept = first.get(key);
    if (!kept || p.date.getTime() < kept.date.getTime() || (p.date.getTime() === kept.date.getTime() && p.title.localeCompare(kept.title) < 0)) first.set(key, p);
  }
  return episodes.filter((p) => first.get(p.podcast!.audio) === p);
}

// The listed post that carries the audio of this post (the post itself when it is listed).
export function listedFor(post: Post, listed: Post[]): Post {
  return listed.find((p) => p.podcast!.audio === post.podcast!.audio) ?? post;
}

// Dev server only: an episode whose file is in the local podcast-audio/ folder plays from there (owner request,
// research R17). `exists` tells whether the file is there. Any other case keeps the audio host address.
export const DEV_AUDIO_PREFIX = '/__podcast-audio/';
export function devAudioSrc(url: string, audioHost: string, exists: (file: string) => boolean): string {
  if (!audioHost || !url.startsWith(`${audioHost}/`)) return url;
  const file = url.slice(audioHost.length + 1);
  return /^[a-z0-9-]+\.m4a$/.test(file) && exists(file) ? `${DEV_AUDIO_PREFIX}${file}` : url;
}
