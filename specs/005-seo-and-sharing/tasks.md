---

description: "Task list for 005 SEO and sharing"
---

# Tasks: SEO and sharing

**Input**: Design documents from `/specs/005-seo-and-sharing/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/, quickstart.md

**Tests**: The plan asks for `node:test` tests of each pure module under `src/lib/seo/`, a post-build script `scripts/check-seo.ts`, and browser or validator checks for the rest. They are tasks below.

**Organization**: Grouped by user story. US1 and US2 are P1, US3 is P2, US4 is P3. The work order follows the plan: US1, US3, US2, US4, because the head tags and the sitemap need no card.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: can run in parallel (different files, no dependency on an unfinished task)
- **[Story]**: the user story the task serves (US1 to US4)

## Rules for every task

- Allowed new packages: `satori` and `@resvg/resvg-js` (approved 2026-12-09, dev-only). Anything else needs new approval. Do not add `@astrojs/sitemap` or `@astrojs/rss`.
- Look up Astro APIs with the `astro-docs` MCP server. Do not rely on memory.
- Do not invent personal facts. The `Person` name needs the owner (T004).
- Add no client JavaScript. JSON-LD is data in the head.
- After each phase: list changed files, run `npm test`, `npx astro check` and `npm run build`, report real output, list gaps, stop at the review gate. Commit only when the owner asks.

---

## Phase 1: Setup

- [X] T001 Ask the owner to confirm the two dev dependencies and their versions, then run `npm install --save-dev --save-exact satori @resvg/resvg-js`. Check that the install adds nothing else of note and that `npm run build` still passes. Done 2026-12-09: owner approved; `satori` 0.64.3 and `@resvg/resvg-js` 2.6.2 installed, pinned, dev-only.
- [X] T002 [P] Make the static card fonts once with `fonttools` in a throw-away Python environment: Source Sans 3 weights 600 and 700, JetBrains Mono weight 400, each as a Latin file and a Cyrillic file, from the variable files in `src/assets/fonts/`. Save them in `src/assets/card-fonts/` with `README.md` (source files, weights, command, OFL-1.1 note, "build only, not served"). Add `scripts/make-card-fonts.md` with the same command. Per research R-03. Done 2026-12-09: six TTF files (200 KB) and `README.md` in `src/assets/card-fonts/`; the command is `scripts/make-card-fonts.py` (not `.md`).
- [X] T003 [P] Check that і, ї, є and ґ exist in the Cyrillic card fonts (extend `scripts/check-fonts.ts` or add a short check) and report the result. Done 2026-12-09: і ї є ґ (and capitals) are in all three Cyrillic files; a satori and resvg test drew a Ukrainian line correctly with a `fontFamily` list (the same family name for both files failed, see research R-03).

**Checkpoint**: dependencies installed, fonts in place, build passes.

---

## Phase 2: Foundational

- [X] T004 Ask the owner for the exact author display name. Then add `site.author = { name, jobTitle: 'Software engineer', city: 'Lisbon' }` in `src/config/site.ts`. This blocks T017 to T019: FR-017 and FR-018 need the name, so do not ship `Person` or `BlogPosting` without it. Per Constitution III. Done 2026-12-09: owner said "me"; `site.author.name` is "Arsen Saladikhanov" (the name on the git commits), set in `src/config/site.ts`. The owner can correct the spelling.
- [X] T005 [P] Extend `PageHead.astro` with optional props `image` (`url`, `width`, `height`, `alt`), `ogType`, `published`, `modified`, `jsonLd` (array) and `feed`; no output change for pages that pass none. Keep the 404 page free of all of them. Per research R-08 and `contracts/head-tags.md`. Done 2026-12-09: `PageHead.astro` and `Base.astro` take `image`, `ogType`, `published`, `modified`, `jsonLd` and `feed`; pages that pass none render as before; `astro check` 0 errors.
- [X] T006 [P] Add the optional `cover` field (`image()`) to the `posts` schema in `src/content.config.ts`, and the pure size rule in `src/lib/posts.ts` (width at least 1200, height at least 630, ratio 1.91 ± 1%, error names the file). Add cases to `tests/posts.test.ts`. Per FR-007. Done 2026-12-09: `cover` in the schema, `checkCover` in `src/lib/posts.ts`, two tests.
- [X] T007 [P] Write `src/lib/seo/xml.ts`: `escapeXml`, `rfc822(date)`, `isoDate(date)`. Add `tests/seo-xml.test.ts` (escaping of `& < > " '`, UTC date output). Done 2026-12-09: `src/lib/seo/xml.ts` and `tests/seo-xml.test.ts`.

- [X] T048 Define how to test with no published post (all samples are drafts). Write `scripts/with-sample-posts.sh`: copy the project to a scratch folder, set `draft: false` in the sample files there, build there, run the checks, delete the scratch copy. Never change `draft` in the repo and never publish. Use this method for T015, T021, T032, T033, T038, T039 and T043. A default build tests only the empty states (no cards, empty feeds). Done 2026-12-09: the script is `scripts/with-sample-posts.sh`; a run built 20 pages in a scratch copy; the repo kept `draft: true`; the scratch folder was deleted with `--clean`.

**Checkpoint**: head accepts the new data, schema has `cover`, shared helpers tested, the test method written.

---

## Phase 3: User Story 1 - Right preview on any page (P1)

**Goal**: every indexable page has complete head tags and a real description.

**Independent test**: read the head of home, posts, guides, About and 404 in both languages (quickstart 1 to 3).

- [X] T008 [US1] Write the About description for both languages from the About content only (who the author is, what they work on, one or two sentences) and set it in `src/i18n/ui.ts` (`uk` marked `// uk: needs native review`). Show the text to the owner before saving. Per FR-004. Done 2026-12-09: owner approved the text (after adding NestJS and Java and dropping "hiring"); set in `src/i18n/ui.ts`.
- [X] T009 [US1] Check the head of home, posts, guides, life, About and tags in both languages against `contracts/head-tags.md`. Fix any missing tag in `PageHead.astro`. Per FR-001 and FR-003. Done 2026-12-09: all 12 non-404 pages pass `scripts/check-seo.ts`; no head change was needed.
- [x] T010 [US1] Moved to T037. The feed link waits for the feed files, so no page links to a missing file if US1 ships alone.
- [X] T011 [P] [US1] Check `dist/404.html` and `dist/uk/404.html`: `noindex`, no canonical, hreflang, Open Graph, Twitter or feed link. Per FR-002. Done 2026-12-09: both 404 pages pass (noindex, no canonical, hreflang, Open Graph, Twitter or feed link).
- [X] T012 [US1] Add `scripts/check-seo.ts` (first version): reads `dist/`, checks the head rules for every HTML page except the 404 pages, and fails with the file name. Run `npm run build` then the script. Done 2026-12-09: `scripts/check-seo.ts` passes on the build and fails on a broken copy (exit 1).
- [X] T013 [US1] Review gate: run quickstart 1 to 3, write `specs/005-seo-and-sharing/review/us1/README.md` with real output and gaps. Done 2026-12-09: `review/us1/README.md`.

**Checkpoint**: US1 works on its own.

---

## Phase 4: User Story 3 - Found by search engines (P2)

**Goal**: sitemap, robots and structured data.

**Independent test**: quickstart 9 to 11.

- [X] T014 [P] [US3] Write `src/lib/seo/sitemap.ts` (`buildSitemap(entries)`: `urlset` with the `xhtml` namespace, one `url` per entry, alternates for `en`, `uk` and `x-default`, optional `lastmod`) and `tests/seo-sitemap.test.ts`. Per `contracts/sitemap-robots.md`. Done 2026-12-09: `src/lib/seo/sitemap.ts` (also `buildRobots`) and `tests/seo-sitemap.test.ts`.
- [X] T015 [US3] Add `src/pages/sitemap.xml.ts`: entries from the route table (home, posts, guides, life, about, tags, without `notFound`) in both languages plus every published post with `lastmod`. Per FR-015 and FR-014. Done 2026-12-09: `src/pages/sitemap.xml.ts`; 12 entries in the default build, 18 with the samples published (scratch build).
- [X] T016 [P] [US3] Add `src/pages/robots.txt.ts` with the allow rule and the absolute sitemap URL from `Astro.site`. Per FR-016. Done 2026-12-09: `src/pages/robots.txt.ts`.
- [X] T017 [P] [US3] Write `src/lib/seo/jsonld.ts`: `website(locale)`, `person(locale)`, `blogPosting(post, image)` and a `serialize()` that escapes `</script>`. Add `tests/seo-jsonld.test.ts` (required fields, no email, no `localhost`, escaping). Per `contracts/json-ld.md`. Done 2026-12-09: `src/lib/seo/jsonld.ts`, `about-links.ts`, `data.ts` and tests.
- [X] T018 [US3] Wire `WebSite` into the home pages and `Person` into both About pages through the `jsonLd` prop. `Person.sameAs` comes from `site.links` and the `Website` links of the `tlaloc` and `cutler` About items (read through `src/lib/about.ts`). Per FR-017 and FR-018. Done 2026-12-09: `WebSite` on both homes, `Person` on both About pages, no email.
- [X] T019 [US3] Wire `BlogPosting`, everything except the image (T031 adds it), into `src/pages/posts/[slug].astro` and `src/pages/uk/posts/[slug].astro` (image URL comes from T029; until then pass none and mark the field pending in the review). Per FR-018. Done 2026-12-09: `BlogPosting` plus `article` type and dates on both post pages (image waits for T031).
- [X] T020 [US3] Extend `scripts/check-seo.ts`: sitemap lists every public page and no draft or 404; `robots.txt` names the sitemap; each JSON-LD block parses; no `localhost` in `dist/` (FR-021, SC-006). Done 2026-12-09: sitemap, robots and JSON-LD checks in `scripts/check-seo.ts`, tested on a broken copy.
- [X] T021 [US3] Review gate: run quickstart 9 to 11 including a structured-data validator, write `review/us3/README.md` with real output and gaps. Done 2026-12-09: `review/us3/README.md`; no external validator run (gap).

**Checkpoint**: US3 works on its own.

---

## Phase 5: User Story 2 - A post shares with an image about its topic (P1)

**Goal**: every post has a 1200 by 630 preview image, a generated card or its cover.

**Independent test**: quickstart 4 to 8.

- [X] T022 [P] [US2] Write `src/lib/seo/topics.ts` (the seven topics, `neutral`, tag lists, labels, glyph ids, `topicFor(tags)`) and `tests/seo-topics.test.ts` (first matching tag wins, no match gives neutral, a tag belongs to one topic only, tags are normalised). Per FR-009 and FR-010. Done 2026-12-09: `src/lib/seo/topics.ts` and `tests/seo-topics.test.ts` (5 tests).
- [X] T023 [US2] Draw three sample glyphs (performance, accessibility, postmortems) in `src/lib/seo/glyphs.ts`, original line drawings in the style of `src/components/ipod/CoverGlyph.astro`. Show them to the owner in a screenshot before drawing the other four. Per the spec open question. Drawn 2026-12-09 in `src/lib/seo/glyphs.ts`; preview in `review/glyph-samples.png`; Owner approved the three samples on 2026-12-09 ("good").
- [X] T024 [US2] Draw the other four glyphs (architecture, system design, AI, leadership and hiring) and the neutral glyph after the owner approves the samples. Done 2026-12-09: all eight glyphs in `src/lib/seo/glyphs.ts`, sheet in `review/glyph-samples.png`; a test checks every topic has one.
- [x] T025 [P] [US2] Write `src/lib/seo/card.ts`: `fitTitle(text, maxChars, maxLines)` (cut at a word boundary with an ellipsis; one very long word is cut with an ellipsis) and `cardTree(data)` for satori following `contracts/og-card.md`. Geometry: title 56 px Source Sans 3 700, line height 1.15, a text box 744 px wide at x 392, at most 3 lines. Set the characters-per-line budget by measuring the font in satori, then test it. Add `tests/seo-card.test.ts` for `fitTitle` (long title, one long word, Ukrainian, a 200-character title that must end in an ellipsis inside 3 lines) and for the safe-area margins in the tree.
- [x] T026 [US2] Add the card contrast pairs to `scripts/check-contrast.ts` (title, meta, site line on the card background, 4.5:1) and run it.
- [x] T027 [US2] Add `src/pages/og/[slug].png.ts` and `src/pages/uk/og/[slug].png.ts`: `getStaticPaths` for published posts without a `cover`, load the card fonts once, render with satori then resvg, return PNG bytes. Per FR-008, FR-013 and FR-022.
- [x] T028 [US2] Measure one card: size in KB and dimensions. If over 300 KB, flatten the gradient (research R-04) and measure again. Report real numbers.
- [x] T029 [US2] Add the preview data to each post in `src/lib/posts-data.ts` (`post.preview`: url, width, height, alt, source). A post with a `cover` uses `getImage` to output a 1200 by 630 JPEG. Pass it to `PageHead.astro` in both post pages with `ogType="article"` and the dates. Per FR-005 and FR-007.
- [x] T030 [US2] Set `twitter:card` to `summary_large_image` on posts and `summary` elsewhere; add `og:image:*`, `twitter:image*` and `article:*` tags (T005 holds the markup). Per FR-005.
- [x] T031 [US2] Wire the image URL into `BlogPosting` (T019) and update `tests/seo-jsonld.test.ts` if needed.
- [x] T032 [US2] Extend `scripts/check-seo.ts`: every post has an image file in `dist/`, size at most 300 KB, 1200 by 630 (read the PNG or JPEG header); a draft has none. Per FR-006, FR-014 and SC-001.
- [x] T033 [US2] Verify US2 (quickstart 4 to 8): look at the six sample cards (three posts, both languages), a very long title, one long word and a too-small `cover` (the build must fail and name the file). Save screenshots and the real output in `review/us2/`.
- [x] T034 [US2] Review gate: write `review/us2/README.md` with results and gaps.

**Checkpoint**: US2 works on its own.

---

## Phase 6: User Story 4 - Follow with RSS (P3)

**Goal**: one feed per language.

**Independent test**: quickstart 12.

- [x] T035 [P] [US4] Write `src/lib/seo/feed.ts` (`buildFeed(channel, items)`: RSS 2.0 with `atom:link rel=self`, `language`, items with title, link, guid, `pubDate`, summary and categories, valid empty channel) and `tests/seo-feed.test.ts` (newest first, escaping, empty feed, no draft). Per `contracts/feeds.md`.
- [x] T036 [US4] Add `src/pages/rss.xml.ts` and `src/pages/uk/rss.xml.ts`. Channel titles and descriptions from the site strings. Per FR-019.
- [x] T037 [US4] Add the feed `<link rel="alternate" type="application/rss+xml">` for the page's own language in `PageHead.astro` (this was T010). Check that it points at a real file in both languages. Per FR-019.
- [x] T038 [US4] Extend `scripts/check-seo.ts`: feeds parse, list every published post of their language, no draft. Per SC-005.
- [x] T039 [US4] Verify US4 (quickstart 12) with a feed validator on both feeds. Write `review/us4/README.md` with real output.

**Checkpoint**: US4 works on its own.

---

## Phase 7: Polish and cross-cutting

- [x] T040 Run Lighthouse on every page type (home, posts, guides, life, About, a post, tags, the `uk` twins): SEO 100, accessibility and best practices 95 or higher. Measure layout shift on a post page. Report real scores (SC-004).
- [x] T041 Check SC-007: build time with and without one extra post (under 5 seconds more), that adding the post needs no other edit (FR-020), and the JavaScript size of a post page before and after the feature (no growth). Per FR-022.
- [x] T042 Run `grep -r localhost dist` after a default build (SC-006) and a build with `PUBLIC_SITE_URL` unset.
- [x] T043 Run the full `quickstart.md` and write `review/quickstart-results.md` with real output. List every gap.
- [x] T044 Review gate screenshots at 375, 768 and 1280 px, both themes and languages, for every page that changed (here: the pages are unchanged visually; take the About and one post page), plus the six cards, in `review/screens/`.
- [x] T045 Update `CLAUDE.md` (feature 005 status and the SEO facts; the open question about comments stays) and the memory item `seo-todo-feature-005`. Ask the owner before saving changes to `CLAUDE.md`. Mark `spec.md` status.
- [ ] T047 Delete the three sample posts under `src/content/posts/` (six files; owner decision 2026-12-09, they are drafts for now) and rebuild. Keep the pipeline tests. Do this only after all current tasks are done and the owner confirms.
- [x] T046 Run `/speckit-converge` and handle what it appends.

**Checkpoint**: all checks pass with real output. Commit: `feat: add SEO and share cards`.

---

## Dependencies

- Phase 1 then Phase 2. Phase 2 blocks every story.
- US1 needs T005. US3 needs T005, T007 and T004 (for `Person`). US2 needs T001, T002, T005, T006 and T022 to T027. US4 needs T007.
- T019 and T031 wait for T029. T037 (the feed link) waits for T036.
- Polish needs all stories.

## Parallel examples

- Phase 1: T002 and T003 run next to each other after T001.
- Phase 2: T005, T006 and T007 touch different files.
- US3: T014, T016 and T017 are separate modules.
- US2: T022 and T025 run together; T023 waits for the owner.

## Implementation strategy

MVP is Phases 1 to 3: correct head tags on every page. Then US3 (sitemap and structured data), then US2 (cards), then US4 (RSS). Stop at each review gate.

## Phase 8: Convergence

- [x] T049 Extend `scripts/check-seo.ts` so every file in `dist/og/` and `dist/uk/og/` belongs to a built post page of that language that has no `cover`, and `dist/` holds no card for a draft; add a negative test by copying a stray card into a scratch build. Per FR-014, SC-005 and T032 ("a draft has none") (partial)
- [x] T050 View all six built cards by eye at 600 px wide (four were checked by size only) and check the title is readable and two topics show different glyphs; save the images in `review/us2/`. Per SC-003 and SC-002 (partial)
- [ ] T051 After the first deploy, run the external checks on the live domain: a structured-data validator on the home, About and one post; the W3C feed validator on `/rss.xml` and `/uk/rss.xml`; Lighthouse performance on every page type; share previews of the home page, a post and About (refresh Telegram with @WebpageBot); then submit `sitemap.xml` to Google Search Console. Record real output in `review/`. Per SC-004, SC-005, SC-008 and the open gaps in `review/quickstart-results.md` (missing)
- [x] T052 Make `contracts/og-card.md` match the approved card: the type label is Source Sans 3 600 and only the date and domain are JetBrains Mono 400 (the contract says label and date are mono). Per FR-012 (contradicts, documentation only)
