# Feature Specification: Privacy page

**Feature Branch**: `docs/privacy-page-spec`

**Created**: 2026-12-19

**Status**: Draft

**Input**: User description: "Privacy page (feature 015). Add a Privacy page at /privacy/ and /uk/privacy/ (both languages required), linked from the GA4 consent banner and the footer. It states plainly: what GA4 collects and only after the visitor clicks Accept; that Google processes it; what the site stores on the visitor's device (the analytics choice, the theme, the podcast resume position; the _ga cookies only after Accept); how to withdraw (the footer "Analytics choice" button); and the owner's contact email. The text is a legal statement, so it is drafted for the owner's approval and never published unasked. Never invent facts: retention period, data location and legal details become open questions. The page must not claim "0 trackers" once a GA4 Measurement ID is set. The 013 podcast spec still says "0 trackers" and needs a one-line note."

## Context

Pull request #22 added Google Analytics 4 behind a consent banner. The banner says that Google Analytics sets cookies, but nothing on the site explains what is collected, who processes it, what else the site keeps on a visitor's device, or how to withdraw. The site is aimed at visitors in the EU and the owner lives in Lisbon, so a consent banner without a privacy statement is incomplete. This feature adds the statement.

This page is a legal statement about the owner's site. Claude drafts it; the owner approves every sentence before it is published (Constitution III: no invented facts, claims match the real behaviour of the site). Nothing is published unasked.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Read what the site does with my data before I choose (Priority: P1)

A visitor sees the analytics banner and wants to know what Accept means before clicking. The banner has a link to the privacy page. The page tells them in plain words what is counted, who receives it, what stays on their device, and how to change their mind.

**Why this priority**: Consent is only informed if the visitor can read what they consent to. This is the reason the feature exists.

**Independent Test**: With a Measurement ID set, open the home page in a clean browser, click the privacy link in the banner, and check that the page opens in the same language and answers the four questions above without leaving the site.

**Acceptance Scenarios**:

1. **Given** a Measurement ID is set and no choice is saved, **When** the banner shows, **Then** it contains a link to the privacy page of the current language.
2. **Given** the visitor opens the privacy page from the banner, **When** they go back, **Then** the banner is still showing and no choice has been saved.
3. **Given** a Ukrainian page, **When** the visitor follows the link, **Then** they reach `/uk/privacy/`.
4. **Given** the page, **When** it is read, **Then** it names what is measured, that it happens only after Accept, that Google processes the data, and each item the site stores on the device.

---

### User Story 2 - Find the privacy page and withdraw consent later (Priority: P1)

A visitor who accepted earlier wants to stop being measured. From any page they open the footer, find "Privacy", read how to withdraw, and use the existing "Analytics choice" button.

**Why this priority**: Withdrawing must be as easy as giving consent, and the statement must be reachable from every page, not only from the banner.

**Independent Test**: On any page type in both languages, find the Privacy link in the footer by keyboard; open the page; find the instruction that points to the "Analytics choice" button; use the button.

**Acceptance Scenarios**:

1. **Given** any page in either language, **When** the footer is read, **Then** it has a Privacy link to that language's page.
2. **Given** no Measurement ID is set, **When** the footer is read, **Then** the Privacy link is still there (the page also covers what the site stores without analytics).
3. **Given** the privacy page, **When** it describes withdrawal, **Then** the name of the button in the text is the same as the button's visible label in that language.
4. **Given** no Measurement ID is set, **When** the privacy page is read, **Then** it does not mention a banner or a button that the visitor cannot see, and it does not describe analytics as active.

---

### User Story 3 - The owner approves every sentence before it goes live (Priority: P1)

The owner reads the draft in both languages, answers the open questions, and approves. Until then the text does not reach production.

**Why this priority**: The page is a statement the owner is accountable for. A wrong sentence here is a false legal claim.

**Independent Test**: Every statement of fact on the page maps to an item in the "Facts the page may state" list below, each with a source (code behaviour or an owner answer). A statement with no source fails review.

**Acceptance Scenarios**:

1. **Given** an open question is unanswered, **When** the draft is built, **Then** the page does not state that fact (the sentence is absent, not guessed).
2. **Given** the owner has not approved the Ukrainian text, **When** the pull request is reviewed, **Then** it is marked as needing native review, like other Ukrainian copy.

---

### Edge Cases

- No Measurement ID: the banner and the "Analytics choice" button do not exist. The page covers only what the site always keeps on the device and says that analytics is not active. It does not say "0 trackers" as a guarantee about the future.
- A Measurement ID is set: the page must not say "0 trackers", "no cookies" or "nothing leaves your browser".
- A visitor with JavaScript off: the page is plain text and fully readable; the banner never appears.
- A visitor who already declined opens the page: the page still explains how to change the choice.
- The 404 page and the share cards: the 404 page may link to the footer like any page; no share card is needed for this page beyond the default.
- A language has no copy of the page: the build fails (both languages are required, like the contributor guide).

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The site MUST have a Privacy page at `/privacy/` and `/uk/privacy/`. Both languages are required for the build to pass.
- **FR-002**: Every page MUST link to the Privacy page of its language from the footer, whether or not a Measurement ID is set.
- **FR-003**: When a Measurement ID is set, the consent banner MUST contain a link to the Privacy page of its language. The link MUST NOT save a choice or hide the banner.
- **FR-004**: The page MUST state, in plain words, what Google Analytics measures on this site and that this happens only after the visitor clicks Accept. It MUST use only categories of data that the owner confirmed against Google's own documentation (see Open questions).
- **FR-005**: The page MUST name Google as the party that processes the analytics data.
- **FR-006**: The page MUST list every item the site keeps on the visitor's device and why: the analytics choice, the theme choice, and the podcast playback speed and resume position (each in local storage on the device, never sent by the site), and the Google Analytics cookies, which exist only after Accept. The list MUST match the code at build time (SC-004).
- **FR-007**: The page MUST explain how to withdraw consent by naming the footer "Analytics choice" button, and MUST say that declining after accepting stops measuring and removes the Google Analytics cookies the site can reach.
- **FR-008**: The page MUST give the owner's contact email, taken from the site config, as the way to ask questions about privacy. If the config has no email, the sentence is absent.
- **FR-009**: The page MUST NOT contain a claim that depends on a fact the owner has not confirmed (retention period, where data is stored, legal basis, rights wording, controller identity). These are open questions and stay out of the text until answered.
- **FR-010**: The page MUST NOT claim "0 trackers" while the Measurement ID is set. Copy that depends on whether analytics is active MUST follow the build setting, not a hard-coded sentence.
- **FR-011**: The page MUST follow the site's reading layout (65ch, sentence-case headings), meet WCAG AA, be fully keyboard operable, and add no client script of its own.
- **FR-012**: The page MUST have a title, description, canonical, hreflang for both languages and a sitemap entry, like the other pages. The SEO check script MUST cover it.
- **FR-013**: The 013 podcast spec MUST get a one-line note that "0 trackers" there describes the podcast feature before GA4 and that analytics now applies only after consent. No other spec text is rewritten.
- **FR-014**: The contributor guide and the About page MUST NOT contradict the new statement. If either mentions trackers or analytics, it is checked and fixed in the same change.
- **FR-015**: The Ukrainian text MUST be real Ukrainian, not machine-pasted, and is marked as needing native review until a native reader approves it.

### Facts the page may state (source for every sentence)

| Statement | Source |
|-----------|--------|
| Analytics runs only after the visitor accepts | `src/components/Analytics.astro` (script is not fetched before Accept) |
| The analytics choice is kept in local storage under one key and is never sent | `Analytics.astro` |
| The theme choice is kept in local storage | `src/scripts/theme-init.js` |
| The podcast speed and position are kept in local storage and never leave the device | feature 013 spec FR-012d; `src/scripts/ipod/podcast-rules.ts` (`notatki.podcast.v1`) |
| Declining after accepting stops measuring and deletes the `_ga` cookies the site can reach | `Analytics.astro` (`stop`) |
| The withdrawal control is the footer "Analytics choice" button | `SiteFooter.astro` |
| Google processes the analytics data | owner decision 2026-12-19 (GA4 chosen) |
| Contact email | `src/config/site.ts` |
| Every other claim (what Google collects, retention, location, legal basis) | owner answer to an open question |

### Key Entities

- **Privacy statement**: one page per language with a fixed set of sections (what is measured, what stays on the device, who processes it, how to withdraw, contact). Facts come from the table above.
- **Analytics state**: whether a Measurement ID is set at build time. It decides whether the page describes analytics as active.

## Owner answers (2026-12-19, from the GA4 admin screens)

These facts have a source: the owner's GA4 settings, seen in screenshots on 2026-12-19. The page may state them.

- **Property**: one web data stream for `https://notatki.dev`. Enhanced measurement is on "Page views" only (no scroll, outbound click, site search or video events).
- **Retention**: event data 14 months; user data 14 months, and the user-data period restarts on new activity by the same visitor.
- **Granular location and device data collection**: on. The page states that approximate location down to city level and device details are recorded (owner wants to know where visitors come from).
- **Google signals**: off. **User-provided data collection**: off.
- **Data sharing with Google**: Google products and services off; modelling contributions off; recommendations off; technical support on (Google support staff may access the account when the owner asks for help).
- **Data processing terms**: Google's data processing terms were accepted on 19 December 2026. The page links to Google's terms and does not summarise where data is stored.
- **Country of business**: Portugal.
- **Consent signals**: not sent to Google (Consent Mode is not used); Google is not loaded until the visitor accepts.

## Open questions (owner)

Each one stays out of the page until answered.

1. **What Google collects (wording).** Owner supplied a list on 2026-12-19, said to follow Google's documentation. Categories the page may state for this site: page views and session activity (counts, duration, engagement); approximate location (country, region, city) derived from the network address; device and browser details (browser, operating system, device category, screen size, language); how the visitor arrived (source, medium, campaign, referrer). Left out because Enhanced measurement is off here: scrolls, outbound clicks, site search, video and file-download events. **Not yet confirmed against Google's help article ("Data collected by Google Analytics"):** the claim that the network address itself is not logged or stored. The page does not state it until the owner has checked that article and confirms the exact wording.
2. **Where the data is stored, and transfers outside the EU.** The owner supplied a description on 2026-12-19: traffic from the EEA, UK and Switzerland is collected on servers in those regions and then passed to Google's analytics servers for processing; network addresses are dropped at collection. It is unverified and, as written, it admits that data moves on to other Google servers, so it does not support a claim that data stays in the EU. The page therefore says no region and links Google's data processing terms (accepted 2026-12-19). The owner may add a sentence only after confirming exact wording in Google's own documentation.
3. **Legal basis and visitors' rights.** *Answered 2026-12-19 (owner "y" to the proposal):* the page names consent as the legal basis, lists the usual rights (access, correction, deletion, withdrawing consent, complaint) and names the Portuguese data protection authority (CNPD) as the place to complain. The exact wording is drafted from the owner's confirmation and is not legal advice; the owner may have an adviser review it before publishing.
4. **Who is the controller.** *Answered 2026-12-19:* the owner personally, named as on the About page, with the contact email from the site config.
5. **Guest authors.** *Answered 2026-12-19:* the page says nothing about author names and photos.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: From the banner, a visitor reaches the Privacy page in one click, and from any page in the footer in one click, in both languages.
- **SC-002**: The page is readable in under 3 minutes (about 600 words or fewer per language) and answers: what is measured, who gets it, what stays on my device, how do I stop it.
- **SC-003**: Every statement of fact on the page has a source in the table above or a recorded owner answer. A review finds zero unsourced statements.
- **SC-004**: A test fails when the list of stored items on the page and the items used in the code differ (a new storage key without a page update fails the build).
- **SC-005**: With a Measurement ID set, no text on the site says "0 trackers"; without one, the page does not describe analytics as active. Both are checked by a script.
- **SC-006**: Lighthouse accessibility is 100 and the SEO check script passes for both language versions; no layout shift.

## Assumptions

- The page lives next to the other document pages (the contributor guide pattern: content files under `src/content/docs`, one per language, with a page key in the route table).
- The footer gets one extra link, in the same style as the existing "Tags" and "Contribute" links.
- The banner text stays short; it gains one link and no new buttons.
- The page is plain text with headings; no diagram, no iPod screen, no interactivity.
- The CLAUDE.md rule "never invent facts" applies in full: where the owner has not answered, the sentence is not written.

## Dependencies

- Feature 013: its spec gets the one-line note (FR-013).
- PR #22 (GA4 consent banner): the banner and the footer button exist on `main`.
- The owner's answers to the open questions, and a native review of the Ukrainian text.
