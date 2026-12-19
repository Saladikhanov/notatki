# Research: Post podcast (feature 013)

Date: 2026-12-18. Each item: decision, rationale, alternatives.

## R1. Reuse the About iPod as a subclass, not a copy and not a mode flag

- **Decision**: Add `PodcastPlayer extends IpodPlayer` in `src/scripts/ipod/podcast-element.ts`, registered as `<podcast-player>` only on podcast pages. The base element gets three small hooks: an article selector (attribute `data-article`, default `.about__article`), an audio section id (attribute `data-audio-section`, default `music`), and `protected` instead of `private` on the methods the subclass overrides (`move`, `open`, `advance`, `sync`, `paintTime`, `render`). Pure podcast rules go to `src/scripts/ipod/podcast.ts`.
- **Rationale**: The wheel input, screen stack, list scroll bar, live region, keyboard and error handling already work and are tested (`tests/ipod-*.test.ts`). A subclass keeps the podcast a separate entity (own tag, own page, own script entry), and the About bundle gets no podcast code.
- **Alternatives**: (a) A `data-mode="podcast"` flag in the same element: rejected, because About would ship speed, skip and resume code. (b) A new element that copies the input code (about 200 lines): rejected, because two copies drift. (c) Wait for feature 008 (`clickwheel` package): rejected, because 008 is not built. The hooks above are a step toward 008, not against it.

## R2. Episode data in post frontmatter

- **Decision**: An optional `podcast` object in both post files: `{ audio: string (https URL), duration: integer seconds, bytes: integer }`. `src/lib/podcast.ts` checks that the en and uk values are equal, and that `audio` starts with the configured host.
- **Rationale**: The episode belongs to one post. Frontmatter keeps "no code change per episode" and uses the existing Zod and `validatePosts` pattern. The duration in frontmatter lets the iPod show the remaining time before any audio loads (FR-014).
- **Alternatives**: A separate `episodes` collection. Rejected: one more pair of files and a second slug to keep in step.

## R3. Transcript (withdrawn)

- **Decision**: No transcript (owner decision, 2026-12-18). This replaces the earlier choice of a `podcast.txt` file made with Whisper.
- **Rationale**: The manual work per episode (transcribe, review, label speakers) is too high for the owner.
- **Consequence**: WCAG 1.2.1 is not met for episodes. The plan records the exception in Complexity Tracking. Each episode page links to its post, the nearest text version.

## R4. Speaker labels (withdrawn with R3)

## R5. Audio format and conversion

- **Decision**: AAC-LC, mono, 64 kbps, 44.1 kHz, in an `.m4a` file. Convert with `afconvert` (built into macOS): `afconvert -f m4af -d aac -c 1 -b 64000 in.wav out.m4a`. Read the duration with `afinfo` and the size with `stat -f%z`.
- **Rationale**: Speech is clear at 64 kbps mono. A 15-minute episode is about 7 MB. AAC in MP4 plays in every current browser, which the About tracks already prove (`.m4a`). `afconvert` and `afinfo` need no install.
- **Alternatives**: Opus in WebM (smaller, but a second format for old Safari), MP3 (larger for the same quality), ffmpeg (an install).

## R6. Audio host: Cloudflare R2 on a custom domain

- **Decision**: A public R2 bucket bound to a custom subdomain of `notatki.dev`. The subdomain is `https://media.notatki.dev` (owner decision, 2026-12-18). It is set in one value, `podcast.audioHost` in `src/config/site.ts`. The owner binds the R2 bucket to it in Cloudflare.
- **Rationale**: Cloudflare already serves the DNS. The `r2.dev` address is rate-limited and meant for development, so it is not used in production. Range requests work, so seeking does not download the whole file. A plain `<audio>` request needs no CORS.
- **Privacy check (SC "0 trackers")**: The quickstart checks that an audio response has no `Set-Cookie` header. If the zone has Bot Fight Mode on, Cloudflare may set `__cf_bm`. In that case the owner turns it off for the subdomain.
- **Alternatives**: Files in `public/` (repo growth, rejected by the owner), Vercel Blob (one more account and vendor).

## R7. Speed, skip, resume

- **Decision**:
  - Speed: `audio.playbackRate`, cycle `[1, 1.25, 1.5, 2]`. Browsers keep the pitch by default (`preservesPitch` is true). The element sets it to true explicitly.
  - Skip: one wheel step on Now Playing gives +30 s (clockwise) or −15 s (counterclockwise). The arrow keys already map to steps (Right and Down = +1, Left and Up = −1), so the keyboard gets skip with no new key.
  - Resume: one `localStorage` key, `notatki.podcast.v1`, holding `{ speed, positions: { <slug>: seconds } }`. Writes happen on pause, every 5 s while playing, and on `pagehide`. A position with fewer than 10 s left is deleted. Storage errors are caught and ignored.
- **Rationale**: Pure rules (cycle, clamp, "finished?") live in `podcast.ts` and get unit tests. Saving every 5 s meets SC-009.
- **Alternatives**: `sessionStorage` (loses the position between visits); a cookie (sent to the server, against "0 trackers").

## R8. End of episode

- **Decision**: The podcast element overrides `advance` (the `ended` handler): stop, set the elapsed time to the end, delete the saved position. It does not go to the next episode. The Next button keeps the About rule (next episode, or stop on the last one).
- **Rationale**: Spec edge case "The selected episode ends". About keeps its own album behaviour.

## R9. Times longer than one hour

- **Decision**: Change `clock()` in `player.ts` to show `h:mm:ss` when the value is 3600 s or more. Below one hour the output does not change.
- **Rationale**: About tracks are under one hour, so About output does not change. One function, one test change.

## R10. Episode page start state

- **Decision**: The episode page renders the iPod on Now Playing on the server (no layout shift), with `data-episode="<index>"`. The element starts on Now Playing with the stack `menu → list`, paused, at the saved position or 0:00. Menu goes back to the list.
- **Rationale**: FR-019 and US2-4. With the server render, the first paint already shows the episode.

## R11. Structured data and social tags

- **Decision**: JSON-LD `PodcastEpisode` with `name`, `url`, `datePublished` (the post date), `inLanguage: "en"`, `author` (Person), `partOfSeries` (`PodcastSeries`, name "Notatki podcast", url `/podcast/`), `associatedMedia` (`AudioObject`: `contentUrl`, `encodingFormat: "audio/mp4"`, `duration` as ISO 8601 such as `PT14M5S`, `contentSize`), and `isBasedOn` (the post URL). The podcast page gets `PodcastSeries`. Open Graph adds `og:audio` and `og:audio:type`. The Twitter card stays `summary_large_image`. The share image is the post card from `/og/<slug>.png`, or the cover when the post has one.
- **Rationale**: These are schema.org types that search engines read. The Twitter player card needs an approval from X, so it is out of scope.

## R12. Navigation and pill

- **Decision**: `SiteNav` gets a `podcast` item after `guides`, shown only when an episode exists in the published posts (the same test as the Life tab). The pill is a link in `PostPage` after the `Byline`, styled flat (no gloss, so the gloss budget does not change). Minutes = `ceil(duration / 60)`.

## R13. Script budget

- **Decision**: Measured 2026-12-18 from the current `dist`: the About iPod script is 5,535 bytes gzipped. The podcast page script budget is **10.5 KB gzipped** (About + 5 KB). A check in the quickstart measures it.

## R14. Podcast album art

- **Decision**: One original image for every episode (owner request, 2026-12-18): `src/assets/podcast-cover.png`, 3000 by 3000, drawn by `scripts/make-podcast-cover.ts` (resvg and the site's static TTF fonts, no new dependency). The picture is a waveform that has played to the left of a playhead and waits to the right (it echoes the Now Playing bar), with "Notatki" and "Podcast" in Source Sans 3 and the domain in JetBrains Mono. Palette from the graphite Aqua tokens used by the share card.
- **Use**: the iPod (menu preview and Now Playing, as a 700 by 700 WebP made by `getImage`), the `image` of the `PodcastSeries` data, and the artwork embedded in every audio file by the owner (`AtomicParsley`, an owner tool).
- **Replaces**: the earlier rule "post cover, else the glyph of the first topic".
- **Rationale**: One cover is a recognisable show brand, and it removes the per-episode cover code (analysis finding B4). The image is square and 3000 px, so any player can use it.
- **Checked**: rendered at 700 px and 96 px; the wordmark and the waveform stay readable at 96 px.
- **Alternative**: Per-episode covers from the post card. Rejected for v1: the post card is 1200 by 630, not square.

## R15. Astro API check (T001, 2026-12-18, `astro-docs` MCP, Astro 7.4.14 installed)

- **Content schema**: an optional object field works as in `research.md` R2 (`z.object({...}).optional()`, `z.number().int().min(1)`), imported from `astro/zod`. No difference from the plan.
- **No-episode page (analysis finding B1)**: a static page file always builds, so the podcast index cannot hide itself. Use one rest route per language: `src/pages/podcast/[...slug].astro` and `src/pages/uk/podcast/[...slug].astro`. `getStaticPaths()` returns `{ params: { slug: undefined } }` for the list page and `{ params: { slug: '<post-slug>' } }` for each episode, and returns `[]` when there is no episode. Param values MUST be strings or `undefined`. This replaces the separate `index.astro` and `[slug].astro` files in the plan.
- **Dynamic tags**: a capitalised variable works as a component or tag name (`const Tag = tag; <Tag ...>`), which `IpodMarkup.astro` needs for `ipod-player` and `podcast-player`.

## R16. UI plan (T014, `frontend-design`, 2026-12-18)

The brief fixes the look: the approved Aqua shell and the iPod classic 7G screens (`docs/design.md`). The plan reuses them and adds no token, font or gloss. The one bold element is the album art (R14): it is the only new picture, so the page has one memorable thing and the rest stays quiet.

- **Colour**: existing tokens only. Page, window and iPod body as on About (silver in light, graphite in dark). Screen colours as the approved list and Now Playing screens. The album art keeps its own palette: `#1d3557` to `#121214`, waveform `#8fc1ff` and `#3d4f6e`, white wordmark.
- **Type**: Open Sans for the shell and the article, Source Sans 3 on the iPod screens, JetBrains Mono for times, the speed label and meta lines (as the Now Playing times today). Weights 400, 600, 700.
- **Layout**: the About layout. At 900 px and wider: the sticky iPod on the left (17 to 22 rem) and the article on the right, left aligned, 65ch. Below 900 px with JavaScript: the iPod alone, and `#plain` shows the article. Without JavaScript: the article only, with a native audio control per episode (`preload="none"`).
- **Episode page**: H1 is the post title. Under it: the author, the post summary and the link "Read the post". Then the same iPod and article layout, opened on Now Playing. The article lists all episodes as links and marks the current one with the existing selected-section highlight (bar, tint and text label).
- **Podcast page**: H1 "Podcast", one lead line, then the iPod and the article.
- **iPod menu**: two rows, Episodes and About this podcast. The preview tile of Episodes shows the album art; the other tile uses a drawn glyph (original line art, like the other menu covers).
- **Episode list row**: the post title, then the length in the meta line: `23 min` (en) and `23 хв · англійською` (uk).
- **Now Playing**: unchanged screen. Cover tile = album art (square, 700 by 700 WebP). Title = post title. Artist line = author name (and on uk, `англійською`). Header right slot keeps the approved play and pause glyph. **The speed shows as a small mono label under the "n of total" line** (`1×`, `1.25×`, `1.5×`, `2×`), always visible, because the header slot is taken by the play state. This replaces the plan to use the header slot (T037, T040).
- **Help text**: the podcast has its own `aria-describedby` text (`podcast.help`): turn the wheel to move, on Now Playing turning skips and the centre button changes speed.
- **Listen link (post page)**: flat, no pill, no gradient. A small drawn triangle (inline SVG, `currentColor`, `aria-hidden`; a text triangle turns into an emoji on iOS) and the text `Listen · 23 min`. Link colour, 44 px minimum target, visible focus. It sits after the byline.
- **Copy**: sentence case, plain verbs, no AI label (owner decision). Errors say what happened: "This episode is not available now." with the link to the post. The speed label and times are the same in both languages.
- **Motion**: none added. The existing slide and press motion stays, and reduced motion removes it.
- **Review against the brief**: nothing here is a default. There is no eyebrow, no numbered marker, no card kit and no new accent colour. The middle dot in `Listen · 23 min` and `23 хв · англійською` comes from the spec, and it matches the existing meta style (`about__meta`).

## Open items for the owner

1. Resolved 2026-12-18: `media.notatki.dev` (R6).
2. Resolved 2026-12-18: no transcript (R3).
3. Resolved 2026-12-18: the wheel and iPod gloss are allowed on the podcast pages; recorded in `docs/design.md` (spec FR-032).

## R17. Local audio in dev, and Cloudflare free-tier limits (owner request 2026-12-19)

- **Dev source:** in the dev server only, an episode whose file exists in the git-ignored `podcast-audio/` folder plays from there, not from R2. Production builds always use the audio host. Implemented as a dev-only Vite middleware and a pure `devAudioSrc(url, exists)` helper (tested).
- **R2 free tier (check the Cloudflare pricing page; figures from memory):** egress is free; storage 10 GB-month; 1M Class A (write) and 10M Class B (read) operations a month. One episode is about 11 MB, so storage holds about 900 episodes. A play makes a few range reads, so the read limit is far away.
- **Safeguards:** `preload="none"` (no read until Play), object `Cache-Control: public, max-age=31536000, immutable`, the custom domain behind Cloudflare cache, no hotlink-friendly listing. The owner sets the headers when uploading.
