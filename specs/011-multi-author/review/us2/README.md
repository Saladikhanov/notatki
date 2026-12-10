# US2 review: author pages and authors index

Date: 2026-12-10. Slice: T013 to T019.

## Built

- `src/lib/authors.ts`: `authorIndex`, `firstSentence`, `initials` (pure, tested).
- `src/lib/posts-data.ts`: `liveAuthors`, `authorStaticPaths` (the bio is rendered there).
- `src/components/AuthorAvatar.astro`, `pages/AuthorsPage.astro`, `pages/AuthorPage.astro`.
- Routes: `/authors/`, `/authors/<id>/`, `/uk/authors/`, `/uk/authors/<id>/`; the route key `authors`; the Authors pill in the header; author pages in the sitemap.
- `PostRow` and `PostList` take `headingLevel` (author page uses 3 under its "Posts by" heading); `.rows` styles cover h2 and h3.

## Real results

- `npm run verify`: astro check 0 errors; 201 tests pass (167 at the baseline); 34 pages built (30 before); `check-seo` passed; contrast, fonts and `check-links` passed.
- Overflow check with real viewports (Chrome DevTools protocol), 4 pages x 3 widths (320, 768, 1280) x 2 themes: 0 of 24 have horizontal overflow. See `overflow-check.txt`.
- Screenshots: `author-en|uk-light|dark-320|768|1280.png`, `authors-en|uk-light|dark-320|768|1280.png`.

## Audit (`web-design-guidelines`)

Fixed: post titles were h2 next to the "Posts by" h2 (now h3); the 96 px photo would have been lazy-loaded above the fold (eager for the large size); author names now carry `translate="no"`. Found in screenshots and fixed: the post count wrapped mid-word at 320 px (`white-space: nowrap`). No other finding: focus ring and hover come from the existing link styles, targets are 44 px, the tile is `aria-hidden`, empty state is written, flex children can shrink.

## Notes and gaps

- The five header pills wrap to two rows at 320 px (no overflow, no truncation). Accepted for now; decision for the owner if a single row is wanted (for example moving Life).
- The photo branch (`Picture` with AVIF and WebP) is built but not exercised: no author has a photo yet. Test it when the first author sends one.
- Author JSON-LD and the share data come in phase 7 (T037 to T041).
- Ukrainian strings, the role and the transliterated name "Арсен Саладіханов" need native review.
- Headless Chrome could not be driven through the DevTools MCP tool (profile already in use), so screenshots come from a small script using the DevTools protocol; Lighthouse was not run in this slice.
