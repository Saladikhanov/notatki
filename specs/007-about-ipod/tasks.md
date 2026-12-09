---

description: "Task list for 007 about as iPod"
---

# Tasks: About as iPod

**Input**: Design documents from `/specs/007-about-ipod/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/, quickstart.md

**Tests**: The spec does not ask for TDD. The plan requires `node:test` tests for the pure modules (wheel maths, screen machine, content parity) and a contrast-script rule. They are included as tasks.

**Organization**: Tasks are grouped by user story. US1, US2 and US3 are P1, US4 and US5 are P2, US6 is P3.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: can run in parallel (different files, no dependency on an unfinished task)
- **[Story]**: the user story the task serves (US1 to US6)

## Rules for every task

- No new package. The stack is `astro`, `typescript`, `@astrojs/check`, `@types/node` (dev). Anything else needs new approval.
- Look up Astro APIs with the `astro-docs` MCP server. Do not rely on memory.
- Write strict, valid HTML. Close all non-void tags.
- Use tokens for every colour, space and radius. Gloss only on the selected row, the existing pill, button and traffic lights, and the iPod hardware (shaded, owner decision 2026-12-09).
- Ukrainian text is written, not machine-pasted. Mark each Ukrainian string for native review: `// uk: needs native review`.
- Files that tests import use relative imports with the `.ts` extension and no `astro:` modules.
- No fact is invented. Content files (done, talks, uses) wait for the author. Ship only sections built from the project record until then.
- Every UI phase (US1 to US5) follows the review gate in `docs/design.md`: plan with `frontend-design`, then screenshot and audit with `web-design-guidelines` before the checkpoint.
- After each phase: list changed files, run the checks in "Verification", report real output, list gaps, stop at the checkpoint, then commit with a Conventional Commit message.

## Verification (run at each checkpoint when the files exist)

`npm run check`, `npm test`, `npm run build`, `node scripts/check-contrast.ts`, `node scripts/check-fonts.ts`.

---

## Phase 1: Setup

**Purpose**: strings, tokens and the content collection shell.

- [X] T001 Add iPod strings to `src/i18n/ui.ts` in en and uk: section titles (About me, What I have done, Talks, What I use, This blog, Contact), control names (Click wheel, Menu, Select), wheel help text, "Read as plain text", "Back to the iPod", "Selected on iPod", the live-region pattern "<screen>, <item>, <n> of <total>", and the empty-page message. Mark uk strings for native review.
- [X] T002 [P] (body and wheel colours chosen by the owner on 2026-12-09, see `review/ui-plan.md`) Add iPod tokens to `src/styles/tokens.css` for light and dark (body, wheel ring, wheel label, screen ground, screen text, row, selected-row gradient, progress bar, highlight bar and tint). Take every value from `docs/design.md`. Do not invent colours; if a value is missing, stop and ask.
- [X] T003 [P] Create `src/content.config.ts` with an `about` collection: `glob({ pattern: '**/*.md', base: './src/content/about' })` and a Zod schema from `astro/zod` per `data-model.md`: `title` string 1–80 chars, `meta` optional string 0–100 chars, `order` optional integer, `links` optional list of `{ label, href }` with `href` starting `https://`.

**Checkpoint**: `npm run check` passes.

---

## Phase 2: Foundational

**Purpose**: logic every story needs. Blocks all stories.

- [X] T004 Create `src/lib/about.ts`: `aboutSections` (about-me, done, talks, uses, blog, music, contact in that order), `loadAbout(entries, locale)` that groups by section and item, derives section, item and locale from the path `<section>/<item>.<locale>.md`, drops empty sections, marks `kind` text (one item) or list (more), sorts by `order` then file name, and throws the exact errors in `contracts/content-contract.md` (missing language, unknown section folder, duplicate item). It takes plain objects so tests do not need `astro:content`.
- [X] T005 [P] Write `tests/about-content.test.ts`: missing language fails with `About: section "talks", item "x": missing language "uk".`; unknown folder fails; duplicate item fails; empty section dropped; one item gives `text`, two give `list`; order and sort rules.
- [X] T006 [P] Create `src/scripts/ipod/wheel.ts` (pure): turns pointer positions around a centre into signed steps, one step per 30 degrees, wrap at ±180 degrees, plus a wheel-delta accumulator (one step per 100 units). Write `tests/ipod-wheel.test.ts` (clockwise, counter-clockwise, wrap, partial turns carry over, fast turns end on the right count).
- [X] T007 [P] Create `src/scripts/ipod/machine.ts` (pure): state `{ stack, screen, sectionIndex, itemIndex, scroll }` and transitions from `data-model.md` (menu to list or reading, list to reading, Menu pops, Menu on menu is a no-op, steps clamp, no wrap). Write `tests/ipod-machine.test.ts` covering every transition and SC-004 (back to menu in at most 2 presses).
- [X] T008 Update `src/scripts/theme-init.js` to also add class `js` to `<html>` before paint. Keep it inline and tiny. Check the new size.
- [X] T009 Extend `scripts/check-contrast.ts`: add the iPod pairs (screen text, row, meta line, progress bar, highlight, labels) in both themes. Update its comment to constitution v1.4.1. The jelly pairs stay reported, never failing (the pill, primary button and iPod selected row); any other low pair MUST fail. The label rules (semibold, 16px or larger, dark text shadow) are checked in the browser in T022 and T035 with `getComputedStyle`.

**Checkpoint**: `npm test` passes; `node scripts/check-contrast.ts` reports real output.

---

## Phase 3: User Story 1 — Read the About page as plain text (P1)

**Goal**: the page is a complete article with no JavaScript.

**Independent test**: JavaScript off, open `/about/` and `/uk/about/`. All text shows in order, no iPod control.

- [X] T010 [P] [US1] Create `src/content/about/about-me/index.en.md` and `index.uk.md`: move the existing wording of `about.p1` in `src/i18n/ui.ts` (en and uk) into the files. Add no new fact. Mark uk for native review. Author confirms before release (SC-011).
- [X] T011 [P] [US1] Create `src/content/about/blog/index.en.md` and `index.uk.md`: move the existing wording of `about.p2` and `about.p3` in `src/i18n/ui.ts` (en and uk) into the files. Add no new fact.
- [X] T012 [US1] Create `src/components/ipod/AboutArticle.astro`: one `<section id data-section>` per About section with an `h2`, one `<article data-item>` per item with `h3` (only when it differs from the section title) and the meta line, rendered body via `render()`, and links. The contact section is generated from `contactLinks()` in `src/config/site.ts`. Follows the markup in `contracts/dom-contract.md`.
- [X] T013 [US1] Rewrite `src/components/pages/AboutPage.astro`: call `getCollection('about')` and `loadAbout`, render the H1 and `AboutArticle`; if no sections exist, render the written empty message and no iPod. Keep `src/pages/about.astro` and `src/pages/uk/about.astro` thin. Remove the placeholder `about.p1` to `about.p3` strings from `src/i18n/ui.ts` only after T010 and T011 have moved them.
- [X] T014 [US1] Create `src/styles/ipod.css` with the article styles only: 65ch column, 18px text at wide, a visible skip target, no overflow at 320px and 200% text. Import it inside `src/components/pages/AboutPage.astro` so it loads on this page only.
- [X] T015 [US1] Verify US1 (quickstart 3): no-JS iframe check in both languages; confirm title, description, canonical and hreflang for the page in both languages (FR-026); screen reader order by accessibility snapshot; no duplicated text; remove one language of a test item and confirm the build fails, then restore it.

**Checkpoint**: US1 works alone. Commit: `feat: render about page as plain article`.

---

## Phase 4: User Story 2 — Browse with the click wheel on a wide screen (P1)

**Goal**: iPod beside the article; wheel drives selection and highlight.

**Independent test**: at 1280px turn the wheel through every section. The highlight always matches.

- [X] T016 [US2] Plan the iPod UI with the `frontend-design` skill (body, three screens, wheel, buttons, states from the plan's UI brief). Write the result to `specs/007-about-ipod/review/ui-plan.md` and check it against `docs/design.md` "Craft rules". Fix the covers: one original typographic cover per section, built from its title, no drawn art.
- [X] T017 [US2] Create `src/components/ipod/IpodScreens.astro` and `src/components/ipod/IpodPlayer.astro`: frame (container with `aspect-ratio`), menu, list and reading layers, original typographic covers, wheel group with Menu and Centre buttons, help text, live region, "Read as plain text" link. Controls render `disabled` until ready. Markup follows `contracts/dom-contract.md`.
- [X] T018 [US2] Style the iPod in `src/styles/ipod.css`: container units (`cqw`), shaded body, bezel and wheel, selected row with the approved jelly gradient, white semibold label ≥16px with dark text shadow, header and rows, preview panel, reading screen with 11px progress bar, `max(1rem, …)` text floor. State changes ≤120ms; none under reduced motion.
- [X] T019 [US2] Create `src/scripts/ipod/element.ts` and `src/scripts/ipod/index.ts`: `<ipod-player>` custom element that builds the screens from the article, uses `machine.ts` and `wheel.ts`, handles pointer drag with `setPointerCapture`, wheel events and button clicks, and sets `data-ready`. Include the script from `IpodPlayer.astro` with a processed `<script>`. Keep to the plan's file layout.
- [X] T020 [US2] Highlight and scroll: set `data-selected` on the matching article section, scroll it into view (`block: 'nearest'`, `auto` under reduced motion), show the "Selected on iPod" label, and select on iPod when an `h2` in the article is clicked. Style the 4px bar and tint in `src/styles/ipod.css`.
- [X] T021 [US2] Wide layout in `src/styles/ipod.css`: from `900px` two columns, sticky iPod (max 400px) left, article right. Text on the article is larger than the screen text (FR-013).
- [X] T022 [US2] Verify US2 (quickstart 4, mouse part) at 1280px in both themes: drag the wheel, press Centre and Menu, confirm highlight matches in every step (SC-006), reading progress, reduced motion. Screenshot.

**Checkpoint**: US2 works. Commit: `feat: add click wheel ipod to about page`.

---

## Phase 5: User Story 3 — Use the iPod on a phone (P1)

**Goal**: only the iPod shows below 900px, readable at 375px.

**Independent test**: at 375px read one full section on the screen without zooming.

- [X] T023 [US3] Narrow layout in `src/styles/ipod.css`: below 600px iPod full-bleed (`max-width: 599px`, as in 001); from 600px to 899px centred, max 420px; under `html.js` hide the article below 900px until `#plain` is the target. Reserve the iPod frame size from first paint (no CLS).
- [X] T024 [US3] `touch-action: none` on the wheel ring only. Confirm in the element that a touch drag on the ring does not scroll the page and a drag outside does. Landscape phone: iPod fits. Owner checked on a real phone on 2026-12-09: the drag on the click wheel works. Not reported by the owner: that a drag outside the ring scrolls the page, and the landscape fit.
- [X] T025 [US3] "Read as plain text" and "Back to the iPod" links (CSS-only, `:target`). Style at 44px targets.
- [X] T026 [US3] Verify US3 (quickstart 5): emulate 375×667 touch; check computed font size ≥16px on the reading screen, no sideways scroll, drag behaviour, plain-text switch both ways. Check 320 and 768. Screenshot.
- [X] T027 [US3] Measure CLS in 72 loads at 375px and 1280px (same method as 001). Expected 0. If not 0, fix before the checkpoint. Measured 2026-12-09: 72 cold loads (18 each at 375 and 1280 px, en and uk), max CLS 0.

**Checkpoint**: US3 works. Commit: `feat: make about ipod work on phones`.

---

## Phase 6: User Story 4 — Keyboard and assistive technology (P2)

**Goal**: every control works without a pointer, and the page announces changes.

**Independent test**: with the keyboard only, open every section, read it, return to the menu.

- [X] T028 [US4] Keyboard in `src/scripts/ipod/element.ts`: arrows step, Enter acts as Centre, Space on buttons, Escape acts as Menu. Focus order: skip link, nav, ring, Menu, Centre, plain-text link. No trap.
- [X] T029 [US4] Live region: announce `"<screen>, <item>, <n> of <total>"` in the page language, debounced to the last value within 120ms. Keep the visible screen `aria-hidden` and the article as the only reading source.
- [X] T030 [US4] Focus rings: 3px ring on the ring group, Menu, Centre and the plain-text link, in both themes. Targets ≥44px.
- [X] T031 [US4] Verify US4 (quickstart 4, keyboard part): keyboard-only run of SC-005 in both languages; accessibility snapshot for roles and names; Lighthouse accessibility on both pages. Verified 2026-12-09 with real key presses in en and uk; Lighthouse accessibility 100.

**Checkpoint**: US4 works. Commit: `feat: add keyboard and screen reader support to about ipod`.

---

## Phase 7: User Story 5 — Ukrainian and both themes (P2)

**Goal**: full Ukrainian page; light and dark iPod, no flash.

**Independent test**: `/uk/about/` in both themes at 375px and 1280px.

- [X] T032 [US5] Preload the `--font-ipod` faces on the About page only, through `fontData['--font-ipod']`, in `src/components/PageHead.astro` (new prop) or in the page. Confirm `і ї є ґ` render in Source Sans 3.
- [X] T033 [US5] Check the dark iPod tokens against the approved dark screens in `docs/design.md`, with the manual toggle and the media query. No wrong-theme flash (screenshot sequence). Verified 2026-12-09: dark screenshots at 375, 768 and 1280 px, contrast script passes.
- [X] T034 [US5] Long Ukrainian titles: wrap in the reading title, ellipsis in list rows. Test with the longest title at 320px and 200% text. Checked 2026-12-09: wraps and ellipsis work, no sideways scroll at 320 px and 200% text. The screen keeps its height, so it shows about one row; accepted by the owner as a known limit.
- [X] T035 [US5] Verify US5 (quickstart 6): both languages, both themes, four widths; run `node scripts/check-contrast.ts` and `node scripts/check-fonts.ts`; Lighthouse on all combinations. Report real scores. Checked 2026-12-09: Lighthouse on all 8 combinations (en/uk, light/dark, desktop/mobile) accessibility, best practices and SEO 100; `check-contrast.ts` passes except the documented jelly exception; `check-fonts.ts` OK for і ї є ґ. Screenshots exist at 375, 768 and 1280 (final-about-*); 320 was checked in T034.

**Checkpoint**: US5 works. Commit: `feat: localize about ipod and verify themes`.

---

## Phase 8: User Story 6 — Share a section (P3)

**Goal**: a link opens the chosen section.

**Independent test**: open `/about/#talks` with and without JavaScript.

- [X] T036 [US6] On load, read `location.hash` and select that section. On every open, call `history.replaceState` with the section hash (no history step). Hash links in the article select the section on the iPod.
- [X] T037 [US6] Verify US6 (quickstart 7). Without JavaScript the hash jumps to the section. With JavaScript back leaves the page. A hash that matches no section is ignored.

**Checkpoint**: US6 works. Commit: `feat: add section links to about page`.

---

## Phase 9: User Story 7 — Play music on the iPod (P2)

**Goal**: three royalty-free tracks play on the iPod with Play/Pause, Next and Previous on a Now Playing screen.

**Independent test**: with three tracks, play, pause, skip both ways, let a track end; no audio request before the first press.

**Blocked on the owner**: the three audio files, titles, artists, licences and source links (T056). Build with temporary test tones and delete them. Do not commit test audio and do not download music.

- [X] T044 [US7] Remove the automatic tour: `tourAction` in `src/scripts/ipod/machine.ts` and its test, and `startTour`, `stopTour`, `tick` and the `tour` action in `src/scripts/ipod/element.ts`. The Play/Pause button renders only when music tracks exist.
- [X] T045 [US7] Add `music` to `aboutSectionIds` in `src/lib/about.ts` (between `blog` and `contact`). Extend the schema in `src/content.config.ts` with `audio` (path starting `/audio/`, ending `.mp3`, `.m4a` or `.ogg`). In `loadAbout` fail the build for the errors in `contracts/content-contract.md` (missing audio, audio outside music, missing credit or link, more than 3 tracks). Add cases to `tests/about-content.test.ts`.
- [X] T046 [P] [US7] Add strings to `src/i18n/ui.ts` in en and uk: the Music section title, the audio error message, and the Play/Pause accessible name. Mark uk for native review. Do not translate "Menu".
- [X] T047 [P] [US7] Create `src/scripts/ipod/player.ts` (pure): previous (restart after 3 seconds, else previous track), next (stop and reset on the last), end handling, and time format (no volume, see FR-035) (`m:ss` and `-m:ss`). Write `tests/ipod-player.test.ts` for every rule in `data-model.md`.
- [X] T048 [US7] In `src/components/ipod/AboutArticle.astro` render music items with `data-audio`, the credit, the source link and `<audio controls preload="none">`. In `src/styles/ipod.css` hide `.about__audio` under `html.js`.
- [X] T049 [US7] Build the Now Playing screen for a track in `src/components/ipod/IpodPlayer.astro` and `src/styles/ipod.css`: typographic cover, title, artist, `n/N`, progress bar with elapsed and remaining time in mono (no volume bar, see FR-035). Keep the screen size fixed (CLS 0).
- [X] T050 [US7] In `src/scripts/ipod/element.ts` create the `Audio` object on the first Play or Select, with no preload. Handle `timeupdate`, `ended` (next, stop after the last) and `error` (written message, stop, reset). Select on a track opens Now Playing and plays; Menu leaves and the track keeps playing; Play with no track starts track 1.
- [X] T051 [US7] Controls on the track screen: Previous and Next skip tracks, the wheel does nothing on Now Playing (no volume: iOS ignores `audio.volume`; owner decision 2026-12-09). On all other screens Previous and Next keep stepping the selection.
- [X] T052 [US7] Accessibility: `aria-pressed` on Play/Pause, live-region announcement `"<title>, <artist>, <n> of <N>"` on each track change, visible focus on every control, elapsed and remaining text `aria-hidden`.
- [X] T053 [P] [US7] Update `docs/design.md`: sound plays only after a press, the Music section and Now Playing music screen, the Play/Pause button. Update `specs/007-about-ipod/review/ui-plan.md`.
- [X] T054 [US7] Verify US7 (quickstart 10) with temporary test tones: no audio request before a press, play, pause, resume, skip both ways, track end, last track end, volume, Menu keeps playing, broken path message, JavaScript off. Delete the test files. Report real output. Verified 2026-12-09 in a browser (error path with a synthetic event). See `review/quickstart-results.md`.
- [X] T055 [US7] Check script size under 8 KB gzip, 0 third-party requests, CLS 0 with the Now Playing screen open, Lighthouse accessibility, and screenshots of the Now Playing screen in both themes and both languages. Checked 2026-12-09: script 5,380 B gzip, 0 third-party requests, no audio request before a press, accessibility 100 on all 8 combinations, 4 Now Playing screenshots. CLS measured 0.0002, not exactly 0 (title width change; see quickstart-results.md).
- [X] T056 [US7] Owner supplied four CC BY 4.0 tracks by Ketsa (Free Music Archive) and one album cover (2026-12-09). Clips cut to 60 s with fades, credits in en and uk, limit raised to 4. Open: confirm the licence of the cover art before release.

**Checkpoint**: US7 works with the owner's tracks. Commit: `feat: add music player to about ipod`.

---

## Phase 10: Polish and cross-cutting

- [X] T038 [P] Check script size: under 8 KB gzip on top of the theme scripts (SC-009), and 0 third-party requests (`list_network_requests`). Measured 2026-12-09: 5.4 KB gzip script, 0 third-party requests.
- [X] T039 [P] Confirm `docs/design.md` allows the click wheel on the About page only and lists the page as the user of all three iPod screens (FR-030). Update it if iPod token values changed, and update `specs/001-site-foundation/review/craft-rules.md` references if any wording about the contrast exception still says "pill and button only". Checked 2026-12-09: `docs/design.md` allows the wheel on the About page only and lists the page as the user of the three screens.
- [ ] T040 Run the full quickstart (`quickstart.md` 1–9) and write `specs/007-about-ipod/review/quickstart-results.md` with real output.
- [X] T041 Review gate: screenshots at three widths, both themes, both languages in `specs/007-about-ipod/review/`; craft-rules walkthrough; `web-design-guidelines` audit (ignore its Title Case rule). Done 2026-12-09: screenshots, craft-rules walkthrough and guideline audit recorded in quickstart-results.md.
- [X] T042 Ask the author to confirm every fact on the page (SC-011) and to supply "What I use", "What I have done" and talks content in both languages. Add each as files per `contracts/content-contract.md`; mark uk for native review. Facts confirmed by the owner on 2026-12-09.
- [X] T043 Update `CLAUDE.md` line "React islands only where interactivity is needed" to match constitution v1.4.1 (page-scoped script first, React island only over budget). Ask the owner before saving.

---

## Phase 11: Usability and content pass (done after T044–T053, added by the analysis of 2026-12-09)

- [X] T057 [US2] Links screen, tap-to-open rows, first-use tip, scroll indicator and section title in the reading header (FR-039 to FR-042). Files: `src/scripts/ipod/machine.ts`, `element.ts`, `IpodPlayer.astro`, `ipod.css`, `ui.ts`.
- [X] T058 [US3] Wedge hit areas, press feedback with vibration on Android, no text selection or double-tap zoom (FR-043 to FR-045). Files: `element.ts`, `ipod.css`, `tokens.css`.
- [X] T059 [US2] Desktop sticky fix: `overflow: clip` on `.window` in `src/styles/shell.css`.
- [X] T060 Content from the CV, talks and Transpose in en and uk under `src/content/about/`. Open: native Ukrainian review (T042).
- [ ] T061 Verify T057 to T060 with the checks in T023 to T027 and T054, on a real phone. Partly: the owner confirmed the wheel drag on a real phone on 2026-12-09; the other checks are not recorded.

## Dependencies

- Phase 1 → Phase 2 → Phase 3 (US1) → Phase 4 (US2) → Phase 5 (US3). US3 depends on the US2 element and screens.
- US4 builds on the US2 element. US5 and US6 build on US2. US4, US5 and US6 do not depend on one another after US3.
- Task IDs T038 to T043 sit after Phase 9 on purpose; they keep their numbers.
- Phase 9 (music) builds on the US2 element and US4 accessibility. T056 (the owner's tracks) can happen at any time; T054 and T055 can run with test tones.
- Phase 10 runs last. Its tasks T038 to T043 keep their numbers.

## Parallel examples

- Phase 1: T002 and T003 together.
- Phase 2: T005, T006 and T007 together after T004; T008 and T009 are independent of them.
- Phase 3: T010 and T011 together.

## Implementation strategy

MVP is Phases 1–3: a complete plain article in both languages. The iPod follows in Phases 4–5 (US2 and US3 are both P1 and ship together on the phone). Stop at each checkpoint for review.

## Phase 12: Convergence

Added by `/speckit-converge` on 2026-12-09. Open tasks that already exist (T024, T027, T031 to T035, T038 to T043, T054, T055, T061) are not repeated here.

- [X] T062 CRITICAL Confirm the licence of the album cover in `public/audio/cover.jpg` with the artist page (Free Music Archive does not state one), or replace it with a drawn cover and delete the file, per Constitution III and FR-019 (partial) Resolved 2026-12-09: the owner confirmed the cover belongs to the tracks and falls under the same CC BY 4.0 licence (recorded in FR-033 and `docs/design.md`).
- [X] T063 Decide whether to keep the LCD pixel grid on the author photo cover (`.ipod__cover::after` in `src/styles/ipod.css`, now on every menu cover, uses two `repeating-linear-gradient` layers). Keep: record it, and the photo itself, as exceptions in FR-019 and the gradient budget in `docs/design.md`. Drop: delete the rule. Per FR-019 (contradicts) Decided 2026-12-09: keep, on every menu cover. Recorded in FR-019 and `docs/design.md`.
- [X] T064 Add requirements to `spec.md` for work built without one: the tappable header back arrow (`.ipod__back` in `src/scripts/ipod/element.ts`), the drawn cover glyphs (`src/components/ipod/CoverGlyph.astro`), the author photo cover, and the rule that the address follows the selected section, including while a track plays, per FR-018 (unrequested)
- [X] T065 Move the hash-to-section lookup out of `src/scripts/ipod/element.ts` into a pure function in `src/scripts/ipod/machine.ts` and add cases to `tests/ipod-machine.test.ts` (known hash, unknown hash, `#plain`, encoded hash), per plan: pure logic is tested with `node:test` (partial)
- [ ] T066 Get a native Ukrainian review of the labels in `src/i18n/ui.ts`, the profile text and all `*.uk.md` items under `src/content/about/` (and the credit text), then remove the `// uk: needs native review` marks, per FR-022 and Constitution II (partial) Deferred 2026-12-09: the owner did a brief check and will do the full review later; English is the priority.
- [X] T067 Resolve the tap target of the header back arrow: it is about 46 by 27 px, below the 44 px rule for controls. Either enlarge it without taking taps from the first row, or record screen taps as exempt in FR-011, per FR-011 (partial). Done: recorded in FR-011 (screen targets at least 24px high, WCAG 2.5.8; the full-size controls cover the same actions)
