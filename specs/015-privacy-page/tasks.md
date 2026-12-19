# Tasks: Privacy page (015)

Built in one pass on 2026-12-19 at the owner's request. Each slice ended with `npm run verify` (with and without a Measurement ID).

## Slice 1: Page
- [x] T001 Page key `privacy` in `src/i18n/routes.ts`; page type in `src/lib/page-types.ts`
- [x] T002 Content: `src/content/docs/privacy.{en,uk}.md`, `privacy-analytics.{en,uk}.md`
- [x] T003 `src/components/pages/PrivacyPage.astro` and the two pages under `src/pages/`
- [x] T004 UI strings (en and uk), footer link

## Slice 2: Guards and banner
- [x] T005 `src/config/storage-items.ts` and `tests/privacy-storage.test.ts`
- [x] T006 Banner: one short line, Privacy link, blue Accept button
- [x] T007 `scripts/check-seo.ts`: privacy pages exist; no "0 trackers" while analytics is on; no banner or button mention while it is off
- [x] T008 Page-type test updated

## Slice 3: Housekeeping
- [x] T009 One-line note in `specs/013-post-podcast/spec.md` (FR-013)
- [x] T010 FR-014: the contributor guide and About text have no tracker or analytics claim (searched 2026-12-19)
- [x] T011 Owner approved (2026-12-19) every sentence of the English text
- [x] T012 Owner approved the Ukrainian text (2026-12-19)
- [x] T013 Owner confirmed the link to Google's data processing terms (`https://business.safety.google/adsprocessorterms/`), taken from memory
- [x] T014 Both sentences about network address handling and data location stay out (owner, 2026-12-19); add them only with Google's exact wording
