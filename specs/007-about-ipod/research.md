# Research: About as iPod

Astro facts below come from the official docs (astro-docs MCP, 2026-12-09).

## R1. Where does the text live?

- **Decision**: Markdown files in a build-time content collection. Glob loader, base `./src/content/about`, pattern `**/*.md`. Zod schema from `astro/zod`.
- **Rationale**: Docs say schemas give typed frontmatter and a build error on bad data. Markdown is built in, so no MDX package. The author edits files, not code (FR-029).
- **Alternatives**: One TypeScript module with strings (no Markdown, harder to edit, mixes content and code). `file()` loader with one JSON (long Ukrainian text in JSON is awkward). MDX (needs a dependency, not needed for plain text and links).

## R2. How do we enforce "both languages or the build fails"?

- **Decision**: File name `<item>.<locale>.md`. A function `loadAbout()` in `src/lib/about.ts` groups entries by section and item, then throws `Error("About: section "talks", item "x": missing language uk")` when a pair is incomplete. The page calls it at build time, so the build fails.
- **Rationale**: Zod validates one entry at a time and cannot compare two files. A plain check after loading can. It is a pure function over a list, so `node:test` covers it without Astro.
- **Alternatives**: Zod `superRefine` on the collection (no cross-entry view). A separate script run in CI only (a local build would pass; wrong).

## R3. Can one script drive three screens without a framework?

- **Decision**: A custom element `<ipod-player>`, defined in a processed `<script>` in `IpodPlayer.astro`. Docs: processed scripts are bundled, deduplicated, typed and loaded once per page; custom elements run `connectedCallback` per instance. State machine and wheel maths are pure TypeScript modules.
- **Rationale**: No dependency, small output, easy tests.
- **Alternatives**: React island (about 40 KB, new approval; Principle I v1.4.1 allows a script instead when it fits the budget). Alpine or similar (new dependency).

## R4. How does the page avoid a layout shift?

- **Decision**: `theme-init.js` (already inline, before CSS) also sets `document.documentElement.classList.add('js')`. CSS keys everything on `.js`. The iPod frame is server-rendered with its menu screen and has a fixed `aspect-ratio`, so its space is the same before and after the script runs.
- **Rationale**: The 001 CLS fix showed that late changes cost shift. Class-before-paint avoids a "no-JS layout, then JS layout" swap.
- **Alternatives**: Add the class from the module script (shift on phones). `<noscript>` style block only (hides the iPod without JS but still swaps layout after JS loads).
- **Cost**: the inline script grows by about 50 bytes.

## R5. What shows if the script fails or is slow?

- **Decision**: With the `js` class but no upgrade yet, the iPod is visible, its controls carry `disabled`, and the "Read as plain text" link works through `:target` with no script. Without the `js` class, the iPod is `display: none` and the article shows.
- **Rationale**: Hiding the iPod until it works shifts the layout (R4). A readable fallback exists either way.
- **Spec change needed**: edge case "The script fails or loads late. The plain article stays readable, and the iPod stays hidden until it works." should read "…the iPod controls stay disabled until the script works, and the plain-text link shows the article." Apply with the plan commit.

## R6. How does the wheel turn?

- **Decision**: Pointer events on the ring. Angle = `atan2` around the ring centre. Accumulate the signed difference between pointer moves (wrap at ±180°). Emit one step per 30° (about 12 steps per full turn). `setPointerCapture` keeps the drag when the pointer leaves the ring. `touch-action: none` on the ring only. Wheel events over the ring step by sign, one step per 100 delta units, and call `preventDefault` only when the event is a step.
- **Rationale**: Pointer events cover mouse, touch and pen with one path. Capture solves "pointer leaves during a drag".
- **Alternatives**: Separate touch and mouse code (more code). A rotation library (dependency).

## R7. How do keyboard and screen readers use it?

- **Decision**: The wheel is a focusable `<div role="group" tabindex="0">` with an accessible name and a description ("Turn, or use the arrow keys, to move. Enter opens. Escape goes back."). It handles arrow keys. Menu and Centre are two real `<button>` elements. A visually hidden live region (`aria-live="polite"`) announces "<screen title>, <selected item>, <n> of <total>". The visible screen is `aria-hidden="true"`; the article is the accessible text (FR-003).
- **Rationale**: No duplicate reading (spec US1/AC2). Real buttons give Enter and Space for free. No native role fits a wheel, so it is a named group. The contract fixes the details.
- **Alternatives**: `role="slider"` (promises a value range, not true for a wheel). Hiding the iPod from assistive tech (loses the live announcements the spec requires, FR-012).

## R8. How does scaling work for 320px to 400px wide?

- **Decision**: The iPod frame is a CSS container (`container-type: inline-size`). Parts size in `cqw`. Screen text uses `max(1rem, 4.6cqw)` and similar. At 375px full-bleed, the reading screen shows about 6 lines at 16px.
- **Rationale**: A pure scale of the 384×288 mock gives about 13px text at 375px, below FR-016. The `max()` floor fixes it and the screen scrolls.
- **Alternatives**: `transform: scale()` (blurs text, breaks hit areas). Fixed pixel sizes with breakpoints (more CSS, uneven).

## R9. Highlight and scroll in the article

- **Decision**: The element sets `data-selected` on the matching article section and calls `scrollIntoView({ block: 'nearest', behavior: reduced ? 'auto' : 'smooth' })`. The highlight: 4px inline-start bar, surface tint, and a small visible text label "Selected on iPod" (hidden at narrow widths where the article is not shown). A click on a section heading in the article selects it on the iPod.
- **Rationale**: Not colour alone (FR-014). One attribute drives CSS, so no inline styles.

## R10. Contrast of the selected row

- **Decision**: Keep the approved gradient. `check-contrast.ts` gains a rule list: the only pairs allowed to fall below 4.5:1 are the pill, the primary button and the iPod selected row, and each must be semibold, 16px or larger, with a dark text shadow. The script fails if any other pair is below AA.
- **Rationale**: Constitution v1.4.0 (Principle I exception). A test keeps the exception from spreading.

## R11. Fonts

- **Decision**: Source Sans 3 is already registered as `--font-ipod`. Add a preload for its Latin and Cyrillic faces on this page only, through `fontData['--font-ipod']`, as `PageHead` does for the shell.
- **Rationale**: Same CLS reason as in 001. Other pages do not need it.

## R12. Reduced motion and timing

- **Decision**: State changes (screen switch, selection move) use at most 120ms colour or opacity changes. Under `prefers-reduced-motion: reduce`, transitions are `none` and `scrollIntoView` uses `behavior: 'auto'`.
- **Rationale**: FR-024 and the 001 baseline.

## R13. Open items that are not plan decisions

- Content for "What I use", "What I have done", "Talks": from the author. Until then the page ships with About me, This blog and Contact only. About me needs facts from the project record: the bio line only, no more.
- Native Ukrainian review.
- Principle I wording: amended to v1.4.1 on 2026-12-09.

## R14. Music: how does it play without a library?

- **Decision**: The browser's `Audio` object (HTMLMediaElement). One object, created at the first press. `preload` stays unset so nothing loads before a press. Events `timeupdate`, `ended`, `error` drive the screen.
- **Rationale**: No dependency, small code, and it meets "no audio before a press" (FR-032).
- **Alternatives**: Web Audio API (more code, no need). A player library (dependency).

## R15. Music: where do tracks live, and how do credits work?

- **Decision**: Tracks are Markdown items like every other About item, in a `music` section, with an `audio` field. Files go in `public/audio/`. The credit (artist, licence, source link) is the item text, so it shows in the plain article in both languages.
- **Rationale**: One content pipeline, the same build checks (both languages, no missing parts), and licence terms such as attribution are met in plain HTML.
- **Alternatives**: A separate JSON file for tracks (a second pipeline, credits would need their own markup).

## R16. Music: what do the controls do on a real iPod?

- Select on a song starts it. Play/Pause toggles. Next and Previous skip (Previous restarts after a few seconds). The wheel sets the volume on the Now Playing screen. Menu leaves the screen and the music keeps playing. After the last song, playback stops.
- The plan copies these rules. They stay inside what the owner asked (play, pause, next, previous, a Now Playing screen). The volume wheel is a proposal in the spec's open questions.

## R17. Music: risks

- **Autoplay rules**: browsers allow audio after a press. The plan never autoplays.
- **Loading failure**: the screen shows a written message and resets (FR-038).
- **Weight**: three MP3 files add size, but only the chosen one loads, and only after a press. The owner keeps each file small (for example 128 kbps, under 3 MB).
- **Licence**: CC0 or a licence that allows use on a personal site. Attribution licences are met by the credit in the article.
