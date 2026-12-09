# 404 page: static iPod and the Ukrainian address gap

Date: 2026-12-09. Owner request: close the gap where `/uk/...` unknown addresses showed the English 404, and use a static iPod (a dummy, no navigation) with an error icon like the old sad-iPod screen, with a way home.

## What changed

- `src/components/IpodDummy.astro`: the approved About-page iPod hardware (the `ipod.css` classes for body, face, screen and click wheel), rendered as a dummy: spans instead of buttons, no focus, no script, `aria-hidden`, `pointer-events: none`. Silver and white by day, graphite by night, with the approved gloss on the hardware. The screen shows an original line-art icon of a small iPod with crossed eyes and a frown plus a warning triangle, in the spirit of the reference, not copied from it. `aria-hidden`, no links, no script.
- `src/components/pages/NotFoundPage.astro`: device beside the message on wide screens, stacked on phones. The way home is the real button "Go to the home page" / "На головну". The other-language link stays.
- Root `/404.html` is bilingual (`bilingual` prop): static hosting serves only this file for every unknown address, so it carries both texts. An inline script shows the Ukrainian text when the address starts with `/uk/` (sets `lang`, the text and the title). Without script it shows English with the Ukrainian link. `/uk/404/` stays a plain Ukrainian page.

## Checked

- `/nope/` at 1280px light: device, "Page not found", sentence, button, Ukrainian link.
- `/uk/nope/` at 375px dark: title "Сторінку не знайдено | Notatki", `lang="uk"`, button to `/uk/`, link to `/`, no sideways scroll, the device has no focusable element.
- A defect caught: the first inline script was written as a template inside `<script>` and went out as literal text, so nothing swapped. It now uses `set:html`.

## Known limits

- On an unknown `/uk/...` address the shell (navigation, footer) is still English, because it is one static file. A full Ukrainian page for `/uk/*` needs a host rule in `vercel.json` (a route with status 404). Not done: it changes the deploy setup and needs approval.
- `astro dev` and `astro preview` answer any address without a trailing slash with Astro's own bare 404 (`trailingSlash: 'always'`). The live site does not.
- The wheel label is the interface string "Menu" / "Меню" and is decoration.
- The first version drew its own flat SVG iPod. The owner pointed out that the approved component already exists, so it was rebuilt on the approved hardware CSS.
- The 404 page now also loads `ipod.css` (the whole file, hardware rules included).

## Layout (owner feedback 2026-12-09)

The first layout pushed everything to the left and left a wide empty strip. An error page is one focus, not a reading page, so the pair (device and message) now sits in the middle of the window: device 16rem wide, text 22rem wide and left-aligned beside it, vertically centred. Below 700px they stack and centre. Both 404 pages use the `wide` layout, because inside the 65ch column the pair wrapped and centred in the wrong box. Checked at 1280px (light) and 375px (light): no sideways scroll, device centred (60px each side).

## Follow-up review (2026-12-09)

Fixes after the first review:

- The footer language switcher on the 404 pages now goes to the other language's home page (`/uk/` or `/`), through the `paths` prop. Before, it pointed to `/uk/404` and `/404` (no trailing slash), which showed Astro's bare page locally and a 200 "not found" page live.
- The swap script moved to `src/scripts/not-found-lang.js` (inlined with `?raw`, like the theme script). `tests/not-found-lang.test.ts` runs the real file against a fake document: English addresses keep English; `/uk/...` addresses show the Ukrainian text, `lang="uk"` and the Ukrainian title. `npm test`: 90 of 90 pass.
- The decorative device wrapper is a `div`, not a `figure` without a caption.
- New screenshots in this folder: `404-en-light-1280.png`, `404-en-light-768.png`, `404-en-dark-1280.png`, `404-uk-light-1280.png`, `404-uk-dark-375.png`. The two older files of the same names that showed the plain page were replaced.

Audit against `web-design-guidelines`: one `h1`, heading balance inherited, the decorative SVG and the device are hidden from assistive technology, nothing in the device takes focus (0 focusable elements), the dummy does not capture touch (`touch-action: auto`, `pointer-events: none`), the link and button keep the shared 3px focus ring and 44px targets, no straight quotes or three-dot ellipses in the copy. No findings.

Lighthouse (preview, navigation, `/404/` and `/uk/404/` because those answer 200; a real unknown address answers 404, which Lighthouse reports separately):

| Page | Device | Accessibility | Best practices | SEO |
|---|---|---|---|---|
| `/404/` | desktop | 100 | 100 | 60 |
| `/404/` | mobile | 100 | 100 | 60 |
| `/uk/404/` | mobile | 100 | 100 | 60 |

SEO 60 is the single audit "Page is blocked from indexing" (`<meta name="robots" content="noindex">`). That is intended: an error page must not be indexed. Performance was not measured (this tool excludes it).

## Still open

- On a `/uk/...` unknown address the shell is still English, and the footer switcher shows English as the current language (the page is one static file). A real fix needs a `vercel.json` rule with status 404, which needs the owner's approval.
- Docs: `CLAUDE.md` and `docs/design.md` say the iPod gloss is for the About page only; the 404 now uses the same hardware. Owner to confirm the wording.
- The sitemap in feature 005 must leave out the 404 pages.
