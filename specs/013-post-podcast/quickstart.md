# Quickstart: validate the post podcast (feature 013)

Data rules: `data-model.md`. Files and addresses: `contracts/files-and-addresses.md`. Element: `contracts/dom-contract.md`.

## Prerequisites

- `npm ci`. Node as in `package.json`.
- For the end-to-end checks: the audio host value set in `src/config/site.ts`, and one episode file uploaded.
- Without a real host, use a scratch build: `scripts/with-sample-podcast.sh` sets a test host and serves a short test tone from `public/` in the scratch copy only.

## 1. Rules and unit tests

```sh
npm test
```

Expected: the new tests pass:
- `tests/podcast.test.ts`: V1 to V4 (each failure names the post), minutes, ISO duration, sort order.
- `tests/ipod-podcast.test.ts`: `nextSpeed`, `seek` clamps, `resumeAt` (the 10 s rule), store read and write with a bad shape.
- `tests/ipod-player.test.ts`: `clock(3735)` is `1:02:15`; values under one hour are unchanged.

## 2. Build fails on bad episodes

For each case, change one post in a scratch copy, run `npm run build`, and check the error names the post:
1. Remove `bytes` from the uk file. 2. Change `duration` in one file. 3. Put the audio on another host. 4. Add `podcast` to the en file only.

## 3. Full verify

```sh
npm run verify
```

Expected: `astro check`, tests, build, `check-seo` (podcast and episode pages: title, description, canonical, hreflang pair, `og:audio`, JSON-LD `PodcastEpisode` with `associatedMedia.contentUrl`), contrast, fonts and links all pass.

## 4. Pages and budget

```sh
node scripts/check-podcast.ts dist
```

Expected:
- `/podcast/`, `/uk/podcast/` and each `/podcast/<slug>/` pair exist; each episode page has a link to its post.
- Every post with an episode has the pill with the right minutes and link; other posts have none.
- Post pages load the same scripts as before (SC-006).
- The podcast page script is at most 10.5 KB gzipped.
- The nav has the Podcast tab after Guides on every page, with `aria-current="page"` on podcast pages.
- With no episodes (scratch copy without `podcast` fields): no podcast pages, no tab.

## 5. In the browser (preview)

```sh
npm run build && npm run preview
```

1. Open `/podcast/`. In the network panel, no request goes to the audio host (SC-005).
2. Episodes → select one → Now Playing shows cover, title, author, `0:00` and `-14:05` before play.
3. Play. Turn the wheel one step clockwise: +30 s. Press Left: −15 s. Press Select: the speed goes 1.25×, 1.5×, 2×, 1×.
4. Pause at some time, reload `/podcast/<slug>/`: Now Playing shows that time and the speed is kept (SC-009).
5. Keyboard only: Tab to the wheel, use arrows, Enter, Space, Escape (SC-002).
6. JS off: the article lists every episode as links.
7. Block the audio host: Play shows "This episode is not available now." and the post link stays.
8. `/uk/podcast/`: Ukrainian interface, "англійською" on rows and Now Playing.
9. Both themes and `prefers-reduced-motion`.

## 6. Audio host

```sh
curl -sI https://<audioHost>/<slug>.m4a | grep -iE 'content-type|accept-ranges|set-cookie|content-length'
```

Expected: `content-type: audio/mp4`, `accept-ranges: bytes`, `content-length` equal to `bytes` in frontmatter, and **no** `set-cookie`.

## 7. Lighthouse

Run Lighthouse on `/podcast/`, one episode page and one post with a pill (both languages). Expected: 95+ in each category, CLS 0 (SC-004).

Record results in `review/quickstart-results.md`. Do not mark a check as passed if it was not run.
