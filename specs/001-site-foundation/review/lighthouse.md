# Lighthouse results: feature 001

Run on 2026-12-07 with the Chrome DevTools tools against `astro preview`, mobile emulation, in the light theme and again in the dark theme (system dark emulation and a saved dark choice).
The audit tool covers accessibility, best practices and SEO. It excludes performance.

| Page | Accessibility | Best practices | SEO |
|---|---|---|---|
| `/`, `/posts/`, `/guides/`, `/about/`, `/tags/` | 100 | 100 | 100 |
| `/uk/`, `/uk/posts/`, `/uk/guides/`, `/uk/about/`, `/uk/tags/` | 100 | 100 | 100 |
| `/404.html` | 100 | 100 | 60 |
| `/uk/404/` | 100 | 100 | 60 |

The 404 pages lose 40 points on one audit, `is-crawlable`, because they carry `noindex` on purpose (contracts/routes.md). SC-001 exempts 404 pages from the SEO category (owner decision, T068).

The dark run gave the same scores on all 12 pages (100 / 100 / 100; 404 pages 100 / 100 / 60).

## Layout shift (T070)
- 72 loads (12 pages x 2 themes x 3 rounds): 0 layout shifts, and the saved theme was applied on all 72.
- An earlier run showed shifts of 0.0001 to 0.0054 on 9 of 72 loads. Cause: Open Sans Cyrillic loaded late. Every page shows Cyrillic text (the language switcher names Ukrainian on English pages), so the switcher changed width when the font arrived. Fix: both Open Sans faces are now preloaded on every page (`src/components/PageHead.astro`). The two faces add 75 KB of preload on each page; before, English pages loaded the same files late.

## Performance (traces, cold cache, no throttling)
- `/`: LCP 173 ms, CLS 0.00
- `/uk/about/`: LCP 136 ms, CLS 0.00

## Gaps
- No Lighthouse performance score yet: the tool does not report it. Run it in feature 006 (Lighthouse CI) on all 12 pages.
- Only 2 of 12 pages were traced for LCP and CLS.
- No throttled run.
