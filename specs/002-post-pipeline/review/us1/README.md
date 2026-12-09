# Review: US1, the post page

Date: 2026-12-09. Built output served by the preview server, checked in Chrome with device emulation.

## Plan against the UI brief

Header (H1, lead, one mono metadata line, tags as plain text), then the body at 17px and line height 1.6 in a 65ch column. No cards, cover, share bar or progress bar. The hairline above each H2 is the only structure added to the body. Tokens only; no new colours.

## Results

| Check | Result |
|---|---|
| English at 1280px, light | One H1, lead, metadata, tags, article, footer. Reads as a document. |
| Ukrainian at 375px, dark | Same structure. Nav stays on one row. Long Ukrainian lines wrap. |
| Sideways scroll | None at 375px (scrollWidth 375 of 375) and 768px (753 of 753). The code block scrolls inside its own box (513 of 341px at 375px). |
| Head | Canonical `https://notatki.dev/posts/theme-without-flash/`; hreflang en, uk and x-default; Ukrainian page has `lang="uk"`; title "Title \| Notatki". |
| Switcher | Both languages link to the same slug (paths from the pair). |
| Image | Scratch post: WebP, `srcset`, `width="1600" height="800"`, alt kept, `loading="lazy"`. Empty alt fails the build: `Posts: image without alt text in scratch-image/index.en`. Scratch post removed. |

## web-design-guidelines audit

- Images, headings, semantic HTML, focus ring, dark scheme: pass.
- Heading anchors need `scroll-margin-top`: planned for US5 (anchor links).
- Scrollable code block needs `tabindex="0"` and a name: planned for US4.
- Copy uses no straight quotes or three-dot ellipses.

## Gaps

- Not run: 1280px dark, 768px screenshots (overflow measured only); Lighthouse for the post page (Phase 7, T045).
- Ukrainian text is marked for native review (owner decision: deferred).
- The metadata items are separated by spacing only; no dot glyph, by choice (fewer template tells).
