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

- Real iPhone and real touch drag (the owner reported liking the result on a real iPhone; no details recorded).
- A real missing audio file; JavaScript switched off in a browser.
- Lighthouse for the other four combinations (en light desktop and mobile, uk dark mobile, uk light desktop).
- Screenshots of Now Playing, the reading screen and the links screen; the craft-rules walkthrough and the `web-design-guidelines` audit (T041).
- Reduced motion, a real screen reader, landscape phone.
- Facts confirmed by the author (T042); native Ukrainian review (T066).
