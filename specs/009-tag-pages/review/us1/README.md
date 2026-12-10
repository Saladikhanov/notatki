# Review gate: US1, follow a tag from a post (T008 to T010)

Date: 2026-12-10. Real results.

## Built
- `src/components/pages/TagPage.astro`, `src/pages/tags/[tag].astro`, `src/pages/uk/tags/[tag].astro`.
- Tags in `PostPage.astro` are links (`ul.tags > li > a`); styles in `src/styles/post.css`.
- `tagMeta` in `src/lib/tags.ts` (title and description) with a test.
- T013 (sitemap entries) was done early, because `check-seo` rightly failed on a build whose tag pages were not in the sitemap.

## Checks
- `npm run verify`: 0 errors, 155 tests pass, 26 pages built (18 before, 8 new tag pages), `check-seo` passed, `check-contrast` passed, `check-fonts` passed, `check-links` 26 pages with no broken link or anchor.
- Head of `/tags/architecture/`: title `architecture | Tags | Notatki`, description `Posts tagged "architecture": 2 posts.`, canonical, hreflang en, uk and x-default, `og:locale:alternate`.
- Browser (dev server): the page lists 2 rows, newest first; the count line reads `2 posts` / `2 дописи`; "All tags" link; no sideways scroll at 375 px (dark, Ukrainian); tag link on a post has a 3px solid focus ring, a 44 px target, the post header does not grow (240 px); Tab to a tag and Enter opens `/tags/architecture/`.
- Language switcher on `/uk/tags/architecture/` points to `/tags/architecture/`.

## Gaps
- Not seen: the one-language case (a tag in one language only). That is T016.
- Light/dark screenshots were looked at for the English tag page (light) and the Ukrainian tag page at 375 px (dark); the other combinations are covered by shared tokens but not screenshot.
- `/tags/` still shows the old placeholder. That is US2 (T011).
- Ukrainian strings: no native review yet.
