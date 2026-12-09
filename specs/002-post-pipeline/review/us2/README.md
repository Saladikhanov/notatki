# Review: US2, the posts and guides lists

Date: 2026-12-09. Built output, Chrome with device emulation.

## Plan against the UI brief

Rows, not cards: title link (semibold 20px), summary, one mono meta line (date, type, reading time), a hairline above each row and under the last. Hover is a flat tint, focus is the 3px ring, targets are 44px. Empty state is one written sentence with the quiet left bar already used for notes.

## Results

| Check | Result |
|---|---|
| `/posts/` English, 1280px, light (filled) | One row for the sample note; left edge matches the H1 and lead. |
| `/uk/guides/` 375px, dark (empty) | "Гайдів поки немає. Перші вже в роботі." in the page voice; nav on one row; no sideways scroll. |
| `/guides/` (empty) built text | "No guides yet. The first ones are in progress." |
| Filtering | Posts list holds the sample note; Guides holds none (it is a `note`). Covered by `tests/posts.test.ts` (sort, Guides, Life split). |
| Lead text | Changed from "This page will list..." to a statement now that the lists are real, in both languages. |

## Layout shift found by the owner during this slice

Moving from About to another page shifted the window sideways. The window is 960px on both; a long page (About) showed a scrollbar and a short one did not, so the centred window moved about 7px. Fixed with `scrollbar-gutter: stable` on `html`. Measured after the fix: window x = 153 and content x = 177 on both About and Posts. The post article was also centred while the lists were left-aligned; it is now left-aligned, so the page edge stays put between list and post.

## Gaps

- Not captured: filled lists at 768px and in dark, a list with several rows (only one sample post exists), Ukrainian filled list. The `.rows` rules are the same for all.
- Ukrainian strings still await native review.
