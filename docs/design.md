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
