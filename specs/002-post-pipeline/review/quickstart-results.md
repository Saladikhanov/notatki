# Quickstart results: Post pipeline

Run on 2026-12-09 against the built site (`astro build`, 20 pages, `astro preview` on port 4321). `npm test`: 90 of 90 pass. `astro check`: 0 errors, 0 warnings.

| # | Check | Result |
|---|---|---|
| 1 | Sample posts, both languages, 375/768/1280 | Page-by-page review in `review/us1/README.md`. Today: no sideways scroll or clipping in 96 combinations (6 pages × 2 languages × 4 widths × 100% and 200% text), see check 13. Screenshots: `review/screens/`. |
| 2 | Language switcher opens the same slug | `review/us1/README.md`; the story page links `/uk/posts/language-switcher-layout-shift/` and back (hreflang pair present in the HTML). |
| 3 | Lists, newest first; Life shows the written empty message | Lighthouse ran on all six list pages (below). `/uk/life/` renders "Тут поки порожньо." (seen in the built HTML and in `review/screens/life-empty-uk-*`). |
| 4 | Missing language file fails the build | Re-run today: `Posts: "theme-without-flash" has no uk version`. File restored. |
| 5 | `draft: true` in one file | Re-run today: `"theme-without-flash" differs in draft: …index.en.mdx, …index.uk.mdx`. Restored. |
| 6 | Summary of 201 characters | Re-run today: `theme-without-flash/index.en.mdx … summary: Too big: expected string to have <=200 characters`. Restored. |
| 7 | Code block features and copy button | Reviewed in `review/us4/README.md`. Screenshots today: `guide-code-en-*`. Copy script measured at 527 B gzip. |
| 8 | JavaScript off | Run 2026-12-09 in headless Chrome with scripts disabled on three post pages: 0 copy buttons, the code text is in the page (94 and 234 characters), the theme toggle stays hidden. With scripts on: one button per block. |
| 9 | TOC sticky on wide, plain list on narrow | Seen in screenshots: `story-uk-dark-1280` (side column), `guide-code-en-light-375` (list above the text). Anchor offset reviewed in `review/us5/README.md`. |
| 10 | Previous/next links | Re-checked in the built HTML (both languages): the first post shows only Next, the middle one Previous and Next, the last only Previous. |
| 11 | `life` tag moves a copy to `/life/` only | Re-run today: a copy tagged `life` in both files appeared in `dist/life/index.html` and not in `dist/posts/index.html`. Copy removed. |
| 12 | SC-002 layout shift on post pages | **Fixed 2026-12-09 (T050).** The first run found 0.0005 on `/posts/theme-without-flash/` at 1280 wide. Cause: a code block without a file-name tab had no reserved row, so it moved down 44px when the script added the copy button (measured: 44px before, 0 after). Fix in `src/styles/post.css`: reserve the row for blocks without a tab. After the fix: 120 loads over 12 combinations (3 posts, en and uk, 375 and 1280 wide) and 60 more loads of the affected page: CLS 0 in every load. |
| 13 | SC-006 widths, 200% text, long title, wide code | 96 combinations (6 pages × en/uk × 320/375/768/1280 × 100% and 200% text): no document wider than the window and no element outside the right edge (code blocks scroll inside their own box). 0 problems. The longest Ukrainian title (the story, 74 characters with the key) was in the set. |
| 14 | SC-007 script size and requests | The only script a post page adds is the copy script: 527 B gzip (limit 2 KB); the theme toggle (415 B) and theme init (137 B) are on every page. 0 third-party requests in the built HTML of four post pages. Browser request list (6 or 7 requests per page, scripts on or off): every request goes to the site's own origin. |
| 15 | SC-008 code colours | `node scripts/check-contrast.ts`: all pairs pass except the documented jelly exception. |
| SC-003 | Add a post as two files | Copy of a sample as `extra-post` (two files): build 20 → 22 pages; the only new files were `dist/posts/extra-post/index.html` and `dist/uk/posts/extra-post/index.html`. No code edited. Copy removed, build back to 20 pages. |
| SC-001 | Lighthouse (desktop, light) | `/posts/language-switcher-layout-shift/` and the three lists, en and uk (8 pages): accessibility, best practices, SEO and agentic browsing 100 on all. The story page also ran on mobile: 100. Dark theme, desktop: 100 on all of the lists and on two post pages (story en, guide uk). Performance not covered by this tool. |
| SC-010 | Review gate screenshots per phase | Phase folders `review/us1`…`us6` hold written reviews, not images. Screenshots were first saved today for the finished pages in `review/screens/` (12 images at 375 and 1280, light and dark). |

## Gaps

- Dark Lighthouse ran on 8 pages (six lists and two post pages), not on every post page; mobile ran only on the story page.
- Ukrainian text is not reviewed by a native speaker (marks in place).
- A real screen reader was not used on the code blocks and the table of contents.

## Decisions

- **SC-010 (T053):** the phase folders `review/us1` to `us6` stay as written reviews. `review/screens/` holds the screenshots for the finished pages (list, guide with code, story in both languages, empty Life list; 375 and 1280, light and dark). Recreating phase-by-phase images is not possible after the fact, and the final pages are what the criterion is about.
