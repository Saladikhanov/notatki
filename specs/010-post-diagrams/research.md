# Research: Post diagrams

Decisions from reading the current code on 2026-12-10. No external unknowns.

## R-01: HTML and CSS, or SVG
**Decision**: boxes and connectors in HTML and CSS; arrowheads by CSS; at most a tiny inline SVG for a shape CSS cannot draw.
**Rationale**: SVG text does not wrap and a single SVG shrinks with the width, so a 640 px drawing is unreadable at 320 px (spec SC-004 needs labels of at least 12 px). HTML wraps text, zooms with the page, takes tokens directly, supports `translate="no"` and forced colours.
**Alternatives**: one SVG per diagram with a `viewBox` per breakpoint (two drawings each, more to keep in sync); SVG with `foreignObject` (loses the benefits and has uneven support); Mermaid or a generator (out of scope, needs a dependency and script).

## R-02: Where the labels live
**Decision**: a typed object in `src/components/diagrams/labels.ts`, `{ en, uk }` per diagram, plus a pure checker.
**Rationale**: the same layout in both languages (no divergence), and the build can check that nothing is missing. Labels in the MDX would repeat the layout in each language file.
**Alternatives**: a content collection (overkill for four diagrams); labels inline as props in MDX (easy to forget a language, nothing to check).

## R-03: How a post places a diagram
**Decision**: `<Diagram name="..." />` in MDX, registered in the component map of `PostPage.astro`. The component finds the language from the page path with `localeFromPath`.
**Rationale**: posts need no import and cannot pass the wrong language.
**Alternatives**: a remark plugin that turns a code fence into a diagram (more machinery); an import in each MDX file (noise).

## R-04: Accessible name and description
**Decision**: the visible caption is the figure's name; a "Text description" `details` holds the long description; the picture is `aria-hidden`.
**Rationale**: a screen reader would read boxes and arrows as separate fragments with no meaning. One description gives the whole flow in order. Everyone can open the `details`.
**Alternatives**: a visually hidden description (hides help from readers who want it); `role="img"` with a long `aria-label` (no structure, hard to navigate).

## R-05: Colour and non-text contrast
**Finding**: `--c-chrome-border` (#b4b4b9) is about 2:1 on white, too weak for a line that carries meaning (AA asks 3:1 for graphics).
**Decision**: node borders and connector lines use the muted text colour (#6b6b70 light, #9a9aa0 dark; both above 4.5:1 on their surface). `check-contrast.ts` gets the pairs so a token change cannot break them silently.

## R-06: Meaning without colour
**Decision**: solid line = a call that stays inside; dashed line = the public route; dashed border plus a text tag = a value the browser cannot read. The link colour marks the BFF box, and it is also labelled, so colour is never the only cue.

## R-07: Container query
**Decision**: the figure is a size container; the row/column switch uses a container query at 36em.
**Rationale**: the figure's own width decides, not the window width, so it behaves the same inside the 65ch column and in a narrower one.
