# Data model: Tag pages

No stored data. Everything is derived at build time from posts.

## Tag (derived)
| Field | Rule |
|---|---|
| `tag` | The normalised word (`normaliseTag`). Must match `^[a-z0-9]+(-[a-z0-9]+)*$`. |
| `locale` | `en` or `uk`. A tag is one entry per language. |
| `posts` | Published posts of that language that list the tag, newest first (date descending, then title). A post counts once per tag even if it lists the tag twice. |
| `count` | `posts.length`. Always at least 1; a tag with 0 posts does not exist. |

## Tag index (derived)
All tags of one language, ordered by `count` descending, then `tag` ascending (plain code-point order).

## Tag page paths
For one tag: `{ en?: '/tags/<tag>/', uk?: '/uk/tags/<tag>/' }`. A language is present only when the tag exists in it.

## Validation (build time)
- A tag that does not match the address rule after normalisation stops the build: `Posts: <file>: tag "<raw>" is not a valid address (use letters a-z, digits and hyphens).`
- Tags that normalise to the empty string are dropped by `normaliseTags`, as today.

## Relationships
`Post` 1 — * `Tag` (through frontmatter). `Tag page` 1 — 1 `Tag` per language.
