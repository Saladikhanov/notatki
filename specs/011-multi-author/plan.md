# Implementation Plan: Multi-author publication

**Branch**: `011-multi-author` is the folder name only; the repository works on `main` | **Date**: 2026-12-10 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `specs/011-multi-author/spec.md`

## Summary

Turn Notatki from one person's blog into a publication with many authors. Authors and disciplines become content (folders of Markdown files, one per language), and every post names one author and one discipline. The build checks both references with the same pure-function style as `src/lib/posts.ts` and fails with a message that names the file. New pages: authors index, author page, discipline page and a contributor guide, each in en and uk with no page-specific JavaScript. Bylines appear on posts and rows. Home, footer, descriptions and structured data describe the publication ("Notes from everyone who builds software"); the About page and its iPod stay as the page of the owner as the builder of the platform. RSS, share cards, sitemap and `scripts/check-seo.ts` credit the real author. CLAUDE.md and the constitution are amended in the last slice.

## Technical Context

**Language/Version**: TypeScript, Astro 7.4.14 (static output), Node 22.

**Primary Dependencies**: none new. Uses content collections (`astro:content`), `astro:assets` for the optional author photo, the route table in `src/i18n/routes.ts`, and the SEO builders in `src/lib/seo/`.

**Storage**: files only. `src/content/authors/<id>/index.<locale>.md`, `src/content/disciplines/<id>.<locale>.md`, `src/content/docs/contribute.<locale>.md`; post frontmatter gains `author` and `discipline`.

**Testing**: `node --test` for pure rules (`tests/authors.test.ts`, `tests/disciplines.test.ts`, additions to `tests/posts.test.ts`, `tests/seo-*.test.ts`, `tests/routes.test.ts`, `tests/page-types.test.ts`, `tests/i18n.test.ts`); `astro check`; `astro build`; `scripts/check-seo.ts`, `check-links.ts`, `check-contrast.ts`; manual screenshots at 320, 768 and 1280 px in both themes and languages.

**Target Platform**: static site on Vercel; modern browsers; 320 px to desktop; light and dark themes.

**Project Type**: web (single Astro project).

**Performance Goals**: Lighthouse 95+ in all four categories on every new page type; layout shift 0 (author photo has width and height).

**Constraints**: zero page-specific JavaScript (constitution I); rows not cards, no new gloss (IV, `docs/design.md`); no new dependency (V); both languages for every page (II); no invented author fact, link or number (III); existing URLs unchanged (FR-017).

**Scale/Scope**: a handful of authors and disciplines now; the design must work for about 50 authors and 15 disciplines with no pagination and no search. A filter row of more than about 8 disciplines wraps; beyond 15 a later feature adds a picker.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-checked after Phase 1 design.*

| Principle | Result | Notes |
|-----------|--------|-------|
| I. Fast, accessible, zero-JS | Pass | All new pages are static HTML. Filters are links, not a script. Photo uses `astro:assets` (AVIF/WebP, width and height). |
| II. Bilingual from day one | Pass | Every author, discipline and the guide exist in both languages or the build fails. Pages and hreflang follow the "exists only where a published post exists" rule of feature 009. |
| III. Honest content and facts | Pass, with an amendment | Owner facts come only from `src/config/site.ts` and the existing About text. The Organization JSON-LD carries name and URL only. The principle's rationale ("recruiter-facing site") is amended in slice 7 to cover every author's facts. |
| IV. Crafted design | Pass, gated | Each new UI piece gets a short UI brief and a `frontend-design` pass before building, then a `web-design-guidelines` audit. No new gloss. Author photo placeholder is drawn type, not stock art. |
| V. Minimal dependencies | Pass | No new package. |
| Workflow | Pass | Spec, clarify and plan are done. Next: tasks, analyze, implement by slice. Constitution is amended through `/speckit-constitution`, not by hand. |

Post-design re-check: the same results hold. The only change to governance is the planned amendment (version 1.5.0, MINOR: expanded guidance, no principle removed).

## Project Structure

### Documentation (this feature)

```text
specs/011-multi-author/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   ├── content-contract.md
│   ├── routes-and-markup.md
│   └── seo-contract.md
└── tasks.md            # created by /speckit-tasks
```

### Source Code (repository root)

```text
src/
├── content.config.ts            # + authors, disciplines, docs collections; posts get author, discipline
├── content/
│   ├── authors/arsen-saladikhanov/index.{en,uk}.md
│   ├── disciplines/{engineering,design,qa,management,mobile}.{en,uk}.md
│   ├── docs/contribute.{en,uk}.md
│   └── posts/*/index.{en,uk}.mdx   # add author and discipline (three BFF posts)
├── config/site.ts               # + tagline, repoUrl; bio kept for About and the owner profile
├── i18n/{routes,ui}.ts          # + authors, contribute page keys; new strings
├── lib/
│   ├── authors.ts               # NEW pure: id rules, pair checks, index per language
│   ├── disciplines.ts           # NEW pure: id rules, pair checks, index per language
│   ├── posts.ts                 # + author, discipline on Post; validatePosts(entries, refs)
│   ├── posts-data.ts            # + author and discipline static paths, loads refs
│   ├── page-types.ts            # + authors, author, discipline, contribute
│   └── seo/{jsonld,data,feed,card,sitemap}.ts
├── components/
│   ├── Byline.astro, DisciplineFilter.astro, AuthorAvatar.astro   # NEW
│   ├── PostRow.astro, PostPage.astro, SiteNav.astro, SiteFooter.astro   # byline, links, copy
│   └── pages/{AuthorsPage,AuthorPage,DisciplinePage,ContributePage}.astro   # NEW; HomePage, AboutPage copy
└── pages/{authors,disciplines,contribute}/… and uk/ twins   # thin files over the page components
scripts/check-seo.ts             # + author and discipline pages, author credit
tests/                           # see Testing
```

**Structure Decision**: keep the single Astro project and the established pattern: pure rules in `src/lib/*.ts` (testable without Astro), an Astro wrapper in `posts-data.ts` for `getStaticPaths`, shared page components, thin route files per language. Authors and disciplines are content so a contributor adds them by pull request with no code change (spec FR-004, clarified).

## Key decisions

1. **References are plain ids, validated by our own code**, not Astro `reference()`. Reasons: entries are per language but the id is the folder or file stem; our messages can name the post and list valid ids; the rules stay pure and testable. See [research.md](research.md).
2. **Authors: one folder per author, one file per language.** `name`, `role`, and the Markdown body (the bio) are per language; `links`, `email` and `photo` must be equal in both files (checked, like `type` on posts). Photo alt text is per language and required when a photo exists.
3. **Disciplines: one file per language**, frontmatter `label` and `description`. A new discipline is two files and no code.
4. **Page existence follows published posts** per language, the same rule as tags: an author or discipline has a page in a language only when a published post of that language uses it. The owner's author page therefore exists once his posts do. The footer and nav never link to a page that does not exist.
5. **`life` posts** need an author but no discipline, and are left out of discipline pages and counts (`section === 'life'`).
6. **Discipline filter** is a row of links on `/posts/` and `/guides/` that point to discipline pages (all post types of that discipline). The row marks the current page with `aria-current`. Trade-off: from `/guides/` the link also shows notes and stories; a later feature can add a type filter.
7. **No disciplines index page.** The filter row and the home page are the entry points; fewer pages, nothing to keep in sync.
8. **Header nav** becomes Posts, Guides, Life, Authors, About (five pills; checked at 320 px in slice 3). **Footer** keeps the owner's LinkedIn, GitHub and email links (owner decision 2026-12-10), replaces the bio line with the tagline (not on home) and links Tags and Contribute. The language and theme controls are too crowded in the footer: T033 proposes two or three placements (for example compact controls in the header, or one preferences link to a small page) with trade-offs, and the owner chooses before it is built.
9. **Structured data**: `WebSite` gains a `publisher` `Organization` with name and URL only. `BlogPosting.author` is the post's author. Author page: `Person` with provided facts only (no email). The About page keeps its `Person`, given the same `@id` as the owner's author page so the two merge.
10. **Feed and card**: RSS items add `dc:creator`; the share card shows the author name next to date and type, shortened by the existing `fitTitle` rule.
11. **Contributor guide** is a Markdown file per language in a `docs` collection, rendered like a post body (code blocks with copy button for the frontmatter examples). A test checks the guide names every required field.
12. **Repository link** for pull requests: `site.repoUrl`, `null` until the owner confirms it (proposed value `https://github.com/Saladikhanov/notatki`, derived from the given GitHub profile and the repository name in CLAUDE.md). The guide renders the link only when it is set.

## Delivery slices

Each slice ends with: changed files, `astro check`, tests, build, `check-seo`, `check-links`, actual results, gaps against the spec, then stop at the review gate.

1. **Data layer** (FR-001, 003, 004, 014): collections, `authors.ts`, `disciplines.ts`, `posts.ts` changes, the owner's profile (en, uk), five starting disciplines (en, uk labels; Ukrainian pending native review), the three BFF posts get `author` and `discipline: engineering`. Tests.
2. **Bylines and discipline pages** (US1, US3): `Byline`, `DisciplineFilter`, discipline pages, row and post page changes, route and string additions.
3. **Authors** (US2): `AuthorAvatar` (drawn initials tile), authors index, author page, nav item.
4. **SEO, feeds, cards** (US5, FR-010, 011): JSON-LD, RSS, card, sitemap, `page-types.ts`, `check-seo.ts`.
5. **Identity** (US4, FR-008, 009, 012): `site.ts` tagline, home, footer, meta descriptions, About copy and nav label, search of the build for "personal blog".
6. **Contributor guide** (US6, FR-013, 018): collection, page, content in en and uk, links from About and footer, the guide test.
7. **Governance and docs**: amend the constitution (1.5.0) with `/speckit-constitution`, update CLAUDE.md, `docs/design.md` notes if tokens changed, quickstart results.

UI work in slices 2, 3 and 5 starts with a short UI brief and `frontend-design`, and ends with a `web-design-guidelines` audit.

## Risks

- **Language and theme controls**: moving them reopens the 2026-12-09 decision recorded in `docs/design.md`. The chosen place must keep 44 px targets and add no clutter to the header at 320 px.

- **Header nav width**: five pills on a 320 px screen. Mitigation: check in slice 3; fall back to wrapping or moving Life into the footer (owner decision needed before moving anything).
- **Ukrainian copy**: tagline, discipline labels, nav label and the guide are written as drafts and need native review (listed in the quickstart results as an open gap, not claimed as done).
- **Licence wording**: the guide says "CC BY" and points to the owner's wording; the exact version is an owner input (spec Assumptions). Until then the guide shows a marked placeholder sentence the build does not hide, so it cannot ship unnoticed.
- **Pair equality for photos**: comparing the two files' image metadata can be awkward; fallback is to require the photo only in the English file and read it from there (decided during slice 1, recorded in research).

## Complexity Tracking

No constitution violations. The amendment in slice 7 is planned governance work, not a violation.
