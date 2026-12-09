# Review: US6, the Life section

Date: 2026-12-09. Built output, Chrome with device emulation.

## Nav row, measured (T038)

Pills: Posts, Guides, Life, About (Ukrainian: Дописи, Гайди, Життя, Про мене). Padding 12px, text 16px in every case; nothing was shrunk.

| Viewport | Language | Rows | Pill widths (px) | Overflow |
|---|---|---|---|---|
| 320px | English | 1 | 75, 87, 62, 80 | none |
| 320px | Ukrainian | 2 (last pill wraps to its own full-width row) | 109, 97, 98, 304 | none |
| 360px | Ukrainian | 1 | 88, 76, 77, 103 | none |
| 375px | Ukrainian | 1 | 91, 80, 81, 107 | none |
| 375px, root text 200% | Ukrainian | 2 | 191, 168, 153, 206 | none |

The plan (R-10) allows wrapping at 320px or 200% text and requires a single full-width row at 360px and wider: met. The page never scrolls sideways in any case.

## Life list (T037)

`/life/` and `/uk/life/` use the same `ListPage` as the other lists. With no life post they show "Nothing here yet." and "Тут поки порожньо." No sample life post ships (FR-031).

## Scratch test, then removed (T039)

A guide tagged `Life` and `walks` in both languages, with a photo:

- Listed in `/life/` and `/uk/life/`: yes (1 each). In `/posts/`, `/guides/`, `/uk/posts/`, `/uk/guides/`: no (0 each), even though its type is `guide` (FR-010, FR-028).
- Its own page still builds at `/posts/life-test/` and `/uk/posts/life-test/`.
- Photo: WebP with `srcset` (640, 960, 1200), `alt` kept, `width="1200" height="800"`, `loading="lazy"`. No `<video>` or `<iframe>` in the page (FR-030).
- Scratch post and photo removed; build back to 18 pages with two sample posts.

## Screenshots (T040)

Ukrainian 375px light and English 320px dark: nav on one row with the Life pill active, empty message in the page voice, footer intact. Not captured: Life at 1280px and 768px (the nav row is unchanged there), and a filled Life list (the list rows are the ones reviewed in US2).

## Gaps

- At 320px in Ukrainian the row wraps to two lines, as the plan allows.
- Life strings are still marked for native Ukrainian review.
