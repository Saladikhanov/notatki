# Contract: sitemap and robots

## `/sitemap.xml`

- One `urlset` with the `xhtml` namespace.
- One `<url>` per public page and language: home, posts, guides, life, about, tags, and each published post. `<loc>` is absolute.
- Each `<url>` has `xhtml:link` entries for `en`, `uk` and `x-default` (the English URL).
- `<lastmod>` only for posts: `updated` if present, else `date` (ISO date).
- Never listed: drafts, the 404 page, `/rss.xml`, `/og/*`.

## `/robots.txt`

```
User-agent: *
Allow: /

Sitemap: https://notatki.dev/sitemap.xml
```

The domain comes from `Astro.site`.
