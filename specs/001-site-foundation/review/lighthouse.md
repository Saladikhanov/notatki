# Lighthouse results: feature 001

Run on 2026-12-07 with the Chrome DevTools tools against `astro preview`, mobile emulation, light theme only.
The audit tool covers accessibility, best practices and SEO. It excludes performance.

| Page | Accessibility | Best practices | SEO |
|---|---|---|---|
| `/`, `/posts/`, `/guides/`, `/about/`, `/tags/` | 100 | 100 | 100 |
| `/uk/`, `/uk/posts/`, `/uk/guides/`, `/uk/about/`, `/uk/tags/` | 100 | 100 | 100 |
| `/404.html` | 100 | 100 | 60 |
| `/uk/404/` | 100 | 100 | 60 |

The 404 pages lose 40 points on one audit, `is-crawlable`, because they carry `noindex` on purpose (contracts/routes.md). SC-001 exempts 404 pages from the SEO category (owner decision, T068).

## Performance (traces, cold cache, no throttling)
- `/`: LCP 173 ms, CLS 0.00
- `/uk/about/`: LCP 136 ms, CLS 0.00

## Gaps
- No Lighthouse performance score yet: the tool does not report it. Run it in feature 006 (Lighthouse CI) on all 12 pages.
- Only 2 of 12 pages were traced for LCP and CLS.
- No throttled run.
