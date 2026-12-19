# Notatki

Notatki is a community engineering blog: notes from everyone who builds software (engineers, designers, QA, engineering managers, mobile developers and more). A writing hub, not a template portfolio. Repo: `notatki`, public. Started and owned by one software engineer, who also builds the platform. Many authors write here (multi-author decision, 2026-12-10, feature 011).

## Guest authors
If someone asks to write, add or submit a post, use the `write-post` skill (`.claude/skills/write-post/SKILL.md`) and the contributor guide (`src/content/docs/contribute.en.md`). That flow replaces the spec-driven flow below for posts. Never push to `main` and never merge: the owner approves every post and validates the Ukrainian.

## Intention
1. Publish notes, guides and stories from real work by many authors (decisions, leadership, performance, accessibility, design, QA, hiring).
2. Make it easy for a new author to contribute: a bilingual contributor guide and a pull request.
3. Be useful to other people who build software.

The site is part of the proof: fast, accessible, carefully crafted, not a generic template.

## Decisions (interview, 2026-12-07)
- Site name: **Notatki**. Domain: **notatki.dev** (bought 2026-12-09, DNS on Cloudflare, DNS only, hosted on Vercel; the apex is canonical and `www` redirects to it). Keep the site URL in one config value (`src/config/site-url.ts`).
- **Bilingual from day one: English and Ukrainian.** Every post must exist in both languages before it is published. Localized metadata, canonical and hreflang are required. This replaces the earlier "i18n-ready only" idea.
- Hosting: **Vercel**, deploy on git push.
- Owner bio line (About page and the owner's author page): "Software engineer, Lisbon (remote-friendly)" (changed 2026-12-09; no years count). Availability: **not looking for a job**; the blog exists to share. Do not write "Open to roles".
- Public links: LinkedIn, GitHub, contact email. **Provided 2026-12-07** and set in `src/config/site.ts`. Never invent or change them without asking. No CV for now.
- First post topics: leadership and hiring, performance, accessibility, postmortems and decisions.
- Design: Mac OS X Aqua as the main look, with three approved iPod classic 7G screens (main menu, list, Now Playing) for pages to be designed. Approved screens, tokens and craft rules in `docs/design.md`; mock in `docs/design-reference/`. Replaced the earlier Hotline Miami pixel direction.

## Tech stack
- **Astro** (latest stable), TypeScript, content collections with typed frontmatter (Zod).
- **MDX** for posts. Interactivity: a small page-scoped script (custom element) first; a **React island** only when the script would exceed its budget or needs framework state (constitution v1.4.1). Zero JS by default.
- **Shiki** with transformers (line highlights, diffs, filename tabs); copy button on every code block. Theme built from the palette.
- Styling: plain CSS with custom properties. No UI framework. Tailwind only if asked.
- Search: Pagefind. Comments: Giscus behind a "Show comments" button.
- Extras: RSS, sitemap, view transitions, per-post OG images.
- Analytics: GA4 only, behind a consent banner (owner decision 2026-12-19). It is off unless `PUBLIC_GA_MEASUREMENT_ID` is set (Vercel, production). Code: `src/components/Analytics.astro`, `src/config/analytics.ts`. While the ID is empty the site has 0 trackers; once set, never claim "0 trackers" in copy. Fonts are self-hosted.
- Ask before adding dependencies beyond this list. Approved dev-only: `@types/node` (2026-12-07, types for scripts and tests). Approved 2026-12-09: `@shikijs/transformers` (code block line highlights, diffs, file-name tabs, feature 002; pinned to the Shiki version Astro uses), and for feature 005 `satori` and `@resvg/resvg-js` (build-time share cards).

## Visual direction
- Aqua-era shell (pinstripes, window chrome, glossy pills) plus the three approved iPod classic 7G screens; which page uses which is decided per page (`docs/design.md`). Homage only: no Apple logo, icons, wallpapers or Lucida Grande.
- Light theme is Aqua; dark theme is graphite Aqua with dark iPod screens (both approved, tokens in `docs/design.md`). Default follows `prefers-color-scheme`, with a persistent manual toggle.
- Gloss is budgeted (active pill, primary button, selected row, traffic lights, and the iPod hardware on the About and 404 pages, owner decision 2026-12-09); everything else is flat.
- Fonts: Open Sans (shell and articles), Source Sans 3 (iPod screens), JetBrains Mono (code and metadata). Weights 400, 600, 700; self-hosted; Cyrillic verified. Not Lucida Grande, SF or Myriad.
- Original art only. Covers in the iPod screens are typographic or drawn, never borrowed.
- The site must not look generated. Follow "Craft rules" in `docs/design.md`. A UI slice that breaks them is not done.
- Home reads like a README: the site name as H1, the tagline ("Notes from everyone who builds software" / "Нотатки тих, хто створює софт"), topics, authors and the latest posts.
- 65ch reading width, generous whitespace, high contrast.
- Avoid: parallax, particles, heavy hero animation, cluttered sidebars, fake controls.

## Pages (each in en and uk)
- `/` Home: intro, availability line, "Start here" (5 best posts), latest posts.
- `/posts`, `/guides`: lists with tag filtering (no heavy JS).
- `/podcast/`, `/podcast/[slug]` (feature 013): one iPod page with all episodes, one page per episode. Built only when a post has an episode; the Podcast tab follows Guides and hides with it.
- `/posts/[slug]`: sticky TOC on desktop, reading time, previous/next, comments.
- `/tags/[tag]`, `/authors`, `/authors/[id]`, `/topics/[id]`, `/contribute`, `/about` (the owner's page as builder of the platform; the iPod stays), optional `/now` and `/uses`.
- Ukrainian under `/uk/...` (final routing decided in the plan).

## Trust signals
- The owner's LinkedIn, GitHub and email are reachable in one click from every page (footer, kept by owner decision 2026-12-10). Each post shows its author, linked to the author page.
- "Start here" with 5 best posts and a one-line takeaway each.
- Footer line with real quality metrics (Lighthouse score, no trackers, built with Astro).

## Engineering requirements
- Lighthouse 95+ on every page type; no layout shift; AVIF/WebP images with width and height.
- WCAG AA: semantic HTML, visible focus, keyboard navigation, `prefers-reduced-motion`, skip link.
- Per-page SEO: title, description, canonical, hreflang, Open Graph, Twitter cards, JSON-LD `BlogPosting`.
- Command palette (Cmd+K), loaded lazily.
- CI (GitHub Actions): typecheck, build, Lighthouse CI, link check.
- Releases: **release-please** (GitHub Action, approved 2026-12-07) reads Conventional Commits, opens a release PR with the version bump and `CHANGELOG.md`, and tags on merge. It is set up in feature 006. A commit message check (commitlint) in CI needs a separate approval. Releases are markers only; Vercel still deploys on every push to `main`.

## Content
- Plain, direct English; real Ukrainian, not machine-pasted.
- Types: Notes (short), Guides (evergreen), Stories (postmortems).
- Every post starts with a 2-line summary and shows date, tags, reading time.
- Frontmatter: title, summary, date, updated?, tags, type (note|guide|story), draft, featured, author (required, an author id), topics (1 to 3 topic ids, the same list and order in en and uk; not needed for `life` posts), podcast? (owner only: `{ audio, duration, bytes }`, identical in both files; see `docs/podcast.md`). The language is part of the entry or path.
- Authors are content: `src/content/authors/<id>/index.{en,uk}.md`. Topics are content: `src/content/topics/<id>.{en,uk}.md`, an open list (a new file pair adds one, no code change). Both languages are required for every author and topic. The contributor guide is `src/content/docs/contribute.{en,uk}.md`.
- Decisions 2026-12-10: submission by pull request; the owner approves every post and author profile (merge rule of feature 006); guest text and code samples are published under CC BY 4.0 (wording confirmed by the owner, in the contributor guide); About stays the owner's page; the Life tab is hidden while no life post exists; the footer has the tagline, Tags, Contribute, the owner's contact links, one language link and one theme button, and "© 2026 Notatki" (replaced the "no trackers" line; the site still has no trackers).

## Spec-driven development (Spec Kit 1.2.5)
- Principles live in `.specify/memory/constitution.md`; read it and the active spec before planning or coding.
- Order: `/speckit-constitution`, `/speckit-specify`, `/speckit-clarify`, `/speckit-plan`, `/speckit-tasks`, `/speckit-analyze`, `/speckit-implement`, `/speckit-converge`. Do not skip review gates.
- Feature artifacts live in `specs/<NNN-feature>/`. No feature code without an approved spec and plan.
- One small slice at a time. After each slice: list changed files, run lint, typecheck, tests and build, report actual results, list gaps against the spec, then stop at the next review gate.
- Unknowns go into the spec as open questions; never invent URLs, metrics or personal facts.
- Planned features, in order: 001 site foundation (tokens, fonts, layout, en/uk routing), 002 post pipeline (MDX, Shiki, sample posts), 003 home, about and tags, 004 search and command palette, 005 comments, RSS, OG and SEO, 006 CI and Vercel deploy, 007 about as iPod (About page with a working click wheel; owner request 2026-12-09). Feature 003 then covers home and tags; the About page moves to 007.
- Status (2026-12-09): 001 and 007 are built. 002 is built (posts live as `src/content/posts/<slug>/index.{en,uk}.mdx`; rules in `src/lib/posts.ts`; lists at `/posts/`, `/guides/`, `/life/`; the three sample posts were deleted on 2026-12-09; the first real posts are the BFF series, parts 1 and 2, published in the repo on 2026-12-10 and not yet deployed; part 3 is not written); open gaps are in `specs/002-post-pipeline/review/quickstart-results.md`. Never publish posts unasked: the first real post must be good and valid (owner decision 2026-12-09).
- Feature 005 (SEO and sharing, `specs/005-seo-and-sharing/`) is built (2026-12-09): head tags, sitemap, robots, JSON-LD (`WebSite`, `Person`, `BlogPosting`), a generated 1200x630 share card per post (satori and resvg, original topic glyphs; a post `cover` replaces it), RSS at `/rss.xml` and `/uk/rss.xml`. Pure builders live in `src/lib/seo/`; `node scripts/check-seo.ts [dist]` checks a build; `scripts/with-sample-posts.sh` builds a scratch copy with draft posts published (it needs a post with `draft: true` to be useful; none exist now). The author name for structured data is "Arsen Saladikhanov" (`site.author`). Comments stay open (Giscus, decided later). Open gaps (external validators, Lighthouse performance, sitemap submission) are in `specs/005-seo-and-sharing/review/quickstart-results.md`.
- Feature 009 (tag pages, `specs/009-tag-pages/`) is built (2026-12-10): tags on a post are links; `/tags/` and `/uk/tags/` list every tag with its post count; `/tags/<tag>/` and `/uk/tags/<tag>/` list the posts of a tag (a tag has a page in a language only when a published post of that language uses it). Rules live in `src/lib/tags.ts`; a tag must be a-z, digits and hyphens or the build fails. `scripts/check-seo.ts` checks tag pages and allows one-language tag pages. Open gaps are in `specs/009-tag-pages/review/quickstart-results.md`. The home page stays in feature 003.

- Feature 011 (multi-author, `specs/011-multi-author/`) is built through phase 8 (2026-12-10), not deployed: authors and disciplines as content, bylines, `/authors/`, discipline filter and pages, identity rewrite, JSON-LD, RSS `dc:creator` and share card credit the post's author, contributor guide at `/contribute/`. Open: native review of the Ukrainian copy, Lighthouse, timing the guide (`specs/011-multi-author/review/quickstart-results.md`).
- Decision 2026-12-18 (owner request): topics replace disciplines. A visitor browses by subject (AI, Frontend), and a post has 1 to 3 topics. This replaces the 011 choice of one role-based discipline per post. The former `/disciplines/engineering/` and `/disciplines/qa/` addresses (both languages) forward to `/posts/` and `/topics/qa/`.
- Feature 012 (post topics, `specs/012-post-topics/`) is built (2026-12-18), not deployed: topics collection, `src/lib/topics.ts`, `/topics/<id>/` pages, topic row on lists and home, topic links on the post page, `articleSection` in JSON-LD, four redirect pages, `check-seo.ts` rules. Constitution 1.6.0. Open gaps in `specs/012-post-topics/review/quickstart-results.md`.

- Feature 013 (post podcast, `specs/013-post-podcast/`) is built (2026-12-19), not deployed, nothing committed: an English audio overview per post, played in its own click-wheel iPod at `/podcast/` and `/podcast/<slug>/` (both languages; the Ukrainian site plays the English audio and says "англійською"). Audio is on Cloudflare R2 at `https://media.notatki.dev` (not in the repo; local copies in the git-ignored `podcast-audio/`, played from there in the dev server). Speed (Select), skip (wheel: +30 s, -15 s) and resume (localStorage) are in v1. Owner decisions 2026-12-18: no transcript (constitution 1.7.0 exception to WCAG 1.2.1), no AI label and no NotebookLM mention, one album art for every episode (`src/assets/podcast-cover.png`, drawn by `scripts/make-podcast-cover.ts`). Rules in `src/lib/podcast.ts` and `src/scripts/ipod/podcast-rules.ts`; guide in `docs/podcast.md`. `scripts/check-podcast.ts [dist]` checks a build (it is in `npm run verify`); `scripts/with-sample-podcast.sh` builds a scratch copy with a sample episode. Open gaps: `specs/013-post-podcast/review/quickstart-results.md`.

## Skills and docs
- Project skills in `.claude/skills/`: the `speckit-*` set, `frontend-design`, `web-design-guidelines`.
- Before writing Astro code, look up the current API with the `astro-docs` MCP server (`.mcp.json`) instead of relying on memory.
- Plan UI before building it and use `frontend-design`. After building or changing UI, audit it with `web-design-guidelines` (a11y and UX).
- Copy conflict: `web-design-guidelines` asks for Title Case headings and buttons. Our copy is sentence case and bilingual (en/uk); ignore that rule.
- Cyrillic: any font must cover і, ї, є, ґ; check before adopting it.
- Send only documentation queries to `astro-docs`; never personal data.

## How to work
- Scaffold a minimal working version, then iterate; do not build everything at once.
- Order: (1) scaffold + tokens + layout + i18n routing, (2) post pipeline with Shiki and 3 sample posts, (3) home, about, tags, (4) search and palette, (5) comments, RSS, OG, SEO, (6) CI and deploy.
- Commits follow Conventional Commits. Report real command output; never claim a check passed if it was not run.
- Prefer boring, maintainable solutions; explain trade-offs briefly.
- Keep token use low: verify UI with scripts and numbers (overflow, contrast, tests). Look at a screenshot only for a new page type or a layout change, and never commit screenshots (owner decision 2026-12-10).
- Do not deploy or connect Vercel or a domain without my approval.

## Open questions
- Publishing posts without a code deploy: the site is static, so a new post needs a rebuild. Decide the editing flow (edit in the browser through Git, or another method) before feature 002 is planned.
- Whether to add a CV later.
- Accent colour (blue by default) and the final screen-to-look mapping.
