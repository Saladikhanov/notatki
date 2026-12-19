# Research: Privacy page (015)

## R1. Page shape

- **Decision**: Markdown documents in the `docs` collection (`privacy.<locale>`), a page key `privacy` in `src/i18n/routes.ts`, a page component, and two thin Astro pages.
- **Rationale**: This is how the contributor guide works. Copy stays in content files that the owner can read and approve; routes, canonical, hreflang and sitemap come from the route table (the sitemap loops over `pageKeys`).
- **Alternatives considered**: Strings in `ui.ts` only (long legal text in the UI dictionary, hard to review). A generalised `DocPage` for both documents (extra change to a working page for no gain).

## R2. Text that depends on whether analytics is on

- **Decision**: A second document `privacy-analytics.<locale>` holds the analytics section. `PrivacyPage.astro` renders it only when `parseMeasurementId(import.meta.env.PUBLIC_GA_MEASUREMENT_ID)` returns an ID. Otherwise it renders one fixed sentence from `ui.ts` ("Analytics is not active on this site.").
- **Rationale**: FR-010 and the edge cases: no sentence about a banner or button that the visitor cannot see, and no hard-coded claim either way. The same helper already decides the banner and the footer button.
- **Alternatives considered**: MDX with a conditional (the `docs` collection is plain Markdown; changing the loader for one page is more than needed). A single document with both versions (reviewers would read text that never ships).

## R3. Keeping the "what the site stores" list true

- **Decision**: `src/config/storage-items.ts` lists each item: id, the storage key, the file that writes it, and whether it needs consent. The page renders the list from the registry with labels from `ui.ts`. `tests/privacy-storage.test.ts` finds every `localStorage` / `setItem(` call site under `src/` and fails if a file with a write is not in the registry, or if an item has no label in both languages.
- **Rationale**: SC-004. Keys are defined in several places (`Analytics.astro`, `theme-init.js`, `podcast-rules.ts`), so a test that reads the code is the only way to catch drift.
- **Alternatives considered**: A hand-kept list in the Markdown (will drift). A runtime scan of `localStorage` in the browser (needs script on the page, against FR-011).
- **Found**: three items today: `analytics`, `theme`, `notatki.podcast.v1` (speed and position).

## R4. Cookies after Accept

- **Decision**: The page says Google Analytics sets cookies named `_ga` and `_ga_<ID>` after Accept, and that declining afterwards removes the ones the site can reach. It does not give lifetimes.
- **Rationale**: Names come from the code (`Analytics.astro` clears `_ga` and names starting `_ga_`). Lifetimes are Google's and unconfirmed; the spec forbids guessed facts.
- **Alternatives considered**: Quote Google's default lifetimes (unverified).

## R5. "0 trackers" guard

- **Decision**: `check-seo.ts` fails when any built page contains `<analytics-consent` and any page of the site contains "0 trackers", "no trackers" or the Ukrainian "без трекерів" outside code and script elements. Without the element, nothing is checked.
- **Rationale**: SC-005 and the constitution; the same build reads the same environment variable as the page.
- **Alternatives considered**: A unit test on content files only (would miss strings from `ui.ts` and components).

## R6. Links

- **Decision**: The footer adds "Privacy" to the Explore list after "Contribute". The banner gets a link after the text, opening the page in the same tab (the banner stays; the choice is not saved).
- **Rationale**: Same-tab keeps the browser's back button working and avoids `target=_blank`. The banner is rendered on every page, so back returns to the same page with the banner still unanswered.
- **Alternatives considered**: New tab (breaks the back flow and needs a warning for screen readers).

## R7. Open facts

- **Decision**: Two sentences are written only after the owner confirms Google's exact wording: network addresses not stored, and any data location. The draft contains neither (FR-009).
