# US2 review: Ukrainian pages and language switcher

Screenshots (light theme, approved palette): `uk-home-375-light.png`, `uk-about-1280-light.png`.

## Checks run (2026-12-07)

- `npm run check`: 0 errors, 0 warnings. `node --test tests/`: 9 pass, 0 fail.
- `npm run build`: 12 pages built (5 section pages and 1 404 per language).
- Built HTML of all 12 pages: `<html lang>` matches the page, a localized title and description exist,
  canonical is the page's own absolute URL, hreflang has `en`, `uk` and `x-default`, 404 pages have
  `noindex` and no canonical or hreflang, and the switcher points to the equivalent page.
- FR-008a: no match for `navigator.language`, `Accept-Language`, `redirectToDefaultLocale`,
  `location.replace` or `window.location` in `src/`, `astro.config.mjs` or `public/`.
- Layout test: 12 pages at 320, 375, 768 and 1280px, at 100% and 200% text size (96 combinations):
  no horizontal scroll, no overlap of the site name and the switcher.
  Worst case (200% text at 320px): the title bar wraps to two rows (103px).
- Glyphs: in the browser, the Cyrillic file of all three families loaded, and the widths of
  і ї є ґ at weights 400, 600 and 700 differ from the fallback font, so no letter falls back.

## Changes made during review

- The switcher moved from the nav bar to the right of the title bar. It saves a row on phones.
- The title bar changed from a 3-column grid to a wrapping flex row. At 200% text on a 320px screen,
  the grid squeezed the site name to one letter per line (359px tall).

## Notes

- `/uk/404` builds to `uk/404/index.html` (build format `directory`), unlike `/404.html`.
  Mapping `/uk/*` errors to it is a deploy rule (feature 006, risk R1).
- The `web-design-guidelines` rules were checked on the new component: labelled `nav`,
  `lang` and `hreflang` on the link, no icon-only control, no hover-only state. No new findings.
- Ukrainian strings are written, not word for word, and keep the `needs native review` marks.
