# Research: Post topics (012)

All decisions below resolve the open points of the spec. Astro behaviour was checked against the current docs through the `astro-docs` MCP server (2026-12-18).

## R1. Rename disciplines to topics in code and content

- **Decision**: Replace the discipline concept everywhere. The collection `disciplines` becomes `topics` (`src/content/topics/<id>.<locale>.md`). `src/lib/disciplines.ts` becomes `src/lib/topics.ts`. `DisciplineFilter.astro` becomes `TopicFilter.astro`, `DisciplinePage.astro` becomes `TopicPage.astro`, and the page type `discipline` becomes `topic`. The post field `discipline` (one string) becomes `topics` (an array).
- **Rationale**: The spec (FR-001) removes disciplines. Two names for one concept would confuse authors and reviewers.
- **Alternatives considered**: Keep the internal name `discipline` and change only labels. Rejected: the code would say one thing and the site another.

## R2. A post with several topics

- **Decision**: `topics` is an array of 1 to 3 topic ids, unique, all defined. It is optional only for a post tagged `life`. The English and Ukrainian files must list the same ids in the same order. A topic page lists every published post whose `topics` contains the id. The post counts once per topic. The first topic in the list is the post's main topic (used where one section is needed, see R5).
- **Rationale**: Matches FR-003 to FR-005. The order rule keeps the post page and structured data the same in both languages.
- **Alternatives considered**: A main topic plus secondary topics as two fields. Rejected: more for authors to learn, same result.

## R3. Redirects for the former discipline addresses

- **Decision**: Use the Astro `redirects` config with four static entries:
  - `/disciplines/engineering/` → `/posts/`
  - `/uk/disciplines/engineering/` → `/uk/posts/`
  - `/disciplines/qa/` → `/topics/qa/`
  - `/uk/disciplines/qa/` → `/uk/topics/qa/`

  The site has no adapter, so Astro writes an HTML page per entry with an immediate meta refresh (the docs: "For statically-generated sites with no adapter installed, this will produce a client redirect using a `<meta http-equiv="refresh">` tag and does not support status codes").
- **Rationale**: Only these four addresses ever existed: a discipline page was built only for a discipline with a published post, and only Engineering and QA had posts. The Astro config needs no new dependency, works on any host and can be checked in `dist/` by a script.
- **Alternatives considered**:
  - A `vercel.json` with `redirects` (a real 308 from the host). Rejected for now: it adds host configuration that the owner must approve, and it cannot be checked in a local build. It can be added later in addition, if search traffic to the old addresses matters.
  - A dynamic `/disciplines/[id]` redirect. Rejected: `engineering` maps to a list page, not to a topic, so a single pattern does not fit.
  - Keep `/disciplines/` as the address (owner rejected in the spec).
- **API check (T001, 2026-12-18, `astro-docs`)**: unchanged. Static builds without an adapter write a meta-refresh HTML page per redirect, with no status code. Astro 7.4 also has `experimental.redirectPage` (a custom `src/pages/3xx.astro`, for example to add `noindex`). It is experimental, so it is not used without owner approval (T031). The `glob` loader, `generateId` and `z.array` work as in `research.md`; Zod is version 4 through `astro/zod`.

## R4. The SEO check and redirect pages

- **Decision**: `scripts/check-seo.ts` recognises a redirect page by its meta refresh. It checks that the target exists in `dist/` and that the page asks robots not to index it. It skips the normal page rules (title, hreflang, Open Graph) for those pages. It fails when the sitemap lists a `/disciplines/` address.
- **Rationale**: Without this, the four redirect pages fail the existing rules, and FR-013 requires the check to cover the change.
- **Alternatives considered**: Exclude the paths by a fixed list. Rejected: a new redirect would need a script change.

## R5. Topics in structured data

- **Decision**: `BlogPosting` gets `articleSection` with the topic labels in the post's language, in the post's order (schema.org allows text or a list of text). `keywords` stays as it is today.
- **Rationale**: FR-009. `articleSection` is the schema.org property for the section a post belongs to.
- **Alternatives considered**: `about` with `Thing` objects. Rejected: more markup with no gain for a blog.

## R6. Topic labels and descriptions

- **Decision**: Starting topics, with labels (en / uk). The owner validates the Ukrainian before release.

  | id | English | Ukrainian |
  |---|---|---|
  | `frontend` | Frontend | Фронтенд |
  | `backend` | Backend | Бекенд |
  | `architecture` | Architecture | Архітектура |
  | `ai` | AI | AI |
  | `qa` | QA | QA |
  | `design` | Design | Дизайн |
  | `management` | Management | Менеджмент |
  | `mobile` | Mobile | Мобільна розробка |

  Descriptions (up to 160 characters) are written in slice 1 and shown on topic pages and in meta descriptions.
- **Rationale**: Ukrainian engineers say "AI" and "QA" in English; "ШІ" is used in general press, not in engineering writing.
- **Alternatives considered**: «ШІ» for AI. Kept as an option for the owner's review.

## R7. Interface text

- **Decision**: The row's accessible name and the home heading change from "Disciplines" / «Напрями» to "Topics" / «Теми». The home lead changes from "Pick a discipline, meet the authors or read the latest posts." to "Pick a topic, meet the authors or read the latest posts." (uk: «Оберіть тему, познайомтеся з авторами або читайте нові дописи.»; the exact current Ukrainian line is updated in place). The post page shows its topic links in the place of the single discipline link, separated by " · ".
- **Rationale**: FR-007, FR-008. Keeps the approved UI brief of the row; only the words change.

## R8. Slices

- **Decision**: Three slices, each ending with a green `npm run verify`:
  1. **Topics live (US1, US2, US3 data)**: collection, schema, validation, `src/lib/topics.ts`, migration of the eight posts, topic files, filter row, topic pages, post page links, home row, unit tests. The old discipline pages are removed in the same slice so the build never has both.
  2. **Addresses and SEO (US4, FR-009, FR-013)**: redirects, sitemap, `articleSection`, page types, `check-seo.ts` rules, tests.
  3. **Docs and governance (FR-012)**: contributor guide (en, uk), `write-post` and `review-post` skills, and `CLAUDE.md`.

  The constitution amendment through `/speckit-constitution` (MINOR: the Engineering Standards name `topics` in place of `discipline`) runs first, before slice 1, so that no committed code contradicts the constitution (analysis finding C1).
- **Rationale**: Slice 1 is the visible value. Slice 2 is safe only after the new pages exist. Slice 3 changes words, not behaviour.
