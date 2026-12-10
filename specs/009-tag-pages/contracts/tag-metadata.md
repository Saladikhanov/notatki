# Contract: tag page metadata and checks

## Head tags
| Page | Title | Description |
|---|---|---|
| Tags page (en) | `Tags | Notatki` | `Browse posts by topic.` (existing string) |
| Tags page (uk) | `Теги | Notatki` | `Дописи за темами.` (existing string) |
| Tag page (en) | `<tag> | Tags | Notatki` | `Posts tagged "<tag>": <count text>.` |
| Tag page (uk) | `<tag> | Теги | Notatki` | `Дописи з тегом «<tag>»: <count text>.` |

- Canonical is the page's own absolute URL. `hreflang` appears for each language that has the page, and `x-default` points to the English page when it exists, else to the page that exists.
- Open Graph and Twitter tags follow the other website pages (`og:type` website, the default share card of the site, not a per-tag card).
- The tags page and the tag pages are in `sitemap.xml` with the same alternates rule. They carry no `lastmod`.
- No JSON-LD on these pages in this feature.

## Checks (`scripts/check-seo.ts`)
- Every page has an `hreflang` link for each language that it exists in, a self link, and `x-default` as above. A page no longer needs both languages.
- For each tags page: every tag link points to a built tag page; the count text of a row equals the number of post rows on that tag page.
- Every built tag page is linked from its tags page.
- Existing rules (title, description, canonical, share tags, sitemap match) apply to tag pages unchanged.

## Other checks
- `scripts/check-links.ts` follows tag links with no change.
- `src/lib/page-types.ts` adds a `tag` type (first built tag page) so Lighthouse CI audits it.
