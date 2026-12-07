---

description: "Task list for 001 site foundation"
---

# Tasks: Site foundation

**Input**: Design documents from `/specs/001-site-foundation/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/, quickstart.md

**Tests**: The spec does not ask for TDD. The plan requires unit tests for route and string logic (`node:test`) and two check scripts. They are included as tasks.

**Organization**: Tasks are grouped by user story. Stories US1 and US2 are P1, US3 and US4 are P2, US5 is P3.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: can run in parallel (different files, no dependency on an unfinished task)
- **[Story]**: the user story the task serves (US1 to US5)

## Rules for every task

- Only the packages `astro`, `typescript` and `@astrojs/check` may be installed. Anything else needs new approval.
- Look up Astro APIs with the `astro-docs` MCP server. Do not rely on memory.
- Write strict, valid HTML (Astro 7 Rust compiler). Close all non-void tags.
- Use tokens for every colour, space and radius. No one-off pixel values. Gloss only where `docs/design.md` allows it.
- Ukrainian text is written, not machine-pasted. Mark each Ukrainian string for native review in a code comment: `// uk: needs native review`.
- Files that tests import use relative imports with the `.ts` extension. They must not use `astro:` modules, and they read env values only through the helper in `src/config/site-url.ts`.
- Every UI phase (US1 to US4) follows the review gate in `docs/design.md`: plan it with the `frontend-design` skill before building, then screenshot and audit it with `web-design-guidelines` before the checkpoint.
- After each phase: list changed files, run the checks in "Verification" below, report real output, list gaps, stop at the checkpoint, then commit with a Conventional Commit message.

## Verification (run at each checkpoint when the files exist)

`npm run check`, `npm run build`, `node --test tests/`, `node scripts/check-contrast.ts`, `node scripts/check-fonts.ts`.

---

## Phase 1: Setup

**Purpose**: project skeleton and the three approved packages.

- [X] T001 Create `package.json` with `"private": true`, `"version": "0.0.0"`, `"type": "module"`, `"engines": {"node": ">=22.23.4"}` and scripts `dev`, `build`, `preview`, `check` (`astro check`) and `test` (`node --test tests/`) in `package.json`
- [X] T002 [P] Create `.nvmrc` containing `22` in `.nvmrc`
- [X] T003 Install `astro`, `typescript` and `@astrojs/check`. Pin TypeScript to a version that `@astrojs/check` supports (the latest, 7.0.2, needs a compatibility check first). Record the pinned versions in `package.json` (done: astro 7.4.14, @astrojs/check 0.9.12, typescript 6.0.3, because `@astrojs/check` 0.9.12 supports TypeScript ^5 or ^6 only)
- [X] T004 [P] Create `tsconfig.json` extending `astro/tsconfigs/strict` with `include` of `.astro/types.d.ts` and `**/*`, `exclude` of `dist`, and `allowImportingTsExtensions: true` (tests import `.ts` files directly) in `tsconfig.json`
- [X] T005 [P] Add `node_modules`, `dist`, `.astro`, `.env`, `.env.local` and `.DS_Store` to `.gitignore` (already covered by the existing `.gitignore`; no change needed)
- [X] T006 [P] Create `src/config/site-url.ts` exporting `DEFAULT_SITE_URL` (`http://localhost:4321`) and the pure function `resolveSiteUrl(value?: string)` that returns `value` without a trailing slash, or the default when `value` is empty. This file is the only place the rule and the default live. It does not use `import.meta.env`, so Node tests can import it in `src/config/site-url.ts`
- [X] T007 Create `astro.config.mjs` with `site` from `resolveSiteUrl(process.env.PUBLIC_SITE_URL)` imported from `./src/config/site-url.ts`, `trailingSlash: "always"`, `build.format: "directory"`, and `i18n: { locales: ["en","uk"], defaultLocale: "en", routing: { prefixDefaultLocale: false } }`. Check each option against the `astro-docs` server first. Do not set `fallback` or `redirectToDefaultLocale` in `astro.config.mjs`
- [X] T008 Create `src/env.d.ts` only if `astro check` needs it (not needed: `astro check` passes without it) (Astro 5 and later use `.astro/types.d.ts`). Run `npm run check` and confirm it starts without error in `src/env.d.ts`

**Checkpoint**: `npm run check` runs (it may report no pages yet). Commit: `chore: scaffold astro project`.

---

## Phase 2: Foundational (blocks all user stories)

**Purpose**: i18n core, site config, tokens, fonts, base layout. No user story can start before this ends.

### i18n and config

- [X] T009 [P] Create `src/config/site.ts` exporting: `name` "Notatki"; no `url` field (pages build absolute URLs from `Astro.site`, which comes from `astro.config.mjs`; reading `process.env` in a `.ts` file needs `@types/node`, which is not approved); `bio` for `en` ("Frontend team lead, 8+ years, Lisbon (remote-friendly)") and `uk` (natural Ukrainian, `// uk: needs native review`); `links.linkedin`, `links.github`, `links.email` all `null`; `quality.lighthouse` `null`. Rule from data-model: "A `null` link renders nothing. It never renders a made-up address." in `src/config/site.ts`
- [X] T010 [P] Create `src/i18n/locales.ts` with `Locale = "en" | "uk"`, default `en`, and per locale: `tag`, `label` ("English", "Українська") and `prefix` (`""` for en, `"/uk"` for uk) in `src/i18n/locales.ts`
- [X] T011 Create `src/i18n/routes.ts` with `PageKey` = `home | posts | guides | about | tags | notFound` and the route table from `contracts/routes.md`. Rules from data-model: "All paths start and end with `/` (trailing slash always), except `notFound`, which is `/404` and `/uk/404`"; every key has a path for every locale; English paths do not start with `/uk/`; Ukrainian paths always do. Export `alternateFor(key, locale)` that returns the other language path or `undefined`, in `src/i18n/routes.ts`
- [X] T012 Create `src/i18n/ui.ts` with the UI string groups from data-model (navigation labels, skip link, language switcher including the "no translation" message, theme toggle labels, footer lines, 404 text, placeholder page text) for `en` and `uk`. Rule from data-model: "The key set is identical in both languages." Write short, active, direct sentences (writing standard). Mark Ukrainian strings for native review in `src/i18n/ui.ts`
- [X] T013 Create `src/i18n/utils.ts` with `t(locale, key)`, `localeFromPath(pathname)`, `localizedPath(key, locale)` and `absoluteUrl(path)` (uses `site.url`) in `src/i18n/utils.ts` (done without `absoluteUrl`: absolute URLs come from `Astro.site` in `PageHead.astro`; `switcherState` was added here for T016)
- [X] T014 [P] Create `tests/routes.test.ts` using `node:test`: every `PageKey` has a path in both locales; `alternateFor` is symmetric; English paths never start with `/uk/`; Ukrainian paths always do in `tests/routes.test.ts`
- [X] T015 [P] Create `tests/i18n.test.ts` using `node:test`: the key sets of `ui.en` and `ui.uk` are identical in `tests/i18n.test.ts`
- [X] T016 [P] Create `tests/switcher.test.ts` using `node:test`: when a page key has no alternate, the switcher helper returns the "no translation" state (not a link) in `tests/switcher.test.ts`. Add the pure helper `switcherState(key, locale)` to `src/i18n/utils.ts` for this test

### Tokens and base styles

- [X] T017 Create `src/styles/tokens.css` with the scales and light colours from `contracts/tokens.md`: space (4px base), radius, type sizes, families, weights 400/600/700, motion (`--motion-fast` 150ms), focus (`--focus-ring` 3px, `--focus-offset` 2px) and `--measure` 65ch. Dark colours come in US3. Choose a light `--c-focus` value now, and record the ratio you measured against surface, window and both pinstripe colours (needs 3:1 on each) in a comment in `src/styles/tokens.css`
- [X] T018 Create `src/styles/base.css`: reset, body on `--c-surface`/`--c-text`, `--font-shell`, 65ch `.prose` width, links on `--c-link`, headings semibold or bold (no wide display type), `overflow-wrap: anywhere` on text containers in `src/styles/base.css`

### Fonts

- [X] T019 Get the font files once in a scratch directory with `npm pack` for `@fontsource-variable/open-sans`, `@fontsource-variable/source-sans-3` and `@fontsource-variable/jetbrains-mono` (OFL-1.1). Do NOT add them to `package.json`. Copy the variable woff2 files for the `latin` and `cyrillic` subsets, and each package's license file, into `src/assets/fonts/` and `src/assets/fonts/licenses/`. Save each package's Cyrillic `unicode-range` string into `src/assets/fonts/unicode-ranges.json`
- [X] T020 Create `scripts/check-fonts.ts`. It reads `src/assets/fonts/unicode-ranges.json` (written in T019 from each package's Cyrillic `unicode-range`) and confirms that U+0456 `і`, U+0457 `ї`, U+0454 `є` and U+0491 `ґ` fall inside the Cyrillic range of all three families. Exit with code 1 and list what is missing. Node built-ins only, no font-parsing package. This script checks the declared range. Task T042 checks the real glyphs in the browser in `scripts/check-fonts.ts` (done; `scripts/` and `tests/` are excluded from `tsconfig.json` because their `node:` imports need `@types/node`, which is not approved)
- [X] T021 Run `node scripts/check-fonts.ts`. If a glyph is missing, stop and report the font and the glyph. Do not ship that file
- [X] T022 Add the three families to `fonts` in `astro.config.mjs` with `fontProviders.local()`: Open Sans (`--font-shell`), Source Sans 3 (`--font-ipod`), JetBrains Mono (`--font-mono`). Each variant uses the weight range `"400 700"`, `style: "normal"`, and a `unicodeRange` for its subset. Set `fallbacks` to a generic family. Check the exact option names with the `astro-docs` server in `astro.config.mjs`

### Base layout

- [X] T023 Create `src/components/PageHead.astro`: `<title>`, `description`, canonical (absolute URL of the page), `hreflang` links for `en` and `uk` plus `x-default` to the English page, `noindex` on 404 pages, `<Font>` entries for the three families, and the global CSS imports. Props: `title`, `description`, `pageKey`, `locale`. Contract: `contracts/routes.md` "Per-page head contract" in `src/components/PageHead.astro`
- [X] T024 Create `src/layouts/Base.astro` with `<html lang={tag}>`, `PageHead`, and an empty body structure with slots for header, main and footer. Valid, closed markup in `src/layouts/Base.astro`

**Checkpoint**: `npm run check`, `node --test tests/` and `node scripts/check-fonts.ts` pass. Commit: `feat: add i18n core, tokens and fonts`.

---

## Phase 3: User Story 1 - Open a page in the Aqua shell (Priority: P1) 🎯 MVP

**Goal**: every English page shows the same Aqua shell with honest placeholder content.

**Independent Test**: open `/` and `/about/` at 375, 768 and 1280px. Both show the same shell, readable text and a working nav and footer. No horizontal scroll. Decorative chrome is skipped by keyboard and screen reader.

Before building, invoke the `frontend-design` skill and write the short UI brief required by the review gate (the one memorable thing, hierarchy, every state: empty, loading, error, focus). Save it as a comment block at the top of `src/styles/shell.css`.

- [X] T025 [P] [US1] Create `src/components/WindowChrome.astro`: the window frame with title bar and three traffic lights as `aria-hidden="true"` spans (never buttons, never focusable). Gloss only on the traffic lights. One soft window shadow, no blur, no glow in `src/components/WindowChrome.astro`
- [X] T026 [P] [US1] Create `src/components/SiteNav.astro`: a labelled `<nav>` with links to all six English section pages from `routes.ts` (home, posts, guides, about, tags). The current page link has `aria-current="page"` and the active pill style (gloss allowed here). Targets at least 44px in `src/components/SiteNav.astro`
- [X] T027 [P] [US1] Create `src/components/SiteFooter.astro`: the bio line and two true statements ("no trackers", "fonts self-hosted"). No Lighthouse number (value is `null`; it stays `null` until CI measures it in feature 006) and no contact links yet in `src/components/SiteFooter.astro`
- [X] T028 [US1] Create `src/styles/shell.css`: pinstripe page ground (1px in 3px, tokens), window, nav pills, footer, spacing from tokens only. Below 600px (one value, written once as a comment constant in `tokens.css` and repeated only in the `@media` rules of `shell.css`) the window is full-bleed (no border, no radius, no horizontal scroll). Gloss budget: active pill, primary button, selected row and traffic lights only in `src/styles/shell.css`
- [X] T029 [US1] Wire the shell into `src/layouts/Base.astro`: `WindowChrome` around a `<header>` (site name link, `SiteNav`), `<main id="main" tabindex="-1">` with a `.prose` column of at most 65ch, and `SiteFooter` in `src/layouts/Base.astro`
- [X] T030 [P] [US1] Create `src/components/pages/SectionPage.astro` (props: `pageKey`, `locale`): H1, short honest "coming soon" text that says what the page will contain, from `ui.ts`. No lorem ipsum in `src/components/pages/SectionPage.astro`
- [X] T031 [P] [US1] Create `src/components/pages/HomePage.astro` (prop: `locale`): the name "Notatki" as H1, the bio line, a two-sentence honest intro, and a note that posts are coming. No "Open to roles". Reads like a README in `src/components/pages/HomePage.astro`
- [X] T032 [P] [US1] Create `src/components/pages/AboutPage.astro` (prop: `locale`): short true text about the author and the site. Use only facts in `CLAUDE.md`. Invent no personal facts in `src/components/pages/AboutPage.astro`
- [X] T033 [P] [US1] Create `src/components/pages/NotFoundPage.astro` (prop: `locale`): written 404 text, a link home, and a "Try the home page" action styled as the primary button (gloss allowed). The English page also shows one Ukrainian line with a link to `/uk/` in `src/components/pages/NotFoundPage.astro`
- [X] T034 [US1] Create the English routes `src/pages/index.astro`, `src/pages/posts/index.astro`, `src/pages/guides/index.astro`, `src/pages/about.astro`, `src/pages/tags/index.astro` and `src/pages/404.astro`. Each is about five lines: import `Base` and its page component, pass `locale="en"`. Titles and descriptions come from `ui.ts`
- [X] T035 [US1] Run `npm run build` and confirm the six English pages build. Open each at 375, 768 and 1280px and confirm the Independent Test. Save screenshots (light theme, English) in `specs/001-site-foundation/review/us1/`, then run `web-design-guidelines` on `src/layouts/Base.astro` and `src/components/` and fix real findings. Report real output

**Checkpoint**: US1 works alone on English. Commit: `feat: add aqua shell and english placeholder pages`.

---

## Phase 4: User Story 2 - Read the site in English or Ukrainian (Priority: P1)

**Goal**: all six pages exist in Ukrainian, the switcher links the equivalents, and metadata is localized.

**Independent Test**: on each page, switch language both ways; check destination, `<html lang>`, localized title and description, canonical and hreflang. Strings with і ї є ґ render in all three fonts. 320px and 200% zoom show no clipping.

- [X] T036 [US2] Create `src/components/LangSwitch.astro`: an `<a>` with `hreflang` and `lang` on the other language, `href` from `alternateFor`. When no alternate exists, render text (not a link) with the "no translation" message in the current language, using `switcherState` from `src/i18n/utils.ts`. Target at least 44px in `src/components/LangSwitch.astro`
- [X] T037 [US2] Add `LangSwitch` to the header in `src/layouts/Base.astro` and its styles to `src/styles/shell.css`. (done in the right slot of the title bar, through `WindowChrome`, so phones need no extra row) Use `lang` on the nav labels where the text language differs from the page
- [X] T038 [P] [US2] Review every Ukrainian string in `src/i18n/ui.ts` and `src/config/site.ts`. Write natural Ukrainian (not word-for-word). Keep the longest strings in mind for 320px width. Keep the `// uk: needs native review` marks in `src/i18n/ui.ts`
- [X] T039 [US2] Create the Ukrainian routes `src/pages/uk/index.astro`, `src/pages/uk/posts/index.astro`, `src/pages/uk/guides/index.astro`, `src/pages/uk/about.astro`, `src/pages/uk/tags/index.astro` and `src/pages/uk/404.astro`, each passing `locale="uk"` to the same page components as T034
- [X] T040 [US2] Confirm FR-008a: no code path redirects or changes language from browser language or location. Search the source for `navigator.language`, `Accept-Language` and `redirectToDefaultLocale`. Report the result
- [X] T041 [US2] Run `node --test tests/`, `npm run check` and `npm run build`. Confirm 12 pages build (five section pages and one 404 per language). In the built HTML of each page, confirm `<html lang>`, canonical and hreflang (including `x-default`) against `contracts/routes.md`. Report real output
- [X] T042 [US2] Test at 320px width and 200% zoom with the longest Ukrainian nav and footer strings. Confirm nothing is clipped or overlaps (SC-006). Also check the real glyphs: in the browser, load each font with `document.fonts.load` for the string `іїєґ` and compare the rendered width of each letter with the fallback font; report any letter that falls back. Save screenshots of `/uk/` and `/uk/about/` in `specs/001-site-foundation/review/us2/`, run `web-design-guidelines` on the new components, and fix real findings. Report with screenshots

**Checkpoint**: US2 works with US1. Commit: `feat: add ukrainian pages and language switcher`.

---

## Phase 5: User Story 3 - Choose light or dark appearance (Priority: P2)

**Goal**: system-driven theme with a persistent toggle and no flash.

**Independent Test**: with the system on dark, load a page: dark with no flash. Toggle to light, reload and open another page: light persists. With JavaScript off: theme follows the system, toggle hidden, switcher works.

Before building, invoke the `frontend-design` skill for the toggle and the dark theme. Write a short brief (hierarchy, states: hidden without JavaScript, focus, pressed) as a comment in `src/components/ThemeToggle.astro`.

- [X] T043 [US3] Add the dark colour set from `contracts/tokens.md` to `src/styles/tokens.css`, including a chosen dark `--c-focus` that passes 3:1 on the dark surface, window and pinstripe colours, in two selectors with identical values: `@media (prefers-color-scheme: dark) { :root:not([data-theme="light"]) { … } }` and `:root[data-theme="dark"] { … }`. Rule from the contract: "The dark tokens appear in two selectors (media query and `data-theme="dark"`). The script fails if their values differ."
- [X] T044 [P] [US3] Create `src/scripts/theme-init.js` (under 400 bytes): read one `localStorage` key; accept only `"light"` or `"dark"` (any other value counts as `null`); set `document.documentElement.dataset.theme`. Wrap in try/catch for blocked storage in `src/scripts/theme-init.js`
- [X] T045 [US3] Inline `theme-init.js` in `<head>` of `src/components/PageHead.astro` with `is:inline`, before the stylesheet link if possible. Check the exact behaviour in the `astro-docs` server
- [X] T046 [US3] Create `src/components/ThemeToggle.astro`: a group labelled "Theme" with Light and Dark buttons, `aria-pressed` on the active one (jelly style), the `hidden` attribute in the HTML, and a deferred module script (under 1 KB) that removes `hidden`, saves the choice and sets `data-theme`. Without JavaScript it stays hidden. Targets at least 44px in `src/components/ThemeToggle.astro`
- [X] T047 [US3] Add `ThemeToggle` to the header in `src/layouts/Base.astro` and its styles to `src/styles/shell.css` (dark window, pinstripe, nav and footer included)
- [X] T048 [US3] Create `scripts/check-contrast.ts`: parse `src/styles/tokens.css`; compute WCAG contrast for every pair in `contracts/tokens.md` ("Pairs that `check-contrast.ts` MUST test") in both themes; the white-on-jelly pairs (active pill, primary button) are listed as the documented exception from FR-004: the script reports their ratios and does not fail on them; thresholds 4.5:1 normal text, 3:1 large text and UI parts; fail if the two dark blocks differ. Node built-ins only in `scripts/check-contrast.ts`
- [X] T049 [US3] Run `node scripts/check-contrast.ts`. For each failing pair other than the documented jelly exception, change the token, not the threshold. Report the final ratios, and list the exception pairs separately
- [X] T050 [US3] Verify in the browser: dark with no flash on first paint (record a performance trace or screenshot on reload), persistence across pages, and the JavaScript-off case (disable JavaScript in the browser tool). Save screenshots in light and dark in `specs/001-site-foundation/review/us3/`, run `web-design-guidelines` on the toggle and dark styles, and fix real findings. Report real results

**Checkpoint**: US3 works with US1 and US2. Commit: `feat: add light and dark themes with toggle`.

---

## Phase 6: User Story 4 - Navigate by keyboard and with assistive tech (Priority: P2)

**Goal**: skip link, visible focus, 44px targets and reduced motion on every page.

**Independent Test**: from page load, one Tab shows the skip link; Enter moves focus to `main`. Every control shows a 3px focus ring in both themes. With "reduce motion" on, nothing animates.

- [X] T051 [P] [US4] Create `src/components/SkipLink.astro`: first focusable element, hidden until focused, targets `#main`, text from `ui.ts` in `src/components/SkipLink.astro`
- [X] T052 [US4] Add `SkipLink` as the first child of `<body>` in `src/layouts/Base.astro`
- [X] T053 [US4] In `src/styles/base.css` add `:focus-visible` with `outline: var(--focus-ring) solid var(--c-focus)` and `outline-offset: var(--focus-offset)`; a rule that interactive targets are at least 44px in their smaller dimension; no style that depends on `:hover` alone; transitions limited to `var(--motion-fast)`; and `@media (prefers-reduced-motion: reduce)` setting transition and animation duration to 0
- [X] T054 [US4] Walk the page by keyboard on all six page types in both languages and both themes. Confirm landmark order from `contracts/shell-and-a11y.md`, focus order, ring visibility, and that the traffic lights never take focus. Report each failure with the file to fix
- [X] T055 [US4] Run `web-design-guidelines` against `src/layouts/Base.astro`, `src/components/` and `src/styles/`. Ignore its Title Case rule (our copy is sentence case). Fix real findings. Report the list

**Checkpoint**: US4 passes. Commit: `feat: add skip link, focus ring and reduced motion`.

---

## Phase 7: User Story 5 - Find contact links and the bio line (Priority: P3)

**Goal**: bio and contact links show on every page without invented addresses.

**Independent Test**: any page shows the bio line and the footer. No link points to an invented address. With a test value in `site.ts`, the link appears.

- [X] T056 [US5] Extend `src/components/SiteFooter.astro` to render LinkedIn, GitHub and email links only for non-`null` values in `src/config/site.ts`, with localized link text from `ui.ts`. Email uses `mailto:`. Show the Lighthouse number only when `quality.lighthouse` is not `null`
- [X] T057 [P] [US5] Create `tests/site.test.ts` using `node:test`: with all links `null`, the footer contact list is empty; with a fake value passed to the helper, the link is present. Add a pure helper `contactLinks(config)` to `src/config/site.ts` for this test in `tests/site.test.ts`
- [X] T058 [US5] Confirm the bio line is visible on every page (header or footer) and that the footer contains no "Open to roles" text. Search the source and report the result

**Checkpoint**: US5 passes. Commit: `feat: add bio line and contact links`.

---

## Phase 8: Polish and cross-cutting checks

**Purpose**: the review gate from `docs/design.md` and the success criteria.

- [ ] T059 Run Lighthouse on all six page types in both languages (12 audits) with the Chrome tools. Each category must be 95 or higher (SC-001). Report the real scores; fix and rerun failures
  - Partial: accessibility, best practices and SEO scored (see review/lighthouse.md). Performance score is not measured by the tool; deferred to feature 006.
- [X] T060 [P] Check CLS is 0 and that the correct theme appears on first paint (SC-002). Report real values
- [X] T061 [P] Check the network panel on every page type: zero third-party requests and zero tracking scripts (SC-007). Report the request list
- [X] T062 [P] Take a representative set of screenshots (all three widths, both themes, both languages, the 404 page) into `specs/001-site-foundation/review/` (SC-008)
  - Done 2026-12-07: 8 screenshots taken. Owner decision: the full 36-image matrix moves to feature 003, when the real pages exist.
- [X] T063 Walk the "Craft rules" in `docs/design.md` as a checklist against the screenshots: spacing scale, radius scale, gloss budget, left-aligned 65ch column, no centred hero, written empty and 404 states. Write the result in `specs/001-site-foundation/review/craft-rules.md`. Report any rule that breaks and why
- [X] T064 Run every step of `specs/001-site-foundation/quickstart.md` and record real results in `specs/001-site-foundation/review/quickstart-results.md`
- [X] T065 Confirm the JavaScript budget: theme init under 400 bytes, toggle under 1 KB, no other script in `dist/`. Then search `src/` for rule breaks and report each hit: raw `px` values outside `tokens.css` (FR-003), `gradient` outside the active pill, primary button, selected row and traffic lights (FR-006), and any `backdrop-filter`, `box-shadow` glow or second window shadow. Report the byte sizes and the search results
- [X] T066 Update `specs/001-site-foundation/checklists/requirements.md` only if the implementation changed the spec. Add open items to the spec as open questions: the production domain, native Ukrainian review, the footer Lighthouse score (stays `null` until feature 006), and the language-aware 404 on Vercel (risk R1, feature 006)
- [X] T067 Run `/speckit-converge` after implementation, as the project workflow requires, and report the gaps it finds

**Checkpoint**: all success criteria SC-001 to SC-008 have a real result or a listed gap. Commit: `docs: record 001 review results`.

---

## Dependencies and execution order

### Phase dependencies

- **Phase 1 Setup**: no dependency.
- **Phase 2 Foundational**: needs Phase 1. It blocks all user stories.
- **US1 (Phase 3)**: needs Phase 2.
- **US2 (Phase 4)**: needs US1 (it reuses the page components and layout).
- **US3 (Phase 5)**: needs US1. It can run in parallel with US2 if files do not clash (`Base.astro` and `shell.css` are shared, so merge carefully).
- **US4 (Phase 6)**: needs US1 and US3 (focus ring must pass contrast in both themes).
- **US5 (Phase 7)**: needs US1 (footer).
- **Polish (Phase 8)**: needs all stories.

### Within a story

Tokens and config before components; components before layout wiring; layout before route files; build and check last.

### Parallel opportunities

- Phase 1: T002, T004, T005, T006.
- Phase 2: T009, T010 together; T014, T015, T016 together after T011 to T013; T017 and T018 with the font tasks T019 to T021.
- US1: T025, T026, T027 together; T030 to T033 together.
- US2: T038 with T036.
- US3: T044 with T043.
- Polish: T060, T061, T062 together.

### Parallel example: User Story 1

```text
Task: "Create WindowChrome in src/components/WindowChrome.astro"
Task: "Create SiteNav in src/components/SiteNav.astro"
Task: "Create SiteFooter in src/components/SiteFooter.astro"
Task: "Create SectionPage in src/components/pages/SectionPage.astro"
Task: "Create HomePage in src/components/pages/HomePage.astro"
```

## Implementation strategy

### MVP first (User Story 1 only)

1. Phase 1 Setup.
2. Phase 2 Foundational.
3. Phase 3 US1: the English shell with six placeholder pages.
4. Stop and validate with the Independent Test. Do not deploy; deploy is feature 006.

### Incremental delivery

1. Setup and Foundational.
2. US1 (English shell), then US2 (Ukrainian and switcher): both are P1 and together make the first usable site.
3. US3 (themes), then US4 (keyboard), then US5 (contacts).
4. Polish and review gate. Stop at the gate and report.

## Notes

- One commit per checkpoint, in Conventional Commits.
- No task may claim a check passed without real command output.
- Out of scope: posts, MDX, Shiki, search, comments, RSS, sitemap, OG images, view transitions, CI and deploy (features 002 to 006).

---

## Phase 9: Convergence

**Purpose**: gaps found by `/speckit-converge` on 2026-12-07. T059 and T062 stay open and cover the Lighthouse performance score and the remaining screenshots.

- [X] T068 Resolve the conflict between SC-001 (95+ in every category on every page type) and `contracts/routes.md` (`noindex` on 404 pages, which scores SEO 60 in Lighthouse). Ask the owner: keep `noindex` and exempt 404 pages from the SEO category in SC-001, or drop `noindex`. Then update the spec or the contract per SC-001 (contradicts)
  - Done 2026-12-07: owner chose to keep `noindex`. SC-001 and quickstart now exempt 404 pages from the SEO category.
- [X] T069 Run the Lighthouse accessibility, best-practices and SEO audits in the dark theme as well, on all 12 pages (only light was run) per SC-001 (partial)
  - Done 2026-12-07: all 12 pages scored the same in dark (100 / 100 / 100; 404 pages 60 on SEO, exempt).
- [X] T070 Measure CLS and first-paint theme on all 12 pages and in both themes (only `/` and `/uk/about/` were traced) per SC-002 (partial)
  - Done 2026-12-07: 0 shifts in 72 loads. Fixed a shift by preloading both Open Sans faces in `PageHead.astro`.
- [X] T071 Verify with JavaScript disabled in a browser that the toggle is hidden, the theme follows the system and the language switcher works, and record it in `specs/001-site-foundation/review/quickstart-results.md` per FR-005a (partial)
  - Done 2026-12-07: checked on all 12 pages in a script-blocked frame.
- [X] T072 When the owner provides contact URLs, measure the footer link height (44px) and focus ring in a browser per FR-011 (partial)
  - Done 2026-12-07: URLs provided and set. Footer links are 44px tall with a 3px ring at 375px, no overflow (`review/about-uk-light-375-contacts.png`).
- [X] T073 Run `npm run check`, `npm run build` and `node --test tests/` on Node 22, the version in `.nvmrc` (they ran on Node 26) per plan: technical context (partial)
  - Done 2026-12-07: all checks pass on Node 22.23.4. Found and fixed `npm test` failing on Node 22 (now uses a glob).
- [X] T074 Decide whether `theme-color` should follow a manual theme choice (today it follows the system) and apply it per FR-005 (partial)
  - Done 2026-12-07: `theme-color` follows a manual or saved choice (`ThemeToggle.astro`; toggle script is 724 bytes).
