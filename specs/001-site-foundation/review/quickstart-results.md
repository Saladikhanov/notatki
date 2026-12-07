# Quickstart results: feature 001

Run on 2026-12-07 on Node v26.13.0 (the project asks for 22; not run on 22).

| Step | Result |
|---|---|
| 1 `npm run check` | 0 errors, 0 warnings, 0 hints (scripts and tests included) |
| 1 `npm run build` | 12 pages built (English 404 is `404.html`, Ukrainian is `uk/404/index.html`) |
| 2 `node --test tests/` | 13 of 13 pass |
| 2 `node scripts/check-contrast.ts` | All pairs pass in both themes, dark blocks match. Jelly text is the documented exception |
| 2 `node scripts/check-fonts.ts` | OK: і ї є ґ inside the Cyrillic range of 3 families |
| 4 Shell | 12 pages x 4 widths x 100% and 200% text: no overflow (US1, US2 reviews) |
| 4 Language | Switcher target and hreflang verified on all 12 built pages (US2 review) |
| 4 Theme | Dark from system, toggle persists across pages and languages (US3 review) |
| 4 No JS | Not run in a browser with JavaScript off. The toggle ships `hidden` and the init script is a try/catch, so the theme follows the system. Verified from the built HTML only |
| 4 Keyboard and motion | Skip link first on 12 pages; ring and 44px pass; transitions 0s under reduced motion (US4 review) |
| 4 Contacts | No footer contacts while URLs are `null`; bio line on all 12 pages (US5 review) |
| 4 Edge | `/nope/` and `/uk/nope/` both return 404 with the English page in preview. The language-aware 404 is feature 006 (R1) |
| 5 Lighthouse | See `lighthouse.md` |
| 5 CLS | 0.00 on `/` and `/uk/about/` (traces) |
| 5 Network | 12 pages: 4 requests each (HTML, CSS, 2 fonts), 0 external, 0 script files |
| 5 320px and 200% | Done in US2 review |
| 5 Screenshots | 8 of the 36 combinations taken. See `lighthouse.md` and the list in the README |
