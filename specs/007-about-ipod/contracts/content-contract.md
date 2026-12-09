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
