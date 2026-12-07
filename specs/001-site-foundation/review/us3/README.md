# US3 review: light and dark themes

Checked on 2026-12-07 against the built site (`astro preview`).

## Results
- The system dark setting gives dark tokens with no stored choice. The toggle shows Dark pressed.
- Clicking Light stores `theme=light`. The choice holds on the next page and in the other language.
- The inline script sits before the first stylesheet in `<head>`, so the theme is set before first paint.
- The toggle ships with `hidden`. It appears only when JavaScript runs.
- 375px wide, dark, Ukrainian: no horizontal overflow, toggle buttons are 44px tall.
- `node scripts/check-contrast.ts`: all pairs pass in both themes. Dark blocks match.
- White on the jelly gradient stays the documented exception (2.43:1 to 5.38:1).

## Screenshots
- `dark-auto-home.png`: dark from the system setting
- `light-forced-on-dark-system.png`: manual Light on a dark system
- `dark-uk-mobile.png`: dark, Ukrainian, 375px

## Gaps
- Two jelly pills can show at once (current page and pressed theme). Both fit the gloss budget.
- Lighthouse may flag the jelly pill contrast. Measure in Polish.
