# Implementation Plan: About as iPod

**Branch**: `007-about-ipod` | **Date**: 2026-12-09 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `/specs/007-about-ipod/spec.md`

## Summary

Replace the placeholder About page with a plain HTML article that gains an iPod classic on top.
The article is the only copy of the text. It comes from Markdown files in a content collection,
one file per item and language. The build fails if a language is missing. A small custom element
(`<ipod-player>`, vanilla TypeScript, under 8 KB) reads that article and drives three screens:
main menu, list and Now Playing. A click wheel (pointer, touch, scroll, keyboard) moves the
selection. On screens of 900px and wider the iPod sits beside the full article and the selected
section is highlighted. Below 900px only the iPod shows, and a CSS-only link switches to the plain
article. No dependency is added.

## Technical Context

**Language/Version**: TypeScript; Astro 7.4.x; Node.js 22.23.4 or later (as in 001).

**Primary Dependencies**: None new. `astro` (content collections, `astro/loaders`, `astro/zod`), `typescript`, `@astrojs/check`. No React, no MDX, no UI framework.

**Storage**: Markdown files in `src/content/about/`. No database.

**Testing**: `node:test` for pure modules (wheel maths, screen state machine, content parity check). `astro check`, `npm run build`. Browser checks with the chrome-devtools tools: keyboard, touch emulation, CLS, Lighthouse, screenshots. Contrast through `scripts/check-contrast.ts`.

**Target Platform**: Static HTML on Vercel. Evergreen browsers, 320px and wider.

**Project Type**: Static web site (single project), one new page body and one script.

**Performance Goals**: Lighthouse 95+ (accessibility, best practices, SEO now; performance once 006 measures it). CLS 0, including the moment the iPod becomes active. Script under 8 KB gzip (SC-009).

**Constraints**: Zero third-party requests. Audio files are self-hosted and load only on a visitor's press. Script loads on this page only. Gloss only on the selected row, the existing pill, button and traffic lights, and the iPod hardware (shaded, by owner decision 2026-12-09). State changes at most 150ms. Weights 400, 600, 700. Cyrillic `і ї є ґ` in Source Sans 3 (verified in 001).

**Scale/Scope**: 1 page type, 2 languages, 2 themes, 6 sections, about 6 to 15 items. About 6 new components and modules.

## Constitution Check

*GATE: passes before research and after design. Checked against v1.4.1.*

| Principle or rule | Result | How the plan meets it |
|---|---|---|
| I. Fast, accessible, zero-JS by default | Pass | The page is complete HTML. One page-scoped script (custom element) upgrades it, under 8 KB. Constitution v1.4.1 allows a script in place of a React island when it fits the budget. |
| I. AA contrast | Pass | Every pair meets AA. The one exempt pair is white text on the jelly gradient of the selected row, now covered by the v1.4.0 exception (semibold, 16px or larger, dark text shadow). `check-contrast.ts` gets a test for these rules. |
| II. Bilingual from day one | Pass | One route table entry already exists. Every label is in `ui.ts` in both languages. The build fails on a missing language for any section or item. |
| III. Honest content | Pass | Sections without supplied content do not exist. No placeholder text. Contact links come from `src/config/site.ts`. |
| IV. Crafted design | Pass | UI brief below. Gloss budget kept. Review gate (screenshots, craft rules) is a task. |
| V. Minimal dependencies | Pass | None added. Markdown rendering is built into Astro. |
| Writing standard | Pass | Short, active sentences. |
| Conventional Commits | Pass | One commit per slice. |

Re-check after design (Phase 1): still passes. Principle I was amended to v1.4.1 (owner decision, 2026-12-09) so a page-scoped script is allowed.

## Key decisions

Details and alternatives are in [research.md](research.md).

1. **One text, two views.** The server renders the article once: one `<section>` per About section, with one `<article>` per item. The iPod screens do not copy text into a second tree. The custom element moves focus and state only; the reading screen shows the real item nodes (cloned into an `aria-hidden` screen layer) while a live region announces changes. See [contracts/dom-contract.md](contracts/dom-contract.md).
2. **Content collection.** `about` collection, glob loader over `src/content/about/<section>/<item>.<locale>.md`. Zod validates frontmatter. A build-time check (`src/lib/about.ts`) compares the two languages for every section and item and throws a message that names the section and the missing language.
3. **Section list is code, order is fixed.** `aboutSections` in `src/lib/about.ts`: about-me, done, talks, uses, blog, music, contact. Titles live in `ui.ts`. The contact section is generated from `contactLinks()`. A section with no entries is dropped.
4. **Vanilla custom element, not a React island.** About 3 to 5 KB gzip against about 40 KB for React plus the island runtime. Meets SC-009 and Principle I (v1.4.1).
5. **No CLS.** `theme-init.js` also adds a `js` class to `<html>` before first paint. CSS then reserves the iPod frame at its final size from the first paint and (on narrow screens) hides the article at once. The iPod is server-rendered with the main menu visible, so the script adds behaviour, not layout.
6. **Layout.** Wide breakpoint is `900px`, written in px like the 600px breakpoint in 001. Below it: iPod only, full-bleed under 600px, centred (max 420px wide) from 600px up. At 900px and wider: two columns, iPod sticky on the left (max 400px), article on the right at 65ch with larger type.
7. **Scaling.** The iPod is a CSS container. Sizes use `cqw` units so body, wheel and screen scale together. Screen text uses `max(1rem, …)` so the reading screen never falls below 16px on a 375px phone (FR-016). Fewer lines fit; the screen scrolls.
8. **Wheel.** One pointer-event path (mouse, touch, pen) computes the angle around the wheel centre. One step per 30 degrees. The four buttons are quarter wedges (`clip-path`) and a drag starts after 12 degrees. `touch-action: none` on the ring only. A mouse wheel steps only while focus is inside the wheel. `.window` uses `overflow: clip`, because `overflow: hidden` on an ancestor breaks the sticky iPod. Keyboard: the wheel is a focusable named group that takes arrow keys; Menu and Centre are real buttons (see the DOM contract).
9. **No JavaScript path.** Without the `js` class the iPod markup is `display: none` and the article shows. With JavaScript, a CSS-only link (`href="#plain"`, `:target`) shows the article on narrow screens, and a back link returns to the iPod.
10. **Share links.** Hash = section id. On load the element reads the hash. Opening a section calls `history.replaceState`. Hash links in the article select the section on the iPod.
11. **Theme.** The iPod reads the existing tokens. New tokens for iPod screens, body and wheel (light and dark) are added to `tokens.css` from `docs/design.md`; nothing is invented.
12. **Fonts.** `--font-ipod` (Source Sans 3) is preloaded on this page only, as `fontData` already does for the shell faces.
13. **Music, content.** `music` is a seventh section id (between blog and contact). Tracks are Markdown items in `src/content/about/music/<track>.<locale>.md` with an extra frontmatter field `audio` (a path under `/audio/`). `meta` holds the artist. The body holds the licence and credit text; `links` holds the source. A music item without `audio`, or any other item with it, fails the build. Files live in `public/audio/`. Details: [contracts/content-contract.md](contracts/content-contract.md).
14. **Music, playback.** One `Audio` object, created on the first Play or Select, with `preload` unset. The element listens to `timeupdate`, `ended` and `error`. Skip, volume and time formatting are pure functions in `src/scripts/ipod/player.ts` with tests. Without JavaScript the article shows a native `<audio controls preload="none">` per track; with `html.js` it is hidden.
15. **Music, controls.** Play/Pause renders only when tracks exist. On the Now Playing screen of a track, Previous and Next skip tracks (Previous restarts after 3 seconds). Elsewhere Previous and Next step the selection. Menu leaves the screen and the track keeps playing. The automatic tour from the first slice is removed.
16. **Music, honesty.** No track without licence and source (FR-031, FR-027). The credit shows in the article in both languages. The assistant does not download or invent music.

## Project Structure

### Documentation (this feature)

```text
specs/007-about-ipod/
├── plan.md              # This file
├── research.md          # Phase 0
├── data-model.md        # Phase 1
├── quickstart.md        # Phase 1
├── contracts/
│   ├── content-contract.md   # Markdown files, frontmatter, build errors
│   └── dom-contract.md       # Markup, attributes, events, states, keys
├── checklists/requirements.md
└── tasks.md             # Created by /speckit-tasks, not by this command
```

### Source code (repository root)

```text
src/
├── content.config.ts                 # new: `about` collection (glob + Zod)
├── content/about/
│   ├── about-me/index.en.md, index.uk.md     # only with supplied facts
│   ├── blog/index.en.md, index.uk.md
│   ├── done/<item>.<locale>.md               # when the author supplies it
│   ├── music/<track>.<locale>.md             # when the owner supplies tracks (max 3)
│   ├── talks/<item>.<locale>.md              # when the author supplies it
│   └── uses/<item>.<locale>.md               # when the author supplies it
├── lib/about.ts                      # load, group, parity check, section order
├── components/pages/AboutPage.astro  # replaces the placeholder body
├── components/ipod/
│   ├── IpodPlayer.astro              # frame, screens, wheel, live region, script include
│   ├── IpodScreens.astro             # menu, list, reading markup
│   └── AboutArticle.astro            # the one copy of the text
├── scripts/ipod/
│   ├── wheel.ts                      # angle to steps (pure)
│   ├── machine.ts                    # screen stack and selection (pure)
│   ├── player.ts                     # skip, time format (pure)
│   ├── element.ts                    # <ipod-player> custom element
│   └── index.ts                      # defines the element
├── styles/ipod.css                   # frame, wheel, screens, layouts
├── styles/tokens.css                 # + iPod tokens (light and dark)
├── scripts/theme-init.js             # + add `js` class
└── i18n/ui.ts                        # + labels, announcements, section titles
public/audio/                         # the owner's 3 tracks (self-hosted, loaded only on a press)
tests/
├── ipod-player.test.ts
├── ipod-wheel.test.ts
├── ipod-machine.test.ts
└── about-content.test.ts
scripts/check-contrast.ts             # + iPod pairs and the selected-row exception
docs/design.md                        # already amended; add final iPod tokens if they change
```

**Structure Decision**: single Astro project, as in 001. Pure logic lives in `src/scripts/ipod/`
and `src/lib/` so `node:test` can run it without a browser. The element file is the only DOM code.

## UI brief

**Subject and job.** The About page of a frontend team lead. The job: let a visitor skim who the
author is in 60 seconds, and make the page memorable without hiding the text.

**One bold thing.** The working click wheel. Everything around it stays quiet: the article is
plain 65ch text, the page ground is the Aqua pinstripe already in the shell.

**Hierarchy (wide).** H1 "About" above both columns. Left: iPod. Right: article with an H2 per
section. The highlighted section has a 4px accent bar on the inline start, a surface tint and a
label "Selected on iPod" (not colour alone, FR-014). Items in a list section are H3.

**Wireframes.**

```text
>= 900px
┌────────────────────────────────────────────────────────────┐
│ shell: nav, language, theme                                │
│ About                                                      │
│ ┌──────────────┐  ┌──────────────────────────────────────┐ │
│ │ iPod (sticky)│  │ ▌ About me   (selected, highlighted) │ │
│ │ ┌──────────┐ │  │   text, 65ch, 18px                   │ │
│ │ │ screen   │ │  │ What I have done                     │ │
│ │ └──────────┘ │  │   ...                                │ │
│ │   (wheel)    │  │ Talks, What I use, This blog, Contact│ │
│ └──────────────┘  └──────────────────────────────────────┘ │
└────────────────────────────────────────────────────────────┘

< 900px
┌──────────────┐
│ shell        │
│ ┌──────────┐ │
│ │ screen   │ │
│ └──────────┘ │
│    (wheel)   │
│ Read as plain│
│ text         │
└──────────────┘
```

**Screens (from `docs/design.md`).** Main menu: header 27px mock height, rows, selected row with
jelly gradient, preview panel with an original typographic cover. List: same rows, one line each,
title shortened with an ellipsis. Now Playing (reading): title, meta line, scrollable text,
progress bar 11px. Text on every screen uses `max(1rem, …)`.

**States.** Row: default, selected, focus-visible (3px ring on the ring control, not on rows).
Wheel: default, dragging, focus-visible, disabled (before the script upgrades). Buttons: Menu and
Centre, default, pressed (flat 1px shift is forbidden; use a tone change), focus-visible. Screens:
menu, list, reading. Reduced motion: no transition at all. Otherwise 120ms state change only.

**Typography.** Source Sans 3 on the screen (as approved). Open Sans for the article. JetBrains
Mono for the meta line. Left aligned, sentence case.

**Review against the brief.** The plan avoids the generic defaults: no cards, no eyebrow labels,
no numbered markers (the menu order is not a sequence), one gradient (the selected row), and no
entrance animation. Change made during review: the first draft hid the iPod until the script ran,
which shifts the layout. It now reserves space from the first paint (decision 5).

## Complexity Tracking

| Violation | Why Needed | Simpler Alternative Rejected Because |
|---|---|---|
| Before the script runs, the iPod shows with disabled controls instead of staying hidden (spec edge case "script fails or loads late"). | A hidden iPod that appears later shifts the layout and breaks SC-002 (CLS 0). | Hiding until ready gives CLS above 0 on phones. The CSS-only "Read as plain text" link keeps the page readable if the script fails. **Spec wording to change** (see research.md, R5). |
