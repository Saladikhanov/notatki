# Implementation Plan: Post pipeline

**Branch**: `002-post-pipeline` | **Date**: 2026-12-09 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `/specs/002-post-pipeline/spec.md`

## Summary

Turn a pair of MDX files (English and Ukrainian) into post pages, three list pages (posts, guides, Life) and a code-friendly article. Posts live in a content collection with Zod-checked metadata. A pure module (`src/lib/posts.ts`, no Astro imports) does every rule from the spec: file-name parsing, slug rules, the translation pair check, the draft, type and `life` agreement check, tag normalising, reading time, list filters and neighbours. The build fails with a message that names the file. Code blocks use Shiki with a palette-built theme (light and dark from CSS variables) and small transformers for file names, line highlights and diff markers. One page-scoped script adds the copy control. The post page has a table of contents, heading anchors and previous and next links. The feature ships three true sample posts. Two dev dependencies are needed (see Constitution Check).

## Technical Context

**Language/Version**: TypeScript; Astro 7.4.x; Node.js 22.23.4 or later (as in 001).

**Primary Dependencies**: `astro` (content collections, `astro/loaders`, `astro/zod`, built-in Shiki). New, both on the approved stack list: `@astrojs/mdx` (8.1.6, installed 2026-12-09, brings `@astrojs/markdown-satteri` 0.4.10 as its processor) and `@shikijs/transformers` (4.6.1, approved and installed 2026-12-09). Markdown and MDX render with Sätteri, the Astro 7 default (research R-13); no remark or rehype package is added.

**Storage**: MDX files in `src/content/posts/<slug>/index.<locale>.mdx`, images next to them. No database.

**Testing**: `node:test` for the pure module with fixture entries (every failure case of SC-004). `astro check`, `npm run build`. Browser checks with the chrome-devtools tools: copy control, keyboard, CLS, Lighthouse, screenshots. Contrast through `scripts/check-contrast.ts`, extended for the code theme.

**Target Platform**: Static HTML on Vercel. Evergreen browsers, 320px and wider.

**Project Type**: Static web site (single project).

**Performance Goals**: Lighthouse 95+ (accessibility, best practices, SEO now; performance once 006 measures it). CLS 0. Under 2 KB of added script (SC-007).

**Constraints**: Zero third-party requests. No client JavaScript except the theme scripts from 001 and the copy control. Weights 400, 600, 700. Cyrillic `і ї є ґ` in every font used (already verified in 001). 65ch reading column.

**Scale/Scope**: 3 sample posts now, tens of posts over years. 2 languages, 2 themes. 4 new page types (post, posts list, guides list, Life list), each in 2 languages.

## Constitution Check

*GATE: passes before research and after design. Checked against v1.4.1.*

| Principle or rule | Result | How the plan meets it |
|---|---|---|
| I. Zero JS by default | Pass | Pages are plain HTML. The only script is the copy control (under 2 KB), loaded on post pages only. The table of contents, anchors and neighbours are HTML and CSS. |
| I. AA, focus, keyboard, skip link, reduced motion | Pass | Scrollable code boxes take focus and have a name. Anchors and the copy control have 44px targets and a visible ring. No motion is added. Code theme pairs are checked by script (SC-008). |
| I. Images AVIF or WebP with size | Pass | Photos go through Astro's image pipeline; the build fails on a missing alt text. See R-1 in research for the open detail. |
| II. Bilingual | Pass | The build fails when a published post lacks a language (FR-004). All new labels exist in both languages in `ui.ts`. Ukrainian copy is marked for native review. |
| III. Honest content | Pass | Sample posts use only the project record. No tracker, no third-party player, no analytics. |
| IV. Crafted design | Pass | UI brief below. Review gate is a task. Rows, not cards (FR-009). |
| V. Minimal dependencies | Pass (approved 2026-12-09) | `@astrojs/mdx` is the "MDX" on the approved stack. `@shikijs/transformers` is Shiki's official transformer package; `CLAUDE.md` says "Shiki with transformers (line highlights, diffs, filename tabs)". The owner confirmed it and it was installed on 2026-12-09 (decision D-1, pinned to 4.6.1, the Shiki version Astro uses). Without it, three small transformers would be written by hand and import a Shiki type from a transitive dependency. |
| Writing standard | Pass | Short, active sentences in all docs. |
| Conventional Commits | Pass | One commit per slice. |

Re-check after design (Phase 1): still passes, with the one confirmation above.

## Key decisions

Details and alternatives are in [research.md](research.md).

1. **One collection, directory per post.** `posts` collection, glob loader over `src/content/posts/**/*.{md,mdx}`. A post is `<slug>/index.<locale>.mdx`. Images and the two language files share the folder, so a post moves as one unit. The language comes from the file name (FR-002).
2. **One pure rules module.** `src/lib/posts.ts` takes plain entry objects, as `src/lib/about.ts` does. Tests run without Astro. A small wrapper `src/lib/posts-data.ts` calls `getCollection`, validates once per build and returns typed, sorted posts.
3. **Routes.** `src/pages/posts/[slug].astro` and `src/pages/uk/posts/[slug].astro` share one `PostPage.astro`. Lists: `posts`, `guides` and `life` in both languages, sharing one `PostList.astro`. The route table gains the keys `life` and `post`. Alternate-language links for a post use a path override, so the existing "not translated yet" state works (FR-020).
4. **Code blocks.** Shiki configured in `astro.config.mjs` with two themes built from the site tokens (light, dark), `defaultColor: false`, and CSS that picks the variables from `[data-theme]` and `prefers-color-scheme` (the same rule as the page theme). Transformers: notation highlight and diff (`[!code highlight]`, `[!code ++]`, `[!code --]`), meta line highlight (`{1,3}`), plus one small own transformer that reads `title="file.ts"` from the fence and sets the accessible name. Diff markers carry a `+` or `-` glyph from CSS, so colour is not the only cue (FR-014).
5. **Copy control.** One page-scoped script finds `pre` blocks, adds a `<button>` and a shared `role="status"` region, copies `textContent` of the code, and announces "Copied". With no script, no button shows (FR-015).
6. **Headings.** Astro's own heading ids (github-slugger) keep Cyrillic and add `-1` to duplicates, which matches FR-017. A mapped `h2` and `h3` component adds the anchor link. The table of contents is built from `render().headings` (depth 2 and 3), shown at two or more headings.
7. **Layout.** The post page uses the `wide` option of `Base`. A 65ch article column and a 16rem aside for the table of contents on wide screens. On narrow screens the list comes first, as plain HTML.
8. **Navigation.** A Life pill joins the nav after Guides, giving Posts, Guides, Life, About. Home and Tags are not in the nav (decided 2026-12-09). The row stays on one full-width line on phones in both languages and wraps at 320px or 200% text, never scrolling (FR-029).
9. **Reading time.** Words counted as runs of letters and digits in the body, at 200 words per minute for both languages, rounded up, minimum 1. The rate lives in one constant.
10. **Tags.** Normalised in one function: trim, lowercase, spaces to hyphens, no duplicates. `life` is reserved.
11. **Drafts.** One flag decides: drafts show in `astro dev` only. The pure module takes the flag as an argument, so tests cover both.
12. **Sample posts.** One note, one guide, one story, each in two languages, from the project record. They are plain `.mdx` files. No sample Life post (FR-031).

## UI brief (frontend-design)

Subject and job: a developer reads an article and finds more of them. The page must feel like a document in an Aqua window, not a card gallery.

- **List row.** Title as a link (semibold, 20px), summary below (regular, muted only on white), one metadata line in JetBrains Mono: `date · type · N min`. A hairline between rows. No cards, no thumbnails, no hover movement. Hover is a flat tint. Focus is the 3px ring.
- **Post header.** H1, summary as the lead, metadata line (date, "Updated" date when present, type, reading time), tags as plain text in mono.
- **Article.** Open Sans 17px, line height 1.6, 65ch. H2 and H3 with a hairline above H2. Anchor link appears at the heading start as a quiet `#` that shows on hover and focus, and is always focusable. Inline code in mono with a flat tint.
- **Code block.** Flat panel on the surface colour with a hairline border. File-name tab above it in mono. The copy button sits at the top right of the block, 44px target, text label "Copy" / "Скопіювати" (no icon only). Line highlight is a flat tint plus a 3px left bar. Added and removed lines show `+` and `-` in a gutter. The box scrolls sideways inside itself.
- **Table of contents.** A plain list titled "On this page". Sticky below the title bar at 1100px and wider. The current section is not tracked (no script).
- **Previous and next.** Two rows at the end: "Previous" and "Next" labels in mono, title as the link.
- **Empty state.** One written sentence in the list's own voice, in the 65ch column.
- **States.** Link, hover (flat tint), focus (ring), visited is not styled apart from the base. Dark theme uses the same tokens.
- **Rejected.** Cards, tag pills with colour, reading progress bar, floating share bar, animated copy icon. They add noise or break the Craft rules.

## Project Structure

### Documentation (this feature)

```text
specs/002-post-pipeline/
├── plan.md              # This file
├── research.md          # Phase 0 output
├── data-model.md        # Phase 1 output
├── quickstart.md        # Phase 1 output
├── contracts/
│   ├── content-contract.md
│   └── routes-and-markup.md
├── checklists/
└── tasks.md             # Next step: /speckit-tasks
```

### Source Code (repository root)

```text
src/
├── content/posts/<slug>/index.<en|uk>.mdx   # the three sample posts
├── content.config.ts                        # adds the `posts` collection
├── lib/
│   ├── posts.ts                             # pure rules (tested)
│   └── posts-data.ts                        # getCollection + validate + sort (Astro side)
├── components/
│   ├── PostPage.astro                       # header, article, TOC, neighbours
│   ├── PostList.astro                       # rows or the empty message
│   ├── PostRow.astro
│   ├── PostToc.astro
│   ├── PostNav.astro                        # previous and next
│   └── mdx/Heading.astro                    # h2 and h3 with an anchor link
├── scripts/copy-code.ts                     # page-scoped copy control (under 2 KB)
├── config/shiki/                            # light and dark theme JSON built from tokens
│   └── transformers.ts                      # own filename transformer
├── pages/
│   ├── posts/[slug].astro                   # and uk/posts/[slug].astro
│   ├── posts/index.astro, guides/index.astro, life/index.astro   # and uk/ twins
├── styles/post.css                          # article, code block, TOC, rows
└── i18n/ (routes.ts, ui.ts, utils.ts)       # new keys, path override for the switcher
tests/posts.test.ts                          # pure module, every failure case
scripts/check-contrast.ts                    # extended for the code theme
```

**Structure Decision**: single project, as in 001 and 007. All rules in a pure module, all markup in components, one small script.

## Complexity Tracking

No constitution violation. One approval request: `@shikijs/transformers` (decision D-1).
