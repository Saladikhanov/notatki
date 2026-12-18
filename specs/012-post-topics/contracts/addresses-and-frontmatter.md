# Contract: addresses and post frontmatter (012)

The public interface of this feature: what authors write and what readers and search engines can request.

## Post frontmatter (authors)

```yaml
---
title: 'A clear title'
summary: 'One or two sentences.'
date: 2026-12-18
tags: [react, testing]
type: guide
author: jane-doe
topics: [frontend, architecture]   # 1 to 3 defined topic ids; same list and order in en and uk
---
```

- `discipline` is no longer accepted. A post that still has it fails the build with a message that says to use `topics`.
- A post tagged `life` may leave `topics` out.

## Topic files (authors)

```md
---
label: "Frontend"
description: "Web interfaces: React, state, components and design systems."
---
```

Path: `src/content/topics/<id>.en.md` and `src/content/topics/<id>.uk.md`.

## Addresses (readers)

| Address | Content | Exists when |
|---|---|---|
| `/topics/<id>/` | English topic page | an English published non-life post lists `<id>` |
| `/uk/topics/<id>/` | Ukrainian topic page | a Ukrainian published non-life post lists `<id>` |
| `/posts/`, `/guides/`, `/uk/posts/`, `/uk/guides/` | list with the topic row ("All" first) | always |
| `/`, `/uk/` | home with the topic row (no "All") | always |

No topics index page in this feature.

## Former addresses (redirect pages)

| Address | Forwards to |
|---|---|
| `/disciplines/engineering/` | `/posts/` |
| `/uk/disciplines/engineering/` | `/uk/posts/` |
| `/disciplines/qa/` | `/topics/qa/` |
| `/uk/disciplines/qa/` | `/uk/topics/qa/` |

Each is a static page with an immediate meta refresh and `noindex`. No `/disciplines/` address is in the sitemap.

## Structured data (search engines)

`BlogPosting.articleSection`: the post's topic labels in the page language, in the post's order. One label is a string; two or three are a list.
