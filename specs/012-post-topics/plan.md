# Implementation Plan: Post topics

**Branch**: `feat/012-post-topics` | **Date**: 2026-12-18 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `specs/012-post-topics/spec.md`

## Summary

Replace disciplines (one per post, role-based) with topics (one to three per post, subject-based). Topics are content, like disciplines today. The filter row, the topic pages and the post page use topics. The four former discipline addresses forward to the new pages. Structured data names the topics. The work ships in three slices (research R8).

## Technical Context

**Language/Version**: TypeScript, Astro 7.4.14 (static output, no adapter)

**Primary Dependencies**: Astro, Zod content collections, MDX. No new dependency.

**Storage**: Content files in `src/content/` (posts, authors, topics)

**Testing**: `node --test` unit tests in `tests/`, `astro check`, and the build check scripts (`check-seo.ts`, `check-links.ts`, `check-contrast.ts`, `check-fonts.ts`), all through `npm run verify`

**Target Platform**: Static site on Vercel; any modern browser

**Project Type**: Static website (single project)

**Performance Goals**: Lighthouse 95+ on list, topic and post pages; no layout shift

**Constraints**: Zero client JavaScript for this feature; bilingual; filter row UI brief from feature 011 unchanged

**Scale/Scope**: 8 topics defined, 6 live; 8 posts migrated; 12 topic pages (6 per language); 4 redirect pages

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principle | Check | Result |
|---|---|---|
| I. Fast, accessible, zero-JS | Topic row and pages are links, no script. The row keeps 44px targets, focus ring and `aria-current`. Redirect pages are static. | Pass |
| II. Bilingual | Every topic needs `en` and `uk` files; topic pages have canonical and hreflang (only when both exist); posts list the same topics in both languages. | Pass |
| III. Honest content | No new facts about authors. Topics describe subjects. Ukrainian labels go to the owner for validation. | Pass |
| IV. Crafted design | Reuses the approved filter row and the post meta line; no new visual pattern. | Pass |
| V. Minimal dependencies | No adapter, no package. Redirects use the Astro config (checked in the `astro-docs` MCP server). | Pass |
| Engineering Standards | They name `discipline` in post frontmatter. This feature replaces it with `topics`. | Needs an amendment: MINOR, through `/speckit-constitution`, as task T003 in Phase 1, before any code change. |
| Workflow | Spec approved with clarifications; plan here; tasks and analyze follow. Three small slices, each ending with `npm run verify`. | Pass |

Re-check after Phase 1 design: no change. The design adds no script, no dependency and no new visual pattern.

## Project Structure

### Documentation (this feature)

```text
specs/012-post-topics/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   └── addresses-and-frontmatter.md
├── checklists/
│   └── requirements.md
└── tasks.md             # next: /speckit-tasks
```

### Source Code (repository root)

```text
src/
├── content.config.ts                # posts: topics[] in place of discipline; topics collection in place of disciplines
├── content/
│   ├── topics/                      # new: <id>.en.md, <id>.uk.md (8 topics)
│   ├── disciplines/                 # removed
│   ├── posts/*/index.{en,uk}.mdx    # 8 posts: discipline → topics
│   └── docs/contribute.{en,uk}.md   # slice 3
├── lib/
│   ├── topics.ts                    # replaces disciplines.ts: validate, path, index (multi-valued), attach labels
│   ├── posts.ts                     # topics rules: 1–3, defined, unique, same in en and uk
│   ├── posts-data.ts                # liveTopics, topicStaticPaths
│   ├── page-types.ts                # 'discipline' → 'topic', folder 'topics'
│   └── seo/data.ts                  # BlogPosting articleSection
├── components/
│   ├── TopicFilter.astro            # replaces DisciplineFilter.astro (same UI brief)
│   ├── PostPage.astro               # topic links in the meta line
│   └── pages/{TopicPage,HomePage,ListPage}.astro
├── pages/
│   ├── topics/[id].astro            # replaces disciplines/[id].astro
│   ├── uk/topics/[id].astro
│   └── sitemap.xml.ts               # topic entries
├── i18n/ui.ts                       # "Topics" / «Теми», home lead
└── styles/post.css                  # rename the filter comment only, if no style change
astro.config.mjs                     # redirects: 4 entries
scripts/check-seo.ts                 # redirect pages, topic pages, articleSection, no /disciplines/ in sitemap
tests/                               # topics.test.ts (from disciplines.test.ts), posts, page-types, authors, tags, contribute-guide
.claude/skills/{write-post,review-post}/SKILL.md   # slice 3
CLAUDE.md                                          # slice 3
.specify/memory/constitution.md                    # Phase 1 (T003), before any code
```

**Structure Decision**: Single static Astro project. The change is a rename plus a one-to-many relation; it follows the files that feature 011 added for disciplines.

## Slices

1. **Topics live**: content, schema, validation, migration, `lib/topics.ts`, row, topic pages, post page, home, unit tests. Old discipline pages and files removed. Gate: `npm run verify` green, quickstart steps 1, 2, 3 and 5.
2. **Addresses and SEO**: redirects, sitemap, `articleSection`, page types, `check-seo.ts`. Gate: `npm run verify` green, quickstart steps 4 and 7.
3. **Docs and governance**: contributor guide, skills, `CLAUDE.md`. The constitution amendment runs first, in Phase 1, before any code (analysis finding C1). Gate: `npm run verify` green, quickstart step 6, `web-design-guidelines` audit and Lighthouse (quickstart step 8), owner review of the Ukrainian labels.

## Complexity Tracking

No violations. The constitution amendment (T003, Phase 1) is a planned update of the Engineering Standards, done before any code, not a justified exception.
