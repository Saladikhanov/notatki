---

description: "Task list for 002 post pipeline"
---

# Tasks: Post pipeline

**Input**: Design documents from `/specs/002-post-pipeline/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/, quickstart.md

**Tests**: The spec does not ask for TDD. The plan requires `node:test` tests for the pure rules module and for the own Shiki transformer, a script check for code colours, and browser checks for the rest. They are included as tasks.

**Organization**: Tasks are grouped by user story. US1, US2 and US3 are P1, US4 is P2, US5 and US6 are P3. The shell changes of 2026-12-09 are already in place: header with name and nav only, language switcher and theme toggle in the footer, nav of Posts, Guides and About, Tags as a footer link.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: can run in parallel (different files, no dependency on an unfinished task)
- **[Story]**: the user story the task serves (US1 to US6)

## Rules for every task

- Allowed new packages: `@astrojs/mdx` (MDX is on the approved stack) and `@shikijs/transformers` (approved and installed 2026-12-09, pinned to 4.6.1). Anything else needs new approval.
- Look up Astro APIs with the `astro-docs` MCP server. Do not rely on memory.
- Write strict, valid HTML. Close all non-void tags.
- Use tokens for every colour, space and radius. No gloss except the places named in `docs/design.md`.
- Ukrainian text is written, not machine-pasted. Mark each Ukrainian string for native review: `// uk: needs native review`.
- Files that tests import use relative imports with the `.ts` extension and no `astro:` modules.
- No fact is invented. Sample posts use only the project record (code, specs, review notes).
- Every UI phase (US1 to US6) follows the review gate in `docs/design.md` and the accessibility rules of feature 001 (FR-024: skip link, visible focus ring, 44px targets, no hover-only meaning, reduced motion): plan with `frontend-design`, then screenshot and audit with `web-design-guidelines` before the checkpoint.
- After each phase: list changed files, run the checks in "Verification", report real output, list gaps, stop at the checkpoint, then commit with a Conventional Commit message.

## Verification (run at each checkpoint when the files exist)

`npm run check`, `npm test`, `npm run build`, `node scripts/check-contrast.ts`, `node scripts/check-fonts.ts`.

---

## Phase 1: Setup

- [X] T001 Install the MDX integration with `npx astro add mdx`. Check that `astro.config.mjs` keeps the `site`, `trailingSlash`, `build`, `i18n` and `fonts` settings. Run `npm run check` and `npm run build`. Per plan R-11.
- [X] T002 Spike R-1 in a scratch folder under the session scratchpad, not in `src/`: render an MDX file with `![alt](./photo.jpg)` and learn what the mapped `img` receives for a relative path (image metadata or a string). Record the answer in `specs/002-post-pipeline/research.md` under R-1, and choose the `<PostImage>` approach (mapped `img` or an explicit `<Figure>` component). Done 2026-12-09: the mapped `img` receives image metadata; the spike also confirmed Cyrillic and duplicate heading ids and the Shiki transformers on Sätteri (research R-1 and R-13).

**Checkpoint**: MDX builds. R-1 is decided.

---

## Phase 2: Foundational (blocks all user stories)

- [x] T003 [P] Write `tests/posts.test.ts` first, with fixture entries: id parsing (good and bad names), slug rules (FR-003), duplicate slug in one language, published post missing a language, draft in one language only (allowed), a pair that differs in draft, type or the `life` tag (and one that differs in date or tags, which is allowed), tag normalising (R-9), reading time (R-8, minimum 1, Cyrillic text), section split (`life` or not), the posts, guides and Life lists with sort by date and slug, and previous and next. Per FR-001 to FR-005, FR-008 to FR-010, FR-019, FR-027, FR-028 and `data-model.md`. Run it and see it fail.
- [x] T004 Create `src/lib/posts.ts` (pure, no `astro:` imports, relative imports with `.ts`): `parsePostId`, `normaliseTag`, `readingMinutes`, `validatePosts`, `publishedPosts(entries, { includeDrafts })`, `listFor(posts, locale, kind)` and `neighbours`. Every error message names the file or files and the field, as in `data-model.md`. Make T003 pass.
- [x] T005 Add the `posts` collection to `src/content.config.ts`: glob loader over `**/*.{md,mdx}` with base `./src/content/posts` and an id equal to the path including the extension, so two files for one language stay visible to the duplicate check (R-0, changed in US3). The Zod schema follows `data-model.md`: `title` 1 to 120 characters, `summary` 1 to 200 characters, `date` coerced, `updated` optional and not before `date`, `tags` an array of strings (default empty), `type` one of note, guide or story, `draft` default false, `featured` default false. The language comes from the file name (FR-002).
- [x] T006 Create `src/lib/posts-data.ts`: read the collection with `getCollection`, call `validatePosts`, pass `includeDrafts: import.meta.env.DEV`, memoise per build, and return typed posts with `section`, `readingMinutes` and `href`. Per plan decision 2 and R-7.
- [x] T007 [P] Extend `src/i18n/routes.ts` with the page key `life` (`/life/`, `/uk/life/`) and a `postPath(slug, locale)` helper. Update `tests/routes.test.ts`. Per contracts/routes-and-markup.md.
- [x] T008 [P] Add all new strings to `src/i18n/ui.ts` in both languages, marked `// uk: needs native review`: type labels (note, guide, story), "Updated", "N min read" with a count slot, "On this page", "Previous", "Next", the empty messages for posts, guides and Life, the Life title, description and lead, the code controls ("Copy", "Copied", "Press Ctrl+C to copy"), and `nav.life` ("Life" and "Життя"). Keep the key sets identical. Run `tests/i18n.test.ts`.
- [x] T009 [P] Add `formatDate(date, locale)` to `src/i18n/utils.ts` using `Intl.DateTimeFormat` for English and Ukrainian, plus a test in `tests/i18n.test.ts`.
- [x] T010 Add an optional `paths` prop (a map from locale to path) to `src/layouts/Base.astro`, `src/components/PageHead.astro`, `src/components/SiteFooter.astro` (which holds the language switcher since 2026-12-09) and `src/components/LangSwitch.astro`. `Base` passes it down to both `PageHead` and `SiteFooter`. When set, it replaces the route table for that page: canonical, hreflang and the switcher use it, and a locale missing from `paths` gives the "not translated yet" state. Per R-6 and FR-020. Add cases to `tests/switcher.test.ts`.

**Checkpoint**: `npm test` passes with the new pure tests. `npm run check` and `npm run build` pass with no post pages yet.

---

## Phase 3: User Story 1 - Read a post (P1)

**Goal**: a visitor reads a post in either language with the facts before the article.

**Independent Test**: open the sample note in each language at 375, 768 and 1280px: H1, summary, date, tags, type, reading time, article, footer, no sideways scroll.

- [x] T011 [US1] Write the sample note in both languages: `src/content/posts/theme-without-flash/index.en.mdx` and `index.uk.mdx`. Topic: a theme that does not flash. Use only the project record: the inline `scripts/theme-init.js` in the head, the saved choice in one storage key, the toggle hidden without JavaScript (spec 001 FR-005a). Type `note`, tags such as `performance` and `accessibility`, not a draft. Mark the Ukrainian file for native review in a comment. Per FR-025 and FR-026.
- [x] T012 [US1] Create `src/components/PostPage.astro` (props: the post, its rendered `Content`, locale, neighbours): the `article` with an H1, the summary as `p.lead`, a `p.meta` line with `<time>` for the date, "Updated" when present, the type, and the reading time, tags as plain text (FR-012), then the body in `.prose`. Per FR-007 and `contracts/routes-and-markup.md`.
- [x] T013 [US1] Create `src/pages/posts/[slug].astro` and `src/pages/uk/posts/[slug].astro`. `getStaticPaths` comes from `posts-data.ts`. Each page renders `PostPage` inside `Base` with `title` equal to "Title | Notatki", `description` equal to the summary, `pageKey="posts"`, and `paths` built from the pair so the switcher goes to the same slug (FR-006, FR-020, FR-021).
- [x] T014 [US1] Create `src/styles/post.css` for the article: Open Sans body at the reading size, 65ch column, spacing and heading rhythm from tokens, inline code, blockquote, lists, tables that scroll inside their own box, images with the fixed size from the image component. Import it in `PostPage.astro` only. Per the UI brief in plan.md.
- [x] T015 [US1] Create the image component chosen in T002 (`src/components/mdx/PostImage.astro` or `Figure.astro`) and map it for MDX. It renders WebP with width, height and alt text (FR-022). Check it with a scratch post, then remove the scratch post.
- [x] T016 [US1] Review gate for the post page: plan with `frontend-design` against the UI brief, take screenshots at 375, 768 and 1280px in both themes and both languages, run the craft-rules walkthrough, audit with `web-design-guidelines`, and record the results in `specs/002-post-pipeline/review/us1/README.md`. Fix every finding.

**Checkpoint**: US1 passes. Commit: `feat: add the post page`.

---

## Phase 4: User Story 2 - Browse posts and guides (P1)

**Goal**: the posts and guides lists show the right rows in the right order.

**Independent Test**: `/posts/`, `/guides/` and the `/uk/` twins. Empty lists show a written message.

- [x] T017 [P] [US2] Create `src/components/PostRow.astro` (`h2 > a`, summary, meta line: date, type, reading time) and `src/components/PostList.astro` (a `ul.rows` of rows, or one `<p>` with the empty message). No grid, no card, no image (FR-009, FR-011).
- [x] T018 [US2] Replace the placeholder section pages `src/pages/posts/index.astro`, `src/pages/guides/index.astro` and their `/uk/` twins with `PostList` fed by `listFor` (posts: all published posts not tagged `life`; guides: only type guide, FR-010). Keep the page title, description and lead from `ui.ts`. Leave the Tags page as it is (feature 003).
- [x] T019 [US2] Add the list styles for rows (title weight, summary, mono meta line, hairline between rows, flat hover, focus ring, 44px targets) to `src/styles/post.css`, imported by `PostList.astro`.
- [x] T020 [US2] Review gate for the lists: screenshots of posts, guides, empty and filled states at three widths, both themes, both languages. Record in `specs/002-post-pipeline/review/us2/README.md`.

**Checkpoint**: US2 passes. Commit: `feat: add the posts and guides lists`.

---

## Phase 5: User Story 3 - Publish with safe rules (P1)

**Goal**: a bad file stops the build with a clear message, and a good pair appears with no other edit.

**Independent Test**: quickstart checks 4, 5 and 6.

- [x] T021 [US3] Add the image alt check to `src/lib/posts.ts`: scan the Markdown body for images with empty alt text and fail with `Posts: image without alt text in <file>`. Add cases to `tests/posts.test.ts`. Per FR-022 and `data-model.md`.
- [x] T022 [US3] Check that every page that reads posts goes through `posts-data.ts` and so through `validatePosts` (posts, guides, Life lists and post pages), so a failure cannot be skipped.
- [x] T023 [US3] Run quickstart checks 4 to 6 for real, one failure at a time, and restore the files each time: missing language, a pair that differs in `draft`, a 201-character summary. Also run a bad slug, a duplicate slug and a missing field. Record the real build messages in `specs/002-post-pipeline/review/us3/README.md`. The messages MUST name the file and the field. Per FR-004, FR-004a and SC-004.

**Checkpoint**: US3 passes. Commit: `feat: enforce the publishing rules`.

---

## Phase 6: User Story 4 - Read and copy code (P2)

**Goal**: code is highlighted in the site palette in both themes, with file names, line marks, diff markers and a copy control.

**Independent Test**: quickstart checks 7 and 8.

- [x] T024 [P] [US4] Create `src/config/shiki/themes.ts` exporting a light and a dark Shiki theme built from the site palette values in `src/styles/tokens.css` (comment which token each colour comes from). Keep every colour pair at AA contrast.
- [x] T025 [P] [US4] Create `src/config/shiki/transformers.ts` with one own transformer: it reads `title="file.ts"` from the fence meta, adds the file-name tab, and sets `role="region"` and an `aria-label` (the file name, or the language) on the `pre`. Write `tests/shiki-transformers.test.ts` that runs the transformer hooks on a hand-made hast node (no Shiki import in the test). The transformer MUST NOT use the `postprocess` hook (research R-3).
- [x] T026 [US4] Configure `markdown.shikiConfig` in `astro.config.mjs`: `themes` from T024, `defaultColor: false`, and transformers `transformerNotationHighlight`, `transformerNotationDiff`, `transformerMetaHighlight` from `@shikijs/transformers`, plus the one from T025. Look up the current option names in the Astro docs first.
- [x] T027 [US4] Add the code block styles to `src/styles/post.css`: flat panel on the surface colour with a hairline, mono font, the file-name tab, the highlight tint with a 3px left bar, the diff gutter showing `+` and `-` with CSS so colour is not the only cue (FR-014), scrolling inside the box with a visible focus ring (FR-016), and the dual-theme variable selection through `:root[data-theme]` and the `prefers-color-scheme` media query (R-2).
- [x] T028 [US4] Create `src/scripts/copy-code.ts`: on load, add a `<button type="button" class="code__copy">` to every code block, copy the text of the `code` element with `navigator.clipboard.writeText`, write "Copied" into one shared `role="status"` element, and when the clipboard is unavailable select the text and say "Press Ctrl+C to copy". The button is at least 44px. Load the script on post pages only. The built file MUST be under 2 KB gzip (SC-007). Strings come from `ui.ts`. Per FR-015. Check SC-005 in the review task: the copied text equals the code text exactly.
- [x] T029 [US4] Extend `scripts/check-contrast.ts` to check every code colour pair of both themes (text, comment, keyword, string, highlight and diff backgrounds) at 4.5 to 1, and add a test that fails when a pair drops below. Per FR-013 and SC-008.
- [x] T030 [US4] Write the sample guide in both languages: `src/content/posts/skip-link-and-focus-ring/index.en.mdx` and `index.uk.mdx`. Topic: a skip link and a focus ring that work. Use only the project record (the skip link component, the 3px ring, the 44px targets). Include a code block with a file name, a highlighted line, a diff, and a block wider than the column. Type `guide`, at least three H2 headings. Mark the Ukrainian file for native review.
- [x] T031 [US4] Review gate for code blocks: screenshots in both themes, copy by mouse and by keyboard (Tab to the button, Enter), the announcement, the scrollable box reachable by keyboard, JavaScript off (code readable, no button). Record in `specs/002-post-pipeline/review/us4/README.md`.

**Checkpoint**: US4 passes. Commit: `feat: add code blocks with a copy control`.

---

## Phase 7: User Story 5 - Move through a long post (P3)

**Goal**: heading anchors, a table of contents and previous and next links.

**Independent Test**: quickstart checks 9 and 10.

- [x] T032 [P] [US5] Create `src/components/mdx/Heading.astro` for `h2` and `h3`: keep the id from Astro, add a quiet `#` anchor link that shows on hover and focus and is always focusable, and set `scroll-margin-top` so a followed anchor is not hidden (FR-017). Map it in `PostPage.astro` through the `components` prop of `Content`.
- [x] T033 [P] [US5] Create `src/components/PostToc.astro` from the `headings` that `render()` returns (depth 2 and 3). Show it only with two or more headings (FR-018). Add the styles: a plain list before the article on narrow screens, and sticky in the side column from 1100px.
- [x] T034 [P] [US5] Create `src/components/PostNav.astro` with previous and next links from `neighbours` (same language, same section, ordered by date, one link when a neighbour is missing, FR-019).
- [x] T035 [US5] Wire the three components into `PostPage.astro` and check the anchors in the built HTML: Cyrillic letters kept, lowercase, hyphens, duplicate headings get distinct ids.
- [x] T036 [US5] Review gate: screenshots of a post with the table of contents at 1280px and 375px, anchor landing below the bar, previous and next on first, middle and last posts. Record in `specs/002-post-pipeline/review/us5/README.md`. The middle-post check needs three posts, so run it after T041.

**Checkpoint**: US5 passes. Commit: `feat: add anchors, contents and neighbours`.

---

## Phase 8: User Story 6 - Browse life posts (P3)

**Goal**: a Life section for non-work posts, with its own list and nav pill.

**Independent Test**: quickstart check 11.

- [x] T037 [US6] Create `src/pages/life/index.astro` and `src/pages/uk/life/index.astro` with `PostList` fed by the Life list. Title, description and lead from `ui.ts`. With no posts they show the written empty message (FR-027, FR-031). Ship no sample Life post.
- [x] T038 [US6] Add the Life pill to `src/components/SiteNav.astro` after Guides, so the nav reads Posts, Guides, Life, About. Re-measure the phone row in Ukrainian at 320, 360 and 375px: one full-width row with 12px padding and 16px text at 360px and wider (plan R-10). Per FR-029. Fix with spacing, not with smaller text, and record the numbers in `specs/002-post-pipeline/review/us6/README.md`.
- [x] T039 [US6] Run quickstart check 11 with a scratch copy of a sample tagged `life` in both languages: it shows in `/life/` and not in `/posts/` or `/guides/`, and it keeps its `/posts/<slug>/` page. Remove the scratch copy. Add a scratch photo to check alt text and size (FR-030) and remove it.
- [x] T040 [US6] Review gate for the Life list and the new nav row: screenshots at three widths, both themes, both languages. Record in the US6 review file.

**Checkpoint**: US6 passes. Commit: `feat: add the Life section`.

---

## Phase 9: Polish and cross-cutting

- [X] T041 [P] Write the sample story in both languages: `src/content/posts/language-switcher-layout-shift/index.en.mdx` and `index.uk.mdx`. Topic: the layout shift found in the language switcher, fixed by preloading the shell fonts (feature 001 record and `PageHead.astro`). Use only the project record. Type `story`. Mark the Ukrainian file for native review. Per FR-025. Done 2026-12-09: facts come from feature 001 T070 and the `PageHead.astro` comment only (no numbers beyond 12 pages and 72 loads); Ukrainian file carries the review mark.
- [X] T042 [P] Run `tests/i18n.test.ts` and a search for `uk: needs native review` to confirm every Ukrainian string and sample file carries the review mark (SC-009). Done 2026-12-09: `npm test` 90 of 90; the three uk sample files and the `uk` dictionary in `src/i18n/ui.ts` carry `uk: needs native review`.
- [X] T043 Check that three sample posts exist in both languages, one of each type, and trace every factual claim in them to the project record. Write the trace in `specs/002-post-pipeline/review/samples.md`. Done 2026-12-09: `review/samples.md`; two claims listed as not traced.
- [X] T044 Run Lighthouse on a post page, the three lists and the `/uk/` twins: accessibility, best practices and SEO at 95 or higher. Measure layout shift on every post page (SC-001, SC-002). Report real scores. Done 2026-12-09: Lighthouse 100/100/100 on 8 pages (light, desktop); CLS 0 on 11 of 12 page/width combinations, 0.0005 intermittently on `/posts/theme-without-flash/` at 1280 (gap in `review/quickstart-results.md`).
- [X] T045 Check SC-007: the script added on a post page is under 2 KB gzip and a network list shows zero third-party requests (FR-023). Done 2026-12-09: copy script 527 B gzip; 0 third-party requests in the built HTML.
- [X] T046 Check SC-006: 320, 375, 768 and 1280px, 200% text, the longest Ukrainian title and a code line wider than the column. No clipping, no sideways page scroll, the nav row does not overflow. Done 2026-12-09: 96 combinations, 0 problems.
- [X] T047 Run all of `quickstart.md` (this covers SC-003: add one post as two files, rebuild, and nothing else changes; and SC-010: the review gate screenshots exist for every phase) and record the results in `specs/002-post-pipeline/review/quickstart-results.md`. List every gap. Done 2026-12-09: `review/quickstart-results.md`, gaps listed; screenshots saved in `review/screens/`.
- [X] T048 Update `CLAUDE.md` (feature status and the post pipeline facts), mark `spec.md` status, and tick the tasks. Do not edit decisions that are not changed by this feature. Done 2026-12-09: status line in `CLAUDE.md`, spec status set to "Implemented (review gate pending)".
- [X] T049 Run `/speckit-converge` and handle what it appends. Done 2026-12-09 (run by hand against this feature; the prerequisites script points at feature 008): 4 findings appended in Phase 10; all other FRs checked in code and the built HTML.

**Checkpoint**: all checks pass with real output. Commit: `feat: finish the post pipeline`. Then feature 005 can build on posts.

---

## Dependencies

- Phase 1 then Phase 2. Phase 2 blocks everything else.
- US1 needs T011 to T015. US2 needs US1 for the post links. US3 needs Phase 2 only and can run next to US2.
- US4 needs US1 (the page) and T001 (MDX). US5 needs US1 and US4's sample guide for headings. US6 needs US2 (`PostList`).
- Polish needs all stories. T036 waits for T041.

## Parallel examples

- Phase 2: T003, T007, T008 and T009 touch different files.
- US4: T024, T025 and T029 can run together; T026 needs T024 and T025.
- US5: T032, T033 and T034 are separate components.

## Implementation strategy

MVP is Phases 1 to 3: one post page that builds from a checked pair of files. Then US2 and US3 make the blog browsable and safe, which is enough to publish the first real post. US4 to US6 add code, navigation and the Life section. Stop at every checkpoint and report.

---

## Phase 10: Convergence

Added by `/speckit-converge` on 2026-12-09. Open tasks that already exist are not repeated here.

- [X] T050 Find why `pre.astro-code` is reported as shifting to an empty rectangle at about 40 ms on `/posts/theme-without-flash/` at 1280px wide (0.0005, about 3 of 90 loads) and remove it, per SC-002 (partial) Done 2026-12-09: cause was the missing reserved row for code blocks without a tab (44px move); fixed in `src/styles/post.css`; CLS 0 in 180 loads.
- [X] T051 Run quickstart checks 8 and 14 in a real browser: JavaScript blocked (code readable and selectable, no copy button) and the network request list of a post page (zero third-party), per FR-015 and FR-023 (partial) Done 2026-12-09: JS off and request origins checked in headless Chrome.
- [X] T052 Run Lighthouse in the dark theme on the post pages and the six lists, and re-run quickstart check 10 (previous and next on the middle and end posts), per SC-001 and FR-019 (partial) Done 2026-12-09: dark Lighthouse 100 on 8 pages; previous/next re-checked.
- [X] T053 Decide whether the phase folders `review/us1` to `us6` need screenshots for SC-010 or whether `review/screens/` is enough; record the decision in `review/quickstart-results.md`, per SC-010 (partial) Done 2026-12-09: decision recorded in `review/quickstart-results.md`.
