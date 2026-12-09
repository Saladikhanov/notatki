# Contract: Shell and accessibility

## Landmark and focus order

1. Skip link (first focusable, visible on focus, targets `#main`).
2. `header` with the site name link (the home link) and `nav` (labelled). Amended 2026-12-09: the language switcher and the theme toggle moved to the footer, and the Home and Tags pills left the nav (the site name links home; Tags is a footer link).
3. `main#main` (tabindex `-1` so the skip link can move focus).
4. `footer` with the bio line, contact links that exist, the preferences row (language switcher and theme toggle), and the true statements.

Decorative chrome (traffic lights, title-bar texture) is `aria-hidden="true"` and is never focusable.

## Rules each component MUST follow

| Rule | Source |
|---|---|
| Visible focus ring: 3px, 2px offset, passes 3:1 on both themes. | FR-011 |
| Every interactive target is at least 44px in its smaller dimension. | FR-011 |
| Nothing depends on hover. | FR-011 |
| Transitions are at most 150ms and are off under `prefers-reduced-motion`. | FR-012 |
| Reading column is at most 65ch. | spec, User Story 1 |
| Below about 600px the window is full-bleed with no horizontal scroll. | FR-002 |
| Gloss (gradient or highlight) appears only on: the active pill, the primary button, the selected row, the traffic lights. | FR-006, `docs/design.md` |
| No `backdrop-filter`, no glow, at most one soft window shadow per view. | `docs/design.md` |
| Text wraps. No fixed widths on strings that vary by language. | SC-006 |

## Theme toggle contract

- Two buttons in a group labelled "Theme": Light and Dark. The active one has `aria-pressed="true"` and the jelly style.
- The group has the `hidden` attribute in the HTML. The toggle script removes it. Without JavaScript it stays hidden (FR-005a).
- The choice is saved under one `localStorage` key and read by the inline script in `<head>`.

## JavaScript budget

| Script | Where | Size goal |
|---|---|---|
| Theme init (inline, in `<head>`, runs before paint) | `scripts/theme-init.js` | under 400 bytes |
| Theme toggle (module, deferred) | `ThemeToggle.astro` | under 1 KB |

No other script. No third-party request of any kind.
