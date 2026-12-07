# Contract: Routes

Trailing slash always. English has no prefix. Ukrainian starts with `/uk/`.

| Page key | English | Ukrainian | Content in this slice |
|---|---|---|---|
| `home` | `/` | `/uk/` | Name as H1, bio line, a short honest intro, and a note that posts are coming. |
| `posts` | `/posts/` | `/uk/posts/` | "Coming soon" note: what the page will list. |
| `guides` | `/guides/` | `/uk/guides/` | "Coming soon" note. |
| `about` | `/about/` | `/uk/about/` | Short, true text about the author and the site. No invented facts. |
| `tags` | `/tags/` | `/uk/tags/` | "Coming soon" note. |
| `notFound` | `/404` | `/uk/404` | Written 404 with a link home. The English page links to Ukrainian. |

## Per-page head contract

Every page MUST output:
- `<html lang>` equal to the locale tag.
- `<title>` and `<meta name="description">`, localized and unique per page.
- `<link rel="canonical">` with the absolute URL of the page itself.
- `<link rel="alternate" hreflang="en|uk">` for both languages, and `hreflang="x-default"` pointing to the English page. 404 pages are excluded.
- A `<meta name="robots" content="noindex">` on 404 pages.

## Language switcher contract

- It is an `<a>` with `hreflang` and `lang` on the other language.
- Its `href` comes from `alternateFor`.
- When `alternateFor` returns `undefined`, it renders text (not a link) that says the translation does not exist yet, in the current page language.

## Not in scope

`/posts/[slug]/`, `/tags/[tag]/`, search, RSS, sitemap and OG images belong to features 002 to 005.
