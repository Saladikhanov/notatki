# Contract: tag routes and pages

| Page | en | uk | Exists when |
|---|---|---|---|
| Tags page | `/tags/` | `/uk/tags/` | always |
| Tag page | `/tags/<tag>/` | `/uk/tags/<tag>/` | at least one published post of that language uses the tag |

- Trailing slash always. `<tag>` is the normalised tag, matching `^[a-z0-9]+(-[a-z0-9]+)*$`.
- An address for a tag that does not exist is not built. The static host serves the existing 404 page.

## Tags page content
- H1 `Tags` / `Теги`, the lead sentence, then a list: one row per tag, in the order most posts first then alphabetical.
- A row has a link (the tag word) and the count text (`1 post`, `2 posts`, `1 допис`, `2 дописи`, `5 дописів`).
- No tags: the written sentence `tags.empty`, nothing else under the lead.

## Tag page content
- A small link `All tags` / `Усі теги` to the tags page of the same language, then H1 with the tag word, then the count text, then the post rows (`PostRow`), newest first.
- No client script. No filter control.

## Tag link on a post
- In the post header each tag is `<a href="<tag page of the post's language>">`. Same list markup as today (`ul.tags > li > a`).

## Language switcher
- On a tag page: the same tag in the other language if it exists, otherwise the tags page of the other language. The fallback never appears in hreflang or the sitemap.
