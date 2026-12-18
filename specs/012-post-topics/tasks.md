---
description: "Task list for feature 012: post topics"
---

# Tasks: Post topics

**Input**: Design documents from `specs/012-post-topics/`

**Prerequisites**: [plan.md](./plan.md), [spec.md](./spec.md), [research.md](./research.md), [data-model.md](./data-model.md), [contracts/addresses-and-frontmatter.md](./contracts/addresses-and-frontmatter.md), [quickstart.md](./quickstart.md)

**Tests**: Included. The existing unit tests cover disciplines and break with this change, and SC-003 needs the build failures proven. Tests sit in `tests/` and run with `npm test`.

**Name warning**: `src/lib/seo/topics.ts` already exists. It picks a share-card glyph from tags (feature 005) and is not part of this feature. Do not change it. The new module is `src/lib/topics.ts`, and its exports use distinct names (`validateTopics`, `topicPath`, `topicIndex`, `attachTopics`, `TopicEntryLike`, `TopicSummary`).

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependency on an unfinished task)
- **[Story]**: The user story from spec.md (US1 to US4)

## Slices (plan R8)

- **Slice 1, topics live**: Phase 1, Phase 2, Phase 3 (US1), and T020, T021 and T022 of Phase 4 (US2). During implementation T024 to T026 (contributor guide and its test) moved into slice 1: `tests/contribute-guide.test.ts` checks that every schema field is in the guide, so `npm test` cannot pass until the guide names `topics`.
- **Slice 2, addresses and SEO**: T023 of Phase 4, and Phase 6 (US4).
- **Slice 3, docs and governance**: Phase 5 (US3) and Phase 7.

After each slice: list the changed files, run `npm run verify`, report the real output, list gaps against the spec, and stop for owner review.

---

## Phase 1: Setup

- [X] T001 Look up the current Astro API for content collections (`glob` loader, `z.array`) and `redirects` with the `astro-docs` MCP server; send documentation queries only. Record anything that differs from `research.md` in `specs/012-post-topics/research.md`.
- [X] T002 Run `npm run verify` on `feat/012-post-topics` before any change and note the result (expected: green, 229 tests) as the baseline in `specs/012-post-topics/review/quickstart-results.md`.

- [X] T003 Before any code change, amend the constitution through `/speckit-constitution` (MINOR), so that no slice contradicts it: the Engineering Standards name `topics` (1 to 3 existing topics; optional for `life` posts) in place of `discipline`, and "Authors and topics are content". Do not edit `.specify/memory/constitution.md` by hand.

---

## Phase 2: Foundational (blocks every story)

**Purpose**: Topics exist as content, posts carry `topics`, and the rules are checked. No page uses them yet.

- [X] T004 [P] Create the topic content in `src/content/topics/`, one file per language, with `label` "1 to 40 characters" and `description` "1 to 160 characters":
  - New: `frontend`, `backend`, `architecture`, `ai` (`.en.md` and `.uk.md`).
  - Move with `git mv` from `src/content/disciplines/`: `qa`, `design`, `management`, `mobile`. Rewrite each description to describe a subject, not a role.
  - Delete `src/content/disciplines/engineering.en.md`, `engineering.uk.md` and the empty `src/content/disciplines/` folder.
  - Labels (research R6): Frontend / Фронтенд, Backend / Бекенд, Architecture / Архітектура, AI / AI, QA / QA, Design / Дизайн, Management / Менеджмент, Mobile / Мобільна розробка.
- [X] T005 In `src/content.config.ts`:
  - Replace the `disciplines` collection with `topics` (base `./src/content/topics`, same `generateId`, schema `label: z.string().min(1).max(40)`, `description: z.string().min(1).max(160)`).
  - In the `posts` schema, replace `discipline` with `topics: z.array(z.string().min(1)).optional()`. Add `discipline: z.unknown().optional()` only so that `src/lib/posts.ts` can reject a leftover field with a clear message.
  - Update the comments and `export const collections`.
- [X] T006 Create `src/lib/topics.ts` from `src/lib/disciplines.ts`, then delete `src/lib/disciplines.ts`:
  - `TopicEntryLike`, `isValidTopicId`, `parseTopicId`, `validateTopics` (messages start with `Topics:`; a topic needs `en` and `uk`).
  - `topicPath(id, locale)` returns `/topics/<id>/` or `/uk/topics/<id>/`.
  - `topicIndex(posts, topics, locale)`: a published non-life post of that language counts once in every topic it lists; posts newest first, then title; summaries ordered by count (most first), then label; a topic with no post is absent.
  - `attachTopics(posts, topics)` sets `topicLabels` in the post's language, in the post's order.
- [X] T007 In `src/lib/posts.ts`:
  - `PostRefs.disciplineIds` becomes `topicIds`.
  - In `validatePosts`, replace the discipline rule. A post with `discipline` fails: `Posts: <file>: "discipline" is replaced by "topics". Use topics: [<ids>].` A non-life post needs "1 to 3" topics. Each id must be defined (message lists the defined topics). No id may repeat.
  - In the pair check, replace the discipline comparison: the `en` and `uk` files must list the same ids in the same order, else `Posts: "<slug>" differs in topics: <files>`.
  - In the `Post` type and `publishedPosts`, replace `discipline` and `disciplineLabel` with `topics: string[]` (default `[]`) and `topicLabels?: string[]`.
- [X] T008 In `src/lib/posts-data.ts`, load the `topics` collection, run `validateTopics`, pass `topicIds` to `validatePosts`, use `attachTopics`, and replace `getDisciplines`, `liveDisciplines` and `disciplineStaticPaths` with `getTopics`, `liveTopics(locale)` and `topicStaticPaths(locale)` (same rules: a page in a language only when the topic is live there; `paths` holds the other language only when it is live there too).
- [X] T009 [P] Migrate the eight posts in `src/content/posts/*/index.en.mdx` and `index.uk.mdx`: remove `discipline` and add `topics` exactly as the table in `specs/012-post-topics/data-model.md`, same list and order in both files.
- [X] T010 [P] Rename `tests/disciplines.test.ts` to `tests/topics.test.ts` and cover: valid and invalid ids and file names, a missing language, label and description limits, `topicPath` in both languages, `topicIndex` with a post in two topics (counted in both), order by count then label, a life post not counted, a draft post not counted and not making a topic live, `attachTopics` keeping the post's order.
- [X] T011 [P] Update `tests/posts.test.ts` (refs use `topicIds`) and add one failing case per row of quickstart step 5: unknown topic, no topic, repeated topic, four topics, different order in `en` and `uk`, leftover `discipline`; plus a life post without topics that passes. Update the post fixtures in `tests/authors.test.ts` and `tests/tags.test.ts` (`topics` in place of `discipline`).

**Checkpoint**: `npm test` passes. `npx astro check` and `npm run verify` are expected to fail until Phase 3 replaces the discipline pages; they must pass at the end of Phase 3.

---

## Phase 3: User Story 1 - Browse by topic (Priority: P1) 🎯 MVP

**Goal**: The row above `/posts/` and `/guides/` lists the live topics; each topic has a page in each language where it is live; a post appears on every topic page it lists.

**Independent test**: quickstart steps 1, 2 and 5.

- [X] T012 [US1] Rename `src/components/DisciplineFilter.astro` to `src/components/TopicFilter.astro`. Keep the UI brief in its header comment (flat text links, "All" first when `all` is true, current item semibold with the 2px bar and `aria-current="page"`, 44px targets, wraps, no script, hidden when empty). Use `topicPath` and the `topics.label` and `topics.all` strings.
- [X] T013 [US1] Rename `src/components/pages/DisciplinePage.astro` to `src/components/pages/TopicPage.astro`, typed with `TopicSummary`, showing the topic label, its description and its posts.
- [X] T014 [US1] Create `src/pages/topics/[id].astro` and `src/pages/uk/topics/[id].astro` from the discipline pages (`getStaticPaths` returns `topicStaticPaths('en' | 'uk')`; title `<label> | <site name>`; description is the topic description; `paths` feed hreflang). Delete `src/pages/disciplines/` and `src/pages/uk/disciplines/`.
- [X] T015 [US1] In `src/components/pages/ListPage.astro`, use `liveTopics(locale)` and `TopicFilter` (the Life section still gets no row).
- [X] T016 [P] [US1] In `src/i18n/ui.ts`, replace `disciplines.label` / `disciplines.all` with `topics.label` ("Topics" / «Теми») and `topics.all` ("All" / «Усі») in both languages; update `tests/i18n.test.ts` if it lists the keys.
- [X] T017 [P] [US1] In `src/lib/page-types.ts`, rename the page type `discipline` to `topic` with the folder `topics`; update `tests/page-types.test.ts` (`en:topic`, `uk:topic`, `/topics/<id>/` paths).
- [X] T018 [US1] In `src/pages/sitemap.xml.ts`, list one entry per live topic with `topicPath`, in the languages where it is live; update `tests/seo-sitemap.test.ts` if it covers disciplines.
- [X] T019 [P] [US1] In `src/styles/post.css`, rename the "Discipline filter (feature 011)" comment to "Topic filter (feature 011, 012)". Change no rule.

**Checkpoint**: `npm run verify` green. `dist/topics/` and `dist/uk/topics/` hold `ai architecture backend design frontend qa`. The AI and QA pages both list the two AI posts.

---

## Phase 4: User Story 2 - See a post's topics (Priority: P2)

**Goal**: A post page links every topic of the post; the home page shows the topic row; structured data names the topics.

**Independent test**: quickstart steps 3 and 7.

- [X] T020 [US2] Plan the topic links on the post page with the `frontend-design` skill before T021: placement in the meta line, separator, wrapping with three topics at 320px, focus and hover states. Record the decision in `specs/012-post-topics/review/quickstart-results.md`.
- [X] T021 [US2] In `src/components/PostPage.astro`, replace the single discipline link with one link per topic, in the post's order, each to `topicPath(id, locale)` with the label from `topicLabels`, separated by " · ", in the same meta line.
- [X] T022 [US2] In `src/components/pages/HomePage.astro`, use `liveTopics(locale)`, `TopicFilter` with `all={false}` and the heading `t(locale, 'topics.label')`; update the header comment. In `src/i18n/ui.ts`, change `home.intro2` to "Pick a topic, meet the authors or read the latest posts." and update the Ukrainian line to «Оберіть тему, познайомтеся з авторами або читайте нові дописи.» Update `tests/identity-copy.test.ts` if it pins this text.
- [X] T023 [US2] Add `articleSection` to `BlogPosting` in `src/lib/seo/data.ts` and its type in `src/lib/seo/jsonld.ts`: the topic labels in the page language, in the post's order; a string for one topic, a list for two or three. Add cases to `tests/seo-jsonld.test.ts`.

**Checkpoint**: the atomic design post shows Frontend · Architecture · Design; the JSON-LD of the AI model post has `"articleSection": ["AI", "QA"]`.

---

## Phase 5: User Story 3 - Authors set topics (Priority: P2)

**Goal**: A guest author knows how to set topics and how to add one. The build rules are already in Phase 2; this phase is the guidance.

**Independent test**: read both guides; `tests/contribute-guide.test.ts` passes; quickstart step 6.

- [X] T024 [P] [US3] In `src/content/docs/contribute.en.md`, replace `discipline` with `topics` in the post example and the field list ("1 to 3 topic ids, the same list and order in both files; a post tagged life needs none"), and replace the "Discipline" section with a "Topic" section (`src/content/topics/<id>.en.md` and `.uk.md`, label up to 40 characters, description up to 160).
- [X] T025 [P] [US3] Make the same change in natural Ukrainian in `src/content/docs/contribute.uk.md`.
- [X] T026 [US3] Update `tests/contribute-guide.test.ts`: the field list has `topics` in place of `discipline`, and the collections list has `topics` in place of `disciplines`.
- [X] T027 [P] [US3] In `.claude/skills/write-post/SKILL.md`, replace `discipline` with `topics` in the frontmatter list, and tell Claude to propose 1 to 3 topics from `src/content/topics/` and ask the author to confirm.
- [X] T028 [P] [US3] In `.claude/skills/review-post/SKILL.md`, check `topics` in place of `discipline` (defined ids, 1 to 3, same in both files).
- [X] T029 [P] [US3] In `.claude/skills/frontend-design/SKILL.md`, replace the mention of disciplines with topics.

**Checkpoint**: `npm run verify` green.

---

## Phase 6: User Story 4 - Old links keep working (Priority: P3)

**Goal**: The four former discipline addresses forward to the right page; the sitemap has none of them.

**Independent test**: quickstart step 4.

- [X] T030 [US4] In `astro.config.mjs`, add `redirects` with the four entries from `contracts/addresses-and-frontmatter.md`: `/disciplines/engineering/` → `/posts/`, `/uk/disciplines/engineering/` → `/uk/posts/`, `/disciplines/qa/` → `/topics/qa/`, `/uk/disciplines/qa/` → `/uk/topics/qa/`. Keep `trailingSlash: 'always'` in mind (trailing slash on both sides).
- [X] T031 [US4] Build and open `dist/disciplines/qa/index.html`. Record in `specs/012-post-topics/review/quickstart-results.md` whether Astro's built-in redirect page has a meta refresh, a canonical link and `noindex`. If `noindex` is missing, report it to the owner; do not enable `experimental.redirectPage` without approval.
- [X] T032 [US4] In `scripts/check-seo.ts`:
  - Treat a page with `<meta http-equiv="refresh">` as a redirect page: check that its target exists in `dist/`; check `noindex` if T031 found it; skip the normal page rules.
  - Fail when the sitemap lists a `/disciplines/` address.
  - Cover topic pages with the existing page rules (hreflang only when both languages exist), as tag and author pages are.
  - On every post page, check that the `BlogPosting` JSON-LD has `articleSection` and that it lists the same labels, in the same order, as the topic links on the page.
- [X] T033 [US4] In `scripts/check-links.ts`, make sure redirect pages and their targets do not report false broken links; change only if the check fails.

**Checkpoint**: `npm run verify` green; quickstart step 4 gives exactly four redirect files.

---

## Phase 7: Polish and governance

- [X] T034 Update `CLAUDE.md`: in "Content", replace the discipline rules with topics (frontmatter `topics`, `src/content/topics/<id>.{en,uk}.md`, 1 to 3 per post); add the decision of 2026-12-18 (topics replace disciplines, owner request; replaces the 011 decision that kept disciplines and tags apart); add the status of feature 012.
- [X] T035 Run the `web-design-guidelines` audit on `/posts/`, `/topics/ai/` and `/posts/atomic-design-system/` (focus ring, 44px targets, current item marked, wrap at 320px). Fix findings; keep sentence case.
- [X] T036 Run Lighthouse on `/posts/`, `/topics/ai/` and `/posts/atomic-design-system/` (built site, mobile and desktop). Each category must score 95 or above (constitution I, SC-005), with no layout shift and no script added by this feature. Record the scores in `specs/012-post-topics/review/quickstart-results.md`.
- [X] T037 Run every quickstart step and `npm run verify`. Write the real output and the open gaps to `specs/012-post-topics/review/quickstart-results.md`.
- [X] T038 Ask the owner to validate the Ukrainian topic labels and descriptions (research R6, including "AI" versus «ШІ») and record the answer in `specs/012-post-topics/review/quickstart-results.md`.

---

## Dependencies and execution order

- Phase 1 → Phase 2 → Phase 3. Phase 2 blocks every story, because the schema change breaks the old pages.
- Phase 3 (US1) must finish before slice 1 is reviewed; the build is not green between T005 and T015.
- Phase 4: T020 to T022 need Phase 3 (strings and `TopicFilter`). T023 needs only Phase 2.
- Phase 5 (US3) needs only Phase 2; it changes text, not behaviour.
- Phase 6 (US4) needs Phase 3 (the topic pages must exist as redirect targets).
- Phase 7 needs all stories.

## Parallel opportunities

- Phase 2: T004, T009, T010 and T011 touch different files; start them together once T005 to T007 fix the shapes (T010 and T011 import from `src/lib/topics.ts` and `src/lib/posts.ts`).
- Phase 3: T016, T017 and T019 in parallel with T012 to T015.
- Phase 5: T024, T025, T027, T028 and T029 in parallel.

## Implementation strategy

1. **MVP**: Phases 1 to 3. A visitor can browse by topic in both languages. Stop for review.
2. **Slice 1 complete**: add T020, T021 and T022. Stop for review.
3. **Slice 2**: T023 and Phase 6. Stop for review.
4. **Slice 3**: Phase 5 and Phase 7. Stop for the owner's review of the Ukrainian and the constitution amendment.
