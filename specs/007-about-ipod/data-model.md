# Data model: About as iPod

## Entities

### AboutEntry (one Markdown file)

Path: `src/content/about/<section>/<item>.<locale>.md`. Example: `talks/kyiv-meetup-2025.uk.md`.

| Field | Type | Rule |
|---|---|---|
| `title` | string, 1–80 chars | Required. Shown in list rows (shortened) and as the reading title. |
| `meta` | string, 0–100 chars | Optional. The meta line (event and date for a talk, role and years for work). Written by the author. |
| `order` | integer | Optional. Sort key inside a section. Default: file name order. |
| `links` | list of `{ label, href }` | Optional. `href` must start with `https://`. Plain links only. |
| body | Markdown | Required, not empty. Paragraphs, lists, links, emphasis. No raw HTML, no images (FR-025). |

Derived from the path, not from frontmatter: `section`, `item`, `locale`.

### AboutSection (built in `src/lib/about.ts`)

| Field | Type | Rule |
|---|---|---|
| `id` | one of `about-me`, `done`, `talks`, `uses`, `blog`, `contact` | Fixed list. Order of the menu follows this list (spec clarification Q7). |
| `title` | string per locale | From `ui.ts`, not from files. |
| `items` | list of AboutItem | At least 1, or the section is dropped. |
| `kind` | `text` or `list` | `text` if exactly one item, else `list`. |

The `contact` section has no files. Its item is generated from `contactLinks()` in `src/config/site.ts`.

### AboutItem

`{ id, title, meta?, links, html }` for one locale. `html` is the rendered body.

### Selection (browser state, `machine.ts`)

| Field | Type | Meaning |
|---|---|---|
| `stack` | list of Screen | Back stack. Bottom is always `menu`. |
| `screen` | `menu`, `list`, `reading` | Current screen. |
| `sectionIndex` | integer | Selected row in the menu. |
| `itemIndex` | integer | Selected row in a list. |
| `scroll` | 0 to 1 | Reading progress. |

## Validation rules

1. Every `<section>/<item>` has both `en` and `uk` files, or the build fails. Message: `About: section "talks", item "kyiv-meetup-2025": missing language "uk".`
2. `section` is in the fixed list, or the build fails and names the folder.
3. A section with 0 items is dropped. If all sections are dropped, the page shows a written message (spec edge case) and no iPod.
4. Item ids are unique inside a section.
5. Empty body or title fails the schema.

## State transitions (`machine.ts`, pure)

```text
menu --Centre on section with 1 item--> reading
menu --Centre on section with >1 items--> list
list --Centre--> reading
reading|list --Menu or Escape--> previous screen (pop)
menu --Menu--> stays (no-op)
any --wheel step--> menu: move sectionIndex | list: move itemIndex | reading: scroll by one line
```

Steps clamp at the first and last row (no wrap). Reading progress is `scrollTop / (scrollHeight - clientHeight)`, 0 when the text fits.

Hash mapping: `#<section>` selects the section on the menu. `#<section>/<item>` is not needed in v1;
an item opens only from the list.

## Music additions

- **Section** `music` joins the fixed list, between `blog` and `contact`.
- **AboutEntry** gains `audio`: a path that starts with `/audio/` and ends with `.mp3`, `.m4a` or `.ogg`. Required for `music` items, forbidden for all others. `meta` holds the artist. The body holds the licence and credit text. `links` holds the source link (`https://`).
- **Track** = a music item in one language. Titles and artists are proper names and match across languages; the credit text is translated.
- **Player state** (browser only): `trackIndex` (or none), `playing` (boolean), `elapsed` and `duration` in seconds, `volume` in 16 steps (default 12 of 16).

State rules (`player.ts`, pure):

```text
Previous: elapsed > 3s -> restart the track; else previous track (stay on the first at index 0)
Next: next track; on the last track -> stop and reset to the start, paused
ended: same as Next
volume: clamp to 0..16, one step per wheel step
```
