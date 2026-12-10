---

description: "Task list for the multi-author publication"
---

# Tasks: Multi-author publication

**Input**: `specs/011-multi-author/` (spec.md, plan.md, research.md, data-model.md, contracts/, quickstart.md)

**Prerequisites**: spec.md (clarified) and plan.md approved before T001. No new dependency, no deploy, no external service. The constitution is amended only in the last phase, through `/speckit-constitution`.

**Tests**: included, as for every earlier feature. Pure rules get `node --test` tests; pages are checked by a real build, `check-seo`, `check-links` and the quickstart.

**Organization**: by user story. After each phase: list changed files, run `npm run verify` (astro check, tests, build, check-seo, check-contrast, check-fonts, check-links), report real output, list gaps against the spec, stop at the review gate. UI phases start with a short UI brief (`frontend-design`) and end with a `web-design-guidelines` audit. Copy is sentence case; Ukrainian copy is marked "needs native review".

## Format: `[ID] [P?] [Story] Description`

- **[P]**: can run in parallel (different files, no unfinished dependency)
- **[Story]**: US1 byline, US2 author pages, US3 disciplines, US4 identity, US5 credit in SEO, feeds and cards, US6 contributor guide
- Order note: US2 is built before US1 because the byline links to the author page, and the link check fails on a dead link.

## Phase 1: Setup

- [x] T001 Run `npm run verify` on the current tree and record the baseline (test count, pages built, check results) at the top of `specs/011-multi-author/review/baseline.md`. Also save the list of URLs in the current `dist/sitemap.xml` there; SC-008 compares against it.

## Phase 2: Foundational (blocks all stories)

- [x] T002 [P] Write `src/lib/authors.ts` (pure, no Astro import): `parseAuthorId(entryId)` for `<id>/index.<locale>.md`; id pattern `^[a-z0-9]+(-[a-z0-9]+)*$`, 1 to 60 characters; `validateAuthors(entries)` that throws, naming the file, on: bad file name, a missing language ("Every author needs en and uk"), `name` not 1 to 80 characters, `role` not 1 to 80 characters, an empty body, a link whose `href` does not start with `https://`, `email` that is not a valid address, `photo` smaller than 320 by 320 px or not square (1 percent tolerance), `photo` without `photoAlt` (`photoAlt` 1 to 120 characters), and en and uk differing in `links`, `email` or `photo`. Messages follow `specs/011-multi-author/contracts/content-contract.md`.
- [x] T003 [P] Write `src/lib/disciplines.ts` (pure): `parseDisciplineId(entryId)` for `<id>.<locale>.md` with the same id pattern as a tag; `validateDisciplines(entries)` that throws, naming the file, on: bad file name, a missing language, `label` not 1 to 40 characters, `description` not 1 to 160 characters.
- [x] T004 Edit `src/lib/posts.ts`: add `author: string` and `discipline: string | undefined` to `PostEntryLike.data` and `Post`; change `validatePosts(entries, refs)` where `refs = { authorIds: Set<string>, disciplineIds: Set<string> }` to throw `Posts: <file>: author "<id>" does not exist. Defined authors: <sorted ids>.`, the same for discipline, a missing discipline on a post whose normalised tags do not include `life`, and `Posts: "<slug>" differs in author: <files>` / `differs in discipline` for a pair. A `life` post may have no discipline; if it has one it must exist. `publishedPosts` copies both fields. Depends on T002, T003.
- [x] T005 Edit `src/content.config.ts`: add collections `authors` (glob `**/*.md` in `./src/content/authors`, id kept as the path without `.md`) with schema `name` 1 to 80, `role` 1 to 80, `links` array of `{label, href}` default `[]`, `email` optional, `photo: image().optional()`, `photoAlt` optional max 120; `disciplines` (glob in `./src/content/disciplines`) with `label` 1 to 40 and `description` 1 to 160; `docs` (glob in `./src/content/docs`) with `title` and `description` (added in T046, because the glob loader warns while the folder does not exist). Add `author: z.string().min(1)` and `discipline: z.string().optional()` to `posts`.
- [x] T006 Edit `src/lib/posts-data.ts`: load the authors and disciplines collections, call `validateAuthors` and `validateDisciplines`, pass the id sets to `validatePosts`, export `getAuthors()` and `getDisciplines()` with the same one-load cache. Depends on T004, T005.
- [x] T007 [P] Content: create `src/content/authors/arsen-saladikhanov/index.en.md` and `index.uk.md` from facts already given: `name: "Arsen Saladikhanov"`, `role` "Software engineer" (uk: "Software engineer"), `links` from `site.links.linkedin` and `site.links.github` only, no `email`, no photo; the bio is the existing text of `src/content/about/about-me/index.en.md` and `index.uk.md`. Do not add any fact. Ukrainian role and bio: needs native review.
- [x] T008 [P] Content: create `src/content/disciplines/{engineering,design,qa,management,mobile}.{en,uk}.md` with the labels Engineering / Інженерія, Design / Дизайн, QA / QA, Management / Менеджмент, Mobile / Мобільна розробка and a one-sentence `description` each in both languages (needs native review).
- [x] T009 Add `author: arsen-saladikhanov` and `discipline: engineering` to the frontmatter of the six files in `src/content/posts/bff-*/index.{en,uk}.mdx`. Depends on T005.
- [x] T010 [P] Write `tests/authors.test.ts` and `tests/disciplines.test.ts` covering every error case in T002 (including a photo under 320 by 320 px and a non-square photo) and T003 and one valid pair each; extend `tests/posts.test.ts` with the new author and discipline cases of T004 (missing, undefined id, pair mismatch, `life` post without discipline passes, non-life post without discipline fails, the error lists the defined ids).
- [x] T011 Add UI strings to `src/i18n/ui.ts`, same keys in both languages: `authors.title`, `authors.description`, `authors.lead`, `authors.empty`, `authors.all`, `author.by` ("By {name}"), `author.posts` ("Posts by {name}"), `disciplines.all` ("All"), `disciplines.label` (nav label "Disciplines"), `contribute.title`, `contribute.description`, `nav.authors`, `nav.contribute`, `footer.contribute`. Ukrainian text needs native review. `tests/i18n.test.ts` must still pass (equal key sets).
- [x] T012 Add `authorPath(id, locale)` in `src/lib/authors.ts` and `disciplinePath(id, locale)` in `src/lib/disciplines.ts` (`/authors/<id>/`, `/disciplines/<id>/`, with the `/uk` prefix; tests in T010). The route-table keys `authors` and `contribute` in `src/i18n/routes.ts` move to T017 and T047, because the sitemap lists every route key and `check-seo` fails on a page that is not built.

**Checkpoint**: `npm test`, `npx astro check` and `npm run build` pass; the site looks unchanged because no page uses the new fields yet.

## Phase 3: User Story 2 - Author pages (Priority: P1)

**Goal**: a reader opens an author page and finds the profile and every published post by that author; the authors index lists everyone live.

**Independent Test**: quickstart section 1, author parts, both languages; section 2 author cases.

- [x] T013 [P] [US2] Add `authorIndex(posts, authors, locale)` to `src/lib/authors.ts`: one entry `{ id, name, role, bio, links, email, photo, photoAlt, count, posts }` per author with at least one published post in that language; posts newest first then title (same order as `tagIndex`); authors by post count descending then name. An author with no published post in the language is absent. Add `tests/authors.test.ts` cases for order, count, absent author, draft not counted.
- [x] T014 [US2] Add `authorStaticPaths(locale)` to `src/lib/posts-data.ts` returning `params: { id }` and props `{ author, Content, posts, paths }` (`Content` is the bio rendered with `render(entry)`; also export a pure `firstSentence(body, max = 160)` in `src/lib/authors.ts` for meta descriptions, with a test), where `paths` lists the other language only when the author is live there. Same shape as `tagStaticPaths`. Depends on T013.
- [x] T015 [US2] UI brief, then build `src/components/AuthorAvatar.astro`: with a photo, an `astro:assets` image with `width`, `height`, `alt` from `photoAlt`, AVIF/WebP; without, a drawn tile with the initials (original art, no stock image), `aria-hidden="true"`; sizes 48 and 120 px; both themes; no gloss. The author name is always real text next to it.
- [x] T016 [US2] Build `src/components/pages/AuthorPage.astro` (profile: avatar, H1 name, role, bio rendered from Markdown, links with `rel="me noopener"`, email as `mailto:` only when set, count via `countText`, then `PostList`) and `src/components/pages/AuthorsPage.astro` (H1, lead, one row per live author: name linking to the page, role, count; written empty state `authors.empty`; `/authors/` is built even when no author is live). Styles in the existing post stylesheet; rows not cards. Depends on T013, T015.
- [x] T017 [US2] Add the route key `authors` (`/authors/`, `/uk/authors/`) to `src/i18n/routes.ts`. Create the routes `src/pages/authors/index.astro`, `src/pages/authors/[id].astro`, `src/pages/uk/authors/index.astro`, `src/pages/uk/authors/[id].astro` as thin files over the page components, with title, description (first sentence of the bio, max 160 characters), `paths` and `switchFallback={routes.authors.uk|en}`. Depends on T014, T016.
- [x] T018 [US2] Add Authors to `src/components/SiteNav.astro` (Posts, Guides, Life, Authors, About) and check the header at 320, 375 and 768 px in both languages; if five pills do not fit, stop and ask the owner before moving anything.
- [x] T019 [US2] Run `npm run verify`; screenshot author page and index at 320, 768 and 1280 px, light and dark, en and uk, to `specs/011-multi-author/review/us2/`; run the `web-design-guidelines` audit on the new pages; write `review/us2/README.md` with results and gaps.

**Checkpoint (review gate)**: the owner's author page lists his three BFF posts in both languages.

## Phase 4: User Story 1 - Byline (Priority: P1)

**Goal**: every post and every list row names the author, linking to the author page.

**Independent Test**: quickstart section 1, byline parts; a post with a missing author fails the build.

- [x] T020 [P] [US1] UI brief, then build `src/components/Byline.astro`: text "By <name>, <role>" (`author.by`), the name a link to the author page of the post's language; inline, no avatar; wraps at 320 px and at 200% text size.
- [x] T021 [US1] Add the byline under the metadata line in `src/components/PostPage.astro`. Add optional `authorName?: string` and `authorRole?: string` to the `Post` type in `src/lib/posts.ts` and fill them in `src/lib/posts-data.ts` by joining the author entry of the post's language, so `PostRow`, `PostList` and the tag and discipline pages keep one type. Depends on T020.
- [x] T022 [US1] In `src/components/PostRow.astro` add the author name as a link to the author page (separate from the title link, not nested) to the meta line after the date and type, as FR-005 and SC-001 require. Update `PostList.astro` if it needs the author data. Check long names at 320 px.
- [x] T023 [US1] Run `npm run verify`; screenshots of a post and a list in both languages and themes to `review/us1/`; `web-design-guidelines` audit; `review/us1/README.md`.

**Checkpoint (review gate)**: SC-001 holds for the three published posts.

## Phase 5: User Story 3 - Disciplines (Priority: P1)

**Goal**: a reader filters by discipline; a contributor adds a discipline with no code change.

**Independent Test**: quickstart sections 1 (disciplines) and 3.

- [x] T024 [P] [US3] Add `disciplineIndex(posts, disciplines, locale)` to `src/lib/disciplines.ts`: entries `{ id, label, description, count, posts }` for disciplines used by at least one published non-life post of that language; order by post count then label. A discipline with no published post in the language is absent. Tests in `tests/disciplines.test.ts`: order, absent, `life` post excluded, draft excluded.
- [x] T025 [US3] Add `disciplineStaticPaths(locale)` to `src/lib/posts-data.ts` (props `{ discipline, posts, paths }`, other language only when live there). Depends on T024.
- [x] T026 [US3] UI brief, then build `src/components/DisciplineFilter.astro`: `<nav aria-label>` with a list of links, "All" first, one link per live discipline, `aria-current="page"` on the active one; wraps; keyboard focus ring; no script. Build `src/components/pages/DisciplinePage.astro` (H1 label, description as the lead, count, filter row, `PostList`).
- [x] T027 [US3] Create `src/pages/disciplines/[id].astro` and `src/pages/uk/disciplines/[id].astro` (title `<label> | Notatki`, description from the discipline file, `switchFallback` to `/posts/` of the other language). No `/disciplines/` index page. Depends on T025, T026.
- [x] T028 [US3] Add the `DisciplineFilter` to `src/components/pages/ListPage.astro` so `/posts/` and `/guides/` (not `/life/`) show it; "All" is current there. Show the discipline as a link next to the type in `PostPage.astro`.
- [x] T029 [US3] Run quickstart section 3 on a scratch copy (new discipline `design`, one scratch post), confirm the page, the filter link and the sitemap entry appear with no code change; revert. Then `npm run verify`, screenshots to `review/us3/`, audit, `review/us3/README.md`.

**Checkpoint (review gate)**: SC-005 holds (one click from `/posts/` to any live discipline).

## Phase 6: User Story 4 - Identity (Priority: P1)

**Goal**: no page presents Notatki as one person's blog; About stays the owner's page as builder of the platform.

**Independent Test**: quickstart section 4.

- [x] T030 [US4] Edit `src/config/site.ts`: add `ownerAuthorId: 'arsen-saladikhanov'`, `tagline` per language ("Notes from everyone who builds software" / "Нотатки тих, хто створює софт", uk needs native review) and `repoUrl: string | null = null` with a comment "owner confirms; proposed https://github.com/Saladikhanov/notatki". Keep `bio`, `author` and `links` unchanged (they describe the owner). Update `tests/site.test.ts`, and add a test that the owner's English author profile has `name` equal to `site.author.name`.
- [x] T031 [US4] Rewrite in `src/i18n/ui.ts`, both languages: `home.title`, `home.description`, `home.intro1`, `home.intro2`, `posts.description`, `about.description` (about the owner as builder of the platform, mentions other authors), `life.description` and the `ipod.label`. No "personal blog", no site-wide first person, no "Open to roles". Change the Ukrainian nav label `nav.about` to "Про проєкт" (needs native review). Check each text against the spec's Assumptions (no invented fact).
- [x] T032 [US4] Edit `src/components/pages/HomePage.astro`: H1 site name (unchanged), `site.tagline[locale]` as the lead, intro paragraph about the publication and its roles, a discipline links list and a list of live authors (name, role; links to their pages), then latest posts. UI brief and `frontend-design` first; no cards, no new gloss.
- [x] T033 [US4] Footer and controls. (a) Edit `src/components/SiteFooter.astro`: show the tagline instead of `site.bio` (not on home); keep the LinkedIn, GitHub and email navigation exactly as today (owner decision 2026-12-10); links: Tags now, Contribute is added in T047. (b) The language and theme controls are too crowded in the footer: write a short UI brief with two or three placement options and their trade-offs (for example compact controls in the header, or one preferences link to a small page; 44 px targets, no new gloss, works at 320 px), show the owner a screenshot of each, and **stop for the owner's choice before building**. Then build the chosen option, remove the controls from the footer, and update the `LangSwitch` and `ThemeToggle` comments and the 2026-12-09 note in `docs/design.md`.
- [x] T034 [US4] UI brief, then edit `src/components/pages/AboutPage.astro` (and the About intro text in `src/content/about/about-me/index.{en,uk}.md` only if its wording says "this blog is mine"): state that the page is about the owner as the builder of the platform and that other people write here, and link to Authors (the Contribute link is added in T047). Do not change the iPod machine.
- [x] T035 [US4] Write `tests/identity-copy.test.ts`: for both languages, no `ui` string, `site.tagline` or description contains "personal blog", "особистий блог" or "Open to roles" (case-insensitive). After a build run `grep -ril "personal blog" dist` and the Ukrainian equivalent (quickstart section 4). First-person wording is checked by hand in T036, not by a script.
- [x] T036 [US4] Run `npm run verify`; screenshots of home, About and footer at 320, 768 and 1280 px, both themes and languages, to `review/us4/`; audit; `review/us4/README.md`; read home, footer and meta descriptions in both languages for site-wide first person (SC-002); list the Ukrainian copy awaiting native review.

**Checkpoint (review gate)**: SC-002 holds.

## Phase 7: User Story 5 - Credit in SEO, feeds and cards (Priority: P2)

**Goal**: structured data, RSS, the share card and the sitemap credit the real author.

**Independent Test**: quickstart section 5.

- [x] T037 [P] [US5] Edit `src/lib/seo/jsonld.ts` (pure): `website()` gains an optional `publisher` (`Organization` with `name` and `url` only); `person()` gains optional `id` (`@id`), `image` and `jobTitle` from the role, makes `address` optional (omit when no city); `blogPosting()` takes the post's author name and URL (already does). Update `tests/seo-jsonld.test.ts`: publisher present, no email anywhere, `@id` set.
- [x] T038 [US5] Edit `src/lib/seo/data.ts`: `websiteJsonLd` adds the publisher from `site.name` and the site URL; `blogPostingJsonLd(post, siteUrl, image)` uses the post's author name and the author page URL instead of `site.author`; new `authorJsonLd(author, locale, siteUrl)` (provided facts and https links only; `@id` = author page URL; `image` only with a photo); `personJsonLd` for About uses `@id` = the page URL of `site.ownerAuthorId` only when that author page exists in the language. Depends on T037, T013.
- [x] T039 [US5] Add the JSON-LD to the author page route files (T017) and keep `Base.astro`'s head handling of `jsonLd` blocks; head tags for author, authors index, discipline and contribute pages follow `contracts/seo-contract.md` (titles, descriptions, canonical, hreflang only when both languages exist).
- [x] T040 [P] [US5] Edit `src/lib/seo/feed.ts`: `FeedItem.author` (string); channel declares `xmlns:dc="http://purl.org/dc/elements/1.1/"`; each item adds `<dc:creator>`; no email. Update `src/pages/rss.xml.ts`, `src/pages/uk/rss.xml.ts` (or the shared endpoint) to pass the author name; update `tests/seo-feed.test.ts`.
- [x] T041 [P] [US5] Edit `src/lib/seo/card.ts` and `card-render.ts`: add `authorName` to `CardData`, show it in the meta row after type and date, pass it through `fitTitle` with a limit that fits one line in Cyrillic; update the endpoints `src/pages/og/[slug].png.ts` and `src/pages/uk/og/[slug].png.ts`; update `tests/seo-card.test.ts`. Re-run `scripts/check-contrast.ts` (colour pairs unchanged).
- [x] T042 [P] [US5] Edit `src/pages/sitemap.xml.ts`: add `authors` and `contribute` through the route table (already looped via `pageKeys`), add one entry per live author and one per live discipline with alternates only where both languages exist; update `tests/seo-sitemap.test.ts`.
- [x] T043 [P] [US5] Edit `src/lib/page-types.ts`: add `authors`, `author`, `discipline`, `contribute` to `PageType`, `pageTypes` and the detection rules; update `tests/page-types.test.ts` and confirm `scripts/list-page-types.ts` lists them.
- [x] T044 [US5] Extend `scripts/check-seo.ts` with the failures in `contracts/seo-contract.md`: standard head tags on author, authors, discipline and contribute pages; post `BlogPosting` author equals the byline author and links to an existing page; `WebSite` has `publisher`; every feed item has `dc:creator`; "personal blog" appears nowhere in built HTML, and the guide contains no `LICENCE-WORDING-PENDING` marker (this last check runs for release builds only, so development builds still pass). Depends on T038, T040, T042.
- [x] T045 [US5] SC-006 check: build a scratch copy with a second author and a post by them (read `scripts/with-sample-posts.sh` first and confirm it copies the authors and disciplines content; if not, extend the scratch steps, kept out of the repo), run `node scripts/check-seo.ts` and confirm each post is credited to its own author in JSON-LD, feed and card. Then `npm run verify`, `review/us5/README.md` with real output.

**Checkpoint (review gate)**: `check-seo` passes on the real build and on the two-author scratch build.

## Phase 8: User Story 6 - Contributor guide (Priority: P2)

**Goal**: a prospective author can list what to provide in under two minutes.

**Independent Test**: quickstart section 6.

- [x] T046 [P] [US6] Write `src/content/docs/contribute.en.md` and `contribute.uk.md` (frontmatter `title`, `description`). Content: what Notatki is, who it is for, the files and fields for an author profile, a post and (optionally) a new discipline, with the examples from `contracts/content-contract.md`; the bilingual rule and how to ask for translation help; review and approval by the owner (facts, both languages, writing standard `Writing Standard` of the constitution); the CC BY licence with the visible marker `LICENCE-WORDING-PENDING` next to the licence sentence until the owner gives the final wording; write the guide in STE style (constitution Writing Standard: one instruction per sentence, about 20 words or fewer, active voice, one term for one meaning) in both languages, and have `tests/contribute-guide.test.ts` warn on sentences above 30 words; cross-posting with a canonical link back; step-by-step pull request help for people who do not use Git; a note that an author page appears with the first published post. The repository link renders only when `site.repoUrl` is set. Ukrainian: natural, needs native review.
- [x] T047 [US6] Add the route key `contribute` (`/contribute/`, `/uk/contribute/`) to `src/i18n/routes.ts`. Build `src/components/pages/ContributePage.astro` (renders the `docs` entry with the post stylesheet and the code copy button) and routes `src/pages/contribute/index.astro`, `src/pages/uk/contribute/index.astro`; title and description from the guide frontmatter. Then add the Contribute links to the footer (`SiteFooter.astro`) and to the About page (`AboutPage.astro`). Depends on T046.
- [x] T048 [P] [US6] Write `tests/contribute-guide.test.ts`: the guide in both languages exists and mentions every required field name (`name`, `role`, `links`, `photoAlt`, `label`, `description`, `author`, `discipline`, `title`, `summary`, `date`, `tags`, `type`) and the words CC BY; fails if a field is added to the schema in `content.config.ts` without being mentioned.
- [ ] T049 [US6] Time the guide with someone who has not seen the repo (target under 2 minutes to list files and fields, SC-003) and record the real time or "not measured" in `review/us6/README.md`; run `npm run verify`; screenshots; audit.

**Checkpoint (review gate)**: the guide builds in both languages and the test passes.

## Phase 9: Polish, governance and docs

- [x] T050 Run `/speckit-constitution` to amend `.specify/memory/constitution.md` to 1.5.0 (MINOR): replace "recruiter-facing" in principle III's rationale with a rule that honesty covers every author's facts and that no author fact, link or photo is invented; note the multi-author decision and date. Do not remove a principle.
- [x] T051 Update `CLAUDE.md`: "Personal dev blog" and the Intention section become the publication description; record the 2026-12-10 decisions (multi-author, tagline, About stays the owner's page, authors and disciplines as content, pull request submission, owner approval, CC BY, both languages for every author); replace the Home "name as H1, short bio" line with the tagline and authors; update the recruiter signals and status lines (feature 011) and the pages list; keep the owner's bio and contact facts as given.
- [x] T052 [P] Update `docs/design.md` with the author avatar tile and the discipline filter row only if tokens or rules changed; otherwise note "no change" in the results file.
- [x] T053 [P] Update `README.md` with the new content folders and a link to the contributor guide.
- [x] T054 Walk the whole of `specs/011-multi-author/quickstart.md` including the failure cases (section 2) and the Lighthouse, screenshot, keyboard and link checks (section 7); write `specs/011-multi-author/review/quickstart-results.md` with real output and a "Known open gaps" list: native review of Ukrainian copy, CC BY wording and version, repository URL, Lighthouse CI numbers.
- [x] T055 Run `/speckit-analyze` and `/speckit-converge`; fix or record every finding. Report that the repository has not been deployed and that nothing was published.

## Dependencies and order

- T001 first. T002 and T003 in parallel, then T004, T005, T006, T009; T007, T008, T010, T011, T012 can run beside them once T002 and T003 exist.
- Phase 2 blocks everything. US2 (Phase 3) before US1 (Phase 4) because the byline links to the author page. US3 (Phase 5) needs only Phase 2 and `ListPage`, so it can run beside US1 after US2. US4 (Phase 6) needs US2 and US3 (home lists authors and disciplines). US5 needs US2 and US3. US6 adds the Contribute links to the footer and About in T047, so US4 never links to a page that does not exist yet. T033 stops for the owner's choice on the language and theme controls.
- Phase 9 runs last. T050 must precede T051.

## Parallel examples

- After T003: T007, T008, T010, T011 together.
- US5: T037, T040, T041, T042, T043 in parallel (different files), then T038, T039, T044.

## Implementation strategy

- **MVP**: Phases 1 to 4 (data layer, author pages, byline). That makes the site honestly multi-author for readers, with the identity copy (Phase 6) following before anything is shared publicly.
- **Do not deploy** between phases; the owner approves any deploy. Nothing is published unasked.
- Stop at each review gate, report real results, and list gaps.
