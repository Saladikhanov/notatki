# Feature Specification: Multi-author publication

**Feature Branch**: none (the repository works on `main` until the merge rule of feature 006 is active)

**Created**: 2026-12-10

**Status**: Draft, clarified

**Input**: User description: "011 Multi-author. Notatki becomes a community engineering blog with many authors across roles: software engineering, design (UX/UI), QA, engineering management, mobile (Flutter) and more. Authors are stored as content with a page per author in en and uk. Posts get a required author and a discipline from a fixed list. Bylines, an authors index, discipline filters and discipline pages. Site identity (home, footer, descriptions, About) describes the publication and its authors; the current owner's bio moves to his author page. Structured data, RSS and share cards name the post's author. CLAUDE.md and the constitution are amended. A contributor guide explains how to add a post and an author profile. Everything is bilingual. No invented author facts."

## Clarifications

### Session 2026-12-10

- Q: How will outside authors send in a post and their author profile? → A: Pull request to the public repository; the contributor guide includes step-by-step help for non-developers; a draft form is a later feature.
- Q: What is the new tagline? → A: "Notes from everyone who builds software" (en) and "Нотатки тих, хто створює софт" (uk), chosen by the owner on 2026-12-10. The Ukrainian line needs a native review before release. It replaces the bio line "Software engineer, Lisbon (remote-friendly)" as the site identity on the home page; that line stays as the owner's role on About and his author profile.
- Q: Do the owner's contact links leave the footer? → A: No. The footer keeps them as today (owner, 2026-12-10).
- Q: What about the language and theme controls in the footer? → A: The footer is too crowded with them. Their placement is rethought, which reopens the 2026-12-09 decision to keep them in the footer. The plan proposes options and the owner chooses before building.
- Q: Under what terms is a guest author's text published? → A: Under an open licence (Creative Commons Attribution, "CC BY"): anyone may reuse the text with credit to the author. The exact version and wording are confirmed by the owner before the first guest post.
- Q: Who approves a guest post and a new author profile? → A: The owner approves every post and every author profile, checking facts, both languages and the writing standard. Discipline editors may be added later.
- Q: Is the discipline list fixed? → A: No. Disciplines are content (id plus a label in en and uk) that anyone can add by pull request; the build only checks that a post uses a defined one. The starting entries are engineering, design, qa, management and mobile.
- Q: What does the iPod About page become? → A: It stays, as the About page of the owner and builder of the platform. Authors get a separate section; where it lives and how it looks is decided later (in the plan).
- Q: Must every post exist in both English and Ukrainian before it goes live? → A: Yes, both are required for every author, as today. The contributor guide explains how to request translation help.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Know who wrote a post (Priority: P1)

A reader opens a post and sees who wrote it: name, role and a link to the author's page. The same byline appears in post lists, so a reader can tell a designer's note from an engineering manager's story at a glance.

**Why this priority**: Without a credited author the site cannot honestly host more than one person. It is the smallest slice that makes the site multi-author.

**Independent Test**: Publish two posts with different authors; check the byline on each post page and in each list, in both languages.

**Acceptance Scenarios**:

1. **Given** a published post, **When** the reader opens it, **Then** a byline shows the author's name and role and links to the author's page in the same language.
2. **Given** a post list, **When** the reader scans it, **Then** each row shows the author name next to the date and type.
3. **Given** a post that names an author who does not exist, **When** the site is built, **Then** the build fails and names the post and the missing author.
4. **Given** two posts of the same slug in en and uk, **When** they name different authors, **Then** the build fails (the same rule as type and tags).

---

### User Story 2 - Read about an author and find all their work (Priority: P1)

A reader or a recruiter clicks an author name. The author page shows a photo if one was provided, name, role, a short bio, the author's own public links, and every published post by that author, newest first. An authors index lists everyone who has published.

**Why this priority**: Authors publish to build credibility. A page that collects their work is the main thing the site gives back.

**Independent Test**: Open the authors index and one author page in each language; compare the post list with the posts that name this author.

**Acceptance Scenarios**:

1. **Given** an author with published posts, **When** their page opens, **Then** it shows the profile and one row per published post of that author in that language.
2. **Given** an author with no published post in a language, **When** the site is built, **Then** that author has no page and no index entry in that language.
3. **Given** an author profile without a photo, **When** the page opens, **Then** a drawn typographic placeholder is shown, never a borrowed or stock picture.
4. **Given** an author profile with links, **When** the page opens, **Then** only the links the author provided are shown, each opens as given, and none is invented.
5. **Given** the authors index, **When** it opens, **Then** each author appears once with name, role and post count, and links to the author page.

---

### User Story 3 - Browse by discipline (Priority: P1)

A designer wants only design posts; a QA engineer wants only QA. Every post has one discipline, taken from an open list of disciplines that anyone can extend by adding content. `/posts/` can be filtered by discipline, and each discipline has its own page. No client-side script is needed.

**Why this priority**: Without this the site becomes a mixed feed that serves nobody. It is the reason for the multi-author direction.

**Independent Test**: Publish posts in two disciplines; open each discipline page and check it lists only its posts, with the right counts, in both languages.

**Acceptance Scenarios**:

1. **Given** published posts in several disciplines, **When** the reader opens a discipline page, **Then** it lists exactly the published posts of that discipline in that language, newest first.
2. **Given** the post list, **When** the reader uses the discipline links, **Then** each leads to a discipline page; the current discipline is marked for assistive technology.
3. **Given** a post that names a discipline that has not been defined, **When** the site is built, **Then** the build fails and names the post and the defined disciplines.
6. **Given** a new discipline defined with a label in both languages, **When** a post uses it and the site is built, **Then** its page, list link, sitemap entry and counts appear with no code change.
4. **Given** a discipline with no published post in a language, **When** the site is built, **Then** it has no page in that language and its link is not shown.
5. **Given** a discipline page, **When** its head is read, **Then** it has a title, description, canonical, hreflang (only if both languages have it) and a sitemap entry.

---

### User Story 4 - Understand what Notatki is (Priority: P1)

A first-time visitor lands on the home page. It says that Notatki is a community engineering blog with authors across roles, shows who writes and what is new, and links to the authors and disciplines. The footer, meta descriptions and About page say the same thing. No page says "my blog", "my place" or presents one person as the site.

**Why this priority**: The site must not claim to be personal once it has other authors. Wrong copy is a false statement (constitution principle III).

**Independent Test**: Read the home, About, footer and head descriptions in both languages and search the built site for first-person and "personal blog" wording.

**Acceptance Scenarios**:

1. **Given** the home page, **When** it opens, **Then** the H1 is the site name, the lead describes the publication and its disciplines, and a list shows the authors and latest posts.
2. **Given** the About page, **When** it opens, **Then** it stays the page about the owner and builder of the platform (with the iPod), says plainly that Notatki has other authors, and links to the authors section and the contributor guide.
3. **Given** the current owner, **When** the site is built, **Then** his bio, role, city and contact links stay on the About page as the builder of the platform, taken from the values already given in `src/config/site.ts`, and he also has a normal author profile like any other author; his bio is no longer the site identity on the home page or footer.
4. **Given** any page in either language, **When** the built site is searched, **Then** no text calls the site a personal blog and no copy says "Open to roles"; a manual read of home, footer and descriptions confirms that no page except About speaks as one "I" for the whole site.
5. **Given** the footer, **When** it renders, **Then** it names the publication through the tagline, keeps the owner's LinkedIn, GitHub and email links as today, and keeps the quality claims only if they are measured.

---

### User Story 5 - Correct credit in search, feeds and sharing (Priority: P2)

Search engines, feed readers and social previews credit the real author of a post and describe the site as a publication.

**Why this priority**: The pages work without it, but wrong credit would put the owner's name on other people's work.

**Independent Test**: Run the SEO check on a build with two authors; read the structured data, the feed and the share card of one post by each.

**Acceptance Scenarios**:

1. **Given** a post, **When** its structured data is read, **Then** `BlogPosting` names the post's author as a `Person` with a link to the author page.
2. **Given** the site, **When** structured data is read on the home page, **Then** it describes the site as a website of a publisher organisation, not a person.
3. **Given** an author page, **When** its structured data is read, **Then** it is a `Person` with only the facts the author provided.
4. **Given** the RSS feeds, **When** they are read, **Then** each item names its author.
5. **Given** a post share card, **When** it is generated, **Then** it shows the post's author name.
6. **Given** a build, **When** `scripts/check-seo.ts` runs, **Then** it fails on a post whose structured data names the wrong author, and covers author and discipline pages.

---

### User Story 6 - Contribute a post (Priority: P2)

A prospective author reads a contributor guide, in both languages, that says what they need to provide (author profile, post in en and uk, discipline), the writing standard, how review works and what happens after approval.

**Why this priority**: Without a clear path the site stays a one-person blog. It depends on the open decision about submission.

**Independent Test**: Give the guide to someone who has not seen the repo and check that they can list the files and fields they must supply.

**Acceptance Scenarios**:

1. **Given** the guide, **When** an author reads it, **Then** it lists every required field of the author profile and the post, with a short example of each.
2. **Given** the guide, **When** read, **Then** it states the review and approval rules, the bilingual rule, the open licence under which the text is published (credit and reuse rules, removal on request), and how to cross-post with a canonical link back.
3. **Given** a submission with a missing field or a missing language, **When** the site is built, **Then** the failure message tells the author what to add.
4. **Given** the guide, **When** the site is built, **Then** it exists at a stable address in both languages and is linked from the About page and the footer.

---

### Edge Cases

- An author writes in only one language: the post is not published until both exist (constitution principle II). The guide explains how to request translation help.
- An author's name differs by language (transliteration): each language has its own profile text; the identity (id) is shared.
- Two authors with the same display name: the identity is a unique slug, so the pages and links do not collide.
- A post by an author who later asks for removal: removing the profile must fail the build while posts still name them, so nobody is left uncredited by accident.
- A guest post written by a team: not supported in this version; one author per post (see assumptions).
- A discipline is renamed in Ukrainian only: the address uses a stable English id; only the label changes.
- The existing posts (BFF series): they get the current owner as author and a discipline before the change ships; none is left without an author.
- The `life` posts that sit under `/life/`: they stay a section; they need an author but no discipline, and they stay outside discipline pages and counts (decided in the plan).
- Long names, long roles and long bios wrap at 320 px and 200% text size with no sideways scroll.
- Ukrainian wording of counts uses correct plural forms (1 допис, 2 дописи, 5 дописів).
- An author photo without alt text, or too large in size: the build fails or the image is resized; no layout shift either way.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The site MUST store each author as content with an id, a display name, a role, a short bio per language, optional own public links (website, LinkedIn, GitHub, email), and an optional photo with alt text.
- **FR-002**: The site MUST generate, per language, an authors index and one page per author who has at least one published post in that language.
- **FR-003**: Every post MUST name exactly one author who exists; the build MUST fail otherwise, and en and uk versions of a post MUST name the same author.
- **FR-004**: The site MUST store disciplines as content, each with a stable id and a label in both languages, so a new discipline is added without changing code. Every post except one tagged `life` MUST name exactly one defined discipline; the build MUST fail on an undefined one, and on a discipline missing a label in either language.
- **FR-005**: Post pages and every post list row MUST show a byline that links to the author page.
- **FR-006**: The site MUST provide a page per discipline per language, listing its published posts newest first, and discipline links on `/posts/` and `/guides/` that work without client-side script.
- **FR-007**: A discipline or an author page MUST exist in a language only when it has at least one published post in that language; its link and sitemap entry MUST follow the same rule, and hreflang MUST be present only when both languages exist.
- **FR-008**: The home page, footer, language-specific UI strings and every meta description MUST describe the publication and its authors, in both languages; no page except About MUST present one person, and About MUST present the owner as the builder of the platform, not as the whole site.
- **FR-009**: The owner's bio, role, city and links MUST keep the values in `src/config/site.ts` as given and stay on the About page; the owner MUST also have an author profile built from the same facts. No author fact, link or photo MAY be invented.
- **FR-010**: Structured data MUST describe the site as a publisher website, each post author as `Person` linked to the author page, and each author page as a `Person` with provided facts only.
- **FR-011**: RSS items MUST name the post's author, and share cards MUST show the author name.
- **FR-012**: The About page and its iPod (feature 007) MUST stay, and its copy MUST say that it is about the owner and builder of the platform and that the site has other authors. The authors section MUST be reachable from the main navigation, and its exact place and design are decided in the plan.
- **FR-013**: A contributor guide MUST exist in both languages, at a stable address, covering required fields, bilingual rule, review and approval, writing standard, licence, cross-posting with a canonical link, and the submission path (a pull request to the public repository, with step-by-step help for people who do not use Git).
- **FR-014**: The build MUST give an actionable error for each rule above, naming the file and the problem.
- **FR-015**: CLAUDE.md and `.specify/memory/constitution.md` MUST be amended in this feature: remove "personal" and "recruiter-facing" as site identity, keep honesty rules for every author's facts, and record the multi-author decision with its date. The constitution version MUST be bumped.
- **FR-016**: New pages MUST meet the existing standards: Lighthouse 95+, WCAG AA, the craft rules in `docs/design.md`, link check, SEO check, zero JavaScript by default, and no tracker.
- **FR-017**: Existing addresses MUST keep working; no published URL MAY be removed or changed.
- **FR-018**: The owner MUST approve every post and every author profile before it is merged, checking facts, both languages and the writing standard; the contributor guide MUST state this. Enforcement is the merge rule of feature 006 (`specs/006-ci-and-deploy/contracts/merge-rule.md`); this feature adds no separate mechanism.
- **FR-019**: The footer MUST keep the owner's LinkedIn, GitHub and email links (each only when set). The placement of the language and theme controls MUST be redesigned with the owner before it is built, because the current footer row is too crowded.

### Key Entities *(include if feature involves data)*

- **Author**: identity (unique id), display name, role, short bio per language, optional links, optional photo with alt text. Relates to many posts. Has a page only where published posts exist.
- **Discipline**: a content entry with a stable id and a label per language. The list is open and grows as authors with new roles join. Relates to many posts.
- **Post**: existing entity, now with exactly one author and one discipline.
- **Publication**: the site as a publisher, with a name, description and tagline per language, used by home, About, footer and structured data.
- **Contributor guide**: a page per language describing how to submit.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: On every post page and every list row of a published post, the author name is visible and links to a page that lists that post (100% of published posts, both languages).
- **SC-002**: A search of the built site for first-person site-wide wording and "personal blog" finds zero matches in both languages, and a manual read of home, footer and descriptions finds no site-wide first person; the About page speaks about its owner by design.
- **SC-003**: A new author can find the list of required files and fields in the contributor guide in under 2 minutes, without reading the code.
- **SC-004**: A build with a missing author, an unknown discipline or a missing language fails 100% of the time, with a message that names the cause.
- **SC-005**: A reader reaches any discipline's posts from `/posts/` in one click.
- **SC-006**: The SEO check finds the correct author in structured data, feed and card for 100% of posts on a test build with at least two authors.
- **SC-007**: Every new page type keeps Lighthouse 95+ in performance, accessibility, best practices and SEO, with no layout shift.
- **SC-008**: No existing published address returns an error after the change.

## Assumptions

- One author per post in this version. Co-authored posts are a later extension.
- The list of disciplines is open and is not fixed in the spec. The starting entries are `engineering`, `design`, `qa`, `management` and `mobile`; Ukrainian labels are proposed in the plan and reviewed by a native speaker; further disciplines are added as authors need them. Tags stay free (for example `flutter`, `accessibility`).
- Disciplines describe a role area, tags describe a topic; the two are not merged.
- Authors provide only their own public links; the site never shows a private email by default.
- The constitution's rule that a post exists in both languages before it is published stays unchanged for every author (clarified 2026-12-10).
- Posts are still plain files in the repository; no database, no login, no admin interface in this feature.
- The first author is the current owner, with facts exactly as in `src/config/site.ts`. The two existing BFF posts are credited to him with the `engineering` discipline.
- The site name stays **Notatki** and the domain stays notatki.dev.
- Cross-posting to other platforms is allowed when the copy links back to the canonical page here; this is a content rule, not a feature.
- Guest text is published under an open licence (CC BY), so the guide must say that authors keep credit and that others may reuse the text with attribution. Removal from this site is on request; copies already reused under the licence cannot be recalled. The owner confirms the licence version and wording, and whether code samples carry a separate licence, before the first guest post.
- No analytics are added, so no per-author readership numbers are shown.

## Open Questions

Open for the owner before slice 5 (identity): where the language and theme controls live now that the footer is too crowded (plan decision 8, task T033). Pending before release: native review of the Ukrainian tagline and discipline labels, and the owner's final licence wording (see Assumptions).
