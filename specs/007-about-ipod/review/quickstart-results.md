# Verification results: About as iPod

Run on 2026-12-09 against `astro preview` (the built `dist/`), with Chrome through the devtools tools and a headless Chrome script. These are partial results: only the checks listed here ran. Items under "Not run" are still open in `tasks.md`.

## Passed

| Check | Result |
|---|---|
| `npm test` | 56 tests pass |
| `astro check` | 0 errors, 0 warnings, 0 hints |
| `astro build` | 12 pages built |
| `scripts/check-contrast.ts` | every pair passes, except the documented jelly-gradient exception |
| `scripts/check-fonts.ts` | і ї є ґ inside the Cyrillic range of 3 font families |
| CLS, 72 cold loads (18 each: 375 and 1280 px, en and uk) | max 0, no load above 0 |
| Lighthouse (navigation) `/about/` desktop dark, `/about/` mobile dark, `/uk/about/` desktop dark, `/uk/about/` mobile light | accessibility 100, best practices 100, SEO 100 in all four |
| Script size | iPod script 16.2 KB raw, 5.4 KB gzip; inline theme scripts 0.55 KB gzip; no other script |
| Third-party requests | none (only localhost); external origins in the HTML are links, not loaded resources |
| Audio on load | no audio request before the first press |
| Music, desktop | play, pause, resume from the same time, Next, Previous (before and after 3 s), Menu keeps playing, a track that ends moves to the next, the last track ends stopped at 0:00, Play restarts it |
| Music error handler | an `error` event shows "This track cannot be played.", playback stops, Play/Pause resets (tested with a synthetic event, not a missing file) |
| Plain HTML | 4 native `<audio preload="none">` controls in both built pages |
| Phone, 375 px (emulation) | no sideways scroll, 16 px text on menu, list and reading screens, article hidden, plain-text switch works both ways |
| 320 px, Ukrainian | no overflow on all 10 screens opened |
| 768 px | iPod centred at 420 px wide, no overflow |
| Keyboard, English and Ukrainian | arrows step, Enter opens, Escape goes back; live region announces ("2 of 10" and "2 з 10"); tab order and 44 px controls checked in English |
| Share links | `#talks` selects on load, the hash follows the selection, an unknown hash is ignored, no history step |
| Screenshots | 12 files `final-about-<lang>-<theme>-<width>.jpg` in this folder (375, 768, 1280 px; light and dark; en and uk), menu screen only |

## Found

- **200% text at 320 px (SC-007):** no sideways scroll on any of 26 screens, but the iPod screen height does not grow with the text. The list shows about one row and the header title shortens to "Щ…". Accepted by the owner on 2026-12-09 as a known limit: the plain-text link covers it, and the spec edge case now says so.

## Not run

- Real iPhone and real touch drag: the owner confirmed on 2026-12-09 that the drag on the click wheel works on a real phone. Still unrecorded: that a drag outside the ring scrolls the page, and the rest of the phone checks.
- A real missing audio file; JavaScript switched off in a browser.
- Reduced motion, a real screen reader, landscape phone.
- Facts confirmed by the author (T042); native Ukrainian review (T066).

## Lighthouse, all combinations (2026-12-09)

Accessibility, best practices, SEO and agentic browsing: 100 on `/about/` and `/uk/about/`, light and dark, desktop and mobile (8 of 8; performance is not covered by this tool). `check-contrast.ts` and `check-fonts.ts` pass.

## Music, screenshots and audit (2026-12-09, T055 and T041)

- **Script size:** the About script is 5,380 bytes gzip (limit 8 KB). The page makes 0 requests to other origins; the external URLs in the HTML are links only.
- **No sound before a press:** 0 audio requests on load and while stepping through the menu; one request (`dawn-faded.m4a`) after the second Select.
- **CLS with Now Playing open:** 0.0002 in one measured run, from the screen title changing width (`.ipod__title`, 204 to 254 px, same height) when the screen changes. The clicks were scripted, so Chrome did not mark them as user input. The value is far below the 0.1 limit, but it is not exactly 0 as T055 asks. Not fixed.
- **Screenshots:** `us7-playing-{en,uk}-{light,dark}-1280.png` (Now Playing, four combinations), `us3-reading-uk-light-1280.png`, `us3-links-uk-light-1280.png`. Earlier: `final-about-*` at 375, 768 and 1280, both themes and languages. The Now Playing header stays "Now Playing" in Ukrainian (`ipod.now` in `src/i18n/ui.ts`).
- **Audit against `web-design-guidelines` (iPod CSS, element, components), by grep and reading:** no `transition: all`; the two transitions are listed properties and are covered by one `prefers-reduced-motion` block; `outline: none` appears once, on the wheel wedges, with an inset ring replacement under `:focus-visible`; `touch-action: manipulation` and `user-select: none` set on the controls; the status line is `role="status"`; images have width and height and `alt=""` (decorative); no straight quotes or three-dot ellipses in the iPod strings. Title Case rule ignored on purpose. No `tabular-nums`, but time and counters use the monospace face.
- **Craft rules walkthrough:** one icon system (the wheel glyphs), no emoji, original covers (the one borrowed album cover is the documented exception, T062), skip link and 3 px focus ring present, theme follows the system, no sideways scroll at 320 px. Gloss rule in `CLAUDE.md` and `docs/design.md` now names the About and 404 pages.

## Still not run (T040 stays open)

Real screen reader, reduced motion in a browser, landscape phone, a real missing audio file, JavaScript switched off in a browser, facts confirmed by the author (T042), native Ukrainian review (T066, accepted by the owner as deferred).
