# DOM and behaviour contract: About page

## Markup (server-rendered)

```text
<main id="main">
  <h1>About | Про мене</h1>
  <div class="about" data-ready="false">
    <ipod-player class="ipod" aria-label="iPod: about the author">
      <div class="ipod__screen">  menu | list | reading layers  </div>  <!-- aria-hidden only while the article is visible (>= 900px) -->
      <div class="ipod__wheel" role="group" tabindex="0"
           aria-label="Click wheel" aria-describedby="ipod-help">
        <button type="button" class="ipod__menu">Menu</button>
        <button type="button" class="ipod__step ipod__step--prev" aria-label="Previous"></button>
        <button type="button" class="ipod__step ipod__step--next" aria-label="Next"></button>
        <button type="button" class="ipod__centre" aria-label="Select"></button>
      </div>
      <p id="ipod-help" class="visually-hidden">Turn, or use the arrow keys, to move. Enter opens. Escape goes back.</p>
      <p class="visually-hidden" role="status" data-live></p>
      <a class="ipod__plain" href="#plain">Read as plain text</a>
    </ipod-player>
    <div class="about__article" id="plain">
      <a class="about__back" href="#main">Back to the iPod</a>
      <section id="<section-id>" data-section aria-labelledby="h-<id>">
        <h2 id="h-<id>">Section title</h2>
        <article data-item="<item-id>"> <h3>Item title</h3> <p class="meta">…</p> body </article>
      </section>
    </div>
  </div>
</main>
```

Rules:

1. The article exists once. Screens are built from it by the script (clone into the screen layer). The screen layer is `aria-hidden` while the article is visible (900px and wider). Below that the article is `display: none` and the screen is the accessible text.
2. One `<h1>`. Section headings are `h2`, item headings `h3`. A one-item section shows the item heading only if it differs from the section title.
3. All visible text of the controls comes from `ui.ts` in the page language.
4. `.about` carries `data-ready="false"` until the element upgrades, then `"true"`. CSS uses it only to enable controls, never to change layout (CLS 0).

## States and CSS hooks

| Hook | Set by | Effect |
|---|---|---|
| `html.js` | `theme-init.js`, before paint | Shows the iPod frame, hides the article below 900px. |
| `.about[data-ready=true]` | element | Enables wheel and buttons. Before that they are `disabled` / `aria-disabled`. |
| `[data-section][data-selected]` | element | Highlight bar, tint and "Selected on iPod" label (≥900px). |
| `:target` on `#plain` | browser | Below 900px: shows the article, hides the iPod. |
| `prefers-reduced-motion` | CSS | No transitions, `scrollIntoView` with `behavior: auto`. |

## Input

| Input | Result |
|---|---|
| Pointer drag around the ring | One step per 30 degrees. Clockwise = next. |
| Wheel event over the ring | One step per 100 delta units. Always calls `preventDefault`. |
| ArrowDown / ArrowRight | Next step. |
| ArrowUp / ArrowLeft | Previous step. |
| Previous / Next buttons | Previous or next step (same as a wheel turn). |
| Play/Pause button (`aria-pressed`) | Starts or stops a tour: one move every 4s (menu and list: next row; reading: scroll 80% of the screen), stops at the end. Any other input stops it. |
| Enter, Space on Centre | Open selected item. Enter on the wheel acts as Centre. |
| Escape, or Menu button | Back one screen. On the menu: no-op. |
| Click on an `h2` in the article | Select that section on the iPod (menu screen). |
| `#<section>` on load | Select that section. `replaceState` on every open. |

Touch: `touch-action: none` on the ring only. Targets: ring, Centre, Menu and the plain-text link are at least 44px.

## Announcements (live region)

Text: `"<screen title>, <selected item>, <n> of <total>"` (translated). Updated on every
screen change and every selection change, debounced to the last value within 120ms so fast turns
announce once.

## Failure behaviour

- No JavaScript: no `js` class. iPod `display: none`. Article visible. No controls.
- JavaScript on, script not upgraded yet or failed: iPod visible, controls disabled, the plain-text link works.
- Reduced motion: no animation.

## Budgets

- Script under 8 KB gzip on top of the theme scripts (SC-009).
- No third-party requests.
- CLS 0 in 72 loads (same method as 001).

## Music

Article: each music item is `<article data-item="<id>" data-audio="/audio/x.mp3">` with title, artist (meta), credit text, source link, and `<audio class="about__audio" controls preload="none" src="/audio/x.mp3">`. Under `html.js` the `<audio>` is `display: none`.

Play/Pause: `<button class="ipod__play" aria-pressed="false">`, rendered only when tracks exist.

Now Playing (track): cover, title, artist, `n/N`, progress bar with `0:00` and `-3:12` in mono, volume bar (shown 2 seconds after a volume change). Elapsed and remaining text is `aria-hidden`; the live region announces `"<title>, <artist>, <n> of <N>"` on every track change, and "playing" or "paused" is the `aria-pressed` state.

| Input (Now Playing of a track) | Result |
|---|---|
| Play/Pause | Toggle playback. No current track: start track 1. |
| Next | Next track. On the last track: stop and reset. |
| Previous | Restart if more than 3s played; else previous track. |
| Wheel, arrows | Volume, one of 16 steps per step. |
| Menu | Back; the track keeps playing. |
| Select on a track row (list) | Open Now Playing and play; if it is the current track, only open the screen. |

Errors: on `error`, show the written message (localized), stop, reset `aria-pressed`.
