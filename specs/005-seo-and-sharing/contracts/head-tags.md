# Contract: page head tags

Every page except the 404 page. Absolute URLs come from `Astro.site`.

| Tag | Rule |
|---|---|
| `<title>`, `meta description` | localized, from the page |
| `link rel=canonical` | own absolute URL |
| `link rel=alternate hreflang` | `en`, `uk`, `x-default` (English) |
| `og:type` | `website`; `article` on posts |
| `og:title`, `og:description`, `og:url`, `og:site_name`, `og:locale`, `og:locale:alternate` | as now |
| `og:image`, `og:image:width`, `og:image:height`, `og:image:alt` | posts only; width 1200, height 630, alt = title |
| `article:published_time`, `article:modified_time` | posts only; ISO 8601 |
| `twitter:card` | `summary_large_image` with an image, else `summary` |
| `twitter:title`, `twitter:description`, `twitter:image`, `twitter:image:alt` | image tags on posts only |
| `link rel=alternate type=application/rss+xml` | feed of the page's own language, title "Notatki" or "Notatki (українською)" |
| `script type=application/ld+json` | see `json-ld.md` |

404 page: `noindex`, none of the above.
