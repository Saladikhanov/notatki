# Design decisions

Decided in the project interview on 2026-12-07. The first direction (Hotline Miami pixel) was dropped the same day for Aqua with iPod-era screens.

## Direction
Mac OS X Aqua era (about 2002 to 2005): pinstripe ground, window chrome, glossy "jelly" pills. Selected screens borrow the interface of the iPod classic 7th generation (see below). It is a homage in spirit: no Apple logo, icons, wallpapers, copied click wheel artwork or Lucida Grande.

## Fixed and open decisions
- Fixed: the Aqua shell (pinstripe page, window chrome, decorative traffic lights with `aria-hidden`, never fake controls) is on every page. Article pages are a plain 65ch reading layout inside it, with no gloss in the text.
- Approved: three iPod classic 7G screens, below.
- Approved: light and dark themes (below). Default follows `prefers-color-scheme`; a manual toggle (a pair of pills in the footer preferences row, active one in jelly blue) overrides it and persists, with no flash on load. Moved from the nav bar to the footer on 2026-12-09 (owner decision) to keep the header clean. Navigation (owner decision 2026-12-09): the nav holds Posts, Guides, About (and Life from feature 002). There is no Home pill, because the site name in the title bar is the home link, and no Tags pill, because the Tags link lives in the footer. The window is at least as tall as the visible screen (dynamic viewport height, `dvh`), so on short pages the footer sits at the bottom of the window, not under the content (owner request, 2026-12-09). On phones the pills share one full-width row with the normal 12px padding and 16px text, in both languages (four Ukrainian pills need 336px of 344px at 360px).
- Decided 2026-12-09: the About page uses all three iPod screens, with a working click wheel (feature 007). Open: which other pages use which iPod screen. Decided when each page is designed, with a short brief per the review gate.
- Not approved, so not to be built: the other gallery looks (LCD, backlit LCD, Mini, Photo, Nano, video-era, settings switches) and the classic 7G Cover Flow screen.
- On phones (below about 600px) the Aqua window and the device frame go full-bleed.

## iPod classic 7th generation: approved screens
Reference mock: `docs/design-reference/ipod-classic-7g.html` (screen shown at 4:3, 384x288, dummy content, fonts loaded from Google Fonts for the mock only). Approved on 2026-12-07:
1. **Main menu.** Split screen: a white list on the left (about 56%), a dark preview panel on the right (about 44%) with a montage of original covers and the selected row in blue.
2. **List screen.** Full-width white rows with a thin scroll indicator on the right. Long titles stay on one line or wrap; the type label sits at the right in mono.
3. **Now Playing.** Cover at the left, title and meta at the right, a progress bar with elapsed and remaining time at the bottom.

Shared details:
- Header bar 27px with a three-stop metal gradient (#e4e6e8, #c6c9cc at 48%, #a9adb1 at 52%, #c3c6ca), bold 15px centred title with a white 1px text shadow. Left slot: a play glyph or a back affordance. Right slot: a meaningful state (language, page count), never a fake battery.
- Rows 30px tall, Source Sans 3 at about 17px to 18px, hairline white dividers. Chevron or type label in JetBrains Mono 13px, muted.
- Selected row: jelly gradient (#58acf5 to #1f74e0, with #2b84ec at the bottom), white text with a 1px #0a3d85 text shadow. The selection follows keyboard focus and the current item, not hover only.
- Preview panel: #2a2c30 to #000 gradient, covers about 64px with a 1px translucent border; covers are original (typographic or drawn), never borrowed artwork.
- Now Playing progress: 11px track with a jelly fill; it can show reading progress through an article. Times in JetBrains Mono.
- Behaviour: arrow keys move the selection, Enter opens, Escape goes back. Reduced motion removes any slide or tilt.
- Excluded: Apple icons, the Apple logo, a battery indicator, and fake controls. The click wheel is allowed on the About page (owner decision, 2026-12-09) and on the podcast and episode pages (owner decision, 2026-12-18, feature 013). On the podcast pages, Play/Pause plays the episodes, and sound also starts only after a press. It is original art, drawn in CSS with realistic shading (owner decision, 2026-12-09), every visible control works, and it makes sound only after a press (Music section). Look (owner reference photos, 2026-12-09): silver body with a white wheel in the light theme, black body with a dark wheel in the dark theme. The wheel shows Menu, Previous, Next and Play/Pause. All work. Each of the four buttons is a quarter of the wheel, so the whole quarter is the click target (owner request, 2026-12-09). Play/Pause plays and pauses the Music section; sound starts only after a press. No battery.
- The selected-row gradient is gloss and uses the gloss budget. Owner decision 2026-12-09: the approved gradient stays, and white text on it joins the contrast exception below, with the same label rules (semibold, 16px or larger, dark text shadow).

## Gloss budget
Gloss means any gradient or highlight. It is allowed only on: the active tab or pill, the primary button, the selected row, the traffic lights and, from 2026-12-09, the iPod hardware on the About, 404 and podcast pages (podcast added 2026-12-18) (body, screen bezel, wheel and centre button: gradients, inset highlights and shading) and, from 2026-12-09, the LCD pixel grid over every menu cover (see the exception below). Everything else is flat. One soft window shadow is allowed per view, plus one soft drop shadow under the iPod on the About and podcast pages. No glow, blur or `backdrop-filter`.

## Tokens (light, starting values; verify contrast before use)
| Token | Value | Use |
|---|---|---|
| pinstripe | #ececec / #dedede, 1px in 3px | page ground |
| window | #ececec | chrome |
| surface | #ffffff | lists, article |
| text | #1d1d1f | body |
| muted | #6b6b70 | metadata. Use on white only: 4.49:1 on the window colour is just under AA |
| link | #1a56b8 | links on white |
| jelly | #8fc3ff to #1e72e0 | active pill, primary button, selected row |
| hairline | #e6e8ea | row dividers |
| lcd | #c5d0a8 / #1d2415 | 404 screen |

## Tokens (dark theme, approved 2026-12-07; verify contrast before use)
Graphite Aqua. Reference: `docs/design-reference/mood-dark.html`.
| Token | Value |
|---|---|
| pinstripe | #2b2b2d / #232325, 1px in 3px |
| window | #3a3a3c, title bar #5b5b5f to #3b3b3e |
| surface | #1c1c1e |
| text | #ececec |
| muted | #9a9aa0 |
| link | #6cb2ff |
| hairline | #333 |
| jelly | same blue as light |
| iPod list | #000, header #5d5f63 to #35373a, body #4a4b4f to #2a2b2e |

Light reference: `docs/design-reference/mood-light.html`.

Text on the jelly gradient: white text on the approved gradient (#58acf5, #1f74e0, #1566d6, #2b84ec) measures 2.43:1 to 5.38:1 and does not pass AA. The owner chose to keep the approved look on 2026-12-07. This is the only exception. It covers the active pill, the primary button and, from 2026-12-09, the iPod selected row. Labels stay semibold, 16px or larger, with the #0a3d85 text shadow. Accent colour (blue as above, or another) is an open question.

## Type
- **Open Sans** for the Aqua shell and article text (headings and body): the closest open face to Lucida Grande.
- **Source Sans 3** for the iPod screens: the closest open face to Myriad, the iPod menu font. It is narrower, so row sizes may need adjusting.
- **JetBrains Mono** for dates, tags, type labels and code.
- Weights 400, 600 and 700 only, as variable fonts where possible, to keep the font budget small.
- All fonts self-hosted; Cyrillic subset required; check і ї є ґ on each before shipping. Lucida Grande, SF and Myriad are not licensed for the web and are not used.
- Aqua-era headings are plain semibold or bold, not wide display type.
- Reference: `docs/design-reference/fonts-mac-era.html`.

## Craft rules: not generic, not vibe-coded
These are review criteria: a slice that breaks one is not done.

### Consistency
- One spacing scale on a 4px base; no one-off pixel values. One radius scale (window 8px, pill full, row 0).
- One icon system: a small flat set (about ten icons) or plain text labels. No emoji, no mixed icon libraries.
- Do not mix Aqua chrome and an iPod screen styles beyond what a single page's brief approves.

### Layout
- Content first. Left-aligned, 65ch reading column. No centred hero over three feature cards.
- Post lists are rows, never a grid of identical cards.
- No thick coloured stripe on one side of a box (callout, quote, alert, highlighted row). Mark emphasis with a full 1px border, a tint, type weight or position. Owner decision 2026-12-10; it is a mark of generated UI.
- Home reads like a README: name, one honest bio line, five best posts with a one-line takeaway each.

### Honest content
- No lorem ipsum, fake stats, fake testimonials or stock photos. Sample posts are real writing.
- Cover art in the iPod screens is original (generated from typography or drawn), never borrowed artwork.
- Every empty, error and 404 state is written and styled in the theme.
- Ukrainian is written, not translated word for word; native review before publishing.

### UX baseline
- Skip link; focus ring 3px with offset, visible on both themes; targets at least 44px; nothing depends on hover.
- Theme follows the system, can be toggled, persists, and does not flash on load.
- The language switcher and the theme control live in the footer preferences line as plain text (owner decision 2026-12-10, replacing the two pill groups of 2026-12-09): one link to the other language, named in its own language, and one button that names the theme a click switches to. The link goes to the same page in the other language; if the translation is missing it says so.
- Tag filters are plain links. Code blocks have copy buttons, filename tabs and keyboard-focusable scroll.
- Motion: state changes only, at most 150ms, none under `prefers-reduced-motion`.
- Long Ukrainian strings, 200% zoom and 320px width must not break any layout.

### Review gate for every UI slice
1. Before building: a short brief with the one memorable thing, the hierarchy and every state (empty, loading, error, focus).
2. After building: check overflow at 320, 768 and 1280px, in light and dark, in en and uk, with a script that prints numbers (no images to read). Look at one or two screenshots only for a new page type or a layout change, and do not commit them. (Changed 2026-12-10: the full screenshot matrix cost many tokens and 11 MB for little extra proof.)
3. Audit with `web-design-guidelines`, run Lighthouse, and check contrast of every colour pair.
4. Walk this section as a checklist; report any rule that is broken and why.

## Exception: album cover from the music source

Owner decision 2026-12-09. The Music section shows the album cover that came with the four CC BY 4.0 tracks by Ketsa (Free Music Archive), in the menu preview and on Now Playing. It lives in `public/audio/cover.jpg`. The track licence covers the music; the source page does not state a separate licence for the cover art. The owner confirmed on 2026-12-09 that the cover belongs to the artist's tracks and falls under the same licence; this is the owner's statement, not something the page says. When the file is missing the screens fall back to the typographic cover. This is the only place where the page shows art that is not original.

## Exception: author photo cover, and an LCD grid on every menu cover

Owner decision 2026-12-09. The About me cover on the iPod menu shows a photo of the author instead of a drawn cover. It is the owner's own photo, cropped and resized (`src/assets/about-me.jpg`), shown with no colour filter. A fine LCD pixel grid sits over every menu cover (the photo, the drawn glyph covers and the album cover): two `repeating-linear-gradient` layers, black at 22% (horizontal lines) and 14% (vertical lines), in `.ipod__cover::after`. It is the only use of the gradient budget outside the list above. Deleting that rule removes it.
