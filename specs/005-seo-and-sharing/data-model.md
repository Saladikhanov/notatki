# Data model: SEO and sharing

Nothing is stored. Everything is computed at build time from the post files, the About content and the site settings.

## Topic (`src/lib/seo/topics.ts`)

| Field | Type | Rule |
|---|---|---|
| `id` | string | one of `architecture`, `system-design`, `ai`, `performance`, `accessibility`, `leadership`, `postmortems`; plus `neutral` for no match |
| `tags` | string[] | lowercase, normalised tags (feature 002 `normaliseTag`) that map to this topic |
| `label` | `{ en, uk }` | shown nowhere in the first version; kept for the Life and tag pages later |
| `glyph` | string | id of one drawing in `src/lib/seo/glyphs.ts` |

`topicFor(tags)`: walks the post's tags in order and returns the first topic whose `tags` list holds it; otherwise `neutral`. A tag appears in one topic only (a test checks this).

## Preview image (per post and language)

| Field | Rule |
|---|---|
| `url` | absolute, from `Astro.site` |
| `width`, `height` | 1200 and 630 |
| `alt` | the post title |
| `source` | `cover` when the post has one, else `card` |
| weight | at most 300 KB (post-build check) |

URLs: a generated card is `/og/<slug>.png` (English) and `/uk/og/<slug>.png` (Ukrainian). A post with a `cover` uses the optimised cover URL from `getImage` (JPEG, 1200 by 630) and has no card. The head code reads one `post.preview` value.

## Card input (`CardData`)

| Field | Source |
|---|---|
| `title` | post title, cut to fit (max 3 lines, ellipsis at a word boundary) |
| `typeLabel` | `post.type.*` string of the post language |
| `date` | `formatDate(post.date, locale)` |
| `topic` | `topicFor(post.tags)` |
| `site` | `site.name` and the domain from `Astro.site` |
| `locale` | decides fonts and labels |

## Post schema change

`cover?: image()` in the `posts` collection. Rules in `src/lib/posts.ts` (pure): reject width under 1200, height under 630, or a ratio outside 1.91 ± 1%. The error names the file.

## Site settings change

`site.author = { name, jobTitle: 'Software engineer', city: 'Lisbon' }` in `src/config/site.ts`. The `name` value is an open question for the owner. No other personal fact is added.

## Feed item and sitemap entry

- Feed item: `title`, `link` (absolute), `guid` (same as link), `pubDate` (RFC 822, from `date`), `description` (the summary), `category` per tag.
- Sitemap entry: `loc` plus one `xhtml:link rel="alternate"` per language and `x-default`. For a post with one language only, no alternate for the missing one (cannot happen for published posts).
