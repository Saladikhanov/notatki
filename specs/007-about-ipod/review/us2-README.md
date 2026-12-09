# US2 review: click wheel on a wide screen

Date: 2026-12-09. Tasks T016 to T022. Phase 5 (US3) code exists but is not verified; its tasks stay open.

## Real results

- `npm run check`: 0 errors, 0 warnings. `npm test`: 39 of 39 pass. `npm run build`: 12 pages.
- `node scripts/check-contrast.ts`: all pairs pass (new: link, wheel label, focus ring on body and wheel, five cover pairs); jelly pairs stay reported.
- Script: 7.1 KB raw, 2.7 KB gzip (budget 8 KB). 0 third-party requests.
- Behaviour, run in the page with real DOM events (keyboard, buttons, pointer drag, wheel event):
  - Arrow keys step one row, clamp at both ends. Enter opens. Escape and Menu go back. Escape on the main menu does nothing.
  - Pointer drag of 62 degrees clockwise gave 2 steps. A wheel event of -100 gave 1 step up.
  - Previous and Next buttons step the selection.
  - The section highlighted in the article matched the iPod selection after every step (menu, list, reading). A click on a section heading selects it on the iPod.
  - With three temporary test items (removed, not committed): the list opens, long titles show an ellipsis, the reading screen scrolls and the progress bar reaches 100%.
- CLS: 0 in 72 loads (18 each at 1280px and 375px, English and Ukrainian), measured before the Previous and Next buttons were added. Re-measure at the US3 checkpoint.
- Lighthouse on `/about/`, light: desktop and mobile 100 / 100 / 100 (accessibility, best practices, SEO).
- Screenshots: `us2-silver-en-light-1280.png`, `us2-black-en-dark-1280.png`. `us2-list-en-light-1280.png` and `us3-reading-en-dark-375.png` show temporary test items named TEMP; they are not real content.

## Gaps

- Real touch drag was not run; only `touch-action: none` on the wheel was confirmed.
- Dark progress track colours are my own values (not in the approved dark palette).
- The preview shows one big cover; the approved mock showed a montage. Changed to follow the owner photos.
- Play/Pause is not shown. Say if you want it to do something (for example, jump to the plain-text view).
- Ukrainian labels for Previous and Next are new and need native review.
