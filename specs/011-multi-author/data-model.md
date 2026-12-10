# Data model: Multi-author publication

Build-time content only. No database, no runtime data.

## Author

Files: `src/content/authors/<id>/index.<locale>.md`, one per language, both required.

| Field | Where | Rule |
|-------|-------|------|
| `id` | folder name | `a-z`, digits, hyphens, 1 to 60 characters; unique; also the address `/authors/<id>/` |
| `name` | frontmatter, per language | 1 to 80 characters |
| `role` | frontmatter, per language | 1 to 80 characters, for example "Product designer" |
| bio | Markdown body, per language | 1 to 120 words recommended, at least one sentence; no empty body |
| `links` | frontmatter | list of `{label, href}`, `href` starts with `https://`; equal in both files |
| `email` | frontmatter, optional | valid address; shown as a mailto link only when set; never in structured data; equal in both files |
| `photo` | frontmatter, optional | image at least 320 by 320 px, square (1 percent tolerance); equal in both files |
| `photoAlt` | frontmatter, per language | required when `photo` is set, 1 to 120 characters |

Relations: one author has many posts. An author with no published post in a language has no page in that language.

Rules checked by `validateAuthors`: bad folder or file name, a missing language, duplicate id, link not https, photo without alt, pair mismatch of `links`, `email` or `photo`. Removing an author that a post still names fails the build through the post check.

## Discipline

Files: `src/content/disciplines/<id>.<locale>.md`, both required.

| Field | Rule |
|-------|------|
| `id` | file stem, same pattern as a tag; unique |
| `label` | per language, 1 to 40 characters, for example "Design" / "Дизайн" |
| `description` | per language, 1 to 160 characters, used as the page description and the lead |

Relations: one discipline has many posts. A discipline with no published post in a language has no page and no filter link in that language.

## Post (existing entity, changed)

Added frontmatter: `author` (required, an existing author id) and `discipline` (an existing discipline id; required unless the post carries the tag `life`).

Added checks in `validatePosts(entries, refs)`:

- the author id exists, else `Posts: <file>: author "<id>" does not exist. Defined authors: …`
- the discipline id exists, else the same with disciplines, or is missing on a non-life post
- the en and uk files of one slug name the same `author` and the same `discipline`

`Post` gains `author: string` and `discipline: string | undefined`.

## Publication (site config)

`src/config/site.ts` gains `ownerAuthorId` (the id of the owner's author profile, used to share the `@id` of the About `Person`; a test checks that the profile's name equals `site.author.name`), `tagline` per language (the clarified wording; Ukrainian needs native review) and `repoUrl` (`string | null`, null until the owner confirms). The existing `bio`, `author` and `links` stay and describe the owner for About and his author profile. Nothing new is invented.

## Contributor guide

Files: `src/content/docs/contribute.<locale>.md`, both required. Frontmatter: `title`, `description`. Rendered at `/contribute/` and `/uk/contribute/`.

## State and lifecycle

- Draft posts follow the existing rule: shown in the dev server only. A draft counts for nothing (no author page, no discipline count).
- A discipline or author is "live" in a language when at least one published post of that language names it.
