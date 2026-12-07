# Design decisions

Decided in the project interview on 2026-12-07.

## Direction
Hotline Miami / pixel-art flavour on a dark purple ground. Neon is an accent only; body text is near-white on purple. Not a fake terminal, no parallax, no particles.

## Palette B (dark default)
| Token | Hex | Use |
|---|---|---|
| bg | #220c3a | page background |
| surface | #361660 | cards, code blocks, tags |
| text | #fff2e2 | body |
| muted | #bda7d6 | metadata, dates |
| accent | #ff4fa3 | magenta: links, focus, highlights |
| accent-2 | #35e0d6 | cyan: tags, code functions |
| warm | #ffc23d | sun yellow: strings, highlights |
| alert | #ff5a5f | errors, removed lines |

## Palette B (light variant)
| Token | Hex |
|---|---|
| bg | #fff6e6 |
| surface | #f6e3c8 |
| text | #2a1040 |
| muted | #6e5a80 |
| accent | #b8206f |
| accent-2 | #0a7f7a |
| warm | #a85a00 |

Light accents are darkened so links pass WCAG AA on cream. Verify contrast of every pair before shipping; never use the dark-theme neon as text on the light theme.

## Type
- Headings: Press Start 2P (site name, H1, section labels, short post titles only; it is very wide, long titles wrap badly, so long post titles use Onest 700).
- Body: Onest (covers Ukrainian).
- Code and metadata: JetBrains Mono.
- All fonts self-hosted; Cyrillic subset required (check і ї є ґ).

## Art
Original pixel art only (sun, palms). The Hotline Miami artwork was a colour reference and must not be used on the site.

## Craft rules: not generic, not vibe-coded

Neon synthwave plus rounded cards plus glow is the default look of generated sites. The rules below keep Notatki from it. They are review criteria: a slice that breaks one is not done.

### Neon budget
- One accent per view. Magenta marks interactive things and the single primary action. Cyan and yellow appear only inside code and as tiny highlights (a tag, a date marker).
- No gradients, no glow, no blur, no `backdrop-filter`. The hero sky is flat stepped colour bands (pixel dithering), never a smooth gradient.
- Neon is never text on the light theme and never body text on dark.

### One pixel grid
- Base unit 4px; all spacing, sizes and borders are multiples. A single spacing scale in tokens; no one-off pixel values.
- Corners are square or stepped. One border style: 2px solid. Shadows are hard offsets (`4px 4px 0`), never soft.
- Press Start 2P sizes are multiples of 8px (8, 16, 24, 32) so it renders crisp. Never uppercase body copy. At most three pixel-font elements per screen. Titles longer than about 40 characters use Onest 700.
- One icon system: a small hand-drawn pixel set (about ten icons) or plain text labels. No emoji, no mixed icon libraries.

### Layout that does not look templated
- Content first. Left-aligned, 65ch reading column, asymmetric where it helps. No centred hero over three feature cards.
- Post lists are rows (date, title, tags, reading time), not a grid of identical cards. Cards only where a card is the right object, such as "Start here".
- Real hierarchy: one clear primary element per screen, everything else quieter.
- Home reads like a README: name, one honest bio line, five best posts with a one-line takeaway each.

### Honest content
- No lorem ipsum, fake stats, fake testimonials or stock photos. Sample posts are real writing.
- Every empty, error and 404 state is written and styled in the theme.
- Copy is specific and plain, in both languages. Ukrainian is written, not translated word for word; native review before publishing.

### UX baseline
- Skip link; focus ring 3px magenta with offset, visible on both themes; targets at least 44px; nothing depends on hover.
- Theme follows the system, can be toggled, persists, and does not flash on load.
- The language switcher goes to the same page in the other language; if the translation is missing it says so.
- Tag filters are plain links. Code blocks have copy buttons, filename tabs and keyboard-focusable scroll.
- Motion: off by default. State changes only, at most 150ms, `steps()` easing for pixel feel, and none under `prefers-reduced-motion`.
- Long Ukrainian strings, 200% zoom and 320px width must not break any layout.

### Review gate for every UI slice
1. Before building: a short brief with the one memorable thing, the hierarchy and every state (empty, loading, error, focus).
2. After building: screenshots at 375, 768 and 1280px, in dark and light, in en and uk.
3. Audit with `web-design-guidelines`, run Lighthouse, and check contrast of every colour pair.
4. Walk this section as a checklist; report any rule that is broken and why.
