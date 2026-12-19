# Implementation Plan: Post podcast

**Branch**: `feat/013-post-podcast` | **Date**: 2026-12-18 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `specs/013-post-podcast/spec.md`

## Summary

A post can have one English audio overview, made by the owner with NotebookLM. The audio lives on Cloudflare R2 at `media.notatki.dev`. The post frontmatter holds the address, the duration and the size. There is no transcript and no AI label (owner decisions, 2026-12-18). A new podcast iPod at `/podcast/` lists every episode. Each episode has its own page at `/podcast/<slug>/`, which opens on Now Playing with a link to the post. The podcast iPod is a subclass of the About iPod element (`<podcast-player>`). It adds seek on the wheel, speed on Select, resume from `localStorage` and stop-at-end. A Podcast tab joins the main navigation, and posts with an episode get a flat "Listen · N min" link. The build fails on an incomplete episode. Details: [research.md](research.md).

## Technical Context

**Language/Version**: TypeScript 6.0, Astro 7.4, Node ≥ 22.23 (as in `package.json`)

**Primary Dependencies**: The existing ones only (Astro, MDX, Zod). No new package. Local owner tools, not project dependencies: `afconvert` and `afinfo` (built into macOS).

**Storage**: Audio on Cloudflare R2 at `https://media.notatki.dev`. Episode data in post frontmatter. The listener's position and speed in `localStorage`, browser only.

**Testing**: `node --test` (`tests/*.test.ts`), `astro check`, `scripts/check-seo.ts`, a new `scripts/check-podcast.ts`, Lighthouse.

**Target Platform**: Static site on Vercel. Current evergreen browsers, iOS Safari included.

**Project Type**: Static website (Astro).

**Performance Goals**: Lighthouse 95+ on the podcast, episode and post pages. CLS 0. No audio bytes before Play.

**Constraints**: Podcast page script ≤ 10.5 KB gzipped (About is 5.5 KB, measured 2026-12-18). No script added to post pages. WCAG AA except the documented 1.2.1 exception. "0 trackers".

**Scale/Scope**: 8 posts today. The list must work with any number of episodes (a scrolling list on the iPod, plain links in the article).

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principle | Status | Notes |
|-----------|--------|-------|
| I. Fast, accessible, zero JS by default | Pass, with a justified exception | Script only on podcast pages, inside the stated budget (10.5 KB). Post pages get a plain link. No transcript: WCAG 1.2.1 exception, justified in Complexity Tracking. Keyboard, live region, reduced motion, no layout shift (server-rendered start screen). |
| II. Bilingual | Pass, with a note | Both language pages exist for every podcast address, with localized metadata, canonical and hreflang. The audio is English only (owner decision). The rule "a post exists in both languages" is still met by the post. The Ukrainian pages say "англійською". |
| III. Honest content, 0 trackers | Pass | No AI label (owner decision 2026-12-18); the constitution does not require one. `localStorage` stays in the browser. The audio host is checked for `Set-Cookie` (quickstart §6). The host address `media.notatki.dev` is the owner's decision (2026-12-18). |
| IV. Crafted design | Pass | `docs/design.md` now allows the wheel and iPod hardware gloss on the podcast pages (owner decision 2026-12-18, FR-032). The pill is flat, so the gloss budget does not grow. UI is planned with `frontend-design` and audited with `web-design-guidelines`. |
| V. Minimal dependencies | Pass | No new package. `afconvert` is an owner tool outside the repo. Astro APIs are checked with `astro-docs` during implementation. |
| Engineering standards | Pass | Title, description, canonical, hreflang, OG, Twitter and JSON-LD (`PodcastEpisode`, `PodcastSeries`). Zod validates the new frontmatter. Conventional Commits. |
| Writing standard | Pass | Spec, plan and owner guide in STE style. |

Post-design re-check (after Phase 1): all pass. The design rule in IV was recorded on 2026-12-18.

## Project Structure

### Documentation (this feature)

```text
specs/013-post-podcast/
├── spec.md
├── plan.md              # this file
├── research.md          # R1–R13, open items for the owner
├── data-model.md
├── quickstart.md
├── contracts/
│   ├── files-and-addresses.md
│   └── dom-contract.md
├── checklists/requirements.md
└── tasks.md             # /speckit-tasks (not created here)
```

### Source Code (repository root)

```text
src/
├── content.config.ts                 # + optional `podcast` object on posts
├── config/site.ts                    # + podcast.audioHost (empty until the owner gives it)
├── assets/podcast-cover.png          # NEW (done): podcast album art, 3000 by 3000, original
├── i18n/
│   ├── routes.ts                     # + 'podcast' page key, episodePath(slug, locale)
│   └── ui.ts                         # + nav.podcast, podcast.* keys (en, uk)
├── lib/
│   ├── podcast.ts                    # NEW: validate V1–V4, list episodes, minutes, ISO duration
│   ├── posts.ts / posts-data.ts      # call podcast validation; expose the episode on Post
│   └── seo/jsonld.ts                 # + podcastEpisode(), podcastSeries()
├── components/
│   ├── SiteNav.astro                 # + Podcast tab after Guides, hidden with no episode
│   ├── PostPage.astro                # + ListenLink after Byline
│   ├── ListenLink.astro              # NEW: flat link "Listen · N min"
│   ├── PageHead.astro                # + optional og:audio
│   ├── ipod/
│   │   ├── PodcastIpod.astro         # NEW: iPod markup for <podcast-player>, start screen per page
│   │   └── PodcastArticle.astro      # NEW: episode list (links) + about text
│   └── pages/
│       ├── PodcastPage.astro         # NEW
│       └── EpisodePage.astro         # NEW: iPod + post link
├── pages/
│   ├── podcast/index.astro           # NEW
│   ├── podcast/[slug].astro          # NEW
│   └── uk/podcast/{index,[slug]}.astro  # NEW
├── scripts/ipod/
│   ├── element.ts                    # data-article, data-audio-section, protected hooks
│   ├── player.ts                     # clock(): h:mm:ss from 1 hour
│   ├── podcast.ts                    # NEW: nextSpeed, seek, resumeAt, store read/write
│   ├── podcast-element.ts            # NEW: PodcastPlayer extends IpodPlayer
│   └── podcast-index.ts              # NEW: defines <podcast-player>
├── styles/ipod.css                   # + speed label, list scroll for long lists
└── content/docs/contribute.{en,uk}.md   # + audio overview note for guest posts (FR-030)

docs/
├── design.md                         # owner decision: wheel on the podcast page
└── podcast.md                        # NEW: owner guide (generate, convert, upload, fill in)

scripts/
├── make-podcast-cover.ts             # NEW (done): draws the album art with resvg and the site fonts
├── check-seo.ts                      # + podcast and episode page rules
├── check-podcast.ts                  # NEW: pages, pill, nav, budget, no-episode case
└── with-sample-podcast.sh            # NEW: scratch build with a test host and tone

tests/
├── podcast.test.ts                   # NEW
├── ipod-podcast.test.ts              # NEW
├── ipod-player.test.ts               # clock() hours case
├── routes.test.ts                    # podcast key
└── seo-jsonld.test.ts                # PodcastEpisode, PodcastSeries
```

**Structure Decision**: The existing single Astro project. The podcast reuses the About iPod (`src/scripts/ipod`, `src/styles/ipod.css`) through a subclass, and follows the page pattern of About (a thin page in `src/pages`, the content in `src/components/pages`).

## Slices (order for /speckit-tasks)

1. **Data and rules**: frontmatter, config, `lib/podcast.ts`, tests. No UI. The build fails on bad episodes.
2. **Player engine**: `clock` hours, `podcast.ts` rules, base element hooks, `PodcastPlayer`. About regression check (feature 007 quickstart).
3. **Pages**: podcast and episode pages, article, routes, sitemap, JSON-LD, `check-seo` rules. Design rule recorded 2026-12-18.
4. **Entry points**: nav tab, Listen link on posts, `check-podcast.ts`.
5. **Owner flow**: `docs/podcast.md`, contributor guide note, `with-sample-podcast.sh`, quickstart run, Lighthouse.

## Complexity Tracking

| Choice | Why needed | Simpler alternative rejected because |
|--------|------------|--------------------------------------|
| No transcript (WCAG 1.2.1, level A, not met) | Owner decision 2026-12-18: transcribing and reviewing each 10–20 minute episode costs too much manual work. The episode page links to the post, the nearest text version, and every episode discusses one post | A transcript per episode was planned (Whisper plus review) and rejected by the owner for its effort. Revisit if an automatic transcript with no manual step becomes available |
| Base element gets `protected` hooks and two attributes | The subclass changes wheel, Select and end behaviour on Now Playing | Copying the input code (≈200 lines) creates two copies that drift; a mode flag ships podcast code to About |
