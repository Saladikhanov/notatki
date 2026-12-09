# Review: US5, anchors, contents, previous and next

Date: 2026-12-09. Built output, Chrome with device emulation. The middle-post check used two scratch posts (`aa-first` dated 2026-12-01 and `zz-last` dated 2026-12-20, both languages), removed afterwards; the story sample (T041) will add a permanent third post.

## Plan against the UI brief

Heading text is the anchor link (always focusable, named by the heading itself); a quiet muted `#` hangs to the left on hover and keyboard focus. The table of contents is a plain list titled "On this page": a quiet hairline block before the article on narrow screens, a sticky column beside the article from 1100px. Previous and next are two rows, mono label, post title as the link.

## Results

| Check | Result |
|---|---|
| Anchors in built HTML (scratch: `Same`, `Same`, `Ґрунт і Їжа`, `Same`) | `same`, `same-1`, `ґрунт-і-їжа`, `same-2`: lowercase, hyphens, Cyrillic kept, duplicates distinct (FR-017). Real Ukrainian headings: `skip-link`, `один-focus-ring`, `цілі-в-які-легко-влучити`, `що-я-перевіряю`. |
| Anchor landing | Following `#one-focus-ring` puts the heading 24px below the top (`scroll-margin-block-start`); the page header is not sticky, so nothing covers it. |
| TOC at 1280px | In the side column at x=803, 256px wide; after scrolling 500px it stays at 24px from the top (sticky). |
| TOC at 375px (Ukrainian) | A plain list before the article body (checked in document order), 44px rows, no sideways scroll (375 of 375). |
| TOC rule | Shown on both samples (4 headings); the component renders nothing with fewer than two H2 or H3. |
| Anchor focus | Focusing the heading link shows the 3px ring and the `#` (opacity 1). |
| Previous and next | First post (`aa-first`): next only. Middle (`skip-link-and-focus-ring`): previous `theme-without-flash`, next `zz-last`. Last (`zz-last`): previous only. Same language and section; "older" means previous. |
| Tie order | Two posts with the same date sort by slug, so which of them is "previous" follows the slug. This follows the data model rule. |

## Gaps

- The hover state of the `#` was not exercised with a pointer, only the focus state (same CSS rule).
- The 1100px breakpoint was checked at 1280px only.
- The `#` hangs into the 16px page padding on phones; it fits but sits at the window edge.
