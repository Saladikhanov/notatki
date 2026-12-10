# Research: Multi-author publication

Decisions for feature 011. No external research was needed; every choice follows patterns already in the repository (features 002, 005, 007, 009).

## 1. How posts refer to authors and disciplines

- **Decision**: plain string ids in post frontmatter (`author: arsen-saladikhanov`, `discipline: engineering`), validated by `src/lib/posts.ts` against the sets of ids found in the authors and disciplines collections.
- **Rationale**: entries are per language (`index.en.md`, `index.uk.md`) but the id is the folder or file stem, so Astro `reference()` (one entry id) does not fit. Our own check names the post and lists valid ids, and stays a pure function that tests run without Astro, like the existing pair checks.
- **Alternatives**: Astro `reference()` (editor autocomplete, but error text is generic and per-language ids need a workaround); one JSON file per author (no Markdown bio, no per-language body).

## 2. Where authors live

- **Decision**: `src/content/authors/<id>/index.<locale>.md`. Frontmatter: `name`, `role`, `photo?`, `photoAlt?`, `links` (https only), `email?`. Body: the bio.
- **Rationale**: the same folder-and-locale pattern as posts; a bio is prose and fits Markdown; name and role differ by language (transliteration).
- **Pair rule**: `links`, `email` and `photo` must be equal in both files so the two languages cannot disagree about facts; `photoAlt` is per language and required when `photo` is set. If comparing image metadata proves awkward, require `photo` in the English file only (recorded in slice 1).
- **Alternatives**: one shared data file plus two text files (two places to edit, easy to drift).

## 3. Where disciplines live

- **Decision**: `src/content/disciplines/<id>.<locale>.md` with `label` and `description`; id is `[a-z0-9-]` like a tag. The pair must exist in both languages.
- **Rationale**: the clarified spec says the list is open and grows by pull request without a code change.
- **Alternatives**: a TypeScript constant (needs a code change per discipline, rejected by the clarification); free tags (no validation, drift).

## 4. When a page exists

- **Decision**: an author or discipline page exists in a language only when a published post of that language uses it. Links, sitemap entries and hreflang follow the same rule.
- **Rationale**: identical to tags (feature 009); avoids empty pages and dead links; a draft never leaks.
- **Consequence**: an author with no published post has no page; the guide tells new authors their page appears with their first published post.

## 5. Life posts

- **Decision**: `life` posts need an author and no discipline; they are excluded from discipline pages and counts.
- **Rationale**: Life is a section, not a role area. Today there are no life posts, so nothing changes visibly.

## 6. Discipline filter without JavaScript

- **Decision**: a row of links to discipline pages on `/posts/` and `/guides/`, with `aria-current` on the active one. No client-side filtering.
- **Rationale**: zero JS (constitution I); each discipline gets a real, shareable, indexable page.
- **Trade-off**: from `/guides/` the discipline page lists all types. Accepted for now.

## 7. Structured data

- **Decision**: `WebSite` with `publisher` `Organization` (name, URL); `BlogPosting.author` is a `Person` with the author page URL; the author page is a `Person` with provided facts and no email; the About `Person` shares the owner's `@id`.
- **Rationale**: schema.org guidance for multi-author blogs; Google merges entities by `@id`. No logo or social profile is invented for the Organization.

## 8. Feed and card

- **Decision**: add `dc:creator` per RSS item (RSS 2.0 `<author>` requires an email address, which we never publish). The share card adds the author name to the meta row, shortened with the existing `fitTitle`.
- **Rationale**: no new dependency; keeps the privacy rule on email.

## 9. Contributor guide as content

- **Decision**: `src/content/docs/contribute.<locale>.md`, rendered by a page component with the post stylesheet.
- **Rationale**: long bilingual prose with code examples does not belong in `ui.ts`. A test checks that the guide names every required field of authors, disciplines and posts so it cannot drift from the schema.

## 10. Navigation and footer

- **Decision**: main nav Posts, Guides, Life, Authors, About. The footer keeps the tagline (not on home), Tags, Contribute and the owner's LinkedIn, GitHub and email links as today (owner decision 2026-12-10). The language and theme controls leave the crowded footer; the owner chooses the new place from options in T033 before building.
- **Rationale**: the owner wants the contact links one click away on every page and finds the footer too full. Risk: five pills at 320 px, checked in slice 3.

## 11. About page naming

- **Decision**: keep the route `/about/`. Proposed labels: en "About", uk "Про проєкт" (replacing "Про мене"), pending native review. The page text says it is about the owner and builder of the platform.
- **Rationale**: the page is no longer "about me" for a site with many authors, but it is still the owner's page.
