---

description: "Task list for post diagrams"
---

# Tasks: Post diagrams

**Input**: `specs/010-post-diagrams/` (spec.md, plan.md, research.md, data-model.md, contracts/, quickstart.md)

**Prerequisites**: spec.md and plan.md approved (2026-12-10, owner accepted HTML and CSS drawing). No approval gates beyond the review gates: no new dependency, no deploy, no external service.

**Tests**: pure label rules get `node --test` tests; the drawings are checked by a real build, `check-seo`, `check-links`, `check-contrast`, screenshots and the quickstart.

**Organization**: by user story. After each phase: list changed files, run `npm run verify`, report real output, list gaps, stop at the review gate. Plan the drawings with the `frontend-design` skill before building (T003), and audit them with `web-design-guidelines` (T019).

## Format: `[ID] [P?] [Story] Description`

- **[P]**: can run in parallel (different files, no unfinished dependency)
- **[Story]**: US1 see the diagrams, US2 read without seeing, US3 fit any theme and screen

## Phase 1: Setup

- [x] T001 Run `npm run verify` on the current tree and record the baseline (tests, pages, check results) in `specs/010-post-diagrams/review/baseline.md`.

## Phase 2: Foundational (blocks all stories)

- [x] T002 [P] Write `src/lib/diagrams.ts` (pure, no Astro import): the `DiagramLabels` type, `diagramLabels(registry, name, locale)` and `assertDiagrams(registry)`. Errors per `data-model.md`: `Diagrams: "<name>" has no <field> in <locale>`; `Diagrams: "<name>" description in <locale> needs at least 3 sentences`; `Diagrams: "<name>" has different label keys in en and uk`; `Diagrams: unknown diagram "<name>"`. Add `tests/diagrams.test.ts` for each error and for a good registry. Per FR-002, FR-003, FR-007.
- [x] T003 [P] Plan the drawing with the `frontend-design` skill (a short written brief in `specs/010-post-diagrams/review/design-brief.md`: boxes, connectors, accent, the row-to-column switch, dashed rules; check it against `plan.md` "UI brief" and `docs/design.md` "Craft rules"), then write `src/styles/diagram.css`: `.dgm`, `.dgm__picture`, `.dgm-row`, `.dgm-node`, `.dgm-node--accent`, `.dgm-node--hidden`, `.dgm-link`, `.dgm-link--dashed`, `.dgm-pod`, the caption and the `details` description; container query at 36em; borders and lines in the muted text colour; forced colours (`CanvasText`) and print rules; no animation, no gloss. Per FR-004, FR-005, FR-008, FR-009, R-05, R-06, R-07.
- [x] T004 [P] Add the UI string `diagram.description` ("Text description" / "Текстовий опис") to `src/i18n/ui.ts` in both languages and extend `tests/i18n.test.ts`. Per `contracts/diagram-markup.md`.
- [x] T005 Write `src/components/diagrams/labels.ts`: the typed registry for `bff-without`, `bff-with`, `token-cookies` and `pod-calls`, each with `en` and `uk` title, caption, description (at least 3 sentences that name every actor, connection and marked fact) and the label keys the drawing uses. English in the STE-style of the posts; Ukrainian written, not word for word, with the same terms as the posts. Make the registry pass `assertDiagrams` in a test in `tests/diagrams.test.ts`. Per FR-003, FR-007, FR-012. The label keys may change while T007 to T010 build the drawings; keep both languages in step. Depends on T002.
- [x] T006 Write `src/components/mdx/Diagram.astro` (the figure shell per `contracts/diagram-markup.md`: reads the language with `localeFromPath(Astro.url.pathname)`, calls `diagramLabels`, renders the `figure`, caption, `details` description and the `aria-hidden` picture, picks the drawing component from a map) and register `Diagram` in the MDX component map in `src/components/PostPage.astro`; import `diagram.css` there. The map is empty until T007. Depends on T002, T003, T004, T005.

**Checkpoint**: `npm test` and `npx astro check` pass; no post changed yet.

## Phase 3: User Story 1 - Understand a flow from a picture (Priority: P1) MVP

**Goal**: the three BFF posts show their diagrams in both languages and lose the ASCII sketches.

**Independent Test**: quickstart steps 1 to 3.

- [x] T007 [US1] Write `src/components/diagrams/BffWithout.astro` and `BffWith.astro` (part 1: a browser calling several endpoints; a browser calling one BFF that calls them and returns a reduced response; same items in the same places, BFF as the accent) using the primitives of `diagram.css`; add them to the map in `Diagram.astro`.
- [x] T008 [US1] In `src/content/posts/bff-one-call-per-screen/index.en.mdx` and `index.uk.mdx` replace the two ` ```text ` sketches with `<Diagram name="bff-without" />` and `<Diagram name="bff-with" />`. Open the page in dev, in both languages, light and dark; fix layout problems. This is the MVP checkpoint: stop and show the owner screenshots before T009.
- [x] T009 [US1] Write `src/components/diagrams/TokenCookies.astro` (part 2: browser, BFF, backend; the token cookie as a hidden node with a dashed border and a text tag; the readable `sessionActive` cookie; the 401 clean-up) and replace the sketch in `bff-hide-the-token/index.en.mdx` and `index.uk.mdx` with `<Diagram name="token-cookies" />`.
- [x] T010 [US1] Write `src/components/diagrams/PodCalls.astro` (part 3: one pod with a BFF container and a backend container joined by a solid local call; the public route as a dashed line that leaves the pod and comes back) and replace the sketch in `bff-calls-inside-the-pod/index.en.mdx` and `index.uk.mdx` with `<Diagram name="pod-calls" />`.
- [x] T011 [US1] Review gate: `npm run verify`; confirm no ` ```text ` flow sketch is left in the three posts (grep); confirm no diagram markup (`dgm`) is in `dist/rss.xml`, `/posts/` and `/uk/posts/` (FR-011); screenshots of the four diagrams in both languages at 1280, 768 and 320 px in light and dark; write `review/us1/README.md` with real results and gaps; stop.

## Phase 4: User Story 2 - Read the diagram without seeing it (Priority: P1)

**Goal**: every diagram is understood from its text alone.

**Independent Test**: quickstart steps 4, 5 and 11.

- [x] T012 [US2] Check the accessibility tree of each diagram page with the browser tool (a snapshot): the figure is named by its caption, the picture is hidden, the "Text description" opens by keyboard and lists the flow in order. For each diagram compare the description with the drawing and the post text, item by item, and fix gaps in `labels.ts`. Per FR-003, SC-007.
- [x] T013 [US2] Scratch checks (never in the repo): empty one caption, remove one language, and use an unknown name in a post copy; show that the build or the tests fail with the messages of `data-model.md` (errors name the diagram). Per FR-002.
- [x] T014 [US2] Review gate: write `review/us2/README.md` (T012 and T013 results, gaps); stop.

## Phase 5: User Story 3 - Fit any theme and screen (Priority: P2)

**Goal**: contrast, themes, zoom, forced colours, print, weight.

**Independent Test**: quickstart steps 6 to 10 and 12.

- [x] T015 [US3] Add the diagram colour pairs to `scripts/check-contrast.ts` (text on surface at 4.5:1; node border and connector line against the page background and the surface at 3:1; accent text), light and dark; run it. Per FR-008, SC-003, R-05.
- [x] T016 [US3] Check by hand with the browser tool: 200% zoom, forced colours (`emulate` forcedColors), and print styles (emulate print media with the browser tool and take a screenshot; if it cannot, read the print rules and say so); no sideways scroll at 320 px; smallest label at least 12 px (measure with a script). Per FR-005, SC-004.
- [x] T017 [US3] Lighthouse (accessibility, best practices, SEO) and a performance trace (LCP, layout shift) on the three post pages, mobile and desktop, on a production preview; confirm 0 added scripts and 0 added requests against the same page without the diagram (compare network lists). The browser tool's Lighthouse run has no performance score: record LCP and layout shift from the trace and mark the 95+ performance score as an open gap for feature 006's CI. Per FR-006, SC-005, SC-006.
- [x] T018 [US3] Review gate: write `review/us3/README.md` (T015 to T017 results, gaps); stop.

## Phase 6: Polish and cross-cutting

- [ ] T019 Audit the new UI with `web-design-guidelines` (figure, caption, details, drawings): focus, contrast, `translate="no"`, curly quotes, non-breaking spaces, reduced motion (none used). Fix findings in the new files only.
- [ ] T020 Write `review/quickstart-results.md` for all 12 steps of `quickstart.md` with real results and open gaps (include: Ukrainian labels have no native review).
- [ ] T021 Ask the owner before editing `CLAUDE.md`, then add one status line for feature 010. Update the memory note `later-ideas.md` (remove "post diagrams", keep the others). Assess the code against the spec by hand (or run `/speckit-converge`) and report. Set `.specify/feature.json` back to `specs/006-ci-and-deploy`.

## Dependencies and order

- T001 first. T002, T003, T004 can run together; T005 needs T002; T006 needs T002 to T005.
- US1: T007 needs T006; T008 needs T007 and stops for the owner; T009 and T010 can follow in either order; T011 needs all.
- US2 (T012 to T014) needs US1. US3 (T015 to T018) needs US1; T015 can start once T007 exists.
- Polish needs all stories.
- Review gates: T008 (MVP), T011, T014, T018, and the end of Phase 6.

## Parallel examples

- Foundational: T002, T003 and T004 touch different files.
- US1: T009 and T010 are separate files and separate posts.
- US3: T015 can run beside T012 and T013.

## Implementation strategy

MVP is Phase 2 plus part 1's two diagrams in both languages (T007, T008), shown to the owner before the rest. Then parts 2 and 3. Commit only when the owner says so.
