# Content contract: authors, disciplines, posts, guide

What a contributor writes, and what the build checks. The contributor guide repeats the required fields; a test keeps the two in step.

## Author profile

`src/content/authors/<id>/index.en.md` and `index.uk.md`

```md
---
name: "Full name"
role: "Product designer"
links:
  - label: "Portfolio"
    href: "https://example.com"
# optional:
# email: "name@example.com"
# photo: "./photo.jpg"
# photoAlt: "Short description of the photo"
---

Two or three sentences about you, in the language of the file.
```

Build errors name the file and the problem, for example:

- `Authors: "jane/index.uk.md" is missing. Every author needs en and uk.`
- `Authors: jane/index.en.md: link "…" must start with https://.`
- `Authors: jane: links differ between en and uk.`
- `Authors: jane/index.en.md: photo needs photoAlt.`

## Discipline

`src/content/disciplines/<id>.en.md` and `<id>.uk.md`

```md
---
label: "Design"
description: "Product and interface design: research, UX, UI and design systems."
---
```

Errors: missing language, empty label, description over 160 characters, bad id.

## Post

`src/content/posts/<slug>/index.<locale>.mdx` gains two fields:

```yaml
author: arsen-saladikhanov      # an existing author id
discipline: engineering         # an existing discipline id; not needed for posts tagged "life"
```

Errors:

- `Posts: bff-x/index.en.mdx: author "nobody" does not exist. Defined authors: arsen-saladikhanov.`
- `Posts: bff-x/index.en.mdx: discipline "ops" does not exist. Defined disciplines: design, engineering, management, mobile, qa.`
- `Posts: "bff-x" differs in author: bff-x/index.en.mdx, bff-x/index.uk.mdx`

## Contributor guide

`src/content/docs/contribute.en.md` and `contribute.uk.md`, frontmatter `title` and `description`. Must name: the author profile fields, the post fields, the bilingual rule, review by the owner, the CC BY licence, cross-posting with a canonical link, and the pull request steps.

## Compatibility

Existing posts must keep building: the three BFF posts get `author` and `discipline` in slice 1. Existing addresses do not change.
