# Feature Specification: Tag pages

**Feature Branch**: none (the repository works on `main` until the merge rule of feature 006 is active)

**Created**: 2026-12-10

**Status**: Draft, clarified

**Input**: User description: "009 Tag pages: make post tags real navigation in both languages. A tag on a post is a link. /tags/ (and /uk/tags/) lists every tag in use with its number of published posts, replacing the placeholder text. /tags/<tag>/ (and /uk/tags/<tag>/) lists the published posts with that tag, newest first, in the same row style as the post lists, with the written empty and not-found states. Tags come from post frontmatter and are normalised by src/lib/posts.ts; a tag exists only when a published post uses it, in that language. The tag pages need titles, descriptions, canonical, hreflang, sitemap entries and the SEO checks of feature 005, and they must pass the link check and Lighthouse targets. No client-side filtering script (zero JS by default). Out of scope: home page, tag filtering controls inside /posts and /guides (decide later), tag descriptions, tag cloud styling beyond the design rules in docs/design.md. This is the tags part of planned feature 003; the home page stays in 003."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Follow a tag from a post to its posts (Priority: P1)

A reader finishes a post about architecture and wants more on the same topic. The tags under the post title are links. One click opens a page with every published post that uses that tag, newest first, in the same row style as the other lists.

**Why this priority**: This is the core of the feature. Tags that cannot be followed are decoration, and the first two posts already carry tags.

**Independent Test**: Open a published post in each language, click one of its tags, and check that the page lists that post and every other published post with the same tag.

**Acceptance Scenarios**:

1. **Given** a published post with the tag `architecture`, **When** the reader activates that tag (mouse or keyboard), **Then** the tag page of the same language opens and lists every published post with that tag, newest first.
2. **Given** a tag page, **When** the reader reads it, **Then** it shows the tag as the page heading, the number of posts, and one row for each post with the same fields as the post lists (title, summary, date, type, reading time).
3. **Given** a tag page, **When** the reader wants other topics, **Then** a link leads back to the list of all tags in the same language.
4. **Given** the Ukrainian version of a post, **When** the reader follows one of its tags, **Then** the page opens under `/uk/` and lists only Ukrainian pages.

---

### User Story 2 - See every topic at a glance (Priority: P1)

A recruiter or a new reader opens the tags page to see what the blog is about. They see every topic in use, with the number of published posts, and each topic is a link.

**Why this priority**: The tags page is already in the navigation and shows placeholder text that is no longer true. It is the second half of the minimum useful feature.

**Independent Test**: Open `/tags/` and `/uk/tags/`; compare the list with the tags of the published posts and the counts with the rows on each tag page.

**Acceptance Scenarios**:

1. **Given** published posts with tags, **When** the reader opens the tags page, **Then** each tag in use appears once, with its number of published posts and a link to its page.
2. **Given** a tag used by two posts, **When** the reader opens its tag page, **Then** the page lists exactly two rows and the tags page showed the count 2.
3. **Given** no published post, **When** the reader opens the tags page, **Then** a written message says that no topics exist yet, in the page language, and no placeholder text about the future remains.
4. **Given** a draft post, **When** the site is built for production, **Then** its tags do not appear and are not counted.

---

### User Story 3 - Find and share tag pages (Priority: P2)

A search engine or a person who shares a link to a tag page gets correct metadata: a clear title, a description, the canonical address and the language alternates. The pages are in the sitemap, and the automatic checks of the site cover them.

**Why this priority**: The pages work without it, but the site promises per-page metadata on every page, and the checks must not miss a new page type.

**Independent Test**: Run the SEO check and the link check on a build that has tag pages; read the head of one tag page in each language.

**Acceptance Scenarios**:

1. **Given** a tag page, **When** its head is read, **Then** it has a title and description that name the tag, a canonical address, share tags, and a language alternate only when the same tag has a page in the other language.
2. **Given** a build, **When** the sitemap is read, **Then** it lists every tag page and the tags pages, with alternates where both languages exist.
3. **Given** a tag page with a wrong canonical, a missing description or a link to a missing page, **When** the checks run, **Then** they fail and name the page.
4. **Given** a reader on a tag page, **When** they use the language switcher, **Then** it opens the same tag in the other language if that page exists, and the tags page of the other language if not.

---

### Edge Cases

- A tag used only in one language: its page exists only in that language. The other language has no page and no alternate link for it.
- A tag used by exactly one post: the page lists one row and the count reads correctly ("1 post", "1 допис").
- Two spellings that normalise to the same tag (`Architecture`, `architecture `): one tag, one page, one count.
- The same tag written twice in one post: counted once for that post.
- The `life` tag: the post also belongs to the Life section. The tag `life` is treated like any other tag and lists its posts.
- A very long tag, or a post with many tags: tags wrap at 320 px width and at 200% text size with no sideways scroll.
- A tag address that does not exist: the site's existing not-found page opens. The site is static, so no new page is needed.
- Ukrainian count wording: the word for "post" has three forms (1 допис, 2 дописи, 5 дописів). The page uses the right one.
- A tag that contains characters other than letters, digits and hyphens after normalisation: the build must not produce a broken address.

## Clarifications

### Session 2026-12-10

- Q: Should Ukrainian pages show the same Latin tag word as English, or a written Ukrainian label per tag? → A: The same word in both languages (option A).

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Every tag shown on a post page MUST be a link to that tag's page in the post's language.
- **FR-002**: A tag page MUST exist for each tag used by at least one published post in that language, and for no other tag. Draft posts MUST NOT create or count toward a tag in a production build.
- **FR-003**: A tag page MUST show the tag as the page heading, the number of posts, and one row for each published post with that tag, newest first, using the same row as the post lists.
- **FR-004**: A tag page MUST link back to the tags page of the same language.
- **FR-005**: The tags page MUST list every tag in use once, with its post count and a link. The order is most posts first, then alphabetical.
- **FR-006**: The tags page MUST show a written message in the page language when no published post exists, and MUST NOT keep the old placeholder text.
- **FR-007**: Tags MUST be matched with the normalisation rule that the post rules already use, so spellings that differ only in case, spaces or separators are one tag. A tag is shown with the same word in both languages (owner decision, 2026-12-10); there is no per-language label table. A Ukrainian label can be added later without changing any address.
- **FR-008**: The count shown for a tag MUST equal the number of rows on its tag page.
- **FR-009**: Each tag page and each tags page MUST have a unique title and description, a canonical address, share tags, and a language alternate only when the other language has the same page.
- **FR-010**: The sitemap MUST list all tag pages and tags pages with their alternates, and the SEO check MUST fail when a tag page breaks a rule that other pages follow.
- **FR-011**: The language switcher on a tag page MUST open the same tag in the other language when that page exists, and the tags page of the other language otherwise.
- **FR-012**: The tag pages MUST add no JavaScript of their own, and MUST work with JavaScript off.
- **FR-013**: The tag pages MUST meet the site's accessibility and performance rules: keyboard operation, visible focus, AA contrast in both themes, no layout shift, and the Lighthouse targets of the CI checks.
- **FR-014**: All copy on the new pages MUST exist in English and in written Ukrainian, with correct Ukrainian plural forms.
- **FR-015**: A tag that cannot form a valid address after normalisation MUST stop the build with a message that names the post file and the tag.

### Key Entities

- **Tag**: A topic word from a post's frontmatter, normalised. Attributes: the normalised word, its language, the published posts that use it, their number. It exists only while at least one published post in that language uses it.
- **Tag page**: The page for one tag in one language. Shows the tag, the count, and the post rows.
- **Tags page**: The page that lists every tag in use in one language, with counts.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: From any published post, a reader reaches the list of posts with a given tag in one click, in both languages.
- **SC-002**: 100% of tags shown on published posts are links, and the link check reports 0 broken links or anchors on a build with tag pages.
- **SC-003**: For every tag, the count on the tags page equals the rows on its tag page (0 mismatches), in both languages.
- **SC-004**: Tag pages and the tags page score 95 or more in every Lighthouse category on mobile and desktop, with layout shift 0.
- **SC-005**: The tag pages add 0 bytes of page-specific JavaScript and stay usable with JavaScript off.
- **SC-006**: The SEO check passes with 0 failures on a build with tag pages, and fails when a tag page's canonical, description or alternate is broken.
- **SC-007**: The pages have no sideways scroll at 320 px width and at 200% text size.

## Assumptions

- The first two posts carry the tags `architecture`, `bff`, `api` and `security`, so real tag pages exist as soon as the feature is built.
- Tags are the same words in both language files of a post, written in Latin letters, digits and hyphens. A tag is an identifier that the address uses.
- Tag pages list posts of every section and type, including posts tagged `life`.
- The page layout follows `docs/design.md` and the existing list pages: rows, not cards, no new gloss.
- Tag filtering inside `/posts` and `/guides`, tag descriptions, a tag cloud and the home page are out of scope. They stay in feature 003 or are decided later.
- This feature depends on the post pipeline (feature 002) for tags and rows, and on feature 005 for page metadata, the sitemap and the checks.
- The site stays static: every tag page is built at build time, and an unknown tag address shows the existing not-found page.
