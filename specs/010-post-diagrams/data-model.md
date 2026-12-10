# Data model: Post diagrams

Typed data in `src/components/diagrams/labels.ts`. No stored data.

## Diagram registry
`Record<DiagramName, Record<Locale, DiagramLabels>>`, with `DiagramName` = `'bff-without' | 'bff-with' | 'token-cookies' | 'pod-calls'`.

## DiagramLabels (per diagram and language)
| Field | Rule |
|---|---|
| `title` | One short phrase, 1 to 80 characters. Names the figure for the accessible name. |
| `caption` | One sentence, shown under the picture. |
| `description` | An array of at least 3 sentences that walk through the diagram in order, naming every actor, connection and marked fact. |
| `labels` | Strings used in the drawing (`browser`, `bff`, `backend`, link labels, tags). The same keys in both languages. |

## Rules (build time)
- Missing or empty `title`, `caption` or `description` in a language: `Diagrams: "<name>" has no <field> in <locale>`.
- `description` shorter than 3 sentences: `Diagrams: "<name>" description in <locale> needs at least 3 sentences`.
- Different label keys in `en` and `uk`: `Diagrams: "<name>" has different label keys in en and uk`.
- A `<Diagram name>` that is not registered: `Diagrams: unknown diagram "<name>"`.

## Names never translated
`BFF`, `JWT`, `HTTPS`, `localhost`, `sessionActive`, `401`, `pod`, `httpOnly`: wrapped in `translate="no"` in the drawing.
