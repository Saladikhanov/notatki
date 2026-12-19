# Implementation Plan: Privacy page

**Branch**: `docs/privacy-page-spec` | **Date**: 2026-12-19 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `specs/015-privacy-page/spec.md`

## Summary

Add one document page, `/privacy/` and `/uk/privacy/`, in the same shape as the contributor guide: Markdown content in the `docs` collection, a route-table entry and a small page component. Two parts of the text depend on the build: the analytics section is a second document that renders only when a GA4 Measurement ID is set, and the "what the site stores" list is built from one registry of storage keys that a test compares with the code. The footer and the consent banner link to the page. A build script fails if a page says "0 trackers" while analytics is on. The page adds no client script.

## Technical Context

**Language/Version**: TypeScript, Astro 7.4.14 (static output, no adapter)

**Primary Dependencies**: Astro, Zod content collections. No new dependency.

**Storage**: Content files in `src/content/docs/`; one registry file `src/config/storage-items.ts`

**Testing**: `node --test` in `tests/`, `astro check`, the build scripts through `npm run verify` (`check-seo.ts` gets two new rules)

**Target Platform**: Static site on Vercel; any modern browser

**Project Type**: Static website (single project)

**Performance Goals**: Lighthouse 95+ (target 100 accessibility); no layout shift

**Constraints**: Zero client JavaScript on this page; bilingual; sentence-case copy; WCAG AA; no sentence without a source (spec, "Facts the page may state")

**Scale/Scope**: 2 pages, 4 content files, 1 registry, 1 component, 1 footer link, 1 banner link, 2 check rules

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principle | Check | Result |
|---|---|---|
| I. Fast, accessible, zero-JS | Static text page, no script, headings and links only. | Pass |
| II. Bilingual | `privacy.en/uk` and `privacy-analytics.en/uk` are required; the build fails if one is missing (as for the guide). Canonical and hreflang come from the route table. | Pass |
| III. Honest content | Every statement maps to the spec table. The IP and data-location sentences stay out until confirmed. The "0 trackers" scan enforces the amended rule. | Pass |
| IV. Crafted design | Reuses the article layout of the guide; no new visual pattern. | Pass |
| V. Minimal dependencies | None added. | Pass |
| Workflow | Spec approved with owner answers; plan here; tasks and analyze next; three slices each ending in `npm run verify`. | Pass |

Re-check after Phase 1 design: no change.

## Project Structure

### Documentation (this feature)

```text
specs/015-privacy-page/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   └── privacy-page.md
├── checklists/
│   └── requirements.md
└── tasks.md             # next: /speckit-tasks
```

### Source Code (repository root)

```text
src/
├── config/storage-items.ts            # new: the registry of items kept on the device
├── content/docs/
│   ├── privacy.{en,uk}.md             # new: always shown
│   └── privacy-analytics.{en,uk}.md   # new: shown only when a Measurement ID is set
├── components/
│   ├── pages/PrivacyPage.astro        # new: article layout, stored-items list from the registry, contact line
│   ├── SiteFooter.astro               # one link in the Explore list
│   └── Analytics.astro                # one link in the banner
├── pages/{privacy,uk/privacy}/index.astro
├── i18n/{routes.ts,ui.ts}             # page key 'privacy'; title, description, footer, banner and item labels
├── lib/page-types.ts                  # 'privacy' page type
scripts/check-seo.ts                   # rules: tracker claims while analytics is on; privacy pages in sitemap
tests/
├── privacy-storage.test.ts            # code and registry agree; both languages label every item
├── page-types.test.ts                 # privacy entries
└── routes.test.ts                     # privacy route
specs/013-post-podcast/spec.md         # one-line note (FR-013)
```

**Structure Decision**: Follow the contributor-guide pattern. A separate `PrivacyPage.astro` is used (not a generalised `DocPage`), because the page mixes Markdown with build-time parts and the guide has a table of contents the privacy page does not need.

## Complexity Tracking

None. The only addition beyond the guide pattern is the registry, which is what makes SC-004 testable.

## Slices

1. **Page**: route, content files, component, i18n strings, footer link, page type, sitemap check. Ends with `npm run verify` and a build with and without a Measurement ID.
2. **Guards**: the registry and its test, the banner link, the `check-seo.ts` rules.
3. **Housekeeping**: the 013 note, the check of the guide and About text (FR-014), owner approval of the text, native review marker.

## Spec corrections found while planning

- FR-006 must also list the **podcast playback speed**. `notatki.podcast.v1` stores speed and position of each episode. The spec said only "resume position". Fixed in the spec with this plan.
- The registry has three items: `analytics`, `theme`, `notatki.podcast.v1`.
