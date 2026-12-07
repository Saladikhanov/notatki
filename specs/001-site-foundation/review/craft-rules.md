# Craft rules review: feature 001

Checked on 2026-12-07 against the screenshots in this folder and the source.

| Rule | Result |
|---|---|
| One spacing scale on a 4px base | Pass. All spacing uses `--space-*`. The only raw `px` left outside `tokens.css` are the 599px breakpoint (a media query cannot use a variable) and the traffic-light inset shadows. |
| One radius scale (window 8px, pill full, row 0) | Pass. Uses `--radius-window` and `--radius-pill`. |
| One icon system | Pass. No icons: plain text labels. |
| Gloss budget | Pass. Gradients: active pill, pressed toggle, primary button, traffic lights. The pinstripe ground is texture. Title bar, nav bar and footer are flat. |
| One window shadow | Pass. A single `--shadow-window`. No `backdrop-filter`. |
| Left-aligned 65ch column, no centred hero | Pass. |
| Content first, no card grid | Pass. No cards. |
| No lorem ipsum, fake stats | Pass. Placeholder copy is real. |
| Written, themed empty and 404 states | Pass in both languages. |
| Skip link, 3px ring, 44px targets, no hover-only | Pass (US4 review). |
| Theme follows system, toggles, persists, no flash | Pass (US3 review). |
| Language switcher, honest missing translation | Pass (US2 review). |
| Long Ukrainian, 200% text, 320px | Pass. 96 layout combinations had no overflow or overlap (US1 and US2 reviews). |
| No mixing of Aqua chrome and iPod styles | Pass. No iPod screen is built in this feature. |

## Breaks
- None that fail a rule.

## Accepted exceptions
- White text on the jelly gradient is below 4.5:1 at the light stops (2.43:1). Owner decision 2026-12-07, in the constitution. Lighthouse accessibility scored 100 on all non-404 pages and did not flag it.
- Traffic-light inset shadows use raw `px`. They are the budgeted gloss art, not layout.
