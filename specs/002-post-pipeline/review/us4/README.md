# Review: US4, code blocks

Date: 2026-12-09. Built output, Chrome with device emulation.

## Plan against the UI brief

A flat panel on the surface colour with a hairline border, mono text, a file-name tab above it, a flat tint plus a 3px bar for a highlighted line, a `+` or `-` in the gutter for diff lines (colour is never the only cue), the copy button at the top right with a visible word, 44px high. The block scrolls inside its own box. No icon, no animation.

## Build facts

- Shiki runs under Sätteri with `markdown.shikiConfig`: two themes, `defaultColor: false`, three transformers from `@shikijs/transformers` and one own (`src/config/shiki/transformers.ts`, no `postprocess`). The fence meta (`title="…"`, `{4}`) reaches the transformers, so the file-name tab and the line highlight work.
- Block markup: `figure.code > figcaption.code__title + pre[tabindex=0][role=region][aria-label]`.
- Copy script: 939 bytes raw, **527 bytes gzip** inline in the post page (limit 2 KB, SC-007).
- Without JavaScript the static HTML has no copy button; the code and the focusable `pre` are present.
- The space for the button is reserved from the first paint with `html.js` (set by the inline theme script), so the button joining the block moves nothing.

## Results

| Check | Result |
|---|---|
| Colours, light, 1280px | Keyword blue, string teal, number amber, function purple, type crimson; comment grey. Highlight line tinted with a blue bar. Diff lines tinted with `+` and `-` in the gutter. |
| Colours, dark, 375px, Ukrainian | Same structure; the lighter palette steps read clearly; no sideways scroll of the page (375 of 375). |
| Contrast (SC-008) | `node scripts/check-contrast.ts`: every code colour on the surface, highlight, added and removed backgrounds passes 4.5:1 in both themes; the highlight bar passes 3:1. `tests/code-contrast.test.ts` runs the script, and a second test makes a colour too pale and expects the script to fail. |
| Copy by pointer | Click: the clipboard receives exactly `code.textContent` (SC-005; compared in the page). |
| Copy by keyboard | Button focused, Enter pressed (real key event): text copied, status region reads "Copied". The button label returns to "Copy" after 2 seconds. |
| Announcement | One `p.sr-only[role=status]` per page; "Copied" for success, "Press Ctrl+C to copy" for the fallback. |
| Fallback | With a clipboard that rejects: the code is selected and the status says "Press Ctrl+C to copy". |
| Scrollable box | `pre` has `tabindex=0`, `role=region` and the file name as its name; a real Tab from the button reaches it and shows the 3px ring. The wide comment line scrolls inside the box. |
| Button size | 44px high. Ukrainian label "Копіювати" fits at 375px. |

## Defects found and fixed during the review

- The code was monochrome: the theme object had an empty `settings: []` that overrode the `tokenColors` rules. Removed.
- The `+` or `-` sat too close to the text: the left padding is now 24px and the glyph sits at 8px.
- A trailing space before a removed diff marker comment ended up in the copied text: the sample now writes the marker comment directly after the code.

## Gaps

- JavaScript off was checked in the built HTML only, not in a browser with scripting disabled.
- Not captured: 768px and the dark theme at 1280px for code (same CSS), a block with line numbers (not part of this feature).
- Ukrainian sample guide is marked for native review.
