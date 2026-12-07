# Quickstart: Validate the site foundation

Run these checks after the implementation slices. The expected result is listed for each.

## Prerequisites

- Node.js 22.23.4 or later (`node -v`).
- Dependencies approved and installed (see plan.md).
- Fonts copied into `src/assets/fonts/`.

## 1. Build and types

```sh
npm run check     # astro check — expect 0 errors
npm run build     # astro build — expect 12 pages, including one 404 per language
```

## 2. Unit tests and scripts

```sh
npm test
npx tsx scripts/check-contrast.ts   # or node scripts/check-contrast.ts
node scripts/check-fonts.ts
```

Expect: all tests pass; every contrast pair meets AA in both themes; і ї є ґ lie inside each font's Cyrillic range. The browser check in the US2 slice confirms the real glyphs.

## 3. Run the site

```sh
npm run dev       # http://localhost:4321
```

## 4. Walk the user stories

| Story | What to do | Expected |
|---|---|---|
| 1 Shell | Open `/` and `/about/` at 375, 768, 1280px | Same shell; full-bleed under 600px; no horizontal scroll. |
| 2 Language | Click the switcher on all six pages, both ways | Lands on the equivalent page; `<html lang>` changes; hreflang and canonical present. |
| 2 No translation | Run `node --test tests/switcher.test.ts` | Missing alternate gives the "no translation" state, not a link. |
| 3 Theme | Set the system to dark; load `/`; toggle; reload; open another page | Dark from first paint; the choice persists; no flash. |
| 3 No JS | Disable JavaScript; reload | Theme follows the system; toggle hidden; switcher still works. |
| 4 Keyboard | Press Tab once, then Enter | Skip link shows and moves focus to main. Focus ring visible in both themes. |
| 4 Motion | Turn on "reduce motion" | No transitions. |
| 5 Contacts | Check the footer | Bio line present; no link to a made-up address. |
| Edge | Open `/nope/` and `/uk/nope/` | Written 404 in dev. Language-aware 404 on Vercel is checked in feature 006. |

## 5. Quality gates

- Lighthouse on all six page types, both languages: 95+ in each category (SC-001). The 404 pages are exempt from the SEO category (`noindex`).
- CLS is 0 (SC-002).
- Network panel: zero third-party requests (SC-007).
- 320px width and 200% zoom with the longest Ukrainian strings: no clipping (SC-006).
- A representative set of screenshots (all three widths, both themes, both languages, the 404 page) attached to the review (SC-008). The full matrix comes in feature 003.
- Walk the "Craft rules" in `docs/design.md`. Report any rule that breaks.
