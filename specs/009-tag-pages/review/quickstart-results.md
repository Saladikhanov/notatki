# Quickstart results: tag pages

Date: 2026-12-10. Real results from the final tree (`npm run verify`: 0 errors, 156 tests pass, 26 pages, `check-seo`, `check-contrast`, `check-fonts`, `check-links` all pass).

| # | Story | Result |
|---|---|---|
| 1 | US1 | Pass. Tab to a tag on a post, Enter, opened `/tags/architecture/` (dev server). Lists both posts, newest first. Ukrainian twin works the same. |
| 2 | US1 | Pass. "All tags" link, H1 in mono, count line, standard rows. |
| 3 | US2 | Pass. `/tags/`: architecture 2, bff 2, api 1, security 1. `/uk/tags/`: 2 дописи, 2 дописи, 1 допис, 1 допис. No placeholder text. |
| 4 | US2 | Pass, now automatic: `check-seo` compares each count with the rows of its tag page (it failed on a deliberate mismatch in a scratch copy). |
| 5 | US2 | Pass in a scratch copy with every post as draft: written empty sentence in both languages, no tag pages, checks pass. |
| 6 | US3 | Pass. Head of `/tags/architecture/`: title, description, canonical, hreflang en, uk, x-default, `og:locale:alternate`. Ukrainian head is covered by `check-seo`. |
| 7 | US3 | Pass in a scratch copy (`only-en` in one file): one tag page, hreflang en and x-default only, no `og:locale:alternate`, switcher goes to `/uk/tags/`, one sitemap URL, checks pass. |
| 8 | US3 | Pass. Removing a description made `check-seo` fail and name the page. |
| 9 | FR-015 | Pass. `Привіт` stopped the build and named `index.uk.mdx` and the tag. |
| 10 | SC-004 | Partly measured. Lighthouse accessibility, best practices and SEO are 100 on: `/tags/bff/` mobile and desktop, `/tags/` mobile, `/uk/tags/architecture/` mobile, `/uk/tags/` desktop (production build, preview server). Performance score not measured (the tool excludes it). A trace of `/tags/bff/` (mobile emulation, no throttling, local): LCP 156 ms, CLS 0.00. |
| 11 | SC-005 | Partly. The built tag page has only the two site-wide scripts (theme script and the shared module); a post page has one more (copy button). No page-specific script on tag pages. Not tested with JavaScript turned off in a browser. |
| 12 | SC-007 | Partly. `/uk/tags/` at 320 px dark and a tag page at 375 px dark: no sideways scroll. 200% text not tested. |
| 13 | FR-014 | Pass for 1 and 2 on the built pages (1 допис, 2 дописи). 5 дописів and 21 допис are covered by unit tests only, because no tag has that many posts. |

## UI audit (web-design-guidelines) and fixes
- Tag words get `translate="no"` (post tags, tag page H1, tags page links).
- English description uses curly quotes.
- Count strings use a non-breaking space between number and noun; the description keeps a normal space.
- "All tags" link got the 44 px target with a negative margin, like the post tags.
- Checked and fine: visible focus (3px), hover states, no `transition: all`, no new motion, headings in order, empty state written, dates not involved.

## Open gaps
- Lighthouse performance score (the CI run in feature 006 will measure it).
- JavaScript-off and 200% text checks by hand.
- The Ukrainian strings have not had a native review (constitution II).
- Dark English tag page at 1280 px and light Ukrainian page at 320 px not screenshot.
- External validators and share previews need the live domain (feature 006).
