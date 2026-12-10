# Routes and markup contract

All routes exist in en and uk (`/uk/…`), end with a slash, and are static HTML with no page-specific JavaScript.

## New routes

| Route | Exists when | Contents |
|-------|-------------|----------|
| `/authors/` | always (the nav links to it) | H1, lead, one row per live author: name, role, post count, link; a written empty state when no author is live |
| `/authors/<id>/` | the author has a published post in the language | profile (photo or drawn initials, name, role, bio, links), count, post rows newest first |
| `/disciplines/<id>/` | a published non-life post in the language uses it | H1 label, description, count, filter row, post rows |
| `/contribute/` | always | the contributor guide |

Route table additions in `src/i18n/routes.ts`: `authors`, `contribute`. Discipline and author detail pages are built from `getStaticPaths`, like tags (`posts-data.ts`). `/disciplines/` itself is not a page; a request returns the existing not-found page.

## Existing pages that change

- **Post page**: byline under the metadata line: "By <name>, <role>" with the name linking to the author page. Discipline shown as a link to its page next to the type.
- **Post row** (`PostRow`): the author name joins date, type and reading time in the meta line; it is a link to the author page, separate from the title link (not nested), so SC-001 holds in every list. On an author page the author name is plain text.
- **`/posts/`, `/guides/`**: a discipline filter row above the list: "All" (current on this page) and one link per live discipline.
- **Home**: H1 site name, tagline as the lead, intro paragraph about the publication, discipline links, a list of live authors (names, roles), latest posts.
- **About**: unchanged structure and iPod; copy says it is about the owner as builder of the platform and that others write here; links to Authors and Contribute.
- **Footer**: tagline (not on home), Tags, Contribute and the owner's LinkedIn, GitHub and email links as today. The language and theme controls leave the footer; the owner chooses their new place (T033).
- **Header nav**: Posts, Guides, Life, Authors, About.

## Accessibility and markup rules

- One H1 per page. Author page H1 is the author name; discipline page H1 is the label.
- Filter row: `<nav aria-label="Disciplines">` with a list of links; current item has `aria-current="page"` on the discipline page and "All" is current on the list page.
- Byline is text with one link; no icon-only links; focus ring and 44 px targets as in the existing design.
- Author photo: `<img>` with `alt` from `photoAlt`, `width`, `height`, AVIF/WebP via `astro:assets`, `loading="lazy"` below the fold. The placeholder (no photo) is a decorative drawn tile with the initials, `aria-hidden="true"`, and the name is always present as text.
- Long names, roles and bios wrap at 320 px and 200% text size; no horizontal scroll.
- Counts use the plural forms of `countText` (one, few, many, other).
- Language switcher: an author or discipline page links to the same page in the other language when it exists, else to the authors index (or `/posts/`) of the other language through `switchFallback`.

## Not built

A disciplines index, pagination, search, per-author RSS, a type filter on discipline pages.
