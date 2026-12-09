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
| 8 | JavaScript off | Static check only: the copy button is added by the script, so without it the HTML holds the plain `<pre>`. Not run in a browser with scripts blocked. |
| 9 | TOC sticky on wide, plain list on narrow | Seen in screenshots: `story-uk-dark-1280` (side column), `guide-code-en-light-375` (list above the text). Anchor offset reviewed in `review/us5/README.md`. |
| 10 | Previous/next links | `review/us5/README.md`. Not re-run today. |
| 11 | `life` tag moves a copy to `/life/` only | Re-run today: a copy tagged `life` in both files appeared in `dist/life/index.html` and not in `dist/posts/index.html`. Copy removed. |
| 12 | SC-002 layout shift on post pages | **Not 0 in one case.** 12 combinations (3 posts, en and uk, 375 and 1280 wide), 60 loads: 11 combinations 0 in every load. `/posts/theme-without-flash/` at 1280 wide: 0.0005 in 1 of 5 loads, then 1 of 30 and 2 of 60 in repeat runs. Source: the first code block (`pre.astro-code`) reported as moving to an empty rectangle at about 40 ms, when it sits at the bottom edge of the viewport. Cause not found. Value is 200 times below the 0.1 limit. |
| 13 | SC-006 widths, 200% text, long title, wide code | 96 combinations (6 pages × en/uk × 320/375/768/1280 × 100% and 200% text): no document wider than the window and no element outside the right edge (code blocks scroll inside their own box). 0 problems. The longest Ukrainian title (the story, 74 characters with the key) was in the set. |
| 14 | SC-007 script size and requests | The only script a post page adds is the copy script: 527 B gzip (limit 2 KB); the theme toggle (415 B) and theme init (137 B) are on every page. 0 third-party requests in the built HTML of four post pages. Request list in a browser not captured. |
| 15 | SC-008 code colours | `node scripts/check-contrast.ts`: all pairs pass except the documented jelly exception. |
| SC-003 | Add a post as two files | Copy of a sample as `extra-post` (two files): build 20 → 22 pages; the only new files were `dist/posts/extra-post/index.html` and `dist/uk/posts/extra-post/index.html`. No code edited. Copy removed, build back to 20 pages. |
| SC-001 | Lighthouse (desktop, light) | `/posts/language-switcher-layout-shift/` and the three lists, en and uk (8 pages): accessibility, best practices, SEO and agentic browsing 100 on all. The story page also ran on mobile: 100. Dark theme not run today. Performance not covered by this tool. |
| SC-010 | Review gate screenshots per phase | Phase folders `review/us1`…`us6` hold written reviews, not images. Screenshots were first saved today for the finished pages in `review/screens/` (12 images at 375 and 1280, light and dark). |

## Gaps

- Check 12: CLS is not exactly 0 on one page at 1280 wide (above).
- Check 8 and check 14: JavaScript-off and the browser request list not run in a browser.
- Check 10: not re-run today.
- SC-001 in dark theme: not run today. SC-010: the earlier phases kept no images.
- Ukrainian text is not reviewed by a native speaker (marks in place).
