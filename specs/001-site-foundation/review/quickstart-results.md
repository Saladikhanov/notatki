# Quickstart results: feature 001

Run on 2026-12-07 on Node v26.13.0 and again on Node v22.23.4 (the project minimum). Convergence tasks re-ran everything on 22.23.4: check 0/0/0, 13 of 13 tests, contrast OK, build 12 pages.

| Step | Result |
|---|---|
| 1 `npm run check` | 0 errors, 0 warnings, 0 hints (scripts and tests included) |
| 1 `npm run build` | 12 pages built (English 404 is `404.html`, Ukrainian is `uk/404/index.html`) |
| 2 `npm test` | 13 of 13 pass on Node 22.23.4 and 26.13.0. The old `node --test tests/` failed on Node 22; the script now uses a glob |
| 2 `node scripts/check-contrast.ts` | All pairs pass in both themes, dark blocks match. Jelly text is the documented exception |
| 2 `node scripts/check-fonts.ts` | OK: і ї є ґ inside the Cyrillic range of 3 families |
| 4 Shell | 12 pages x 4 widths x 100% and 200% text: no overflow (US1, US2 reviews) |
| 4 Language | Switcher target and hreflang verified on all 12 built pages (US2 review) |
| 4 Theme | Dark from system, toggle persists across pages and languages (US3 review) |
| 4 No JS | All 12 pages loaded in a sandboxed frame with scripts blocked: toggle hidden, theme follows the system (dark), language switcher present |
| 4 Keyboard and motion | Skip link first on 12 pages; ring and 44px pass; transitions 0s under reduced motion (US4 review) |
| 4 Contacts | Three footer links (LinkedIn, GitHub, email) on every page after the owner gave the URLs; 44px tall, 3px ring at 375px; bio line on all 12 pages |
| 4 Edge | `/nope/` and `/uk/nope/` both return 404 with the English page in preview. The language-aware 404 is feature 006 (R1) |
| 5 Lighthouse | See `lighthouse.md` |
| 5 CLS | 0 shifts in 72 loads (12 pages, both themes, 3 rounds), correct theme every time. See `lighthouse.md` |
| 5 Network | 12 pages: 4 requests each (HTML, CSS, 2 fonts), 0 external, 0 script files |
| 5 320px and 200% | Done in US2 review |
| 5 Screenshots | 8 screenshots, a representative set by owner decision (full matrix moves to feature 003) |
