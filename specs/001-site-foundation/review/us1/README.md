# US1 review: Aqua shell (English)

Screenshots (light theme, English): `home-1280`, `home-375`, `posts-1280`, `about-768`, `404-375`.

## Checks run (2026-12-07)

- `npm run check`: 0 errors, 0 warnings, 0 hints.
- `npm run build`: 6 pages built.
- `node --test tests/`: 9 pass, 0 fail.
- Overflow test: 6 pages at 320, 375, 768 and 1280px (24 combinations), no horizontal scroll.
- At 375px the window is full-bleed (radius 0).
- Reading column measured 595px at 1280px (65ch).

## web-design-guidelines audit

Fixed: `text-wrap: balance` on headings, `touch-action` and tap highlight on links,
`theme-color` meta, `translate="no"` on the brand name, hover state on the primary button.

Deferred to later slices:
- Skip link, `:focus-visible` ring, `main` focus style: US4 (T051 to T053).
- `color-scheme` and dark `theme-color`: US3.
- Font preload: performance pass in Polish.

Not applied on purpose:
- Title Case rule: project copy is sentence case (CLAUDE.md).
- "Avoid first person": the About and Home text is a personal blog in the author's voice.
- Non-breaking space in the bio line: FR-015 fixes the exact string.
- `env(safe-area-inset-*)`: needs `viewport-fit=cover`, which the shell does not use.
