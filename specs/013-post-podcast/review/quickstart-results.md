# Quickstart results: Post podcast (feature 013)

Rule: a check that was not run is not reported as passed.

## Baseline (T002), 2026-12-18, branch `feat/013-post-podcast` (from `feat/012-post-topics`, commit d009cf9)

`npm run verify` before any code change: **green** (22 s).

- `astro check`: 172 files, 0 errors.
- `npm test`: 235 tests, 235 pass, 0 fail.
- `astro build`: complete (about 16 s).
- `check-seo`, `check-contrast`, `check-fonts`, `check-links`: all pass. `check-links`: 100 pages, no broken internal links, 36 external links not checked.

## Branch (T004)

`feat/013-post-podcast` was created on 2026-12-18 from `feat/012-post-topics`, because 013 builds on the topics work (feature 012, not merged to `main`). The pull request must wait for 012, or target the 012 branch.

## Slice 1: data and rules (T005 to T012, plus T048 pulled forward), 2026-12-18

`npm run verify` after the slice: **green**.

- `astro check`: 174 files, 0 errors.
- `npm test`: 249 tests, 249 pass, 0 fail (14 new: `tests/podcast.test.ts` 13, route test 1; clock hour cases added to `tests/ipod-player.test.ts`).
- `astro build`, `check-seo` (100 pages), `check-contrast`, `check-fonts`, `check-links` (100 pages): all pass.

Quickstart section 2, run on the real build with `choosing-an-ai-model-eight-models` (files restored after each case):

| Case | Result |
|------|--------|
| A. `podcast` in the en file only | Build fails: `Posts: "choosing-an-ai-model-eight-models" has podcast in one language file only` |
| B. `bytes` missing in the uk file | Build fails: Astro schema error names `index.uk.mdx` and `podcast.bytes: Required` |
| C. `audio` on `example.com` | Build fails: names `index.en.mdx` and the audio host `https://media.notatki.dev/` |
| D. Complete block in both files | Build passes, no podcast page appears (pages come in slice 2) |

Not run in this slice: the owner flow (T053), Lighthouse, the host `Set-Cookie` check, native review of the Ukrainian copy.

Changes that were not in the plan, and why:
- T048 (contributor guide note) moved into slice 1: `tests/contribute-guide.test.ts` fails when a schema field is missing in the guide. The note is one bullet in the Post section, en and uk.
- `src/pages/sitemap.xml.ts` skips the `podcast` key: `check-seo` failed because the sitemap listed `/podcast/`, which is built only when an episode exists. T024 adds the entries with the pages.
- `.gitignore` blocks `/podcast-audio/` and `.m4a`, `.mp3`, `.wav` under `src/content/posts/` (owner request).
- Constitution amended to 1.7.0 (T003). The file begins with a temporary "Sync Impact Report" comment. Remove it before the commit.

## Slice 2 (US1 and US2), 2026-12-19

- `npm run verify`: 0 type errors, 257/257 tests, build 104 pages, SEO check passed (podcast rules added), contrast OK, fonts OK, links OK (104 pages).
- Scratch: the choosing-an-ai-model post carries the `podcast` block in both languages (episode 1324 s, 10,997,716 bytes) so the pages build. **The owner decides whether to keep it.**
- About HTML (en, uk) identical to the baseline after the IpodMarkup extraction.
- Dev server: `/__podcast-audio/<file>.m4a` serves the local `podcast-audio/` copy with Range (206 checked). Production uses the audio host.
- Not done in this slice: CSS polish and a visual look (owner review), speed/skip/resume (slice 3), Listen link and nav tab (slice 4), real playback on a device.
- Gaps: no screenshot taken; `PodcastIpod` row letters are unused when the album art shows; Ukrainian copy needs native review.

## Slice 3 (US3: speed, skip, resume), 2026-12-19

- `npm run verify`: 0 type errors, 264/264 tests (7 new: speed cycle, seek, resumeAt, store read/write, savePosition, Previous after resume), build 104 pages, SEO, contrast, fonts, links OK.
- Podcast script size: 1,946 bytes gzipped plus the shared player chunk (5,566) = 7,512 bytes. Budget 10.5 KB: OK.
- Built: wheel or arrows on Now Playing seek (+30 s, -15 s) and announce the time; Select or Enter cycles 1, 1.25, 1.5, 2 (kept for every episode); the speed label sits under the "n of total" line; positions save on pause, every 5 s, on pagehide, when another episode opens, and are removed at the end; a blocked storage plays without resume.
- `keyAction` (planned in T035) was not needed: the base element already maps arrows and Enter, and Space is `onSpace`.
- **Not done: T041, the real-browser run** (skip, speed, resume, keyboard, a reload that resumes). The owner can do it at http://localhost:4321/podcast/ with the local copy; I have not played audio.

## Slice 4 (US4: Listen link and nav tab), 2026-12-19

- `npm run verify` green (264 tests, 104 pages, SEO, contrast, fonts, links).
- Post with an episode shows "Listen · 23 min" under the byline (flat link, 44 px target); no `<audio>`; the post page has the same `<script>` tags as a post without an episode (SC-006).
- The Podcast tab shows after Guides when the language has an episode, and is `aria-current` on the podcast and episode pages. With no episode the tab and the pages are not built (checked by build logic, not by a second scratch build).
- Owner request: on the podcast pages the iPod comes first. The description and the link to the post moved below it; the title is compact on a phone. At 500 px the iPod is in view with no scroll.
- Narrow widths below 500 px could not be checked (headless Chrome crops). Check 320 px by hand.

## Slice 5 (owner guide, checks, layout fixes), 2026-12-19

- Added `docs/podcast.md`, `scripts/check-podcast.ts` (in `npm run verify`, also `npm run check:podcast`), `scripts/with-sample-podcast.sh`, the `write-post` skill note, the CLAUDE.md entry.
- `check-podcast.ts` passes with one episode (7,420 bytes gzipped script; budget 10.5 KB) and on a scratch build with no episode (96 pages, no podcast pages, no tab). `with-sample-podcast.sh` builds a sample episode (atomic-design-system) and was cleaned up.
- Layout fixes after owner review: long titles clamp to 3 lines; "n of total" and the speed share a row and wrap; the album art fills the menu preview, left-aligned, without the LCD grid; Ukrainian screens re-checked.
- Owner decision (2026-12-19): iPod wording stays English on the Ukrainian iPod ("Now Playing", "Menu", "Speed 1×"). The list row shows the length only. "англійською" stays on the page, the Listen link and the About screen, not on Now Playing.
- **Not done:** T053 (time the guide: no real episode was published), T054 (`web-design-guidelines` audit), T056 (Lighthouse), the real-browser playback run (T041), the R2 `Set-Cookie` check, native review of the Ukrainian copy, T059 final gate.

## Audit (T054), 2026-12-19 — web-design-guidelines on the podcast UI

Fixed: the native `<audio>` in the plain article had no name (now `aria-label` = episode title); a non-breaking space between the number and "min"/"хв"; curly quotes in the episode description.
Checked, no finding: decorative SVG and cover images are `aria-hidden` or `alt=""`; the wheel and all buttons are keyboard operable (arrows, Enter, Escape, Space); focus rings come from the About iPod and the shared 3 px ring; the live region announces skip and speed; image sizes are set; the Listen link is an `<a>` with a 44 px target; no `transition: all`.
Deliberate: no `preconnect` to `media.notatki.dev`, so a page view never contacts the audio host before Play (spec FR).
Not done: Lighthouse (the browser tool was not available and a new tool is a dependency question for the owner), the real-playback run (T041), the guide timing (T053).
