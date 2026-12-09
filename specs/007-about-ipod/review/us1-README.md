# US1 review: About page as plain text

Date: 2026-12-09. Tasks T001 to T015 (T002 partly).

## Real results

- `npm run check`: 0 errors, 0 warnings, 0 hints.
- `npm test`: 39 tests, 39 pass (16 new: about-content, ipod-wheel, ipod-machine).
- `npm run build`: 12 pages built.
- `node scripts/check-contrast.ts`: all pairs pass, including 12 new iPod pairs; jelly pairs stay reported.
- `node scripts/check-fonts.ts`: OK.
- Build failure check: adding `talks/x.en.md` alone fails the build with `About: section "talks", item "x": missing language "uk".` File removed afterwards.
- No-JS check (sandboxed iframe, scripts blocked): no `js` class, no iPod element, H1 and three H2 in order, no horizontal overflow.
- Overflow at 1280px and 375px: none.
- Lighthouse mobile on `/about/` (light): accessibility 100, best practices 100, SEO 100.
- Screenshots: `us1-about-en-light-1280.png`, `us1-about-uk-dark-375.png`.

## Gaps

- T002: body and wheel colours are not in `docs/design.md`. Needs an owner answer in T016.
- Ukrainian wording is new ("Про автора", "Про цей блог") and needs native review.
- The `<h3>` for an item is shown only when it differs from the section title. Today no item does.
- Lighthouse not run on the Ukrainian page or in dark; planned in T035.
- `web-design-guidelines` audit of the article: only article styles exist so far; the full audit runs at T041.
