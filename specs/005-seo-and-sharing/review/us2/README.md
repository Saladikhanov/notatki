# US2 review: share cards and images (2026-12-09)

Method: `scripts/with-sample-posts.sh` builds a scratch copy with the samples published (the repo keeps `draft: true`).

## Results

| Check | Result |
|---|---|
| Cards built | 6 PNG (3 posts x en/uk), each 1200 x 630, 30,300 to 38,312 bytes (limit 300 KB). No gradient flattening needed. |
| Contrast (`scripts/check-contrast.ts`) | 6 card pairs pass: 7.19:1 to 17.01:1 (needs 4.5:1). |
| `check-seo` on the scratch build | 20 pages pass: every post has `og:image`, `twitter:image`, size and alt tags, `BlogPosting.image` equal to `og:image`, the file exists in `dist/`, at most 300 KB, 1200 x 630 from the file header. Other pages have `twitter:card` summary and no image. |
| `check-seo` negative test | A removed card file is reported: `image file not in dist`. |
| Valid cover (2400 x 1260 PNG) | Served as a 1200 x 630 JPEG (8.9 KB); the post has no card; `check-seo` passes. |
| Too-small cover (800 x 419) | Build fails: `Posts: cover of theme-without-flash/index.en.mdx is 800 by 419. It must be at least 1200 by 630.` |
| Default build (all drafts) | 14 pages; `check-seo` passes; no cards, no post pages. |

## Pictures

- `card-performance-en.png`: short title, English.
- `card-long-uk.png`: long Ukrainian title, cut with an ellipsis at three lines (title limit 56 characters).
- `card-long-title-en.png`: long English title.
- `card-long-word.png`: one very long word wraps and ends with an ellipsis; the glyph tile keeps its size.
- `built-uk-skip-link.png`: a card from the real build route.

## Fixed during review

- The panel overflowed the canvas (missing `box-sizing`).
- The top bar text was inset 12 px less than the footer and tile.
- Glyphs sat off-centre in the tile (postmortems 9, performance 5, leadership 2.5 units): per-glyph offsets in `glyphs.ts`.
- A long word squeezed the glyph tile and ran off the card: `flex-shrink: 0` on the tile, `word-break: break-word` on the title.
- Font files were found relative to the bundled file and failed after bundling: read from the project folder.

## Gaps

- No external validator (Facebook Sharing Debugger, X card validator, LinkedIn Post Inspector) was run: they need the live domain. Check after deploy.
- Telegram caches previews; use @WebpageBot to refresh.
- The card was judged by eye at 1200 x 630 only, not at the small sizes social apps show.
- The cover alt text is the post title (no separate field).
- Ukrainian labels and dates on cards are not yet native-reviewed.
