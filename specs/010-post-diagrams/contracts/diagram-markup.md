# Contract: the diagram figure

## In a post
```mdx
<Diagram name="bff-with" />
```
One self-closing element, in the same place as the ASCII sketch it replaces. No import and no other props. The language comes from the page.

## Rendered markup
```html
<figure class="dgm" aria-labelledby="dgm-bff-with-cap">
  <div class="dgm__picture" aria-hidden="true"> … boxes and connectors … </div>
  <figcaption id="dgm-bff-with-cap">Caption sentence.</figcaption>
  <details class="dgm__desc">
    <summary>Text description</summary>
    <ol><li>…</li><li>…</li><li>…</li></ol>
  </details>
</figure>
```
- The summary text is a UI string (`diagram.description`) in en and uk.
- The picture holds no link, no button and no focusable element.

## Drawing primitives (`src/styles/diagram.css`)
| Class | Meaning |
|---|---|
| `.dgm-row` | A group of nodes; a row at 36em or wider, a column below. |
| `.dgm-node` | A box: surface, 1.5 px border in the muted text colour, 4 px radius, wrapping mono text. |
| `.dgm-node--accent` | The one thing the post is about (link colour border and text). |
| `.dgm-node--hidden` | A value the browser cannot read: dashed border and a text tag. |
| `.dgm-link` | A connector with an arrowhead and an optional label. |
| `.dgm-link--dashed` | The public route. |
| `.dgm-pod` | A container drawn around nodes (the pod): thin dashed outline and a label. |

## Behaviour
- Under forced colours every border and line uses `CanvasText` and text uses `CanvasText` on `Canvas`.
- Print: dark lines on white, no tints.
- No animation, no transition, no hover state (the picture is not interactive).
- Names listed in `data-model.md` carry `translate="no"`.
