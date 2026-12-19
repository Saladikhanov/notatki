---
description: "Task list for feature 013: post podcast"
---

# Tasks: Post podcast

**Input**: Design documents from `specs/013-post-podcast/`

**Prerequisites**: [plan.md](./plan.md), [spec.md](./spec.md), [research.md](./research.md), [data-model.md](./data-model.md), [contracts/files-and-addresses.md](./contracts/files-and-addresses.md), [contracts/dom-contract.md](./contracts/dom-contract.md), [quickstart.md](./quickstart.md)

**Tests**: Included. The project keeps pure rules in testable modules, and the quickstart lists the tests. Tests sit in `tests/` and run with `npm test` (`node --test`). Write each test before the code it covers and see it fail.

**Name warning**: `src/lib/seo/topics.ts` is the share-card glyph picker from feature 005. Do not change it. The new rules live in `src/lib/podcast.ts`.

**About must not change**: The About and 404 iPods keep working with no visible or behaviour change. After every task that touches `src/scripts/ipod/`, `src/components/ipod/` or `src/styles/ipod.css`, run `npm test` (the `ipod-*.test.ts` files) and compare the About page HTML (T013).

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependency on an unfinished task)
- **[Story]**: The user story from spec.md (US1 to US5)

## Slices (plan)

- **Slice 1, data and rules**: Phase 1 and Phase 2. No UI. The build already fails on a bad episode.
- **Slice 2, player engine and pages**: Phase 3 (US1) and Phase 4 (US2).
- **Slice 3, speed, skip, resume**: Phase 5 (US3).
- **Slice 4, entry points**: Phase 6 (US4).
- **Slice 5, owner flow and checks**: Phase 7 (US5) and Phase 8.

After each slice: list the changed files, run `npm run verify`, report the real output, list gaps against the spec, and stop for owner review.

---

## Phase 1: Setup

- [X] T001 Look up the current Astro API with the `astro-docs` MCP server (documentation queries only): content collection `z.object` fields with `z.number().int().min(1)`, `getStaticPaths` with two locale folders, and dynamic custom element tags in `.astro` components. Record anything that differs from `specs/013-post-podcast/research.md` in that file.
- [X] T002 Run `npm run verify` on the working branch before any change. Record the result (expected: green) as the baseline in `specs/013-post-podcast/review/quickstart-results.md`. Create the `review/` folder.
- [X] T003 Amend the constitution through `/speckit-constitution` before any code (do not edit `.specify/memory/constitution.md` by hand). Add one documented exception to Principle I, next to the contrast exception: recorded audio episodes have no transcript (WCAG 1.2.1, owner decision 2026-12-18); the episode page links to its post as the nearest text version. Bump the version as the Governance section says (MINOR) and state the reason.
- [X] T004 Create the branch `feat/013-post-podcast` from the current state (the owner already works on feature branches; ask before switching if the working tree has changes) and record it in `specs/013-post-podcast/review/quickstart-results.md`.

---

## Phase 2: Foundational (blocks every story)

**Purpose**: Episode data, build rules, route keys, copy, and the time format. No UI yet.

**CRITICAL**: No user story work starts until this phase is complete and `npm test` and `npx astro check` pass.

- [X] T005 [P] Write `tests/podcast.test.ts` (fails first). Cases: V1 `podcast` in one language file only fails and names the post; V2 `audio`, `duration` or `bytes` differ between en and uk fails; V3 `audio` not starting with `site.podcast.audioHost` fails; V4 `duration` or `bytes` below 1 or not an integer fails; `episodeMinutes(845)` is 15 and `episodeMinutes(840)` is 14; `isoDuration(845)` is `PT14M5S` and `isoDuration(3735)` is `PT1H2M15S`; `episodesFor(posts, locale)` returns only published posts with an episode, newest `date` first, then slug.
- [X] T006 Add the `podcast` field to the `posts` schema in `src/content.config.ts`: an optional object `{ audio: z.string().url().startsWith('https://'), duration: z.number().int().min(1), bytes: z.number().int().min(1) }`. Comment: seconds for `duration`, bytes for `bytes`, rules in `src/lib/podcast.ts`.
- [X] T007 Add `podcast: { audioHost: 'https://media.notatki.dev' }` to `src/config/site.ts` (owner decision 2026-12-18; one config value, never repeated elsewhere). Add a comment that the bucket is bound to this host in Cloudflare.
- [X] T008 Create `src/lib/podcast.ts` (pure, no Astro imports). Export `Episode` (`audio`, `duration`, `bytes`), `validateEpisodes(entries, audioHost)` for V1 to V4 (each message names the post id and the field), `episodeMinutes(seconds)` (`Math.ceil(seconds / 60)`), `isoDuration(seconds)`, and `episodesFor(posts, locale)`. Constraints verbatim from the data model: `audio` is an `https://` URL that MUST start with `site.podcast.audioHost` and ends in `.m4a`; `duration` is an integer, seconds, 1 or more; `bytes` is an integer, 1 or more.
- [X] T009 Wire the rules into the post pipeline. In `src/lib/posts.ts`: add `podcast?: Episode | undefined` to `Post` and to the entry data type (`PostEntryLike`), call `validateEpisodes` from `validatePosts`, and copy `podcast` onto the post in `publishedPosts`. In `src/lib/posts-data.ts` pass `site.podcast.audioHost`. Keep `posts.ts` free of Astro imports. Run T005 until it passes.
- [X] T010 Add the `podcast` page key. In `src/i18n/routes.ts`: add `'podcast'` to `pageKeys` and `podcast: { en: '/podcast/', uk: '/uk/podcast/' }` to `routes`, and export `episodePath(slug, locale)` returning `/podcast/<slug>/` or `/uk/podcast/<slug>/` (as `postPath` does). Fix every compile error that `npx astro check` reports for the new key (for example `src/lib/page-types.ts`, `scripts/list-page-types.ts`). Extend `tests/routes.test.ts` and `tests/page-types.test.ts` for the new key.
- [X] T011 Add the UI copy keys from `contracts/files-and-addresses.md` to `src/i18n/ui.ts` in both languages: `nav.podcast`, `podcast.title`, `podcast.description` (needed by `pageMeta`), `podcast.lead`, `podcast.episodes`, `podcast.about`, `podcast.aboutText` (one or two sentences: audio overviews of posts, in English; no AI label and no NotebookLM, owner decision), `podcast.readPost`, `podcast.listen` (en `Listen · {n} min`, uk `Слухати · {n} хв, англійською`), `podcast.speed`, `podcast.unavailable`, `podcast.inEnglish` (uk `англійською`, en empty or omitted). Do not add the removed keys `podcast.ai` and `podcast.transcript`. Mark the Ukrainian lines `// uk: needs native review`. `tests/i18n.test.ts` must stay green.
- [X] T012 Change `clock()` in `src/scripts/ipod/player.ts` to return `h:mm:ss` from 3600 seconds (for example `1:02:15`). Below one hour the output does not change. `remaining()` uses it. Add the cases to `tests/ipod-player.test.ts`.

**Checkpoint**: `npm test` and `npx astro check` pass. Add `podcast` to one scratch post and see each build error from V1 to V4 name the post (quickstart section 2). Undo the scratch change.

---

## Phase 3: User Story 1 - Listen on the podcast iPod (Priority: P1)

**Goal**: `/podcast/` and `/uk/podcast/` show an iPod with an episode list and Now Playing. Sound starts only after a press.

**Independent Test**: With one episode, open `/podcast/`, select it, press Play, pause, play. Times and progress are right. No audio request before Play.

- [X] T013 [US1] Before changing any iPod file, save the built About page HTML as the baseline: run `npm run build`, then copy `dist/about/index.html` and `dist/uk/about/index.html` to the scratchpad folder. The files must stay identical after T014 and T015 (except hashed asset names).
- [X] T014 [US1] Plan the UI with the `frontend-design` skill before building: the podcast menu, the episode list rows (title, length, "англійською" on uk), Now Playing (cover, title, author, times, speed label in the header right slot), and the cover: one podcast album art for every episode, `src/assets/podcast-cover.png` (already drawn by `scripts/make-podcast-cover.ts`, owner request 2026-12-18; check it at 96 px and 700 px). Write the decisions in `specs/013-post-podcast/research.md` as R16 (done). No gloss beyond the iPod hardware.
- [X] T015 [US1] Make the base element reusable in `src/scripts/ipod/element.ts` with no change to About output: read the article from `this.dataset.article` (default `.about__article`), the audio section id from `this.dataset.audioSection` (default `music`, replacing the hard-coded `'music'`), and change `private` to `protected` on `move`, `open`, `advance`, `sync`, `paintTime`, `render`, `tracks` and the player state fields the subclass needs. Add a `protected` hook `durationOf(item)` that returns `audio.duration` by default, and a `protected` hook `opensPaused()` that returns `false` by default: `apply` calls `P.select` (which starts playback) only when it is `false`. About output must not change. Run `npm test`.
- [X] T015a [US1] Prepare the cover for the page: in `PodcastPage.astro` and `EpisodePage.astro` call `getImage({ src: podcastCover, width: 700, height: 700, format: 'webp' })` on `src/assets/podcast-cover.png` and pass the URL as `coverUrl` to `PodcastIpod.astro`. `IpodMarkup.astro` shows it in the menu preview of the Episodes row (as the Music cover today) and `data-cover-url` feeds Now Playing. Width and height are explicit (no layout shift). Add an `alt` text rule: the image is decorative inside the iPod (`alt=""`).
- [X] T016 [US1] Extract the iPod markup of `src/components/ipod/IpodPlayer.astro` into `src/components/ipod/IpodMarkup.astro` with a `tag` prop (`'ipod-player' | 'podcast-player'`) and an `audioSection` prop. `IpodPlayer.astro` keeps its props, passes `tag="ipod-player"`, and keeps its own script import. Rebuild and compare `dist/about/index.html` with the T013 baseline: only hashed asset names may differ.
- [X] T017 [US1] Create `src/scripts/ipod/podcast-element.ts` with `PodcastPlayer extends IpodPlayer`. Tracks come from `[data-item][data-audio]` in the `episodes` section. Read each item's `data-duration` and show elapsed and remaining time from it before any audio loads. Override `opensPaused()` to return `true`: selecting an episode opens Now Playing paused, and only Play starts the sound (owner decision 2026-12-18, FR-014). Use `openEpisode()` from T036: a different episode stops the current one and shows the new one at its start (or saved position); the same episode keeps its state. Create no `Audio` object until Play. On `ended`: stop at the end and do not move to the next episode. On an audio error: show `data-audio-error` text and the link to the post.
- [X] T018 [US1] Create `src/scripts/ipod/podcast-index.ts` defining `podcast-player` (as `index.ts` does for `ipod-player`). Only `PodcastIpod.astro` imports it, so the About and 404 pages never load it.
- [X] T019 [P] [US1] Create `src/components/ipod/PodcastIpod.astro`: it renders `IpodMarkup` with `tag="podcast-player"`, `audioSection="episodes"` and the `data-article=".podcast__article"` attribute, builds the menu rows (Episodes, About this podcast) and imports `podcast-index.ts` in its own `<script>`. Props: `locale`, `episodes`, `startIndex?`.
- [X] T020 [P] [US1] Create `src/components/ipod/PodcastArticle.astro`: the article the iPod reads and the page without JavaScript (contract: `contracts/dom-contract.md`). Section `episodes` has one `article[data-item][data-audio][data-duration][data-slug]` per episode, with an `h3` link to the episode page (FR-010b), the author name and the length (`podcast.listen` minutes; on uk `англійською`), and no per-item cover (the cover is the same for every episode). Section `about-podcast` has the `podcast.aboutText` copy.
- [X] T021 [US1] Create `src/components/pages/PodcastPage.astro` (H1, lead, `PodcastIpod`, the article with `id="plain"`; same layout as `AboutPage.astro`; import `../../styles/ipod.css`) and one rest route per language, `src/pages/podcast/[...slug].astro` and `src/pages/uk/podcast/[...slug].astro` (research R15). `getStaticPaths()` returns `{ params: { slug: undefined } }` for the list page (`<Base wide ... pageKey="podcast">` with `pageMeta('podcast', locale)`) and, from T030, one entry per episode; it returns `[]` when `episodesFor(...)` is empty, so no podcast page is built without an episode (FR-007).
- [X] T022 [US1] Add podcast-only rules to `src/styles/ipod.css` (flat, no new gloss): the header right slot shows `n/total`, a long episode list scrolls on the iPod screen with the existing scroll bar, and the unavailable message. Respect `prefers-reduced-motion` and both themes. Check with a scratch list of 30 episodes that the list scrolls and the position shows (FR-010a).
- [X] T023 [US1] Add `podcastSeries()` to `src/lib/seo/jsonld.ts` (schema.org `PodcastSeries`: `name`, `url`, `inLanguage: "en"`, `description`, `image` with the absolute URL of the podcast cover) and cover it in `tests/seo-jsonld.test.ts`. Pass it as `jsonLd` on the podcast pages.
- [X] T024 [US1] Add the podcast list pages to the sitemap in `src/pages/sitemap.xml.ts` (the static route loop already skips the `podcast` key since slice 1, because the page is built only when an episode exists). List `/podcast/` and `/uk/podcast/` with the en and uk alternates only when `episodesFor(...)` is not empty. Extend `tests/seo-sitemap.test.ts`.
- [X] T025 [US1] Run `scripts/with-sample-podcast.sh` if it exists (it is created in T050); until then, add a scratch `podcast` field to one post with a real or test audio file on a local server. Run the quickstart sections 4 and 5 for `/podcast/`: no audio request on load, select, play, pause, next, previous, keyboard only, JS off. Record the results in `review/quickstart-results.md`. Undo the scratch change.

**Checkpoint**: The podcast page works in both languages and both themes. About HTML is unchanged.

---

## Phase 4: User Story 2 - One page per episode (Priority: P1)

**Goal**: `/podcast/<slug>/` and `/uk/podcast/<slug>/` open the iPod on Now Playing with that episode, paused, with their own metadata.

**Independent Test**: Open one episode page. Now Playing shows that episode, silent at 0:00. The head has title, description, canonical, hreflang, share card, `og:audio` and `PodcastEpisode` data.

- [X] T026 [P] [US2] Add tests for `podcastEpisode()` to `tests/seo-jsonld.test.ts` (fails first): `@type` `PodcastEpisode`, `name`, `url`, `datePublished`, `inLanguage` `en`, `author` Person, `partOfSeries` (`PodcastSeries`, `/podcast/`), `associatedMedia` as `AudioObject` with `contentUrl`, `encodingFormat` `audio/mp4`, `duration` from `isoDuration`, `contentSize`, and `isBasedOn` (the post URL).
- [X] T027 [US2] Add `podcastEpisode()` to `src/lib/seo/jsonld.ts` (research R11). Pass `episode` data from the post, the author name from the post's language.
- [X] T028 [P] [US2] Add an optional `audio?: { url: string; type: string }` prop to `src/components/PageHead.astro` that writes `og:audio` and `og:audio:type` when set. Pages without it print no new tag.
- [X] T029 [US2] Create `src/components/pages/EpisodePage.astro`: H1 (the post title), the author, the post summary, `PodcastIpod` started on Now Playing (`startIndex`), the article, and a visible link to the post in the same language (`podcast.readPost`, FR-022). Use the share image the same way `PostPage.astro` does (the post card from `/og/<slug>.png`, or the post `cover`).
- [X] T030 [US2] Extend the rest routes `src/pages/podcast/[...slug].astro` and `src/pages/uk/podcast/[...slug].astro` from T021: add one `getStaticPaths` entry per episode from `episodesFor(await getPosts(), locale)` (`params: { slug }`, `props: { episode }`), rendered by `EpisodePage.astro`. Pass `paths={{ en: episodePath(slug,'en'), uk: episodePath(slug,'uk') }}` for canonical and hreflang (as the post pages do), `ogType="article"`, `audio`, `published`, and `jsonLd` with `podcastEpisode()`. Title and description come from the post in that language (FR-020).
- [X] T031 [US2] Add the start state to `PodcastPlayer` (`contracts/dom-contract.md`): when `data-episode` is set, start on `playing` with the stack `menu → list`, paused, at 0:00 (resume is added in T041). Server-render the Now Playing screen in `PodcastIpod.astro` for that case, so the first paint has no layout shift. Menu goes back to the episode list.
- [X] T032 [US2] Add the episode pages to the sitemap with en and uk alternates, in `src/pages/sitemap.xml.ts` and `tests/seo-sitemap.test.ts`.
- [X] T033 [US2] Extend `scripts/check-seo.ts` for the podcast pages and episode pages: title, description, canonical, hreflang pair with x-default, Open Graph and Twitter tags, `og:audio`, JSON-LD `PodcastEpisode` with `associatedMedia.contentUrl`, `PodcastSeries` on the list page, a link to the post on each episode page, and sitemap entries. Keep the existing rules for other pages.
- [X] T034 [US2] Run the quickstart sections 3 and 5 for one episode page in both languages. Record the results in `review/quickstart-results.md`.

**Checkpoint**: An episode can be shared by link. `npm run verify` is green.

---

## Phase 5: User Story 3 - Speed, skip and resume (Priority: P2)

**Goal**: Select changes speed, the wheel skips 30 s forward or 15 s back, and the position and speed come back on the next visit.

**Independent Test**: Play an episode, change speed, skip both ways, reload the episode page. The position and speed are kept.

- [X] T035 [P] [US3] Write `tests/ipod-podcast.test.ts` (fails first): `nextSpeed` cycles 1, 1.25, 1.5, 2, 1 and maps an unknown value to 1; `seek(elapsed, by, duration)` gives +30 per step forward and −15 per step back and clamps to `[0, duration]`; `resumeAt(saved, duration)` returns `saved` only when `0 < saved < duration − 10`, else 0; `readStore` returns `{ speed: 1, positions: {} }` for missing, invalid or wrong-shape data; `writeStore` swallows a storage error; `savePosition` deletes the entry when 10 seconds or fewer are left; `keyAction(key)` maps ArrowRight and ArrowDown to +1, ArrowLeft and ArrowUp to −1, Enter to `select` and Space to `toggle`; `openEpisode(player, index, count)` returns a paused player at 0 for a different episode and the same player (playing or paused) for the current one.
- [X] T036 [US3] Extend `src/scripts/ipod/podcast-rules.ts` (pure, no DOM except an injected `Storage`): `SPEEDS`, `nextSpeed`, `seek`, `resumeAt`, `readStore`, `writeStore`, `savePosition`, `openEpisode`, with the key `notatki.podcast.v1` and the shape `{ speed, positions: { <slug>: seconds } }` (data model).
- [X] T037 [US3] In `PodcastPlayer`: on the `playing` screen, one wheel step or arrow key calls `seek` (clockwise or Right/Down +30 s, counterclockwise or Left/Up −15 s) and announces the new time in the live region; Select and Enter call `nextSpeed`, set `audio.playbackRate`, set `audio.preservesPitch = true`, show `podcast.speed` in the header right slot, and announce it. Override `move` and `open` only for the `playing` screen. Also map the Space key on the focused wheel to play/pause (`toggle()`, FR-013, SC-002; the base element maps only Enter there). Add the key mapping as a pure function in `src/scripts/ipod/podcast.ts` and test it in T035.
- [X] T038 [US3] In `PodcastPlayer`: read the store on connect (speed applies to every episode, FR-012c). Save the position on pause, every 5 seconds while playing, and on `pagehide`. Delete the position on `ended`. On load use `resumeAt` for the start position of the selected episode, and show it in Now Playing before any audio loads. When storage is blocked, play with no resume and show no message (edge case).
- [X] T039 [US3] Make Previous use the resumed position by the User Story 1 rule (more than 3 s restarts, else the previous episode). Check it in `tests/ipod-podcast.test.ts` through the pure `previous()` in `player.ts`.
- [X] T040 [US3] Add the speed label styles for the header right slot to `src/styles/ipod.css` (flat, JetBrains Mono for times, as the Now Playing times).
- [ ] T041 [US3] Run the quickstart section 5 steps 3, 4 and 5 (skip, speed, resume, keyboard) in a real browser. Record the results in `review/quickstart-results.md`. Check the podcast script size is at most 10.5 KB gzipped (SC budget, FR-033) with `gzip -c dist/_astro/<file>.js | wc -c`.

**Checkpoint**: All wheel and keyboard controls work; resume keeps position and speed.

---

## Phase 6: User Story 4 - Find the episode from the post (Priority: P2)

**Goal**: A Podcast tab in the main navigation, and a "Listen · N min" link on posts with an episode. No script on post pages.

**Independent Test**: A post with an episode shows the link with the right minutes. A post without one shows nothing. The nav has the tab after Guides, hidden when no episode exists.

- [X] T042 [P] [US4] Create `src/components/ListenLink.astro`: a flat link (no gloss, no gradient) with `podcast.listen` minutes (`episodeMinutes`), pointing to `episodePath(slug, locale)`. On uk the text says `англійською`. No script, no `<audio>`.
- [X] T043 [US4] Insert `ListenLink` after the `Byline` in `src/components/PostPage.astro`, only when `post.podcast` exists (FR-025, FR-026, FR-027). Add its CSS to the stylesheet `PostPage.astro` already uses, with visible focus and AA contrast in both themes (`node scripts/check-contrast.ts`).
- [X] T044 [US4] Add the `podcast` tab to `src/components/SiteNav.astro` after `guides`, shown only when `episodesFor(await getPosts(), locale)` is not empty (the same pattern as the Life tab). Mark it `aria-current="page"` on the podcast and episode pages (the episode pages use `pageKey="podcast"`). Check the nav at 320 px width: the pills must not overflow; fix the nav CSS if they do.
- [X] T045 [US4] Confirm the post page loads no new script: compare the `<script>` tags of a post page with and without an episode (SC-006).
- [X] T046 [US4] Run the quickstart section 4 for the pill and the tab with one scratch episode and with none. Record the results in `review/quickstart-results.md`.

**Checkpoint**: A reader reaches the episode from any page in 2 clicks (SC-001).

---

## Phase 7: User Story 5 - Add an episode (Priority: P2)

**Goal**: The owner adds an episode with no code change, from a written guide.

**Independent Test**: Follow `docs/podcast.md` with a test file. The build passes with complete details and fails with a missing one.

- [X] T047 [US5] Write `docs/podcast.md` in STE style: generate the overview in NotebookLM, export it, convert it with `afconvert -f m4af -d aac -c 1 -b 64000 in.wav out.m4a`, embed `src/assets/podcast-cover.png` in the file (an owner tool such as `brew install atomicparsley`, then `AtomicParsley out.m4a --artwork src/assets/podcast-cover.png --overWrite`; not a project dependency, ask before installing), read the duration with `afinfo` and the size with `stat -f%z`, upload to the R2 bucket as `<slug>.m4a` (a replaced file gets a new name), fill `podcast:` in both post files with identical values, and run `npm run verify`. Keep the original and the converted files in the local folder `podcast-audio/` (ignored by git; `.gitignore` also blocks `.m4a`, `.mp3` and `.wav` under `src/content/posts/`). Warn before the steps: never put the audio in the repo, and check that the host sends no `Set-Cookie` header (`curl -sI`, quickstart section 6).
- [X] T048 [P] [US5] Add the guest post note to `src/content/docs/contribute.en.md` and `contribute.uk.md` (FR-030): the owner may add an audio overview to a post, and asks the author first. Keep the headings and the schema field list the guide test needs. Update `tests/contribute-guide.test.ts` if it lists topics of the guide. Mark the Ukrainian lines for native review.
- [X] T049 [P] [US5] Update the `write-post` skill (`.claude/skills/write-post/SKILL.md`) to say that guest authors do not add `podcast` fields: only the owner adds an episode.
- [X] T050 [US5] Create `scripts/with-sample-podcast.sh`, modelled on `scripts/with-sample-posts.sh`: it builds a scratch copy where one post has a `podcast` field and a short test tone is served from the scratch `public/` folder, and the audio host check is relaxed in that copy only. It never changes the real repository files.
- [X] T051 [US5] Create `scripts/check-podcast.ts [dist]` (Node, no new dependency) for quickstart section 4: the podcast and episode pages exist in both languages for each episode; each episode page links to its post; each post with an episode has the link with the right minutes; posts without one have none; the nav has the tab after Guides on every page and `aria-current` on podcast pages; post pages load the same scripts as before; the podcast script is at most 10.5 KB gzipped; with no episode there are no podcast pages and no tab. Exit with a clear message per failure.
- [X] T052 [US5] Add `node scripts/check-podcast.ts` to the `verify` script in `package.json` (after `check-seo.ts`) and a `check:podcast` script. With no episode in the repo, the check passes by verifying that no podcast pages and no tab exist.
- [ ] T053 [US5] Follow `docs/podcast.md` once with a short test file and time it (target: under 15 minutes after the audio file exists, SC-007). Record the time and any unclear step in `review/quickstart-results.md`, and fix the guide.

**Checkpoint**: An incomplete or mismatched episode fails the build; a complete one appears everywhere.

---

## Phase 8: Polish and cross-cutting

- [X] T054 Audit the new UI with the `web-design-guidelines` skill (accessibility and UX) on the podcast page, one episode page and a post with the link. Ignore its Title Case rule (sentence case, bilingual). Fix real findings and record the rest.
- [X] T055 Run `npm run verify` and report the real output. Record each quickstart section result in `review/quickstart-results.md`: what passed, what was not run, and the open gaps (Lighthouse on both languages, the R2 `Set-Cookie` check, native review of the Ukrainian copy).
- [ ] T056 Run Lighthouse on `/podcast/`, one episode page and one post with the link, in both languages (quickstart section 7). Target 95+ in each category and CLS 0. Record the scores; do not claim a score that was not measured.
- [X] T057 Update `CLAUDE.md`: add feature 013 to the status list (built, not deployed, no transcript and no AI label by owner decision), add `podcast` frontmatter and `/podcast/` pages to the Pages and Content sections, and add the Podcast tab to the navigation. Update `docs/design.md` if the build needs any new rule beyond the 2026-12-18 decision.
- [X] T058 Mention `scripts/with-sample-podcast.sh` and `scripts/check-podcast.ts` in `CLAUDE.md` next to `scripts/with-sample-posts.sh` and `scripts/check-seo.ts`.
- [ ] T059 Final review gate: list the changed files, confirm About and 404 are unchanged (T013 baseline), confirm `src/lib/seo/topics.ts` is untouched, and stop for owner review. Do not deploy and do not connect the R2 bucket without the owner's approval.

---

## Dependencies and order

- Phase 1 first. T003 (constitution) comes before any code.
- Phase 2 blocks every story. Inside it: T005 before T008 and T009; T006 before T009; T010 before T011 and every page.
- US1 (Phase 3) needs Phase 2. T013 before T015 and T016. T014 before T019 to T022. T015 and T016 before T017 to T020.
- US2 (Phase 4) needs US1 (the same iPod components). T026 before T027.
- US3 (Phase 5) needs US1 and the start state of T031 for resume.
- US4 (Phase 6) needs Phase 2 only for the link and tab logic, but its target pages come from US2, so build it after US2.
- US5 (Phase 7): T047, T048, T049 can start any time after Phase 2. T050 should come before T025 and T034 if you want a repeatable scratch build; otherwise use the manual scratch field described there. T051 and T052 come after US4.
- Phase 8 last.

## Parallel examples

- Phase 2: T005 in parallel with T006 and T007.
- US1: T019 and T020 in parallel (different files); T026 and T028 in parallel; T035 in parallel with T042.
- US5: T048 and T049 in parallel with T047.

## Implementation strategy

- **MVP**: Phase 1, Phase 2, US1 and US2. A visitor can open a podcast page and an episode link and play it. Stop here for a first owner review.
- **Then**: US3 (speed, skip, resume), US4 (pill and tab), US5 (guide and checks), Phase 8.
- Nothing deploys without the owner's approval. The owner connects the R2 bucket to `media.notatki.dev` before the first real episode.
