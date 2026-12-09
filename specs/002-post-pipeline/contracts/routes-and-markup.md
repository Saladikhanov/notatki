# Contract: routes and markup

## Routes

| Page | English | Ukrainian |
|---|---|---|
| Posts list | `/posts/` | `/uk/posts/` |
| Guides list | `/guides/` | `/uk/guides/` |
| Life list | `/life/` | `/uk/life/` |
| Post | `/posts/<slug>/` | `/uk/posts/<slug>/` |

`trailingSlash: 'always'`. The route table in `src/i18n/routes.ts` gains `life` and a `post` helper that takes a slug.

## Post page markup

```text
main
└── article
    ├── header: h1, p.lead (summary), p.meta (time, "Updated" time, type, reading time), ul.tags
    ├── nav[aria-label="On this page"] (only with 2+ headings)
    ├── .prose (the MDX body)
    │   └── figure.code > [title tab] + pre[tabindex=0][role=region][aria-label] > code
    └── nav[aria-label="Posts"]: previous, next
```

- The H1 is the only H1. Body headings start at H2.
- Dates use `<time datetime>`.
- The table of contents comes before the body in the HTML. CSS places it in the side column from 1100px.
- Each `pre` has `tabindex="0"`, `role="region"` and an `aria-label` (the file name, or the language). Without script no button exists.
- The copy button is added by script: `<button type="button" class="code__copy">Copy</button>`, plus one `<p role="status" class="sr-only">` per page.

## List row markup

```text
ul.rows > li > article
├── h2 > a (title)
├── p (summary)
└── p.meta: time, type, "N min"
```

No grid, no card, no image. An empty list shows one `<p>` with the empty message.

## Head

Every page keeps the head from `PageHead`: title, description (the post summary), canonical, hreflang, Open Graph and Twitter text tags. A post page passes `paths` so the alternate points to the other language's post, or is left out when that language is missing.

## Script

`src/scripts/copy-code.ts`: loaded on post pages only, under 2 KB gzip, no network, no third-party code.
