---

description: "Task list for tag pages"
---

# Tasks: Tag pages

**Input**: `specs/009-tag-pages/` (spec.md, plan.md, research.md, data-model.md, contracts/, quickstart.md)

**Prerequisites**: spec.md and plan.md approved (done 2026-12-10). No approval gates beyond the review gates below: no new dependency, no deploy, no external service.

**Tests**: included, as for every earlier feature: pure rules get `node --test` tests; pages are checked by a real build, `check-seo`, `check-links` and the quickstart.

**Organization**: by user story. After each phase: list changed files, run `npm run verify`, report real output, list gaps, stop at the review gate.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: can run in parallel (different files, no unfinished dependency)
- **[Story]**: US1 follow a tag from a post, US2 see every topic, US3 find and share tag pages

## Phase 1: Setup

- [x] T001 Run `npm run verify` on the current tree and record the baseline (tests, pages built, check results) at the top of `specs/009-tag-pages/review/baseline.md`. Per the plan "Testing".

## Phase 2: Foundational (blocks all stories)

- [x] T002 [P] Write `src/lib/tags.ts` (pure, no Astro import): `isValidTag(tag)` for `^[a-z0-9]+(-[a-z0-9]+)*$`; `tagIndex(posts, locale)` returning `{ tag, count, posts }[]` for published posts of that language (a post counts once per tag; posts newest first by date then title; tags ordered by count descending, then code-point order); `tagPath(tag, locale)` giving `/tags/<tag>/` or `/uk/tags/<tag>/`; `countKey(locale, n)` using `Intl.PluralRules` (en: one, other; uk: one, few, many, other). Import only the `Post` type from `posts.ts`, so `posts.ts` can import `isValidTag` without a cycle. Add `tests/tags.test.ts`: order and ties, one post with a duplicate tag counts once, two spellings are one tag, a tag in one language only, plural keys for 0, 1, 2, 5, 11, 21, 22 in both languages. Per FR-002, FR-003, FR-005, FR-007, FR-008, FR-014 and `data-model.md`.
- [x] T003 [P] In `src/lib/posts.ts` make `validatePosts` throw `Posts: <file>: tag "<raw>" is not a valid address (use letters a-z, digits and hyphens).` for a normalised tag that fails `isValidTag` (import it from `tags.ts`, or inline the same pattern if that creates a cycle). Add tests to `tests/posts.test.ts`: a Cyrillic tag fails and names the file and the tag; the current four tags pass; a tag that normalises to empty is still dropped. Per FR-015.
- [x] T004 [P] Add UI strings in `src/i18n/ui.ts`, in both languages, same keys: `tags.count.one`, `tags.count.few` (uk only; en may reuse `other`), `tags.count.many` (uk), `tags.count.other` with `{n}`; `tags.empty`; `tags.all` (the "All tags" link); `tags.pageDescription` with `{tag}` and `{count}`. Replace the placeholder `tags.lead` (it says "This page will list...") with a real lead sentence. Ukrainian is written, not translated word for word. Check `tests/i18n.test.ts` for key parity and extend it for the new keys. Per FR-006, FR-009, FR-014.
- [x] T005 [P] Language switcher fallback: add an optional fallback path to `switcherState` in `src/i18n/utils.ts` (used only when the other language has no path), and thread it through `LangSwitch.astro`, `SiteFooter.astro` and `layouts/Base.astro` as an optional prop (`switchFallback`). Add to `tests/switcher.test.ts`: with a fallback a missing pair gives a link to the fallback; without it the message stays. Per FR-011 and R-04.
- [x] T006 [P] Fix `x-default` for a one-language page: add a pure `xDefaultPath(table, key, paths)` to `src/i18n/routes.ts` (English when it exists, else the page that exists) and use it in `src/components/PageHead.astro`. Also emit `og:locale:alternate` there only when the other language has the page (today it is always written). Add tests in `tests/routes.test.ts`. Per FR-009 and R-03.
- [x] T007 Add `tagStaticPaths(locale)` to `src/lib/posts-data.ts`: for each tag in that language return `params: { tag }` and props `{ tag, posts, paths }`, where `paths` has the other language only when that tag exists there. Depends on T002.

**Checkpoint**: `npm test` and `npx astro check` pass; no page changed yet.

## Phase 3: User Story 1 - Follow a tag from a post (Priority: P1) MVP

**Goal**: a tag on a post is a link, and its page lists the posts.

**Independent Test**: quickstart steps 1 and 2 in both languages.

- [ ] T008 [US1] Create `src/components/pages/TagPage.astro` and the routes `src/pages/tags/[tag].astro` and `src/pages/uk/tags/[tag].astro`. Page content per `contracts/tag-routes.md`: the "All tags" link, H1 with the tag word (mono), the count text, then `PostList` rows. Use `Base` with `pageKey="tags"`, `paths`, `switchFallback`, the title and description of `contracts/tag-metadata.md`. No script. Follow the UI brief in `plan.md` and use the `frontend-design` skill for the plan first. Per FR-003, FR-004, FR-009, FR-011, FR-012.
- [ ] T009 [US1] Make tags links in `src/components/PostPage.astro` (`ul.tags > li > a` to `tagPath(tag, locale)`) and style them in `src/styles/post.css`: muted mono, underline on hover and focus, the existing 3px focus ring, no pills. Per FR-001.
- [ ] T010 [US1] Review gate: `npm run verify`; build; open a tag page and a post in both languages; screenshots at 1280 px and 320 px in both themes; keyboard Tab and Enter from a post tag; write `review/us1/README.md` with real results and gaps, then stop.

## Phase 4: User Story 2 - See every topic (Priority: P1)

**Goal**: `/tags/` lists every tag with a count; the placeholder is gone.

**Independent Test**: quickstart steps 3 to 5.

- [ ] T011 [US2] Create `src/components/pages/TagsPage.astro` and use it in `src/pages/tags/index.astro` and `src/pages/uk/tags/index.astro` (replace `SectionPage` for tags; then delete `SectionPage.astro` and any string left unused, such as `section.soon`, after a grep shows nothing else uses them). Rows per `contracts/tag-routes.md`: the tag word as a link, the count text on the right in muted mono, hairlines, most posts first; the written `tags.empty` sentence when there are no tags. Per FR-005, FR-006, FR-008.
- [ ] T012 [US2] Review gate: `npm run verify`; compare every count with the rows on its tag page in both languages; build with all posts as drafts in a scratch copy and show the empty state (do not change the repo); screenshots; write `review/us2/README.md`; stop.

## Phase 5: User Story 3 - Find and share tag pages (Priority: P2)

**Goal**: correct metadata, sitemap entries and checks, including one-language tags.

**Independent Test**: quickstart steps 6 to 9 and 13.

- [ ] T013 [US3] Add tag pages and the tags page entries to `src/pages/sitemap.xml.ts`: one entry per tag with the languages in which it exists, no `lastmod` (the tags page itself is already listed through the route table). Per FR-010.
- [ ] T014 [US3] Update `scripts/check-seo.ts`: require an `hreflang` link only for languages that have the page, a self link, `og:locale:alternate` only when the other language has the page, and `x-default` equal to the English page when it exists, else the page itself; add the tag checks of `contracts/tag-metadata.md` (every tag link on a tags page points to a built tag page; the count equals the post rows of that tag page, read as the leading integer of the count text, in either language, against the post rows counted from the markup; every built tag page is linked from its tags page). Keep every existing rule for other pages. Per FR-009, FR-010, SC-003, SC-006.
- [ ] T015 [US3] Add the `tag` page type to `src/lib/page-types.ts` (first built page below `/tags/<x>/`, in both languages), update `scripts/list-page-types.ts` if it needs it, and extend `tests/page-types.test.ts` (a tag page is found; no tag pages means `tag` is missing). Note in `specs/006-ci-and-deploy/research.md` that the Lighthouse URL list gains two pages. Per R-06.
- [ ] T016 [US3] Scratch checks (never in the repo): in a scratch copy add a tag to one language file only and build; show one tag page, no hreflang for the other language, the switcher fallback, one sitemap URL, and that `check-seo` passes. Then break a tag page's description and show `check-seo` fails and names the page. Then add the tag `Привіт` and show the build fails naming file and tag. Write `review/us3/README.md`; stop.

## Phase 6: Polish and cross-cutting

- [ ] T017 Audit the new UI with `web-design-guidelines` (tags page, tag page, post tag links): focus, contrast in both themes, targets, wrapping at 320 px and 200% text. Fix findings in the new files only. Per FR-013, SC-007.
- [ ] T018 Run Lighthouse (mobile and desktop) on `/tags/`, one tag page, and their Ukrainian twins, using the chrome-devtools tool and, if possible, the Lighthouse CI configs of feature 006 once they exist. Report real scores; anything under 95 becomes a fix or a written gap. Per SC-004, SC-005.
- [ ] T019 Write `review/quickstart-results.md` for all 13 steps of `quickstart.md` with real results and open gaps. List as an open gap: the new Ukrainian strings have not had a native review (constitution II).
- [ ] T020 Ask the owner before editing `CLAUDE.md`, then add one status line for feature 009 (built, tag pages). Save the "later" ideas (row glyph tiles, post diagrams as inline SVG, tag filter in `/posts`) to the memory folder as a project note. Run `/speckit-converge` and report. Set `.specify/feature.json` back to `specs/006-ci-and-deploy`, because feature 006 continues at T009.

## Dependencies and order

- T001 first. T002 to T006 can run together; T007 needs T002.
- US1 (T008 to T010) needs T002, T004, T005, T006, T007. US2 (T011, T012) needs T002 and T004; it can follow US1 on the same styles. US3 (T013 to T016) needs T007 and T008.
- Polish needs all stories.
- Review gates: T010, T012, T016, and the end of Phase 6.

## Parallel examples

- Foundational: T002, T003, T004, T005, T006 touch different files.
- US3: T013 and T015 can run beside T014.

## Implementation strategy

MVP is US1 plus the fixes of Phase 2: tags become links and tag pages exist. US2 and US3 follow in small slices. Commit only when the owner says so.
