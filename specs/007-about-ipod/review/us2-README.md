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
- Play/Pause was added later at the owner's request: it runs an automatic tour (see below).
- Ukrainian labels for Previous and Next are new and need native review.

## Update: realistic shading (owner request, 2026-12-09)

The iPod hardware is no longer flat. Body (faint brushed texture), bezel, wheel and centre button use gradients, inset highlights and one soft drop shadow. Screens are unchanged. Docs updated: `docs/design.md`, spec (FR-019 and assumptions), plan, `CLAUDE.md`. The constitution needed no change: it says gloss goes where `docs/design.md` names it.

- `node scripts/check-contrast.ts`: all pass, now at the light and dark stops of the wheel and body (lowest: focus ring on the silver body dark stop, 3.31:1, needs 3).
- Screenshots: `us2-silver-real-en-light-1280.png`, `us2-black-real-en-dark-1280.png` (they replace the flat ones).
- Gap: the glass sheen over the screen is very faint (7% white); its effect on contrast is not measured.

## Update: Play/Pause (owner request, 2026-12-09)

Play/Pause sits at the bottom of the wheel (`aria-pressed`). It runs a tour: one move every 4 seconds on the current screen (next row, or scroll the text by 80% of the screen), and stops at the end. Wheel, keys, buttons and drag stop it. Logic is `tourAction` in `src/scripts/ipod/machine.ts`, with a test.

- Checked in the browser: Play moved 1/3 to 2/3 at once and 3/3 after 4 seconds, then stopped by itself (`aria-pressed` false). Pressing Play at the end stopped at once. An arrow key stopped a running tour.
- Button size 47 x 44px, centred on the wheel. `npm test`: 40 of 40.
- Gaps: screen readers hear a status update every 4 seconds while the tour runs. "Play tour" and the Ukrainian "Автоматичний показ" need native review. A tour on the reading screen was not run in the browser (only logic tested).
