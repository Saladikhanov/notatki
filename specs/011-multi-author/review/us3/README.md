# US3 review: disciplines

Date: 2026-12-10. Slice: T024 to T029.

## Built

- `src/lib/disciplines.ts`: `disciplineIndex` and `attachDisciplines` (pure, tested). A discipline is live in a language when a published non-life post of that language uses it.
- `src/lib/posts-data.ts`: `liveDisciplines`, `disciplineStaticPaths`; posts carry `disciplineLabel` of their language.
- `DisciplineFilter.astro` (a `nav` with links, "All" first, `aria-current="page"` on the current item, hidden when no discipline is live), `pages/DisciplinePage.astro`, routes `/disciplines/<id>/` and `/uk/disciplines/<id>/`.
- The filter row is on `/posts/` and `/guides/` (not on `/life/`). The post page links its discipline next to the type. Discipline pages are in the sitemap with alternates only where both languages exist.
- No `/disciplines/` index page: it returns the not-found page (HTTP 404 on the preview server).

## Real results

- `npm run verify`: astro check 0 errors; 206 tests pass; 36 pages built; `check-seo`, contrast, fonts and `check-links` passed.
- New discipline with no code change (quickstart section 3, scratch post removed afterwards): a throwaway post with `discipline: design` built `/disciplines/design/` and `/uk/disciplines/design/`, added the "Design" link to the filter row on `/posts/`, added a "Design" link on the post page, and added the sitemap entries (`check-seo` and `check-links` passed on that build: 42 pages). The post was then deleted and the site rebuilt to 36 pages.
- Overflow check with real viewports, 4 pages x 3 widths x 2 themes: 0 of 24 overflow. Screenshots in this folder.

## Audit

Checked against `web-design-guidelines/guidelines.md` by reading the markup and styles (the skill was not run again): real `<nav>` with a label, real links, current item marked with `aria-current` and a bar, not colour alone; focus ring from the global `:focus-visible`; flat hover tint; 44 px targets; wraps at 320 px; no motion. No finding.

## Notes and gaps

- On a discipline page the header marks "Posts" as the current section (the page uses the `posts` key, and the Posts pill carries `aria-current`). A separate key would add a sitemap entry for a page that does not exist, so I left it.
- From `/guides/`, a discipline link opens the discipline page, which lists all post types (the trade-off noted in the plan).
- With one discipline in use today the row shows "All" and "Engineering". The wrapping with many disciplines was tested only at the real data size.
- The Ukrainian discipline labels and descriptions need native review.
