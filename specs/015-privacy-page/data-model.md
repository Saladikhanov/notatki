# Data model: Privacy page (015)

No stored data. Two build-time structures.

## Storage item (registry entry)

| Field | Rule |
|---|---|
| `id` | `analytics`, `theme` or `podcast`; unique; has a label and a purpose line in en and uk (`privacy.item.<id>.name`, `.purpose`) |
| `key` | The exact key the code uses (`analytics`, `theme`, `notatki.podcast.v1`) |
| `file` | The source file that writes it (for the drift test) |
| `consent` | `none` (kept regardless) or `accept` (only after Accept; the `_ga` cookies are listed separately, they are cookies, not storage) |

Rule: every file under `src/` that calls `setItem(` is listed, or the test fails.

## Analytics state

`parseMeasurementId(PUBLIC_GA_MEASUREMENT_ID)`: an ID or `null`. It decides whether the analytics document renders and which sentence appears in its place.

## Documents

`docs` collection entries: `privacy.<locale>` and `privacy-analytics.<locale>`. Front matter: `title` (1 to 80), `description` (1 to 200), as for the guide.
