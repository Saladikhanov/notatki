import { test } from 'node:test';
import assert from 'node:assert/strict';
import { episodeMinutes, episodesFor, isoDuration, episodeTitle, listedEpisodes, listedFor, validateEpisodes } from '../src/lib/podcast.ts';
import type { Episode } from '../src/lib/podcast.ts';
import { publishedPosts, validatePosts } from '../src/lib/posts.ts';
import type { PostEntryLike } from '../src/lib/posts.ts';

// Episode rules: specs/013-post-podcast/data-model.md (V1 to V4).

const HOST = 'https://media.example.test';
const episode: Episode = { audio: `${HOST}/my-post.m4a`, duration: 845, bytes: 6912345 };

const refs = { authorIds: new Set(['jane']), topicIds: new Set(['ai']), audioHost: HOST };

function entry(id: string, podcast?: Episode, data: Partial<PostEntryLike['data']> = {}): PostEntryLike {
  return {
    id,
    data: {
      title: 'A title',
      summary: 'A summary.',
      date: new Date('2026-01-10'),
      tags: [],
      type: 'note',
      draft: false,
      featured: false,
      author: 'jane',
      topics: ['ai'],
      ...(podcast ? { podcast } : {}),
      ...data,
    },
    body: 'Some words here.',
  };
}

const pair = (slug: string, en?: Episode, uk?: Episode) => [entry(`${slug}/index.en`, en), entry(`${slug}/index.uk`, uk)];

test('V0: a pair with the same complete episode passes', () => {
  assert.doesNotThrow(() => validateEpisodes(pair('my-post', episode, episode), HOST));
});

test('V0: posts with no episode pass, even with no host set', () => {
  assert.doesNotThrow(() => validateEpisodes(pair('my-post'), ''));
});

test('V1: an episode in one language file only fails and names the post', () => {
  assert.throws(() => validateEpisodes(pair('my-post', episode, undefined), HOST), /my-post.*podcast.*both|both.*my-post/s);
  assert.throws(() => validateEpisodes(pair('my-post', undefined, episode), HOST), /my-post/);
});

test('V2: audio, duration or bytes that differ between en and uk fail and name the field', () => {
  assert.throws(
    () => validateEpisodes(pair('my-post', episode, { ...episode, audio: `${HOST}/other.m4a` }), HOST),
    /my-post.*audio/s,
  );
  assert.throws(
    () => validateEpisodes(pair('my-post', episode, { ...episode, duration: 846 }), HOST),
    /my-post.*duration/s,
  );
  assert.throws(
    () => validateEpisodes(pair('my-post', episode, { ...episode, bytes: 1 }), HOST),
    /my-post.*bytes/s,
  );
});

test('V3: audio must be on the audio host and end in .m4a', () => {
  const elsewhere = { ...episode, audio: 'https://example.com/my-post.m4a' };
  assert.throws(() => validateEpisodes(pair('my-post', elsewhere, elsewhere), HOST), /my-post.*audio.*media\.example\.test/s);
  const prefixTrick = { ...episode, audio: 'https://media.example.test.evil.com/my-post.m4a' };
  assert.throws(() => validateEpisodes(pair('my-post', prefixTrick, prefixTrick), HOST), /audio/);
  const wrongType = { ...episode, audio: `${HOST}/my-post.mp3` };
  assert.throws(() => validateEpisodes(pair('my-post', wrongType, wrongType), HOST), /\.m4a/);
});

test('V3: an episode with no audio host configured fails', () => {
  assert.throws(() => validateEpisodes(pair('my-post', episode, episode), ''), /audio host/i);
});

test('V4: duration and bytes must be whole numbers of 1 or more', () => {
  for (const bad of [0, -5, 1.5, Number.NaN]) {
    const e = { ...episode, duration: bad };
    assert.throws(() => validateEpisodes(pair('my-post', e, e), HOST), /my-post.*duration/s, `duration ${bad}`);
  }
  for (const bad of [0, -1, 2.5]) {
    const e = { ...episode, bytes: bad };
    assert.throws(() => validateEpisodes(pair('my-post', e, e), HOST), /my-post.*bytes/s, `bytes ${bad}`);
  }
});

test('validatePosts runs the episode rules', () => {
  assert.doesNotThrow(() => validatePosts(pair('my-post', episode, episode), refs));
  assert.throws(() => validatePosts(pair('my-post', episode, undefined), refs), /my-post/);
});

test('episodeMinutes rounds up to whole minutes', () => {
  assert.equal(episodeMinutes(845), 15);
  assert.equal(episodeMinutes(840), 14);
  assert.equal(episodeMinutes(1324), 23);
  assert.equal(episodeMinutes(1), 1);
});

test('isoDuration gives an ISO 8601 duration', () => {
  assert.equal(isoDuration(845), 'PT14M5S');
  assert.equal(isoDuration(3735), 'PT1H2M15S');
  assert.equal(isoDuration(60), 'PT1M');
  assert.equal(isoDuration(45), 'PT45S');
  assert.equal(isoDuration(3600), 'PT1H');
});

test('publishedPosts keeps the episode on the post', () => {
  const posts = publishedPosts(pair('my-post', episode, episode), { includeDrafts: false });
  assert.deepEqual(posts[0]?.podcast, episode);
});

test('episodesFor lists published posts with an episode, newest first, then by slug', () => {
  const entries = [
    ...pair('old-post', { ...episode, audio: `${HOST}/old-post.m4a` }, { ...episode, audio: `${HOST}/old-post.m4a` }),
    ...pair('new-b', { ...episode, audio: `${HOST}/new-b.m4a` }, { ...episode, audio: `${HOST}/new-b.m4a` }).map((e) => ({
      ...e,
      data: { ...e.data, date: new Date('2026-03-01') },
    })),
    ...pair('new-a', { ...episode, audio: `${HOST}/new-a.m4a` }, { ...episode, audio: `${HOST}/new-a.m4a` }).map((e) => ({
      ...e,
      data: { ...e.data, date: new Date('2026-03-01') },
    })),
    ...pair('no-episode'),
  ];
  const posts = publishedPosts(entries, { includeDrafts: false });
  assert.deepEqual(episodesFor(posts, 'en').map((p) => p.slug), ['new-a', 'new-b', 'old-post']);
  assert.deepEqual(episodesFor(posts, 'uk').map((p) => p.slug), ['new-a', 'new-b', 'old-post']);
});

test('episodesFor leaves out a draft post', () => {
  const entries = pair('my-post', episode, episode).map((e) => ({ ...e, data: { ...e.data, draft: true } }));
  const posts = publishedPosts(entries, { includeDrafts: true });
  assert.equal(episodesFor(posts, 'en').length, 0);
});

import { devAudioSrc } from '../src/lib/podcast.ts';
test('devAudioSrc uses the local file only when it exists', () => {
  const host = 'https://media.notatki.dev';
  const url = `${host}/a-b.m4a`;
  assert.equal(devAudioSrc(url, host, () => true), '/__podcast-audio/a-b.m4a');
  assert.equal(devAudioSrc(url, host, () => false), url);
  assert.equal(devAudioSrc('https://other.dev/a.m4a', host, () => true), 'https://other.dev/a.m4a');
});

test('listedEpisodes lists a shared episode once, under the earliest post (ties by title)', () => {
  const shared = { ...episode, audio: `${HOST}/series.m4a` };
  const entries = [
    ...pair('part-3', shared, shared).map((e) => ({ ...e, data: { ...e.data, title: 'Series, part 3' } })),
    ...pair('part-1', shared, shared).map((e) => ({ ...e, data: { ...e.data, title: 'Series, part 1' } })),
    ...pair('part-2', shared, shared).map((e) => ({ ...e, data: { ...e.data, title: 'Series, part 2' } })),
    ...pair('solo', { ...episode, audio: `${HOST}/solo.m4a` }, { ...episode, audio: `${HOST}/solo.m4a` }),
  ];
  const all = episodesFor(publishedPosts(entries, { includeDrafts: false }), 'en');
  const listed = listedEpisodes(all);
  assert.deepEqual(listed.map((p) => p.slug).sort(), ['part-1', 'solo']);
  const part3 = all.find((p) => p.slug === 'part-3')!;
  assert.equal(listedFor(part3, listed).slug, 'part-1');
});

test('an episode title in one language file only fails; the text may differ per language', () => {
  const t = { ...episode, title: 'Series' };
  assert.throws(() => validateEpisodes(pair('s', t, episode), HOST), /podcast\.title in one language file only/);
  assert.doesNotThrow(() => validateEpisodes(pair('s', t, { ...episode, title: 'Серія' }), HOST));
});

test('episodeTitle uses the episode title, else the post title', () => {
  const [withTitle, plain] = [
    publishedPosts(pair('a', { ...episode, title: 'Series' }, { ...episode, title: 'Series' }), { includeDrafts: false })[0]!,
    publishedPosts(pair('b', episode, episode), { includeDrafts: false })[0]!,
  ];
  assert.equal(episodeTitle(withTitle), 'Series');
  assert.equal(episodeTitle(plain), plain.title);
});
