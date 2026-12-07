# Design decisions

Decided in the project interview on 2026-12-07. The first direction (Hotline Miami pixel) was dropped the same day for Aqua with iPod-era screens.

## Direction
Mac OS X Aqua era (about 2002 to 2005): pinstripe ground, window chrome, glossy "jelly" pills. Selected screens borrow the iPod's interface: list rows, an LCD screen and Cover Flow. It is a homage in spirit: no Apple logo, icons, wallpapers, click wheel image or Lucida Grande.

## Where each look is used
| Screen | Look |
|---|---|
| Shell on every page (header, nav, footer) | Aqua window on a pinstripe page. Traffic lights are decorative (`aria-hidden`), never fake controls. |
| Article pages | Aqua window frame around a plain reading layout: 65ch, Onest, no gloss inside the text. |
| Posts, guides and tag lists | iPod Mini rows: white list, hairline dividers, chevron and type label on the right. |
| Home, "Start here" (5 posts) | Cover Flow row. Static by default, links focusable, tilt only for users without reduced motion, never hover-only. |
| Dark theme | iPod video-era: black list, metal title bar, blue selection. |
| 404, and optionally `/now` or `/uses` | Classic LCD screen (green-grey, inverted selection). |

On phones (below about 600px) the Aqua window and the device frames go full-bleed; the pinstripe stays only as a faint background.

## Gloss budget
Gloss means any gradient or highlight. It is allowed only on: the active tab or pill, the primary button, the selected row, and the traffic lights. Everything else is flat. One soft window shadow is allowed per view. No glow, blur or `backdrop-filter`.

## Tokens (light, starting values; verify contrast before use)
| Token | Value | Use |
|---|---|---|
| pinstripe | #ececec / #dedede, 1px in 3px | page ground |
| window | #ececec | chrome |
| surface | #ffffff | lists, article |
| text | #1d1d1f | body |
| muted | #6b6b70 | metadata |
| link | #1a56b8 | links on white |
| jelly | #8fc3ff to #1e72e0 | active pill, primary button, selected row |
| hairline | #e6e8ea | row dividers |
| lcd | #c5d0a8 / #1d2415 | 404 screen |

## Tokens (dark, iPod video-era)
bg #000, list #000, surface #111, text #eeeeee, muted #8a8a8a, metal bar #444 to #1a1a1a, selection #3fa0ff to #0a5fd1.

Text on the jelly gradient must pass WCAG AA at both the light and dark end; if white text fails on the light end, use dark text or a darker gradient. Accent colour (blue as above, or another) is an open question.

## Type
- Onest for headings and body (covers Ukrainian). Aqua-era headings are plain semibold, not wide display type.
- JetBrains Mono for dates, tags, type labels and code.
- VT323 for the LCD screen only; it must be checked for і ї є ґ, with JetBrains Mono as the fallback.
- All fonts self-hosted; Cyrillic subset required.

## Craft rules: not generic, not vibe-coded
These are review criteria: a slice that breaks one is not done.

### Consistency
- One spacing scale on a 4px base; no one-off pixel values. One radius scale (window 8px, pill full, row 0).
- One icon system: a small flat set (about ten icons) or plain text labels. No emoji, no mixed icon libraries.
- Each look stays in its screen from the table above; do not mix LCD, Cover Flow and Aqua chrome in one view.

### Layout
- Content first. Left-aligned, 65ch reading column. No centred hero over three feature cards.
- Post lists are rows, never a grid of identical cards. Cover Flow is for the five "Start here" posts only.
- Home reads like a README: name, one honest bio line, five best posts with a one-line takeaway each.

### Honest content
- No lorem ipsum, fake stats, fake testimonials or stock photos. Sample posts are real writing.
- Cover art for Cover Flow is original (generated from typography or drawn), never borrowed artwork.
- Every empty, error and 404 state is written and styled in the theme.
- Ukrainian is written, not translated word for word; native review before publishing.

### UX baseline
- Skip link; focus ring 3px with offset, visible on both themes; targets at least 44px; nothing depends on hover.
- Theme follows the system, can be toggled, persists, and does not flash on load.
- The language switcher goes to the same page in the other language; if the translation is missing it says so.
- Tag filters are plain links. Code blocks have copy buttons, filename tabs and keyboard-focusable scroll.
- Motion: state changes only, at most 150ms, none under `prefers-reduced-motion`.
- Long Ukrainian strings, 200% zoom and 320px width must not break any layout.

### Review gate for every UI slice
1. Before building: a short brief with the one memorable thing, the hierarchy and every state (empty, loading, error, focus).
2. After building: screenshots at 375, 768 and 1280px, in light and dark, in en and uk.
3. Audit with `web-design-guidelines`, run Lighthouse, and check contrast of every colour pair.
4. Walk this section as a checklist; report any rule that is broken and why.
