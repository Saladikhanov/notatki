# Implementation Plan: Post diagrams

**Branch**: none (works on `main`) | **Date**: 2026-12-10 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `specs/010-post-diagrams/spec.md`

## Summary

A post writes `<Diagram name="bff-with" />` in its MDX. The site draws the named diagram in the post's language: boxes and connectors in theme colours, with a visible caption and a text description. The diagrams are plain HTML and CSS (boxes, labelled connectors, CSS arrowheads) with no script, so text wraps and the layout turns from a row into a column on narrow screens. Labels live in one typed file with an entry per language; a pure module checks that every diagram has a title, a caption and a description in both languages, and the build fails and names the diagram when one is missing. The three BFF posts get four diagrams in each language and lose their ASCII sketches.

## Technical Context

**Language/Version**: TypeScript, Astro 7.4.14, MDX, plain CSS with custom properties.

**Primary Dependencies**: none new.

**Storage**: none. Labels are typed data in the repository.

**Testing**: `node --test` for the label rules (`tests/diagrams.test.ts`); `scripts/check-contrast.ts` gains the diagram colour pairs; a real build with `check-seo`, `check-links`; screenshots in both themes at 320, 768 and 1280 px; Lighthouse by hand.

**Target Platform**: static site on Vercel; modern browsers (container queries are supported by all current evergreen browsers).

**Project Type**: web (single Astro project).

**Performance Goals**: no added request, 0 JavaScript, layout shift 0, Lighthouse 95+ in every category on the three post pages.

**Constraints**: constitution I (zero JS, AA), IV (flat, no gloss, craft rules), V (no dependency), II (both languages).

**Scale/Scope**: 4 diagrams × 2 languages now; the figure must make a fifth diagram cheap to add.

## Constitution Check

| Principle | Result |
|---|---|
| I. Zero JS, WCAG AA, Lighthouse 95+ | Pass. HTML and CSS only. Contrast of lines and text is checked in both themes. A text description is always available. |
| II. Bilingual | Pass. Every diagram has labels in both languages; the build fails otherwise. |
| III. Honest content | Pass. Diagrams show only what the posts say. Nothing is invented; no numbers. |
| IV. Crafted design | Pass, see the UI brief. Flat, theme colours, mono labels, no chrome, no gloss. |
| V. Minimal dependencies | Pass. No dependency. |

No violations.

## Plan decision to confirm: HTML and CSS, not one big SVG

The brief said "inline SVG". The plan draws the boxes and connectors with HTML and CSS instead, and uses a tiny inline SVG only where a shape needs it. Reasons:

- Text in SVG does not wrap. A long Ukrainian label overflows its box, and each label needs hand-measured width.
- One SVG shrinks as a whole. A diagram that is readable at 640 px is about 7 px tall at 320 px. The spec needs 12 px or more. HTML boxes can change from a row to a column instead of shrinking.
- Real text zooms with the page, follows the theme tokens directly, can carry `translate="no"` on names, and works with forced colours.

If you want pure SVG anyway, the figure shell, the label rules and the checks stay the same; only the drawing layer changes.

## UI brief (frontend-design, kept small)

- **Look**: a flat box is a bordered surface (`--c-surface`), 1.5 px border in the muted text colour (at least 3:1 against the page), radius 4 px, mono label at the page text size or smaller, padding 8 to 12 px. No shadow, no gradient, no icons, no window chrome.
- **Connectors**: a line with an arrowhead and an optional label in muted mono. The meaning is never carried by colour alone: a local call is a solid line; the public route is a dashed line. A hidden fact (the token the browser cannot read) is a box with a dashed border and a text tag.
- **One accent**: the link colour marks the one thing the post is about in each diagram (the BFF box). Everything else stays neutral. This is the memorable element; the rest stays quiet.
- **Layout**: a row (left to right) when the figure is 36 em or wider, a column (top to bottom) below that. Boxes wrap their text. Arrowheads turn with the direction.
- **Figure**: a `figure` with the diagram, a visible caption below in muted mono, and a "Text description" `details` that anyone can open. The picture itself is `aria-hidden`, so a screen reader reads the title and the description once, not the boxes and the arrows in pieces.
- **Print and forced colours**: borders use `CanvasText` under forced colours; print uses dark lines on white.
- **No motion.**

## Design decisions

1. **Registry and labels.** `src/components/diagrams/labels.ts` holds a typed object: for each diagram name, `{ en, uk }`, each with `title`, `caption`, `description` (an array of sentences) and the label strings its drawing uses. `src/lib/diagrams.ts` (pure) exposes `diagramLabels(name, locale)` and `assertDiagrams(registry)`. They throw `Diagrams: "<name>" has no <field> in <locale>` for an empty or missing text, and `Diagrams: unknown diagram "<name>"` for a name that is not registered.
2. **One shell.** `Diagram.astro` takes `name`, reads the language from the page path (`localeFromPath`), checks the labels, and renders the figure: caption, description, `aria-hidden` picture. It picks the drawing component from a map. Registered in `PostPage.astro`'s MDX component map, so a post needs no import.
3. **One drawing component per diagram** in `src/components/diagrams/` (`BffWithout`, `BffWith`, `TokenCookies`, `PodCalls`), each receiving its labels as props. They use shared primitives (`.dgm-row`, `.dgm-node`, `.dgm-link`) in `src/styles/diagram.css`, imported by `Diagram.astro`.
4. **Layout switch** by a container query on the figure (`container-type: inline-size`), not by screen width, so a diagram in a narrower column behaves the same.
5. **Names that are not translated** (`BFF`, `JWT`, `localhost`, `sessionActive`, `HTTPS`, `pod`, `401`) are wrapped in `translate="no"`.
6. **Contrast.** `scripts/check-contrast.ts` adds the diagram pairs: text on surface, border and line against the page background (3:1 for graphics, 4.5:1 for text), in both themes.
7. **Tests.** `tests/diagrams.test.ts`: every registered diagram has non-empty title, caption and description in both languages; the description has at least 3 sentences; a missing text and an unknown name throw with the right message; the two languages use the same set of label keys.
8. **Posts.** The four ASCII blocks in each language file are replaced with `<Diagram name="..." />`, and each section text stays as it is. A check in the quickstart confirms that no ` ```text ` flow sketch remains in the three posts.

## Project Structure

### Documentation (this feature)

```text
specs/010-post-diagrams/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/diagram-markup.md
├── checklists/requirements.md
└── tasks.md            # created by /speckit-tasks
```

### Source Code (repository root)

```text
src/lib/diagrams.ts                        # new: pure label rules
src/components/diagrams/labels.ts          # new: typed labels, en and uk
src/components/diagrams/BffWithout.astro   # new
src/components/diagrams/BffWith.astro      # new
src/components/diagrams/TokenCookies.astro # new
src/components/diagrams/PodCalls.astro     # new
src/components/mdx/Diagram.astro           # new: the figure shell
src/styles/diagram.css                     # new: nodes, links, layout, themes, forced colours, print
src/components/PostPage.astro              # edit: register Diagram in the MDX map
src/content/posts/bff-*/index.{en,uk}.mdx  # edit: replace the ASCII blocks
scripts/check-contrast.ts                  # edit: diagram pairs
tests/diagrams.test.ts                     # new
```

**Structure Decision**: one Astro project; pure rules in `src/lib`, drawing in components, one stylesheet.

## Complexity Tracking

None.
