# Data model: Post podcast (feature 013)

## Episode (frontmatter on a post)

Field `podcast` in `src/content/posts/<slug>/index.en.mdx` and `index.uk.mdx`. Optional.

| Field | Type | Rule |
|-------|------|------|
| `audio` | string | `https://` URL. MUST start with `site.podcast.audioHost`. Ends in `.m4a`. |
| `duration` | integer | Seconds, 1 or more. |
| `bytes` | integer | File size, 1 or more. Used in JSON-LD `contentSize`. |

Validation (`src/lib/podcast.ts`, called from the posts loader; each failure names the post and the field):

- V1. `podcast` present in one language file only → fail.
- V2. `audio`, `duration` or `bytes` differ between en and uk → fail.
- V3. `audio` not on `audioHost` → fail.
- V4. `duration` or `bytes` missing, not an integer, or below 1 → fail (Zod).

Derived values (not stored):

- `minutes = ceil(duration / 60)` (pill, list rows).
- `isoDuration` such as `PT14M5S` (JSON-LD).
- Title, summary, author, date, topics: from the post in the page language. The cover is the podcast album art, the same for every episode (research R14).

Visibility: an episode is published when its post is published (not a draft). Episodes are sorted newest post first (post `date`, then slug).

## Player state (browser only)

`src/scripts/ipod/podcast.ts`, pure functions. Extends `Player` from `player.ts` (`track`, `playing`, `elapsed`).

| Value | Rule |
|-------|------|
| `speed` | One of `1, 1.25, 1.5, 2`. `nextSpeed(s)` returns the next value, from 2 back to 1. An unknown value gives 1. |
| `seek(elapsed, by, duration)` | `by` is the number of wheel steps. +1 = +30 s, −1 = −15 s. Result is clamped to `[0, duration]`. |
| `resumeAt(saved, duration)` | `saved` if `0 < saved < duration − 10`, else 0. |

Stored state (`localStorage`, key `notatki.podcast.v1`):

```json
{ "speed": 1.5, "positions": { "bff-hide-the-token": 462 } }
```

- Written on pause, every 5 s while playing, and on `pagehide`.
- A position is deleted when the episode ends or when fewer than 10 s are left.
- Read errors and a bad shape give the default `{ speed: 1, positions: {} }`.

## Screen state

`machine.ts` is reused. Podcast menu sections: `episodes` (items = episodes, opens Now Playing), `about-podcast` (one reading item). There is no "Now Playing" menu row (owner decision 2026-12-18). The `playing` screen opens from an episode in the list and stays reachable through the same episode.

Episode page start state: `{ stack: ['menu', 'list'], screen: 'playing', sectionIndex: <episodes>, itemIndex: <episode> }`, player `{ track: <episode>, playing: false, elapsed: resumeAt(...) }`.

Transitions added on the `playing` screen:

| Input | About (unchanged) | Podcast |
|-------|-------------------|---------|
| Wheel step / arrow key | nothing | `seek` |
| Select / Enter | nothing | `nextSpeed` |
| Audio `ended` | next track | stop at end, delete position |
