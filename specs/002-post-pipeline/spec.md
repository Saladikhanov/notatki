# Feature Specification: Post pipeline

**Feature Branch**: `002-post-pipeline`

**Created**: 2026-12-07

**Status**: Implemented (review gate pending)

**Input**: User description: "002 post pipeline"

Scope: the path from a written post to a published page. A post is a file with checked metadata. The site turns it into a post page, a list entry and a code-friendly article in English and Ukrainian. This feature also ships three true sample posts. It adds a Life section (`/life/`) for non-work posts such as motorbikes, iPods, jailbreaking and music. It does not build the home page, tag pages, search, comments, feeds, social images or deployment (features 003 to 006).

## Clarifications

### Session 2026-12-07

- Q: Should 002 include a browser editor for posts, or only posts stored as files in the repo? → A: Files in the repo only. A new post is a committed file, and the site rebuilds on push. A browser editing flow is a later decision and adds no work here.
- Q: What should the three sample posts be? → A: True posts about this site (a note, a guide and a story) in both languages. Every claim comes from the project record. They appear in the lists, and the owner edits or replaces them.
- Q: Should hobby and life posts (motorbikes, iPods, jailbreaking, music, with photos or video) get their own place? → A: Yes. They get a Life section at `/life/`. Photos are supported. Video is out of scope, and the site never embeds third-party video, so the "0 trackers" claim stays true.
- Q: When the English and Ukrainian files of one post disagree on draft, type or the `life` tag, what should happen? → A: The build fails. Draft, type and the `life` tag must match in both files. Date, tags and `featured` may differ.
- Q: How should the anchor link of a Ukrainian heading look? → A: It keeps the heading's own letters, including Cyrillic, in lowercase with hyphens. No transliteration.
- Q: What is the longest summary a post may have? → A: 200 characters. An empty summary or one over 200 characters fails the build.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Read a post (Priority: P1)

A visitor opens a post in English or Ukrainian. They see the title, a short summary, the date, the tags, the type and the reading time, then the article. The article reads well in the 65ch column, in both themes.

**Why this priority**: A post page is the main product of the blog. Nothing else has value without it.

**Independent Test**: Open one sample post in each language at 375, 768 and 1280px. The header facts, the article and the footer show, with no horizontal scroll.

**Acceptance Scenarios**:

1. **Given** a published post, **When** a visitor opens its page, **Then** the page shows the title as the only H1, the summary, the date, the tags, the type and the reading time before the article body.
2. **Given** a post that was updated after publishing, **When** the page shows, **Then** it shows both the publish date and the update date.
3. **Given** a post page in one language, **When** the visitor uses the language switcher, **Then** they land on the same post in the other language.
4. **Given** a post page, **When** it loads, **Then** it has a localized title, a description, a canonical URL and links to both language versions.
5. **Given** the dark theme, **When** a post page loads, **Then** text, links and code meet the contrast rules and no wrong-theme flash occurs.

---

### User Story 2 - Browse posts and guides (Priority: P1)

A visitor opens the posts list and sees every published post as a row, newest first. Each row shows the title, the summary, the date, the type and the reading time. The guides list shows only guides.

**Why this priority**: Visitors and recruiters find posts through the lists. The lists also prove the pipeline end to end.

**Independent Test**: Open `/posts/` and `/guides/` in both languages. The lists show the right posts in the right order, and an empty list shows a written message.

**Acceptance Scenarios**:

1. **Given** several published posts, **When** a visitor opens the posts list, **Then** the posts appear as rows, newest first, each linking to its page.
2. **Given** posts of different types, **When** a visitor opens the guides list, **Then** only posts of type guide appear.
3. **Given** a draft post, **When** the production site builds, **Then** the draft appears in no list and has no page.
4. **Given** a list with no matching posts, **When** it renders, **Then** a written, themed empty message shows instead of a blank area.
5. **Given** the Ukrainian lists, **When** they render, **Then** they show only Ukrainian posts, with Ukrainian labels and dates.

---

### User Story 3 - Publish with safe rules (Priority: P1)

The author adds a post as one file per language. The site checks the metadata and the language pairing. A bad file stops the build with a clear message. A good file appears after one rebuild, with no other file edited.

**Why this priority**: The constitution requires a post to exist in both languages before it is published. The pipeline must enforce this, or the rule only lives in memory.

**Independent Test**: Add a post in English only, with draft off. The build fails and names the missing Ukrainian file. Add the Ukrainian file. The build passes and the post appears in both languages.

**Acceptance Scenarios**:

1. **Given** a post file with a missing or invalid field, **When** the site builds, **Then** the build fails and names the file and the field.
2. **Given** a published post that exists in one language only, **When** the site builds, **Then** the build fails and names the missing language.
3. **Given** a draft post in one language only, **When** the site builds, **Then** the build passes and the draft is hidden in production.
4. **Given** two posts with the same slug in the same language, **When** the site builds, **Then** the build fails and names both files.
5. **Given** a valid pair of files, **When** the author rebuilds, **Then** the post appears in both lists and on both pages with no other edit.
6. **Given** a pair whose files differ in draft, type or the `life` tag, **When** the site builds, **Then** the build fails and names both files and the field that differs.

---

### User Story 4 - Read and copy code (Priority: P2)

A visitor reads code in a post. The code is highlighted in the site palette in both themes. The author can show a file name, highlight lines and show added and removed lines. The visitor copies a block with one control, by pointer or keyboard.

**Why this priority**: The blog is a developer blog. Good code blocks are a core part of its craft. The posts still work without them.

**Independent Test**: Open the sample guide. Each code block shows a file name where set, highlighted lines and a working copy control. Keyboard users can scroll a long block.

**Acceptance Scenarios**:

1. **Given** a fenced code block with a language, **When** the page renders, **Then** the code shows syntax colours that pass contrast in both themes.
2. **Given** a block with a file name, **When** it renders, **Then** the name shows in a tab above the code.
3. **Given** a block with marked lines or diff markers, **When** it renders, **Then** those lines show as highlighted, added or removed, and the meaning is not carried by colour alone.
4. **Given** any code block, **When** the visitor activates the copy control, **Then** the exact code text goes to the clipboard and a short confirmation shows and is announced.
5. **Given** a block wider than the column, **When** it renders, **Then** it scrolls inside its own box, can take keyboard focus, and the page does not scroll sideways.
6. **Given** JavaScript is off, **When** a post renders, **Then** the code stays readable and selectable, and the copy control is absent.

---

### User Story 5 - Move through a long post (Priority: P3)

A visitor reads a long post. They see a table of contents that follows them on wide screens, heading links they can share, and links to the previous and next posts.

**Why this priority**: These aids improve long reads but do not block reading.

**Independent Test**: Open a post with several headings on a wide screen and a phone. The table of contents lists the headings and the links work. The previous and next links go to neighbours.

**Acceptance Scenarios**:

1. **Given** a post with two or more headings, **When** it renders on a wide screen, **Then** a table of contents stays in view while the visitor scrolls.
2. **Given** the same post on a narrow screen, **When** it renders, **Then** the table of contents shows as a plain list before the article and takes no fixed space.
3. **Given** a post with fewer than two headings, **When** it renders, **Then** no table of contents shows.
4. **Given** any heading in a post, **When** the visitor follows its link, **Then** the page scrolls to that heading and the heading is not hidden by other page parts.
5. **Given** several published posts in one language, **When** a visitor opens the middle one, **Then** links to the previous and next posts show, ordered by date. The first and last posts show only one link.

---

### User Story 6 - Browse life posts (Priority: P3)

A visitor opens the Life section from the navigation. They see posts about the author's interests outside work, as rows, newest first. A life post reads like any other post and may show photos.

**Why this priority**: The section adds personality but is not needed to publish engineering posts.

**Independent Test**: Open `/life/` and `/uk/life/`. With no life posts, a written empty message shows. After a post tagged `life` is added in both languages, it shows in the Life list and not in the posts list.

**Acceptance Scenarios**:

1. **Given** the navigation on any page, **When** it renders, **Then** it includes a Life link in the page language, and the navigation does not overflow at 320px or at 200% text size.
2. **Given** published posts tagged `life`, **When** a visitor opens the Life list, **Then** only those posts appear, as rows, newest first.
3. **Given** a post tagged `life`, **When** a visitor opens the posts or guides list, **Then** that post does not appear there.
4. **Given** no published life posts, **When** the Life list renders, **Then** a written, themed empty message shows.
5. **Given** a life post with a photo, **When** it renders, **Then** the photo has alt text and fixed dimensions and causes no layout shift.

---

### Edge Cases

- A post has a very long title, or a long Ukrainian word. The title wraps and nothing overflows at 320px.
- A post has no headings, no code, no tags or no images. The page renders without empty parts.
- A code line is much longer than the column. The block scrolls inside its box.
- A code block has no language. It renders as plain code with the same copy control.
- A post has a date in the future. It is treated as published unless marked draft (see Assumptions).
- A post has an image without alt text or without fixed dimensions. The build fails and names the file.
- A tag has spaces or capital letters. The tag is normalized so that equal tags match.
- Tag links do not exist yet. Tags show as plain text until feature 003 adds tag pages.
- The only published post is the first and the last. No previous or next link shows.
- A post is tagged `life` and also has other tags. It still appears only in the Life list.
- A post links to a video on another site. A plain link is allowed. The page never loads the video from that site.
- A visitor opens a post URL in one language when the other language is a draft. The language switcher uses the existing "not translated yet" state, not a dead link.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Each post MUST be one file with these metadata fields: title, summary, date, updated (optional), tags, type (note, guide or story), draft and featured. The summary MUST be 1 to 200 characters long. A missing or invalid field MUST fail the build with a message that names the file and the field.
- **FR-002**: The language of a post MUST come from its location. English and Ukrainian versions of one post MUST share one slug.
- **FR-003**: A slug MUST use lowercase letters, digits and hyphens only. It MUST be unique within one language.
- **FR-004**: A post that is not a draft MUST exist in both languages. If one language is missing, the build MUST fail and name the missing language and file.
- **FR-004a**: The two files of one post MUST have the same draft value, the same type, and the same `life` tag status. If they differ, the build MUST fail and name both files and the field. Date, tags and `featured` MAY differ between the two files.
- **FR-005**: A draft MUST NOT appear in any list, page, link or generated output of a production build. A draft MAY show in development.
- **FR-006**: Each post MUST have a page at `/posts/<slug>/` (English) and `/uk/posts/<slug>/` (Ukrainian). All post types use this route, including life posts.
- **FR-007**: A post page MUST show the title as the only H1, the summary, the date, the update date when present, the tags, the type, and the reading time. The summary is at most 200 characters.
- **FR-008**: The reading time MUST come from the text of the post. It MUST show in whole minutes, with a minimum of 1, and with a localized label.
- **FR-009**: The posts list MUST show every published post of that language that is not tagged `life`, as a row, newest first. A row shows the title, the summary, the date, the type and the reading time. The list MUST NOT use a grid of cards.
- **FR-010**: The guides list MUST show only posts of type guide that are not tagged `life`, in the same row format.
- **FR-011**: A list with no posts MUST show a written, themed empty message in that language.
- **FR-012**: Tags MUST show as plain text. Links from tags to tag pages come with feature 003.
- **FR-013**: Code blocks MUST use syntax highlighting with a theme built from the site palette. Every code colour pair MUST meet AA contrast in both themes.
- **FR-014**: Code blocks MUST support an optional file name tab, line highlights, and added and removed line markers. The meaning of a marker MUST NOT rely on colour alone.
- **FR-015**: Every code block MUST have a copy control. It MUST work by pointer and keyboard, copy the exact code text, and announce the result to assistive technology. Without JavaScript, the control is absent and the code stays readable.
- **FR-016**: A code block that is wider than the column MUST scroll inside its own box. The box MUST take keyboard focus and have an accessible name.
- **FR-017**: Headings in a post MUST have stable, shareable anchor links. An anchor MUST be the heading text in lowercase with hyphens between words, and MUST keep the heading's own letters, including Cyrillic. Two headings with the same text in one post MUST get different anchors. A followed anchor MUST NOT leave the heading hidden under other page parts.
- **FR-018**: A post with two or more headings MUST show a table of contents. On wide screens it MUST stay in view while scrolling. On narrow screens it MUST be a plain list before the article.
- **FR-019**: A post page MUST show links to the previous and next published posts of the same language and the same section (posts or Life), ordered by date. Missing neighbours show no link.
- **FR-020**: The language switcher on a post page MUST go to the same slug in the other language. When that version does not exist, it MUST use the existing "not translated yet" state.
- **FR-021**: Each post page and list MUST have a localized title, a description, a canonical URL, and links to its language alternates, as required for every page by feature 001. Social images and structured data come with feature 005.
- **FR-022**: An image in a post MUST have alt text and fixed width and height, in AVIF or WebP. A missing alt text or size MUST fail the build.
- **FR-023**: Post pages MUST add no client script beyond the theme scripts from feature 001 and the copy control. They MUST add no analytics or third-party request.
- **FR-024**: All accessibility rules from feature 001 apply to post pages and lists: skip link, visible focus ring, 44px targets, no hover-only meaning, and reduced motion.
- **FR-025**: The feature MUST ship three sample posts, one each of type note, guide and story, in English and Ukrainian. Every claim in them MUST come from the project record. The Ukrainian text MUST read as natural Ukrainian and be marked for native review.
- **FR-026**: The feature MUST NOT invent personal facts, metrics, dates or quotes in any post.
- **FR-027**: The site MUST have a Life list page at `/life/` (English) and `/uk/life/` (Ukrainian). It MUST show every published post of that language that is tagged `life`, as rows in the same format as the posts list, newest first. With no posts it MUST show a written, themed empty message.
- **FR-028**: The tag `life` is reserved. A post with this tag belongs to the Life section and MUST NOT appear in the posts or guides lists. A life post still lives at `/posts/<slug>/` and still needs both languages.
- **FR-029**: The main navigation MUST include a Life link in both languages. The navigation MUST NOT overflow or overlap at 320px width or at 200% text size.
- **FR-030**: Posts MAY include photos under the image rules in FR-022. Video is out of scope for this feature. The site MUST NOT load video or any other content from a third-party site, and MUST NOT embed third-party players. A post MAY link to a video as a plain link.
- **FR-031**: The feature MUST NOT ship a sample life post. The Life list ships with its written empty message until the owner publishes a real post.

### Key Entities

- **Post**: one written piece in one language. It has a slug, title, summary, date, update date, tags, type, draft flag, featured flag, body and reading time. It belongs to the Life section when it has the tag `life`, and to the posts section otherwise.
- **Post pair**: the English and Ukrainian versions of one post, joined by the slug. A published post needs both. The two files must agree on draft, type and the `life` tag.
- **Post type**: note (short), guide (lasting), or story (a postmortem or decision story).
- **Heading entry**: a heading in a post body with its level, text and anchor. The anchor keeps the heading's own letters, including Cyrillic. It feeds the table of contents.
- **Code block**: a fenced piece of code with an optional language, file name, highlighted lines and diff markers.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Each post page and each list page (posts, guides and Life), in both languages and both themes, scores 95 or higher on the Lighthouse accessibility, best-practices and SEO categories, and on performance once feature 006 measures it.
- **SC-002**: Cumulative layout shift is 0 on every post page, including pages with code blocks and with a table of contents.
- **SC-003**: The author adds a post by adding one file per language. After one rebuild it shows in the lists and on its pages, with no other file edited.
- **SC-004**: In 100% of tested cases, a published post with a missing translation, a missing field, a summary over 200 characters, a bad slug, a duplicate slug, a pair that differs in draft, type or the `life` tag, or an image without alt text fails the build with a message that names the file.
- **SC-005**: In 100% of code blocks, the copy control puts the exact code text on the clipboard, by pointer and by keyboard.
- **SC-006**: Every post page and list renders without clipping or sideways page scroll at 320, 375, 768 and 1280px, at 200% text size, with the longest Ukrainian title and a code line that is wider than the column.
- **SC-007**: A post page sends less than 2 KB of script in addition to the theme scripts from feature 001. It makes zero third-party requests.
- **SC-008**: 100% of code colour pairs in both themes meet AA contrast (4.5:1 for text).
- **SC-009**: The three sample posts exist in both languages, one of each type. A reviewer can trace each factual claim to the project record. The Ukrainian versions carry a native-review mark.
- **SC-010**: The slice passes the review gate in `docs/design.md`: a representative set of screenshots of a post page and a list (three widths, both themes, both languages), plus the craft-rules walkthrough.

## Assumptions

- Posts live as files in the repo. A new post needs a commit and a rebuild. Vercel rebuilds on push. A browser editing flow is a later, separate decision (clarified).
- The English and Ukrainian versions share one slug, so the language switcher and the language alternates need no mapping table.
- All post types use `/posts/<slug>/`. The guides list is a filtered view of type guide, not a separate route.
- A post dated in the future is treated as published. Only the draft flag hides a post. Scheduled publishing is out of scope.
- The reading time uses one fixed words-per-minute rate for both languages. The plan sets the rate and documents it.
- The `featured` flag is stored and checked now. Feature 003 uses it for the "Start here" list.
- Life posts are ordinary posts with the reserved tag `life`. They do not appear in the posts or guides lists, and feature 003 keeps them out of "Start here". The Life section may get its own look later, for example with the iPod screens in `docs/design.md`. That is a separate decision.
- The Life link uses the labels "Life" (English) and "Життя" (Ukrainian). The Ukrainian label needs native review.
- Tag pages, tag filtering, the home page and the "Start here" list belong to feature 003. Search belongs to feature 004. Comments, feeds, social images and structured data belong to feature 005. CI and deploy belong to feature 006.
- The sample posts use these topics, all taken from this project's record: a note on a theme that does not flash, a guide on the skip link and focus ring, and a story on a layout shift found in the language switcher. The owner may change the topics.
- The sample posts show in the lists, because the site is not public yet and deploying needs the owner's approval. The owner reviews them before any deploy.
- Dependencies stay within the list in `CLAUDE.md` and the constitution. The MDX and code highlighting tools are on that list. Any other dependency needs the owner's approval first.
- Ukrainian copy is written for this slice and gets native review before publishing.

## Open Questions

- Native Ukrainian review of the three sample posts and the new interface strings.
- The browser editing flow for later posts (decided as out of scope for 002).
- Whether the owner wants the sample posts kept, edited or replaced before the first deploy.
- Whether life posts should also show in the main posts list (decided as no, to keep that list focused on engineering).
- Video support is for a later feature (owner decision, 2026-12-07). It needs a policy first: self-hosted short clips, or plain links only. 002 allows only plain links.
