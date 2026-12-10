# Quickstart results: Post diagrams

Date: 2026-12-10. Real results; "not done" means not done.

`npm run verify`: 0 type errors, 167 of 167 tests pass, 30 pages built, `check-seo`, `check-contrast`, `check-fonts`, `check-links` pass.

| # | Step | Result |
|---|---|---|
| 1 | Three posts in English, find each diagram | Pass. Part 1 has two, part 2 one, part 3 one, each where the sketch was. No ` ```text ` sketch left in the six files (grep: 0). |
| 2 | Same in Ukrainian | Pass. Ukrainian labels; `BFF`, `JWT`, `HTTPS`, `localhost`, `pod`, `sessionActive`, `401` carry `translate="no"` (checked in the built pages). Ukrainian text not native-reviewed. |
| 3 | Compare each diagram with the post text | Pass (by me). Every actor and fact the text names for the flow is in the picture. |
| 4 | Accessibility tree on one diagram | Pass on part 2 (English): figure named by caption, picture hidden, "Text description" opens by keyboard and lists the flow in order. Real screen reader: not done. |
| 5 | Read only the four descriptions | Pass (by me, item by item); not done by an independent reader. |
| 6 | Light and dark at 1280, 768, 320 px | Measured on all six pages at 320, 768 and 1280: no sideways scroll. Looked at: part 1 light and dark at several widths, parts 2 and 3 at 320 dark (uk), 1440 light, part 2 at 768 dark (en). Not looked at: every other combination. |
| 7 | 200% zoom | Pass. 36 combinations incl. text at 200% on 1280, 640 and 320 px: nothing outside its figure after one fix (boxes in a tree shrink and hyphenate). |
| 8 | Forced colours and print | Forced colours pass (looked at on part 3). Print: not seen; rules read only. |
| 9 | `check-contrast` | Pass. The check found muted text on the pod tint at 4.49 and 4.06:1; fixed. |
| 10 | Network and layout shift | Pass. No request from a diagram; styles merged into the existing `post.css` (two stylesheets, as before); 0 scripts added; CLS 0.00 on parts 1 and 2 (LCP 83 ms and 182 ms). Part 3 not traced. |
| 11 | Scratch failures | Pass. Empty caption, missing language, unknown name each fail the build with the expected message. |
| 12 | Lighthouse, three posts, mobile and desktop | Accessibility, Best Practices, SEO 100 on all six runs. Performance score not measured (tool excludes it): open gap for feature 006's CI. One `td-has-header` failure on the two tables of part 1; not a diagram. |

## Assessment against the spec (by hand)
FR-001 to FR-012 and SC-001 to SC-005 are met as measured above. SC-006 is partly met (three categories measured, performance not). SC-007 was checked by the author, not by an independent reader.

## Open gaps
- Performance score (feature 006 CI).
- Print not seen; no real screen reader test; part 3 not traced.
- Ukrainian labels and descriptions: no native review.
- `td-has-header` on the post tables of part 1 (separate fix).
- The `CLAUDE.md` status line for this feature waits for the owner.
