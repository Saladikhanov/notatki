# Content contract: About files

This is what the author edits. No page code changes when a file is added (FR-029).

## Folder and names

```text
src/content/about/<section>/<item>.<locale>.md
```

- `<section>`: `about-me`, `done`, `talks`, `uses` or `blog`. (`contact` is generated.)
- `<item>`: lowercase letters, digits and hyphens. A one-text section uses `index`.
- `<locale>`: `en` or `uk`.

## Frontmatter

```yaml
---
title: "Short title"          # required, 1–80 chars
meta: "Event name, 2025-03"   # optional, 0–100 chars
order: 1                      # optional, integer
links:                        # optional
  - label: "Slides"
    href: "https://example.com/slides"
---
```

Body: Markdown, not empty. Allowed: paragraphs, lists, links, emphasis, inline code. Not allowed:
raw HTML and images (the build rejects them).

## Build errors

| Cause | Message (shape) |
|---|---|
| One language missing | `About: section "talks", item "x": missing language "uk".` |
| Unknown section folder | `About: unknown section folder "foo". Allowed: about-me, done, talks, uses, blog.` |
| Bad frontmatter | Astro's Zod error, with the file path. |
| Duplicate item id in a section | `About: section "talks": duplicate item "x" (en).` |

## Rules

- No fact is invented. Each file comes from the author (FR-027).
- A section with no files does not appear anywhere.
- A link `href` starts with `https://`. The page never loads content from the link target (FR-025).

## Music items

```text
src/content/about/music/<track>.<locale>.md
public/audio/<track>.m4a
```

```yaml
---
title: "Track title"
meta: "Artist name"
audio: "/audio/track-id.m4a"     # required in music/, forbidden elsewhere
links:
  - label: "Licence: CC BY 4.0"
    href: "https://creativecommons.org/licenses/by/4.0/"
  - label: "Source: Free Music Archive"
    href: "https://example.com/the-track-page"
---
Credit text, for example: "\"Title\" by Artist. Licensed under CC BY 4.0. I cut the track to 60 seconds and added fades." Up to 4 tracks per language (FR-031).
```

Extra build errors:

| Cause | Message (shape) |
|---|---|
| Music item without `audio` | `About: section "music", item "x": missing audio file path.` |
| `audio` outside music | `About: section "talks", item "x": audio is only allowed in music.` |
| Music item without source link or credit text | `About: section "music", item "x": missing licence credit or source link.` |
| `audio` path file not in `public/audio/` | `About: section "music", item "x": audio file not found.` |

Limits: at most 3 music items. The owner supplies the files and the licence for each; the assistant adds none.
