# Review gate: user story 1 (T007 to T011)

Date: 2026-12-10. Real results.

## Built
- Drawings: `BffWithout`, `BffWith` (with the shared `Endpoints` tree), `TokenCookies`, `PodCalls`; registered in `src/components/mdx/Diagram.astro`.
- The ASCII sketches are replaced in the three BFF posts, both languages: `grep -c '```text'` is 0 in all six files (FR-010, SC-001).

## Checks
- `npm run verify`: 0 type errors; 167 of 167 tests pass; build 30 pages; `check-seo`, `check-contrast`, `check-fonts`, `check-links` pass.
- Sideways scroll: none on all six post pages at 320, 768 and 1280 px (measured in the browser, `scrollWidth` against `clientWidth`).
- Smallest label inside a drawing: 13 px (needs 12, SC-004).
- FR-011: the string `dgm` is not in `dist/rss.xml`, `dist/uk/rss.xml`, `/posts/`, `/uk/posts/` or `/tags/bff/`.
- No JavaScript from the feature: the post page has the same script tags as before (JSON-LD, the code-copy module, the theme script).

## Seen in a browser
Part 1 (both diagrams) at 1280 px light and 320 and 390 px light and dark, English and Ukrainian; part 2 and part 3 at 1440 px light (English) and 320 px dark (Ukrainian). Fixed while looking: breakpoint in rem, line alignment at whole pixels, rail joined to the node above, pod title in flow on narrow screens, words not cut inside boxes.

## Gaps
- 768 px and dark theme were measured, not looked at, for parts 2 and 3; English dark was not looked at for any diagram.
- Ukrainian labels and descriptions have no native review.
- "Text description" has not been opened by keyboard yet (T012).
