# Feature Specification: Post topics

**Feature Branch**: `feat/012-post-topics`

**Created**: 2026-12-18

**Status**: Draft

**Input**: User description: "Topics: browse posts by topic, with several topics per post. Problem: a visitor wants to read only AI posts or only frontend posts, but the list filter shows role-based disciplines (today only "All · Engineering · QA"), and a post can have only one discipline. AI posts sit under QA, and frontend posts are mixed with backend architecture under Engineering. Tags exist but are fine-grained and live on a separate page, so they do not help browsing. Goal: a post can belong to several topics (for example AI and QA), the filter row above post lists and on the home page shows topics a visitor thinks in (for example Frontend, Backend and architecture, AI, QA, Design, Management, Mobile), each topic has its own page in en and uk, and a post appears under every topic it has. Topics stay content (an open list of file pairs, both languages required), like disciplines today. Keep zero JS, the existing UI brief of the filter row, SEO (canonical, hreflang, sitemap, JSON-LD) and the check scripts. Existing posts must be migrated: frontend posts (business logic outside React components, server state vs client state, atomic design system) to Frontend; BFF series to Backend and architecture; AI posts (choosing an AI model, beyond shift-left) to AI and QA. Decide in the spec whether "topics" replace "disciplines" or extend them, and what happens to the existing /disciplines/ URLs."

## Clarifications

### Session 2026-12-18

- Q: Do topics replace disciplines, or do both exist side by side? → A: Topics replace disciplines. One concept for readers and authors.
- Q: Which address do topic pages use, and how do old discipline links map? → A: `/topics/<id>/` (and `/uk/topics/<id>/`); former discipline addresses redirect permanently.
- Q: Is "Backend and architecture" one topic, and where does `engineering` go? → A: No. Engineering is broader than backend, and architecture is not only backend. Backend and Architecture are separate topics, and a post can have both. There is no catch-all Engineering topic. The former `engineering` address redirects to the post list; `qa`, `design`, `management` and `mobile` redirect to the topic with the same id.

## Context

Feature 011 made disciplines a role area (who builds) and kept tags as fine-grained topics, and decided that the two are not merged. With eight posts live, the filter row shows "All · Engineering · QA". It does not answer the question a visitor asks: "show me the AI posts" or "show me the frontend posts". AI posts are filed under QA, and three frontend posts share Engineering with the backend BFF series. This feature revisits the 011 decision (owner request, 2026-12-18): posts are browsed by topics a visitor thinks in, and a post can have more than one.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Browse by topic (Priority: P1)

A visitor opens the post list and wants only AI posts. The row above the list shows the topics that have posts, for example "All · Architecture · Frontend · Backend · AI · QA". One click on "AI" opens the AI topic page, which lists every AI post, including a post that is also in QA.

**Why this priority**: This is the problem the feature exists to solve. Without it, a visitor cannot find posts by subject.

**Independent Test**: With the migrated posts, open `/posts/`, click each topic, and check that each topic page lists exactly the posts that have that topic, in both languages, newest first.

**Acceptance Scenarios**:

1. **Given** published posts with topics, **When** a visitor opens `/posts/`, **Then** the topic row lists "All" and each topic that has at least one published post in that language, ordered by post count (most first).
2. **Given** a post with the topics AI and QA, **When** the visitor opens the AI page and then the QA page, **Then** the post appears on both.
3. **Given** a topic page, **When** it is read by assistive technology, **Then** the current topic in the row is marked as the current page.
4. **Given** a topic with no published post in a language, **When** the site is built, **Then** that topic has no page and no link in that language.

---

### User Story 2 - See a post's topics and move to related posts (Priority: P2)

A reader finishes a post and wants more on the same subject. The post page shows all of its topics as links, next to the author. Each link opens that topic's page.

**Why this priority**: It turns one read into several, but the list filter (story 1) already makes topics reachable.

**Independent Test**: Open a post with two topics; check that both topic links are shown and lead to the right topic pages in the same language.

**Acceptance Scenarios**:

1. **Given** a post with two topics, **When** the post page opens, **Then** both topics are shown as links, in the order the post lists them.
2. **Given** the home page, **When** it opens, **Then** its topic row links to the topic pages, without an "All" item.

---

### User Story 3 - Authors tag a post with its topics (Priority: P2)

An author adds a post and names one or more topics from the open list. A new topic is added as content (a label and a description in both languages) with no code change. The contributor guide and the `write-post` skill explain topics.

**Why this priority**: The list must stay open and safe for guest authors, but it serves story 1.

**Independent Test**: Add a topic file pair and a draft post that uses it; build; check the topic page appears. Then use an undefined topic and check the build fails with a clear message.

**Acceptance Scenarios**:

1. **Given** a post that names a topic that is not defined, **When** the site is built, **Then** the build fails and names the post, the unknown topic and the defined topics.
2. **Given** a post with no topic (and not a `life` post), **When** the site is built, **Then** the build fails and names the post.
3. **Given** a post whose English and Ukrainian files list different topics, **When** the site is built, **Then** the build fails and names both files.
4. **Given** a new topic with a label and description in both languages, **When** a post uses it, **Then** its page, row link, sitemap entry and count appear with no code change.

---

### User Story 4 - Old links keep working (Priority: P3)

Someone follows an old link to a discipline page, for example from a share or a search result. They land on the matching topic page, not on a 404.

**Why this priority**: The site is small and young, so few old links exist, but a 404 from a shared link breaks trust.

**Independent Test**: Request each former discipline address in both languages and check it leads to the right topic page or to the post list.

**Acceptance Scenarios**:

1. **Given** a former discipline address, **When** it is requested, **Then** the visitor lands on the matching topic page, or on the post list when no topic matches.
2. **Given** the sitemap, **When** it is read, **Then** it lists topic pages and no former discipline addresses.

---

### Edge Cases

- A post lists the same topic twice: the build fails and names the post.
- A post lists more topics than the limit: the build fails and names the post and the limit.
- A topic is defined but no post uses it yet: it has no page, no link and no sitemap entry, and the build does not fail.
- A topic's label changes in one language only: the address uses the stable English id, so only the label changes.
- A topic has posts in English but not in Ukrainian: the topic page exists in English only; hreflang is present only when both pages exist.
- A `life` post: it needs no topic and stays outside topic pages and counts, as disciplines work today.
- A draft post: it is not counted and does not make a topic page appear.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Topics MUST replace disciplines as the way posts are grouped and filtered. Disciplines, their pages and the post field that names one MUST be removed; no post keeps a discipline.
- **FR-002**: The site MUST store topics as content, each with a stable id and a label and a short description in both languages, so a new topic is added without changing code. The build MUST fail on a topic that misses a label or a description in either language.
- **FR-003**: Every post except a `life` post MUST name at least one and at most three topics, all defined, with no repeats. A post that still has the former `discipline` field MUST fail the build with a message that says to use `topics`. The build MUST fail otherwise and name the post and the cause.
- **FR-004**: The English and Ukrainian files of a post MUST list the same topics in the same order; the build MUST fail otherwise and name both files.
- **FR-005**: A post MUST appear on the page of every topic it names, and MUST be counted once in each of those topics.
- **FR-006**: The site MUST provide one page per topic per language, listing its published posts newest first. A topic page MUST exist in a language only when that language has at least one published post with the topic; its row link and sitemap entry MUST follow the same rule.
- **FR-007**: The topic row MUST appear above `/posts/` and `/guides/` (with "All") and on the home page (without "All"), keep the existing UI brief of the filter row (flat text links, current item marked, 44px targets, wraps on narrow screens) and work with no client-side script.
- **FR-008**: A post page MUST show all of the post's topics as links to the topic pages in the same language, in the order the post lists them.
- **FR-009**: Each topic page MUST have a title, a description, a canonical address, hreflang only when both languages exist, Open Graph tags and a sitemap entry. A post's structured data MUST name all of its topics as its sections.
- **FR-010**: Topic pages MUST use the addresses `/topics/<id>/` and `/uk/topics/<id>/`, with no topics index page in this feature. Each discipline address that existed before this feature MUST redirect: `/disciplines/engineering/` and `/uk/disciplines/engineering/` to the post list of that language, because no single topic replaces them; `/disciplines/qa/` and `/uk/disciplines/qa/` to the QA topic page of that language. Design, management and mobile never had a page (a discipline page existed only with a published post), so they need no redirect. The redirect is a static forwarding page that sends the browser on at once and tells search engines not to index it (research decision R3).
- **FR-011**: The existing posts MUST be migrated before release, with these topics. No published post is left without a topic.

  | Post | Topics |
  |---|---|
  | BFF: one call per screen | Architecture, Backend |
  | BFF: hide the token | Architecture, Backend |
  | BFF: calls inside the pod | Architecture, Backend |
  | Business logic outside React components | Frontend, Architecture |
  | Server state vs client state | Frontend |
  | Atomic design system | Frontend, Architecture, Design |
  | Choosing an AI model | AI, QA |
  | Beyond shift left: agent-ready architecture | AI, QA |
- **FR-012**: The contributor guide (en and uk), the `write-post` skill and the `review-post` skill MUST describe topics in place of disciplines, including how to add a new topic.
- **FR-013**: The SEO check script MUST cover topic pages and the topics in structured data, and MUST fail on a former discipline address in the sitemap.

### Key Entities

- **Topic**: a content entry with a stable id, and a label and a short description per language. The list is open. A topic relates to many posts. Starting topics: Frontend, Backend, Architecture, AI, QA, Design, Management, Mobile. There is no catch-all Engineering topic: nearly every post would have it, so it would not help a visitor filter.
- **Post**: existing entity; now has one to three topics in place of one discipline. Tags stay as they are (free, fine-grained).
- **Former discipline address**: an address that existed before this feature and now redirects.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: From `/posts/`, a visitor reaches the list of all AI posts, or all frontend posts, in one click, in both languages.
- **SC-002**: A post with two topics appears on both topic pages in 100% of builds.
- **SC-003**: A build with an unknown topic, a post with no topic, a repeated topic, more than three topics, topics that differ between languages or a leftover `discipline` field fails 100% of the time, with a message that names the post and the cause.
- **SC-004**: Each of the four former discipline addresses forwards the visitor to the right page at once, and none returns a 404.
- **SC-005**: Pages still ship zero client-side script for this feature, and Lighthouse scores for the list, topic and post pages stay at 95 or above.
- **SC-006**: A contributor adds a new topic by adding two content files only, with no code change, and its page appears on the next build.

## Assumptions

- Topics are coarse ("AI", "Frontend"); tags stay fine-grained ("react", "tanstack-query"). The two are not merged; tags keep their own pages.
- The limit of three topics per post keeps each topic page meaningful; it can be raised later by changing one rule.
- Starting topic labels in Ukrainian are proposed in the plan and validated by the owner.
- Topics that no post uses yet (Management, Mobile) are defined so that the first post in them needs no new files; they stay hidden until a post uses them.
- The `life` section keeps its current rules (no topic needed), as with disciplines.
- Redirects are static forwarding pages built by the site (research R3). A host redirect with an HTTP status may be added later, with owner approval.
- The 011 decision "disciplines describe a role area, tags describe a topic; the two are not merged" is replaced by this feature; CLAUDE.md and the constitution are updated where they mention disciplines.
