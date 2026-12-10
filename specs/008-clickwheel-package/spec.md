# Feature Specification: Clickwheel package

**Feature Branch**: `008-clickwheel-package`

**Created**: 2026-12-09

**Status**: Draft

**Input**: User description: "Extract the click wheel player (`src/components/ipod`, `src/scripts/ipod`, `src/styles/ipod.css`) into a standalone open source package named clickwheel, MIT licence. Framework-agnostic element plus one stylesheet. The Astro wrapper in this repo becomes a thin adapter. Develop as a workspace package in this repo first; publish only after feature 007 is finished and the owner approves. No Apple marks. No tracks, covers or site copy bundled. Fonts are not bundled."

Scope: a reusable, documented package that gives any web page the click wheel player built for the About page (feature 007): a device with a screen, a click wheel, menu, list, reading and Now Playing screens, and optional audio playback. The About page keeps working and uses the package. This feature does not change what the About page shows, and does not publish anything without the owner's approval.

## Clarifications

### Session 2026-12-09

- Q: What is the package called? → A: **clickwheel**. It was not found on the npm registry on 2026-12-09 (a lookup returned 404). The name is checked again right before the first publish.
- Q: Which licence? → A: MIT.
- Q: When does it publish? → A: Not before feature 007 is finished and the owner approves. Until then it lives in this repo as a workspace package.
- Q: Can the name or text use Apple's marks? → A: No. No "iPod", "Click Wheel" as a brand, Apple logo, icon, or copied artwork. The README says "inspired by" the portable players of the 2000s, and carries a short non-affiliation note.
- Q: How does a developer give the player its content: HTML, JSON, or both? → A: HTML only. Sections, items and tracks are child elements inside the player element, and labels are attributes. There is no JSON data property in v1.
- Q: Where does the package live: this repo or its own? → A: In this repo as a workspace folder (`packages/clickwheel`) until it is stable (1.0). A split into its own repository is decided later.
- Q: First published version? → A: 0.x (starting at 0.1.0). 1.0.0 comes when the API is stable and the demo and docs are done. While 0.x, a breaking change raises the minor version and the changelog says so.
- Q: Where does the demo live? → A: A standalone plain-HTML demo in `packages/clickwheel/demo`, with no blog page. Public hosting (for example GitHub Pages) is decided later.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Add the player to a plain HTML page (Priority: P1)

A developer finds the package, installs it, adds one script and one stylesheet to a static page, writes the content as markup or data, and sees a working player. They do not need a framework.

**Why this priority**: This is the reason the package exists. If it is not easy in plain HTML, it is not reusable.

**Independent Test**: In an empty project with no framework, follow the README only. A working player appears in under 10 minutes.

**Acceptance Scenarios**:

1. **Given** an empty HTML page, **When** the developer follows the README quick start, **Then** the player renders and the wheel moves the selection.
2. **Given** content supplied by the developer, **When** the page loads, **Then** the player shows that content and none of this site's text.
3. **Given** JavaScript is off, **When** the page loads, **Then** the supplied content still reads as plain HTML (progressive enhancement, as on the About page).

---

### User Story 2 - The About page uses the package (Priority: P1)

The site owner replaces the in-repo player code with the package. The About page looks and behaves exactly as before.

**Why this priority**: The package is only proven if the real site runs on it. It also stops two copies from drifting apart.

**Independent Test**: Compare the About page before and after in both languages and both themes (screenshots, existing tests, quickstart from feature 007). No visible or behavioural difference.

**Acceptance Scenarios**:

1. **Given** the package is in place, **When** the About page is built, **Then** no player logic remains in `src/` except a thin Astro adapter.
2. **Given** the existing player tests, **When** they run against the package, **Then** they pass.
3. **Given** the About page in English and Ukrainian, **When** compared with the version before extraction, **Then** layout, themes and keyboard behaviour are unchanged.

---

### User Story 3 - Theme it and translate it (Priority: P2)

A developer changes colours, fonts and the device finish (silver or black) with CSS custom properties, and supplies their own labels in any language.

**Why this priority**: Without this the package only fits this one site.

**Independent Test**: Override the documented properties and labels in a demo page. Colours, fonts and labels change, with no edit to package files.

**Acceptance Scenarios**:

1. **Given** the documented custom properties, **When** the developer overrides them, **Then** the player changes accordingly in light and dark.
2. **Given** a set of labels in another language, **When** supplied, **Then** every visible and spoken string uses them, and none stays in English.
3. **Given** no font is supplied, **When** the player renders, **Then** it falls back to a system font and stays readable.

---

### User Story 4 - Play audio the developer supplies (Priority: P2)

A developer passes a list of tracks (title, artist, cover, audio URL). The player offers Play, Pause, Next, Previous and a Now Playing screen.

**Why this priority**: It is a headline feature of the player, but the player is useful without it.

**Independent Test**: Supply two tracks in the demo. Playback, track change and progress work. Supply none: no Play control and no Music entry show.

**Acceptance Scenarios**:

1. **Given** tracks, **When** the visitor presses Play, **Then** audio plays and Now Playing shows title, artist, position and progress.
2. **Given** no tracks, **When** the player renders, **Then** no audio control appears.
3. **Given** the package, **When** its files are inspected, **Then** no audio, cover or text from this site is inside.

---

### User Story 5 - Trust and maintain it (Priority: P3)

A developer sees a licence, a changelog, versioned releases, typed exports and a demo page. A maintainer can release a fix without breaking the blog.

**Why this priority**: Open source needs this to be adopted, but it comes after the player works.

**Independent Test**: A dry-run pack shows only the intended files, types resolve in a TypeScript project, and the demo builds from a clean checkout.

**Acceptance Scenarios**:

1. **Given** a dry-run pack, **When** its file list is read, **Then** it holds only built code, styles, types, README and LICENSE.
2. **Given** a TypeScript project, **When** it imports the package, **Then** the public API has types.
3. **Given** a breaking change to the public API, **When** released, **Then** the major version is raised and the changelog says so.

---

### Edge Cases

- A page has two players: they must not share state or ids.
- Content is missing a section or a label: the player falls back or fails with a clear message, never silently shows blank screens.
- The wheel is used with touch, mouse, keyboard and a screen reader: every function is reachable by keyboard, as on the About page.
- `prefers-reduced-motion` is set: motion is removed, as on the About page.
- The package loads with no browser (server rendering): importing it must not throw.
- The host page supplies a strict Content Security Policy: the package must not need inline scripts.
- Audio fails to load or the user's browser blocks autoplay: the player shows a clear state and does not freeze.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The package MUST be named `clickwheel`, MIT licensed, with a LICENSE file and a README.
- **FR-002**: It MUST work in a plain HTML page with one script and one stylesheet, without any framework.
- **FR-003**: It MUST give the same behaviour as the About page player: wheel (turn, centre, Menu, Previous, Next, Play/Pause), menu, list, reading and Now Playing screens.
- **FR-004**: All content (sections, items, labels, tracks, covers) MUST come from the host page as HTML child elements and attributes inside the player element. The package MUST NOT require a JSON data property in v1. The package MUST NOT contain this site's text, audio, covers or personal data.
- **FR-005**: Visible and spoken labels MUST be replaceable, including right-to-left or other scripts, with English as the default.
- **FR-006**: Colours, fonts, size and finish (silver, black) MUST be set with documented CSS custom properties. Fonts MUST NOT be bundled. A system fallback MUST be defined.
- **FR-007**: It MUST keep accessibility parity with the About page: keyboard access, visible focus, screen reader names and states, `prefers-reduced-motion`, and WCAG AA contrast with default tokens.
- **FR-008**: It MUST keep the About page's base layer: content readable as HTML without JavaScript.
- **FR-009**: Audio MUST be optional. With no tracks, no audio control appears. With tracks, Play, Pause, Next, Previous and progress work.
- **FR-010**: No Apple marks MUST appear in the package name, README, code, comments, class names or art. The README MUST say it is inspired by early-2000s portable players and is not affiliated with or endorsed by Apple.
- **FR-011**: The artwork MUST be original (drawn in CSS), as in feature 007.
- **FR-012**: This repo MUST consume the package through a workspace link. The Astro component MUST become a thin adapter. The About page MUST not change visibly or behaviourally.
- **FR-013**: The public API (element name, attributes, properties, events, custom properties, data format) MUST be documented and typed. Internal parts MUST NOT be exported.
- **FR-014**: Multiple players on one page MUST work independently, and importing the package on a server MUST NOT fail.
- **FR-015**: It MUST NOT require inline scripts or styles, and MUST send no network requests of its own except loading audio the host supplies.
- **FR-016**: Package size MUST stay small: script under 15 kB gzip and stylesheet under 10 kB gzip, excluding host audio and fonts. (Starting budget; the plan confirms it against the current code.)
- **FR-017**: A standalone demo page in `packages/clickwheel/demo` (no blog page) MUST show the player with sample content and test tones or clearly licensed audio, and MUST build from a clean checkout.
- **FR-018**: Nothing MUST be published to npm, and no tag or release MUST be created for the package, without the owner's explicit approval, and not before feature 007 is finished.
- **FR-019**: Build and publish tooling, and any new dependency, MUST be proposed and approved by the owner before use (CLAUDE.md, constitution principle V).
- **FR-020**: Versioning MUST follow semver, starting at 0.1.0 (breaking changes raise the minor version until 1.0.0), with a changelog generated from Conventional Commits. Publishing with provenance MUST be decided in the plan, building on release-please from feature 006.

### Key Entities

- **Player content**: sections, each with a title, optional items and text, and a cover glyph. Supplied by the host.
- **Labels**: the set of strings for buttons, screen titles and spoken states, with English defaults.
- **Track**: title, artist, cover, audio URL, optional duration. Supplied by the host.
- **Theme**: the documented custom properties (colours, fonts, finish, size).

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: A developer with no framework gets a working player on a page in under 10 minutes using only the README.
- **SC-002**: The About page is visually and behaviourally identical before and after extraction in 2 languages and 2 themes. All existing player tests pass.
- **SC-003**: A dry-run pack contains 0 files from this site's content, audio or covers, and 0 Apple marks (checked by search).
- **SC-004**: The player passes an automated accessibility check and the manual keyboard and screen reader pass from feature 007, with 0 serious issues.
- **SC-005**: The script is under 15 kB gzip and the stylesheet under 10 kB gzip.
- **SC-006**: The About page keeps Lighthouse 95+ and adds no layout shift.
- **SC-007**: The demo builds from a clean checkout with one command.

## Assumptions

- The player code from feature 007 is stable enough to extract once 007 is finished; its API may change until then.
- The element, state machine, wheel maths and audio player are already separated (`machine.ts`, `wheel.ts`, `player.ts`, `element.ts`), so extraction is mostly a move plus an API pass.
- The artwork can be published under MIT. The tracks and cover used on the About page (CC BY 4.0) stay in this repo and are not part of the package.
- Fonts are loaded by the host. Source Sans 3 is OFL, so the README may recommend it.
- The package lives in `packages/clickwheel` in this repo until 1.0. A split into its own repository is decided later.
- The package is for browsers that support custom elements. Older browsers are not supported.

## Open Questions

- **Tooling**: which bundler and publish flow (for example `tsup` or Vite library mode, npm provenance) are acceptable as new dependencies? Needs the owner's approval before the plan.
- **Demo hosting**: GitHub Pages or none? Decided later.
- **Provenance and releases**: one release-please config for the blog and the package, or separate?
