# US4 review: keyboard, focus and motion

Checked on 2026-12-07 against the built site (`astro preview`).

## Results
- Tab order on all 12 pages (6 types, en and uk): skip link, site name, 5 nav links, language link, 2 theme buttons. The 404 pages add 2 links.
- The skip link is first in both languages. It shows on focus and moves focus to `main` (checked with real Tab and Enter).
- Every focusable element shows a solid 3px outline. Every standalone target is at least 44px tall.
- The traffic lights never take focus.
- With reduced motion on, transition duration is 0s and the skip link stays off-screen until focused.
- Ring contrast is 3.91:1 or better in both themes (`scripts/check-contrast.ts`).
- Type check now includes `scripts/` and `tests/` (`@types/node` approved as a dev dependency).

## Audit (web-design-guidelines, Title Case rule ignored)
- `src/styles/base.css`: `main:focus { outline: none }` is deliberate. `main` is not a control and only receives focus from the skip link. Left as is.
- `src/components/PageHead.astro:32`: `theme-color` follows the system, not a manual toggle choice. Browser chrome can differ from the page. Open for Polish.
- No `transition: all`, no `user-scalable=no`, brand name has `translate="no"`, no hover-only states.

## Screenshot
- `skip-link-dark.png`: skip link focused in dark mode.

## Gaps
- Footer contact links do not exist yet. They need the 44px rule in US5.
- Checked with Chrome only. No screen reader pass yet.
