# Feature Specification: Site foundation

**Feature Branch**: `001-site-foundation`

**Created**: 2026-12-07

**Status**: Draft

**Input**: User description: "001 site foundation"

Scope: the shared base every later feature builds on: design tokens, self-hosted fonts, the Aqua page shell, the English and Ukrainian page structure, theme handling, and the baseline accessibility and performance behaviour. No posts, home content, search, comments or deploy (features 002 to 006).

## Clarifications

### Session 2026-12-07

- Q: Which pages should exist at the end of this slice, in both languages? → A: Home, placeholder pages for every planned section (`/posts`, `/guides`, `/about`, `/tags`), and the 404 page.
- Q: Should the site root redirect visitors to Ukrainian based on their browser language? → A: No. The root always shows English and `/uk` always shows Ukrainian; only the language switcher changes language.
- Q: With JavaScript turned off, what should the theme toggle do? → A: It is hidden, and the theme follows the system setting.
- Q (amendment, 2026-12-09): Where do the language switcher and the theme toggle sit? → A: In the footer, in one preferences row, so the header holds only the site name and the navigation. The behaviour in FR-005a and FR-010 does not change. The language switcher shows both languages as pills, the current one active.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Open a page in the Aqua shell (Priority: P1)

A visitor opens any page and sees the Notatki shell: pinstripe ground, window chrome with decorative traffic lights, the site name, a navigation, a footer, and a content area. The shell looks the same on every page and holds placeholder content only for now (a page that says what it is, never lorem ipsum).

**Why this priority**: Every later page is built inside this shell; without it nothing can be reviewed.

**Independent Test**: Open the placeholder home page and one section page at 375, 768 and 1280px; both show the same shell, readable text, and a working footer and navigation.

**Acceptance Scenarios**:

1. **Given** a visitor on any page, **When** the page loads, **Then** the shell (chrome, navigation, content area, footer) appears with no layout shift.
2. **Given** a viewport narrower than 600px, **When** a page loads, **Then** the Aqua window goes full-bleed with no horizontal scrolling.
3. **Given** a page with prose, **When** it renders, **Then** the reading column is no wider than 65ch and text meets high contrast.
4. **Given** decorative chrome such as traffic lights, **When** a screen reader or keyboard user navigates, **Then** the chrome is skipped and never receives focus.

---

### User Story 2 - Read the site in English or Ukrainian (Priority: P1)

A visitor reads the site in English or Ukrainian. Both languages have the same page structure. A language switcher on every page takes the visitor to the same page in the other language, or says clearly that the translation does not exist yet.

**Why this priority**: Bilingual publishing is a constitutional requirement (principle II); retrofitting it later is costly.

**Independent Test**: On each placeholder page, switch language both ways and confirm the destination, the page language, and the localized title and description.

**Acceptance Scenarios**:

1. **Given** an English page, **When** the visitor uses the language switcher, **Then** they land on the same page in Ukrainian, and back again.
2. **Given** a page with no translation, **When** the visitor uses the switcher, **Then** they see a written explanation, not a broken link.
3. **Given** any page, **When** a search engine reads it, **Then** it finds the page language, a canonical URL, and links to the other language version.
4. **Given** Ukrainian text with the letters і, ї, є and ґ, **When** it renders in every shipped font and weight, **Then** all four letters display correctly.
5. **Given** the longest Ukrainian navigation and footer strings, **When** rendered at 320px and 200% zoom, **Then** nothing is clipped or overlaps.

---

### User Story 3 - Choose light or dark appearance (Priority: P2)

A visitor sees the light Aqua theme or the graphite dark theme according to their system setting, and can override it with a toggle in the navigation. The choice persists across pages and visits and never flashes the wrong theme on load.

**Why this priority**: Both themes are approved and the toggle is part of the shell, but the site is usable with one theme.

**Independent Test**: With the system set to dark, load a page and confirm dark with no flash; toggle to light, reload and navigate, and confirm light persists.

**Acceptance Scenarios**:

1. **Given** no saved choice and a dark system setting, **When** a page loads, **Then** the dark theme shows from the first paint.
2. **Given** the visitor toggles the theme, **When** they reload or open another page, **Then** their choice is kept.
3. **Given** either theme, **When** any text and background pair is checked, **Then** it meets WCAG AA contrast.
4. **Given** the toggle, **When** used by keyboard, **Then** it is focusable, labelled, and shows which theme is active.

---

### User Story 4 - Navigate by keyboard and with assistive tech (Priority: P2)

A keyboard or screen-reader user can skip to the content, move through every control in a logical order with a clearly visible focus ring, and is not disturbed by motion if they prefer reduced motion.

**Why this priority**: Accessibility is a launch requirement, but it is verified on the shell built in Story 1.

**Independent Test**: Tab through a page from the top; the skip link appears first and works, focus is always visible in both themes, and with reduced motion on, no animation plays.

**Acceptance Scenarios**:

1. **Given** a page just loaded, **When** the visitor presses Tab once, **Then** a visible skip link appears and moves focus to the main content when activated.
2. **Given** any interactive element, **When** it has focus, **Then** a focus ring at least 3px wide is visible in both themes.
3. **Given** a system preference for reduced motion, **When** state changes happen, **Then** no animation plays.
4. **Given** any interactive target, **When** measured, **Then** it is at least 44px in its smaller dimension.

---

### User Story 5 - Find contact links and the bio line (Priority: P3)

A recruiter sees the bio line and the footer on every page. The LinkedIn, GitHub and email links are reachable in one click once the owner supplies the URLs; until then, they are absent and not invented.

**Why this priority**: It is a recruiter signal, but the real URLs are not available yet.

**Independent Test**: Check the shell on any page: bio line and footer present; no link points to an invented address.

**Acceptance Scenarios**:

1. **Given** any page, **When** it renders, **Then** the bio line "Software engineer, Lisbon (remote-friendly)" is visible or reachable in the shell.
2. **Given** the owner has not provided a URL, **When** the footer renders, **Then** that link is omitted or marked as pending in code, never a made-up address.
3. **Given** the footer, **When** it states a quality metric, **Then** the metric comes from a measured result, otherwise it is not shown.

---

### Edge Cases

- A visitor opens an address that does not exist: a written, themed 404 page appears in the language implied by the address, with a way home.
- A visitor has JavaScript disabled: pages stay fully readable and navigable; the theme follows the system setting and the toggle is hidden.
- A visitor's saved theme is invalid or missing: the system setting is used. The site stores no language preference; the address sets the language.
- Very long words or titles, in either language: text wraps and never overflows its container.
- Print: not designed in this slice; text prints legibly and chrome is not required.
- A font fails to load: the fallback font keeps layout stable and text readable.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The site MUST provide a shared shell on every page: pinstripe ground, window chrome with decorative traffic lights hidden from assistive tech, navigation, content area, bio line and footer.
- **FR-001a**: This slice MUST ship, in both languages, these pages: home, posts list, guides list, about, tags index, and 404. Each section page holds a short, honest "coming soon" note that says what the page will contain. The navigation links to all of them.
- **FR-002**: The shell MUST be responsive from 320px to wide desktop; below 600px the window goes full-bleed.
- **FR-003**: Design tokens (colour, spacing on a 4px base, radius, type, motion) MUST be defined once and used everywhere; no one-off pixel values.
- **FR-004**: Both the light Aqua theme and the dark graphite theme from `docs/design.md` MUST be provided, with every text and background pair meeting WCAG AA, with one documented exception: white text on the approved jelly gradient (the active pill and the primary button). The owner accepted this exception on 2026-12-07.
- **FR-005**: The theme MUST default to the system setting, offer a persistent manual toggle, and never flash the wrong theme on load.
- **FR-005a**: Without JavaScript, the theme toggle MUST be hidden and the theme MUST follow the system setting. The language switcher MUST still work, because it is a plain link.
- **FR-006**: Gloss (gradients and highlights) MUST appear only on the active pill, the primary button, the selected row and the traffic lights; no glow, blur or backdrop effects.
- **FR-007**: Open Sans, Source Sans 3 and JetBrains Mono MUST be self-hosted, in weights 400, 600 and 700 only, with a Cyrillic subset verified for і, ї, є and ґ; no third-party font requests at runtime.
- **FR-008**: Every page MUST exist in English and Ukrainian with localized navigation, footer and metadata; the site MUST declare the page language.
- **FR-008a**: The site MUST NOT redirect or change language automatically based on browser language or location; a page's language is set only by its address.
- **FR-009**: Every page MUST declare a canonical URL and links to its alternate language version; the site base URL MUST be defined in a single place.
- **FR-010**: A language switcher MUST be on every page, go to the equivalent page in the other language, and say so clearly when no translation exists.
- **FR-011**: The shell MUST include a skip link, a visible focus ring of at least 3px in both themes, keyboard operation for all controls, targets of at least 44px, and no dependence on hover.
- **FR-012**: Motion MUST be limited to state changes of at most 150ms and MUST be removed under a reduced-motion preference.
- **FR-013**: Pages MUST send no client JavaScript beyond what theme handling needs, and MUST include no analytics or trackers.
- **FR-014**: The site MUST include written, themed 404 pages in both languages.
- **FR-015**: The bio line MUST read "Software engineer, Lisbon (remote-friendly)" in English, with a natural Ukrainian version; availability copy MUST NOT claim openness to roles.
- **FR-016**: LinkedIn, GitHub and email links MUST NOT be invented; they are included only when the owner provides them.
- **FR-017**: Images and fonts MUST be sized so that loading causes no layout shift.
- **FR-018**: Placeholder page copy MUST be real, short, honest text in both languages; no lorem ipsum.

### Key Entities

- **Language**: English or Ukrainian; determines page text, metadata and address prefix.
- **Page**: a routable view that exists in each language and links to its counterpart.
- **Theme**: light or dark, with the system default and the visitor's saved override.
- **Design token**: a named value (colour, space, radius, type, motion) with a light and a dark variant where relevant.
- **Site settings**: the single base URL, site name, bio line and contact links (each pending until provided).

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Each placeholder page type scores 95 or higher on the Lighthouse performance, accessibility, best-practices and SEO categories, in both languages and both themes. The 404 pages are exempt from the SEO category: they carry `noindex` on purpose, so Lighthouse scores them 60 on SEO. They must still score 95 or higher on the other three categories.
- **SC-002**: Cumulative layout shift is 0 on every page; the first paint already shows the correct theme.
- **SC-003**: A keyboard-only user reaches the main content in one key press from page load and can operate every control without a pointer.
- **SC-004**: A visitor can switch language and land on the equivalent page in one click from any page.
- **SC-005**: 100% of text and background pairs in both themes, except the documented jelly-gradient exception in FR-004, meet WCAG AA contrast (4.5:1 normal text, 3:1 large text and UI parts).
- **SC-006**: Every page renders without clipping or horizontal scroll at 320px, 375px, 768px and 1280px, at 200% zoom, with the longest Ukrainian strings.
- **SC-007**: Zero third-party requests and zero tracking scripts load on any page.
- **SC-008**: The slice passes the review gate in `docs/design.md`: a representative set of screenshots (all three widths, both themes, both languages and the 404 page) plus the craft-rules walkthrough. The full matrix of widths, themes, languages and pages moves to feature 003, when the real pages exist.

## Assumptions

- English is the default language and lives at the site root; Ukrainian lives under a `/uk` prefix. Final routing is confirmed in the plan.
- The accent colour is blue, as in `docs/design.md`; changing it later is a token change only.
- The three iPod screens are not built in this slice; which page uses which is decided per page in later features. Only the shell and tokens they will need are prepared.
- Real content for home, posts, guides, about and tags, plus search, command palette, comments, RSS, OG images, CI and deploy belong to features 002 to 006.
- The footer quality line shows only metrics that have been measured; until measured, only true statements (no trackers, self-hosted fonts) appear.
- The domain is not yet known. LinkedIn, GitHub and email were provided on 2026-12-07 and live in one config file.
- Ukrainian copy for the placeholders is written for this slice and gets native review before publishing.
- Dependencies stay within the list in `CLAUDE.md` and the constitution. `@types/node` (dev only) was approved on 2026-12-07 for scripts and tests.

## Open Questions

- Production domain: not chosen. The site URL stays in one config value.
- Native Ukrainian review: all Ukrainian UI strings and placeholder copy need it before publishing.
- Footer Lighthouse score: stays `null` until feature 006 measures it in CI.
- Language-aware 404 on Vercel: the preview server returns the English 404 for `/uk/nope/` (risk R1). Decide in feature 006.
- `theme-color` meta follows the system, not a manual theme choice. Decide in a later slice.
