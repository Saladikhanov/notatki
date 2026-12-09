# Feature Specification: SEO and sharing

**Feature Branch**: `005-seo-and-sharing`

**Created**: 2026-12-09

**Status**: Implemented (2026-12-09); converge and sample cleanup pending

**Input**: User description: "Feature 005: SEO and sharing. Topic-based Open Graph cards per post (generated at build time from title, type, date and a drawn glyph for the main tag; optional cover override; en and uk), Twitter cards, Person and BlogPosting JSON-LD, About page description, sitemap with hreflang, RSS per language, robots.txt, positioning copy (software engineering, architecture, system design, AI, frontend lens)."

Scope: how the site looks when it is shared, found and followed. It covers the share preview of every page, a topic-based preview image for every post, structured data about the author and the posts, a sitemap, a robots file, one RSS feed per language, and the positioning copy of the site descriptions. This feature does not build the post pages (feature 002), the home and tag pages (003), search (004), comments or deployment (006).

## Clarifications

### Session 2026-12-09

- Q: What is the blog about? → A: Software engineering in general: architecture, system design, AI and how to build systems, with a frontend lens but not limited to frontend. Page descriptions MUST NOT present the site as a frontend-only blog. The first copy changes shipped on 2026-12-09 (home, posts and guides descriptions, home intro, Open Graph and Twitter text tags).
- Q: Should the share image be the same for every page? → A: No. Each post gets its own image, related to the topic of the post.
- Q: How is the post image made? → A: Option A: a card generated at build time from the title, the type, the date and a drawn glyph for the main topic. A post can replace it with its own image through a `cover` field. Hand-made images for every post, and one site-wide image, were rejected.
- Q: Which topics get a glyph? → A: Architecture, system design, AI, performance, accessibility, leadership and hiring (one topic), and postmortems. A post with no matching tag gets a neutral card.
- Q: May build-time image tools be added? → A: Yes. The owner approved two dev-only dependencies on 2026-12-09: `satori` (lays out the card) and `@resvg/resvg-js` (draws it as a PNG). They run at build time only and ship nothing to visitors.
- Q: Which domain do absolute links use? → A: `https://notatki.dev`. The apex is canonical and `www` redirects to it. Done on 2026-12-09.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - See the right preview when any page is shared (Priority: P1)

A person pastes a link to any page of the site into a chat or a social network. The preview shows the page title, a description that matches what the blog is about, the site name and the page language.

**Why this priority**: A shared link is often the first contact with the blog. A wrong description, such as "frontend only", gives the wrong first impression. Pages exist now, so this works before any post exists.

**Independent Test**: Open the built home, posts, guides, About and 404 pages. Read their head tags and run them through a share-preview checker. Home, posts, guides and About show correct Open Graph and Twitter text. The 404 page is not indexed and has no preview tags.

**Acceptance Scenarios**:

1. **Given** any indexable page, **When** its head is read, **Then** it has a title, a description, an absolute canonical link, hreflang links for both languages and `x-default`, Open Graph title, description, URL, site name, type and locale, and Twitter title, description and card type.
2. **Given** the English and Ukrainian home page, **When** the description is read, **Then** it names software engineering, architecture, system design and AI, and does not call the blog frontend-only.
3. **Given** the About page in either language, **When** its description is read, **Then** it says who the author is and what they work on, in one or two sentences from the real profile, not the generic "Who writes Notatki, and why."
4. **Given** the 404 page, **When** its head is read, **Then** it has `noindex` and no canonical, hreflang, Open Graph or Twitter tags.

---

### User Story 2 - Share a post and see an image about its topic (Priority: P1)

A person shares a post. The preview shows an image that carries the post title, its type and date, and a drawn glyph for the topic of the post. A post about system design looks different from a post about accessibility.

**Why this priority**: The owner wants each shared topic to look like that topic. Without it, every post previews the same way and none stands out.

**Independent Test**: Build the site with sample posts that carry different tags. Each post page links to its own image. The images differ in title and glyph, read well at thumbnail size, and show Cyrillic correctly for Ukrainian posts.

**Acceptance Scenarios**:

1. **Given** a published post, **When** its page head is read, **Then** it names an absolute image URL for Open Graph and Twitter, with the image width, height and a text alternative equal to the post title.
2. **Given** a post tagged with a known topic, **When** its card is made, **Then** the card shows the glyph of that topic, the title, the type (note, guide or story), the date and the site name.
3. **Given** a post with several known topics in its tags, **When** its card is made, **Then** the first tag in the post's tag list that matches a topic decides the glyph.
4. **Given** a post with no tag that matches a topic, **When** its card is made, **Then** it shows the neutral glyph and is otherwise the same.
5. **Given** a Ukrainian post, **When** its card is made, **Then** the Ukrainian title and the Ukrainian type label show with no missing letters, including і, ї, є and ґ.
6. **Given** a post with a `cover` image, **When** the site builds, **Then** that image is the preview image and no card is made for it.
7. **Given** a title too long for the card, **When** the card is made, **Then** the title is cut with an ellipsis at a word boundary and no text leaves the card.
8. **Given** a draft post, **When** the site builds, **Then** no card is made for it.

---

### User Story 3 - Be understood and found by search engines (Priority: P2)

A search engine reads the site. It finds a sitemap that lists every public page in both languages with its alternates, a robots file, and structured data that says who the author is and what each post is.

**Why this priority**: It helps discovery. It does not change what a visitor sees.

**Independent Test**: Build the site. Open the sitemap, the robots file and the JSON-LD of the About page, the home page and one post. Each is valid and lists only real, public pages.

**Acceptance Scenarios**:

1. **Given** the built site, **When** the sitemap is read, **Then** it lists every public page of both languages with an absolute URL and the matching alternate-language URL, and lists no draft, no 404 and no redirect page.
2. **Given** the built site, **When** `/robots.txt` is read, **Then** it allows crawling and gives the absolute sitemap URL.
3. **Given** the About page, **When** its JSON-LD is read, **Then** it is a `Person` with the name, job title "Software engineer", the city from the bio line, and `sameAs` links to the LinkedIn and GitHub profiles and the two deployed project sites from the About content. It has no email address.
4. **Given** a published post, **When** its JSON-LD is read, **Then** it is a `BlogPosting` with headline, description, dates, language, author, image and canonical URL, all taken from the post.
5. **Given** the home page, **When** its JSON-LD is read, **Then** it is a `WebSite` with the site name, URL and language.
6. **Given** every page type, **When** audited, **Then** the SEO score is 100 and no structured data error shows in a validator.

---

### User Story 4 - Follow the blog with RSS (Priority: P3)

A reader adds the blog to a feed reader and receives new posts in their language.

**Why this priority**: It is useful for developers who read in a feed reader. It is not needed for launch.

**Independent Test**: Open the English and Ukrainian feeds in a feed validator and a feed reader. Each lists the published posts of that language, newest first.

**Acceptance Scenarios**:

1. **Given** published posts, **When** the English feed is read, **Then** it lists them newest first, each with title, link, date and summary, and the feed has a title, a description and a link to the site.
2. **Given** the Ukrainian feed, **When** it is read, **Then** it lists the Ukrainian version of each post with Ukrainian text.
3. **Given** any page, **When** its head is read, **Then** it advertises the feed of its own language.
4. **Given** a draft post, **When** the feeds are read, **Then** it does not appear.

---

### Edge Cases

- A post has no tags. It gets the neutral card.
- A tag has capital letters or spaces. The tag is normalized (feature 002) before it is matched to a topic.
- A `cover` image is smaller than 1200 by 630 pixels or has a different ratio. The build fails and names the file and the problem.
- A title is one very long word. It is shortened with an ellipsis and stays inside the card.
- The English and Ukrainian versions of a post have different tags. Each language builds its own card from its own tags.
- No post is published yet. The feeds exist and are empty and valid, the sitemap lists the pages that exist, and no post card is made.
- A page is shared before the card exists in the deployed build. Not possible: cards are made in the same build as the page.
- Posts tagged `life` (feature 002) are public pages. They appear in the sitemap and the feeds, and get a card like other posts.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Every indexable page MUST have a title, a description, an absolute canonical link, hreflang links for both languages and `x-default`, Open Graph title, description, URL, site name, type and locale (with the other language as alternate), and Twitter title, description and card type. Status: delivered on 2026-12-09 for the existing pages; it MUST hold for every page added later.
- **FR-002**: The 404 page MUST be `noindex` and MUST have no canonical, hreflang, Open Graph or Twitter tags. Status: delivered.
- **FR-003**: Page descriptions of the home, posts and guides pages MUST present the blog as software engineering (architecture, system design, AI and practice). They MUST NOT use the word "frontend" (owner decision 2026-12-09, after seeing a share preview). Status: delivered in English and Ukrainian on 2026-12-09; the word was removed from the home text the same day. English terms such as "software engineering" and "system design" stay in English in the Ukrainian text.
- **FR-004**: The About page description MUST say who the author is and what they work on, in one or two sentences, in both languages, using only facts in the About content.
- **FR-005**: Every published post MUST have a preview image. The page head MUST name its absolute URL for Open Graph and Twitter, with width, height and a text alternative equal to the post title. The Twitter card type MUST be `summary_large_image` on pages that have a preview image and `summary` on pages that have none.
- **FR-006**: The image MUST be 1200 by 630 pixels, in PNG or JPEG, and MUST weigh at most 300 KB.
- **FR-007**: If a post has a `cover` field, that image MUST be the preview image. The build MUST fail and name the file when the cover is smaller than 1200 by 630 pixels or does not have the ratio 1.91 to 1.
- **FR-008**: If a post has no `cover`, the site MUST generate a card at build time. The card MUST show the topic glyph, the post title, the type, the date and the site name with the domain.
- **FR-009**: The topics MUST be: architecture, system design, AI, performance, accessibility, leadership and hiring, and postmortems. Each topic MUST have one drawn glyph in the style of the iPod menu covers (feature 007), original, with no copied art. A neutral glyph MUST exist for posts with no matching tag. The tags that map to each topic MUST be listed in one place, so adding a topic is one change there plus one glyph.
- **FR-010**: The first tag of the post that matches a topic MUST decide the glyph.
- **FR-011**: The card MUST have text contrast of at least 4.5 to 1, MUST render Latin and Cyrillic (including і, ї, є, ґ) with the site fonts, and MUST keep all text inside the card. A title that does not fit MUST be cut with an ellipsis at a word boundary.
- **FR-012**: The card MUST follow the site look (graphite Aqua with the iPod screen style) and MUST use no Apple logo, icon, photo or cover art.
- **FR-013**: Each language MUST get its own card, built from that language's title, type label, date format and tags.
- **FR-014**: Draft posts MUST produce no card, no sitemap entry, no feed entry and no structured data.
- **FR-015**: The site MUST publish a sitemap listing every public page of both languages with an absolute URL and its alternate-language URL. A post entry MUST carry `lastmod` (the `updated` date, else the `date`). It MUST NOT list drafts, the 404 page or redirect pages.
- **FR-016**: The site MUST publish `/robots.txt` that allows crawling and names the absolute sitemap URL.
- **FR-017**: The About page MUST carry `Person` structured data: name, job title "Software engineer", the city from the bio line, and `sameAs` links to the LinkedIn profile, the GitHub profile and the Tláloc and CUTLER sites. The values MUST come from the site settings and the About content. The structured data MUST NOT contain the email address and MUST NOT contain any invented fact.
- **FR-018**: The home page MUST carry `WebSite` structured data. Every post page MUST carry `BlogPosting` structured data with headline, description, published and modified dates, language, author, image and canonical URL, taken from the post.
- **FR-019**: The site MUST publish one RSS feed per language, listing published posts of that language newest first, each with title, link, date and summary. Every page MUST advertise the feed of its own language.
- **FR-020**: Adding or changing a post MUST NOT need any manual step for the card, the sitemap, the feed or the structured data. They MUST come from the post's own metadata.
- **FR-021**: All absolute URLs MUST come from the one site-address setting. No page, card or feed MUST contain `localhost`.
- **FR-022**: Card generation MUST run at build time only. It MUST add no script to any page and MUST NOT change the JavaScript sent to visitors.

### Key Entities

- **Topic**: a named subject of the blog (for example system design). It has a list of tags that map to it, a glyph and a label in each language.
- **Preview image**: the image a page offers for sharing. For a post it is either the author's cover or a generated card. For other pages it is absent, and the share preview is text only.
- **Card**: the generated preview image of one post in one language. It is made from the title, type, date, topic and site name.
- **Feed**: the list of published posts of one language, for feed readers.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 100% of published posts, in both languages, offer a preview image of 1200 by 630 pixels that weighs 300 KB or less.
- **SC-002**: In a share-preview checker, a post shows its own title and an image with its topic glyph. Two posts of different topics show different glyphs.
- **SC-003**: The card title stays readable when the card is shown at 600 pixels wide, and 100% of cards keep all text inside the card, including the longest allowed title (200 characters) and Ukrainian titles.
- **SC-004**: The SEO score is 100 on every page type, and a structured-data validator reports no error on the About, home and post pages.
- **SC-005**: The sitemap and the feeds list 100% of published pages and posts and 0 drafts. A feed validator reports no error.
- **SC-006**: No built file contains `localhost`.
- **SC-007**: Adding one post increases the build time by less than 5 seconds, and the JavaScript sent on any page does not grow.
- **SC-008**: When the owner shares the home page, a post and the About page into a chat, the preview text describes a software engineering blog and never a frontend-only blog.

## Assumptions

- Feature 002 (post pipeline) is built (2026-12-09): posts, lists, the three samples and `/posts/<slug>/` pages exist. All four user stories can be built now. The plan still orders the work as US1, US3, US2, US4 because the head tags and the sitemap need no card.
- Feature 003 adds the home and tag pages. Tag pages appear in the sitemap and the feeds link, when they exist.
- Comments (Giscus behind a "Show comments" button) were listed under feature 005 in `CLAUDE.md`. They are not part of this feature. The owner did not ask for them. They need their own spec, and `CLAUDE.md` is to be updated when the owner confirms.
- The card is generated in the build of the same commit as the page. No separate image hosting is used.
- Fonts for the card are the site fonts already in the repository (Open Sans or Source Sans 3 and JetBrains Mono), with Cyrillic verified.
- `x-default` points to the English page, as now.
- Posts tagged `life` are public and get cards, feed entries and sitemap entries.
- Text for the About description and the topic labels in Ukrainian is reviewed by the owner later, as agreed for the Ukrainian text on 2026-12-09.
- The Person data may name the deployed Tláloc and CUTLER sites because the owner gave permission on 2026-12-09.
- The two build-time dependencies in Clarifications are approved. No other dependency is added without asking.

## Open Questions

- None blocking. The topic-to-tag list and the glyph drawings are shown to the owner as samples before all glyphs are finished.
