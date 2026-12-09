# Quickstart: validate About as iPod

Run these after the slice is built. Record real results in `specs/007-about-ipod/review/`.

## Prerequisites

- Node 22.23.4 or later (`node --version`).
- `npm install` done. At least one About section has content in both languages, or only the project-record sections exist.

## 1. Checks

```bash
npm run check    # astro check
npm test         # node:test, including ipod-wheel, ipod-machine, about-content
npm run build    # fails if a language is missing
```

Expected: 0 errors; all tests pass; build ends with `/about/` and `/uk/about/` built.

## 2. Build-failure check

Add `src/content/about/talks/x.en.md` with no `x.uk.md`, run `npm run build`.
Expected: build fails with `About: section "talks", item "x": missing language "uk".` Remove the file.

## 3. Plain HTML (US1)

Open `/about/` and `/uk/about/` with JavaScript off (sandboxed iframe, as in 001).
Expected: one H1, all sections in order, no iPod control, 65ch column.

## 4. Wheel and keyboard (US2, US4)

At 1280px: turn the wheel (drag), then use only the keyboard (Tab to the wheel, arrows, Enter, Escape).
Expected: selection moves one row per step; the matching article section is highlighted and in view; Menu returns in at most 2 presses; focus ring visible in both themes; live region text changes.

## 5. Phone (US3)

Emulate 375×667 touch. Drag around the wheel; drag outside the wheel.
Expected: only the iPod shows; wheel drag does not scroll the page; outside drag scrolls; reading text is 16px or larger (`getComputedStyle`); no sideways scroll. "Read as plain text" shows the article; "Back to the iPod" returns.

## 6. Widths, text size, themes, languages (US5, SC-007)

Check 320, 375, 768, 1280px; text zoom 200%; light and dark; en and uk (longest Ukrainian title).
Expected: no clipping, no overflow, `і ї є ґ` drawn in Source Sans 3, no wrong-theme flash.

## 7. Share link (US6)

Open `/about/#talks` with and without JavaScript.
Expected: with JS the iPod selects Talks and the article highlights it; without JS the page jumps to the section.

## 8. Metrics

- Lighthouse (accessibility, best practices, SEO) on both pages, both themes, mobile and desktop: 95 or higher.
- Performance trace: CLS 0 in 72 loads (same method as `specs/001-site-foundation/review/`).
- Network: 0 third-party requests; script size under 8 KB gzip (`list_network_requests`).
- `scripts/check-contrast.ts`: only the pill, primary button and iPod selected row are exempt.

## 9. Review gate

Screenshots at three widths, both themes, both languages; walk "Craft rules" in `docs/design.md`; run the `web-design-guidelines` audit; the author confirms every fact (SC-011).

## 10. Music (US7, when tracks exist)

Use the four CC BY 4.0 tracks in `public/audio/` (up to four tracks are allowed).

- Load the page with the network panel open: no audio request.
- Open Music, select a track: Now Playing opens, one audio request, sound plays. Pause, resume, Next, Previous (before and after 3 seconds), let a track end, let the last track end.
- Turn the wheel on Now Playing: nothing changes (no volume control). Press Menu: the track keeps playing.
- Break a file path: the screen shows a written error and Play/Pause resets.
- JavaScript off: each track has a native audio control and the credit text.
- Share links: open `/about/#talks` (and `/uk/about/#music`): the iPod selects that section. Turn the wheel: the address follows, and the history length does not change. Back leaves the page.
- Script size under 8 KB gzip. 0 third-party requests. Lighthouse accessibility 100.
