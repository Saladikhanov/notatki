# DOM and behaviour contract: About page

## Markup (server-rendered)

```text
<main id="main">
  <h1>About | Про мене</h1>
  <div class="about" data-ready="false">
    <ipod-player class="ipod" aria-label="iPod: about the author">
      <div class="ipod__screen">  menu | list | links | reading | playing layers  </div>  <!-- aria-hidden only while the article is visible (>= 900px) -->
      <div class="ipod__wheel" role="group" tabindex="0"
           aria-label="Click wheel" aria-describedby="ipod-help">
        <!-- four quarter-wedge buttons (clip-path) that fill the ring, and the centre on top -->
        <button type="button" data-action="back">Menu</button>
        <button type="button" data-action="prev" aria-label="Previous"></button>
        <button type="button" data-action="next" aria-label="Next"></button>
        <button type="button" data-action="play" aria-label="Play or pause"></button>
        <button type="button" data-action="open" aria-label="Select"></button>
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
| Pointer drag around the ring | The drag starts after 12 degrees, then one step per 30 degrees. Clockwise = next. A tap is not a turn. |
| Mouse wheel | One step per 100 delta units, only while keyboard focus is inside the wheel. |
| Tap on a menu or list row | Select and open it. On the links screen, follow the link. |
| Press on a wheel button | Shade on the wedge, centre sinks (`data-press` on the wheel). Android vibrates 8 ms. |
| ArrowDown / ArrowRight | Next step. |
| ArrowUp / ArrowLeft | Previous step. |
| Previous / Next buttons | Previous or next step (same as a wheel turn). |
| Play/Pause button (`aria-pressed`) | Plays or pauses the current track. Only rendered when tracks exist. There is no tour. |
| Enter, Space on Centre | Open selected item. On a reading screen with links, Select opens the links screen. Enter on the wheel acts as Centre. |
| Escape, or Menu button | Back one screen. On the menu: no-op. |
| Click on an `h2` in the article | Select that section on the iPod (menu screen). |
| `#<section>` on load or on `hashchange` | Select that section on the main menu. An unknown hash (such as `#plain`) is ignored. |
| Selected section changes | `history.replaceState` writes `#<section>`. No history step. |

Text on the iPod is not selectable (`user-select` and `selectstart`). Touch: `touch-action: none` on the ring only. Targets: ring, Centre, Menu and the plain-text link are at least 44px.

## Links screen, tip, scroll indicator

- A reading screen whose item has links shows the hint "Select: links (n)" (`data-hint`). Select opens the links screen: one row per link, the wheel moves between them, Select or a tap follows the link, Menu goes back.
- The contact section opens straight to its links.
- The first visit shows a one-line tip (`data-tip`). It goes away at the first use.
- Reading, list and menu layers show a scroll indicator (`.ipod__scrollbar`). The reading header shows the section title.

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

Article: each music item is `<article data-item="<id>" data-audio="/audio/x.m4a">` with title, artist (meta), credit text, licence and source links, and `<audio class="about__audio" controls preload="none" src="/audio/x.mp3">`. Under `html.js` the `<audio>` is `display: none`.

Play/Pause: `<button data-action="play" aria-pressed="false">`, rendered only when tracks exist.

Now Playing (track), laid out like a real iPod (title left, play state right, then cover, title, artist, "n of N"):
 cover (the album cover supplied with the tracks, else a typographic one), progress bar with `0:00` and `-3:12` in mono. Elapsed and remaining text is `aria-hidden`; the live region announces `"<title>, <artist>, <n> of <N>"` on every track change, and "playing" or "paused" is the `aria-pressed` state.

| Input (Now Playing of a track) | Result |
|---|---|
| Play/Pause | Toggle playback. No current track: start track 1. |
| Next | Next track. On the last track: stop and reset. |
| Previous | Restart if more than 3s played; else previous track. |
| Wheel, arrows | Nothing (no volume control). |
| Menu | Back; the track keeps playing. |
| Select on a track row (list) | Open Now Playing and play; if it is the current track, only open the screen. |

Errors: on `error`, show the written message (localized), stop, reset `aria-pressed`.
