# UI plan: About iPod (T016)

Date: 2026-12-09. Made with the `frontend-design` skill. Brief and wireframes are in `plan.md` ("UI brief"). This file records the decisions made while building.

## Look (owner reference photos, 2026-12-09)

Silver body and white wheel in the light theme; black body and dark wheel in the dark theme. Recreated as original flat art. The wheel has Menu, Previous and Next (both step the selection). Play/Pause and the battery are left out. The preview shows a large typographic cover of the selected section; no album art is used.

## Tokens (values below were first chosen on 2026-12-09, then retuned to the photos: see `src/styles/tokens.css`)

| Token | Light | Dark |
|---|---|---|
| body | #c3c6ca | #4b4b4e |
| edge | #8a9097 | #5b5b5f |
| wheel ring | #eceef0 | #1c1c1e |
| wheel label | #1b1c1e | #ececec |
| centre button | #c3c6ca | #4b4b4e |
| screen bezel | #0b0b0c | #0b0b0c |
| iPod link | #1a56b8 | #9ccbff (derived; passes 5.14:1 on the lightest list stop) |

Owner decision 2026-12-09: the hardware is not flat. Body, bezel, wheel and centre button use gradients, inset highlights and one soft drop shadow (a faint brushed-metal texture on the body). The screens keep the approved looks. The gradients are the screen header, the list ground in dark, the preview panel, the progress track and fill (all from the approved screens) and the selected row.

## Covers

Original typographic covers: one flat colour per section and the first letter of its title in Source Sans 3 bold, white. Colours are close to the mock but darkened where needed so white passes AA (5.19:1 to 6.86:1):
#7b3fa0, #2b6cb0, #1b7a6c (new), #8a5a00 (mock amber, darker), #b3305e (mock pink, darker). Covers are decoration and are `aria-hidden`.

## Geometry

Container `ipod-player`, `aspect-ratio: 100 / 167`, `container-type: inline-size`. Inside, sizes use `cqw` of that width: body padding 6, screen 88 x 66 (4:3), wheel 72, centre button 28. Text floor `max(1rem, 4.4cqw)`, row height floor 2.25rem, header floor 1.75rem.

## Behaviour decisions

- The screen is `aria-hidden` only while the article is visible (900px and wider). Below that the article is `display: none`, so the screen holds the only copy of the text and stays readable by assistive technology. Links inside the screen drop out of the tab order only while the screen is hidden.
- Wheel events over the ring always call `preventDefault`, so a trackpad swipe on the wheel does not scroll the page.
- Keyboard: arrows step, Enter on the wheel opens, Escape anywhere in the iPod goes back.

## Craft rules check (so far)

One spacing scale (cqw and tokens), one radius family, no emoji, no hover-only meaning, no fake controls (only Menu and Select, both work), no battery. Gloss only on the selected row and the approved screen parts.
