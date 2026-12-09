# Quickstart: SEO and sharing

Run after `npm run build`. A default build uses `https://notatki.dev`.

| # | Story | Step | Expected |
|---|---|---|---|
| 1 | US1 | Read the head of `dist/index.html`, `dist/posts/index.html`, `dist/guides/index.html`, `dist/about/index.html` and the `uk` twins | Title, description, canonical, three alternates, Open Graph and Twitter tags (FR-001); home text names software engineering, architecture, system design and AI (FR-003) |
| 2 | US1 | Read the About description in both languages | Says who the author is and what they work on; not "Who writes Notatki, and why." (FR-004) |
| 3 | US1 | Read `dist/404.html` | `noindex`, no canonical, hreflang, Open Graph or Twitter tag (FR-002) |
| 4 | US2 | Open a post head | `og:image`, width 1200, height 630, alt = title; `twitter:card` is `summary_large_image` (FR-005) |
| 5 | US2 | Open the three sample cards in both languages | Different glyphs for a performance post and an accessibility post (a post tagged `performance, postmortem` shows the performance glyph, because the first matching tag wins, FR-010); Ukrainian text complete; nothing near the edges (FR-008 to FR-013) |
| 6 | US2 | `node scripts/check-seo.ts` | Every card is 1200 by 630 and at most 300 KB |
| 7 | US2 | Add a post with a very long title and one with only one long word | Title cut with an ellipsis, all text inside the card (SC-003) |
| 8 | US2 | Add a `cover` smaller than 1200 by 630 | The build fails and names the file (FR-007) |
| 9 | US3 | Read `dist/sitemap.xml` and `dist/robots.txt` | Every public page in both languages with alternates; no draft, no 404 (FR-015, FR-016) |
| 10 | US3 | Read the JSON-LD of About, home and one post | Person, WebSite and BlogPosting with the fields in `contracts/json-ld.md`; no email (FR-017, FR-018) |
| 11 | US3 | Paste the JSON-LD into a structured-data validator | No errors (SC-004) |
| 12 | US4 | Read `dist/rss.xml` and `dist/uk/rss.xml`; run a feed validator | Posts of that language, newest first, no draft (FR-019, SC-005) |
| 13 | all | `grep -r localhost dist` | No match (SC-006) |
| 14 | all | Measure build time with and without one extra post; compare the JavaScript size of a page | Under 5 seconds more; no more JavaScript (SC-007, FR-022) |
| 15 | all | Lighthouse SEO on every page type | 100 (SC-004) |
| 16 | all | Share the home page, a post and About in a chat that shows previews | Text describes a software engineering blog (SC-008) |

Commands before each review gate: `npm test`, `npx astro check`, `npm run build`, `node scripts/check-seo.ts`.
