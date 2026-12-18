# Data model: Post topics (012)

## Topic (new content collection, replaces Discipline)

Files: `src/content/topics/<id>.<locale>.md`, one per language. `<locale>` is `en` or `uk`.

| Field | Rule |
|---|---|
| id | From the file name. Lowercase letters, digits and hyphens. It is also the address: `/topics/<id>/`. |
| label | 1 to 40 characters, in the language of the file. |
| description | 1 to 160 characters, in the language of the file. Used on the topic page and as its meta description. |

Validation (build fails, message names the file):
- Bad file name or id.
- Duplicate id in one language.
- Label or description missing or too long.
- A topic without both `en` and `uk` files.

Live topic: a topic is live in a language when at least one published, non-`life` post of that language lists it. Only live topics get a page, a row link and a sitemap entry.

## Post (changed)

| Field | Before | After |
|---|---|---|
| discipline | one discipline id, optional for `life` | removed |
| topics | — | array of topic ids |

Rules for `topics` (build fails, message names the post and the cause):
- 1 to 3 ids. A post tagged `life` may leave it out.
- Every id is a defined topic. The message lists the defined topics.
- No id repeats.
- The `en` and `uk` files of a post list the same ids in the same order. The message names both files.

Derived for display (not stored): `topicLabels`, the labels in the post's language, in the post's order.

## Topic summary (derived, per language)

| Field | Meaning |
|---|---|
| id | Topic id. |
| label, description | In the page language. |
| count | Number of published, non-`life` posts of that language that list the topic. |
| posts | Those posts, newest first, then by title. |

Order of summaries in the row: count (most first), then label.

## Redirect (config, not content)

Four fixed entries in the Astro config (research R3). Each maps a former discipline address to a list page or a topic page in the same language.

## Migration of existing posts

| Post slug | topics |
|---|---|
| `bff-one-call-per-screen` | `[architecture, backend]` |
| `bff-hide-the-token` | `[architecture, backend]` |
| `bff-calls-inside-the-pod` | `[architecture, backend]` |
| `business-logic-outside-react-components` | `[frontend, architecture]` |
| `server-state-tanstack-query-redux` | `[frontend]` |
| `atomic-design-system` | `[frontend, architecture, design]` |
| `choosing-an-ai-model-eight-models` | `[ai, qa]` |
| `beyond-shift-left-agent-ready-architecture` | `[ai, qa]` |

Discipline files: `engineering` is deleted. `qa`, `design`, `management` and `mobile` move to `src/content/topics/` (their descriptions are rewritten as topics). `frontend`, `backend`, `architecture` and `ai` are new.
