# Data Model: Post pipeline

## Post file

Path: `src/content/posts/<slug>/index.<locale>.mdx` (or `.md`). The slug is the folder name. The locale is `en` or `uk`.

| Field | Type | Rule |
|---|---|---|
| title | string | 1 to 120 characters. |
| summary | string | 1 to 200 characters (FR-001). |
| date | date | Coerced from `YYYY-MM-DD`. A future date counts as published. |
| updated | date, optional | Not before `date`. |
| tags | string[] | Normalised (R-9). May be empty. `life` is reserved. |
| type | `note` \| `guide` \| `story` | Required. |
| draft | boolean | Default `false`. |
| featured | boolean | Default `false`. Stored for feature 003. |

Slug rule: lowercase letters, digits and hyphens only, 1 to 80 characters (FR-003). Unique per language.

## Derived values

| Value | Source |
|---|---|
| `section` | `life` if the normalised tags contain `life`, else `posts`. |
| `readingMinutes` | Words in the body divided by 200, rounded up, minimum 1 (R-8). |
| `headings` | From `render()`; depth 2 and 3 feed the table of contents. |
| `href` | `/posts/<slug>/` or `/uk/posts/<slug>/`. |

## Post pair

The two files of one slug. A published pair needs both. The pair must agree on `draft`, `type` and the `life` tag status (FR-004a). Date, tags (apart from `life`) and `featured` may differ.

## Validation errors (all fail the build)

Each message names the file or files and the field.

| Case | Message starts with |
|---|---|
| Bad file name | `Posts: bad file name` |
| Invalid slug | `Posts: invalid slug` |
| Missing or invalid metadata field | the Zod message with the file path |
| Published post lacks a language | `Posts: "<slug>" has no <locale> version` |
| Same slug twice in one language | `Posts: duplicate slug` (both files named) |
| Pair differs in draft, type or `life` | `Posts: "<slug>" differs in <field>` (both files named) |
| Image without alt text | `Posts: image without alt text in <file>` |

## Section and list rules

| List | Contains |
|---|---|
| Posts | Published, language match, section `posts`. |
| Guides | The same, and `type` is `guide`. |
| Life | Published, language match, section `life`. |

All lists sort by `date`, newest first, ties by slug. Previous and next link inside one section and one language, by the same order. Previous is the older post.
