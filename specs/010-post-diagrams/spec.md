# Feature Specification: Post diagrams

**Feature Branch**: none (the repository works on `main` until the merge rule of feature 006 is active)

**Created**: 2026-12-10

**Status**: Draft

**Input**: User description: "010 Post diagrams: let a post show a real diagram instead of an ASCII sketch. A reusable figure for posts that draws an inline SVG diagram in the site's own look (flat, theme colours, mono labels), works in light and dark themes, has a title and a long text description for screen readers and a visible caption, scales from 320 px to the reading column without sideways scroll, ships no JavaScript and no new dependency, and has the labels in the language of the post. First use: three diagrams for the BFF series. Part 1: the browser calling many endpoints without a BFF, and one call to a BFF that calls them, with the response shape reduced. Part 2: the browser, the BFF and the backend, with the httpOnly token cookie the browser cannot read, the readable sessionActive cookie, and the 401 clean-up. Part 3: one pod with a BFF container and a backend container talking over localhost, against the public route that leaves the pod and comes back. The ASCII diagrams in those three posts (both languages) are replaced by the new figures. Out of scope: animation, interactive diagrams, a diagram library such as Mermaid, images as files, a visual editor, row glyph tiles in lists (separate idea), covers and share cards."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Understand a flow from a picture (Priority: P1)

A reader opens a post about architecture and sees a clear diagram of the flow that the text describes. They understand who calls whom, and what is hidden or reduced, in a few seconds, before they read the paragraphs.

**Why this priority**: This is the reason for the feature. The three BFF posts already describe flows that the ASCII sketches only hint at.

**Independent Test**: Open each of the three BFF posts in both languages. Check that a diagram sits where the sketch was, that it shows every item the post names for that flow, and that its labels are in the language of the page.

**Acceptance Scenarios**:

1. **Given** part 1 of the series, **When** the reader reaches the problem section, **Then** a diagram shows a browser calling several endpoints. **When** the reader reaches the section that explains the BFF, **Then** a second diagram shows the browser calling one BFF that calls the endpoints and returns a reduced response. Both use the same items in the same places, so the reader can compare them.
2. **Given** part 2, **When** the reader reaches the section about the two cookies, **Then** a diagram shows the browser, the BFF and the backend, the token cookie that the browser cannot read, the cookie that the browser can read, and the clean-up when the backend answers 401.
3. **Given** part 3, **When** the reader reaches the section about calls inside the pod, **Then** a diagram shows one pod with a BFF container and a backend container joined by a local call, against a public route that leaves the pod and comes back.
4. **Given** the Ukrainian version of any part, **When** the reader opens the diagram, **Then** every label is Ukrainian, except names that are the same in both languages (BFF, JWT, localhost, pod, HTTPS).

---

### User Story 2 - Read the diagram without seeing it (Priority: P1)

A reader who uses a screen reader, or whose browser shows no images, gets the same information as the picture gives. The diagram has a short title, a long description that walks through the flow step by step, and a visible caption that says what the diagram shows.

**Why this priority**: The site's rules require WCAG AA. A diagram that only sighted readers can use breaks them.

**Independent Test**: Read each diagram with a screen reader or through the accessibility tree. Check that the title, the description and the caption exist and that the description alone explains the flow.

**Acceptance Scenarios**:

1. **Given** a diagram, **When** a screen reader reaches it, **Then** it announces the title and gives access to the full description.
2. **Given** a diagram, **When** a sighted reader looks at it, **Then** a visible caption states what it shows.
3. **Given** a diagram, **When** the text description is read on its own, **Then** it names every actor, every arrow and every marked fact that the picture shows.
4. **Given** the words in the picture are small, **When** the reader zooms the page to 200%, **Then** the labels stay readable and nothing is cut off.

---

### User Story 3 - Fit the site in any theme and screen (Priority: P2)

The diagrams look like part of the site: flat, in the theme colours, with mono labels. They work in the light and the dark theme, from a 320 px phone to the desktop reading column, and they add no script and no heavy file.

**Why this priority**: The site is part of the proof of craft. A pasted picture in the wrong colours, or a diagram that scrolls sideways on a phone, would break the design rules.

**Independent Test**: Open each diagram in both themes at 320 px, 768 px and 1280 px. Check colours, contrast, no sideways scroll, and the page weight.

**Acceptance Scenarios**:

1. **Given** the dark theme, **When** a diagram is shown, **Then** it uses the dark theme colours and every text and line passes the contrast rule.
2. **Given** a 320 px screen, **When** a diagram is shown, **Then** it has no sideways scroll and its text stays readable.
3. **Given** a page with a diagram, **When** the page loads, **Then** no script is added and the layout does not shift.
4. **Given** a reader who has turned on forced colours or high contrast, **When** a diagram is shown, **Then** the lines and text stay visible.

---

### Edge Cases

- A very long label in Ukrainian: the label wraps or the box grows, and the text is not cut off.
- A diagram with many items on a 320 px screen: the layout reflows or scales so that the text stays readable, and does not shrink below the readable size.
- Browser translation: names such as `sessionActive` or `localhost` are not translated.
- A post that has no diagram: nothing changes.
- A diagram whose description is missing: the build must stop and name the post file.
- The diagram appears in a post list, a feed or a share card: it must not, because it is body content only. The RSS item shows the text of the post as before.
- Printing: the diagram prints in dark lines on a light background.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: A post MUST be able to place a diagram inside its text, as part of the body, in either language.
- **FR-002**: Every diagram MUST have a short title, a visible caption and a long text description, and the build MUST fail and name the post file when one of them is missing.
- **FR-003**: The long description MUST name every actor, every connection and every marked fact that the picture shows, so it can replace the picture.
- **FR-004**: A diagram MUST use the site's theme colours and the site's mono typeface for labels, and MUST look correct in the light theme, the dark theme and under forced colours.
- **FR-005**: A diagram MUST scale from a 320 px screen to the reading column with no sideways scroll, and its text MUST stay readable at every size and at 200% text zoom.
- **FR-006**: A diagram MUST add no JavaScript, no new dependency and no extra file request.
- **FR-007**: Labels MUST be in the language of the post. Names that are the same in both languages MUST NOT be translated, and browser translation MUST NOT change them.
- **FR-008**: Text and lines in a diagram MUST meet the AA contrast rule against their background in both themes.
- **FR-009**: Diagrams MUST follow the design rules of `docs/design.md`: flat, no gloss, no Apple art, original drawing, no decoration without meaning.
- **FR-010**: The three BFF posts MUST each show their diagrams in both languages, and the ASCII sketches that they replace MUST be removed from the text.
- **FR-011**: A diagram MUST NOT appear in lists, feeds or share cards.
- **FR-012**: The diagrams for part 1 MUST show both situations (without and with a BFF, in the two places where the post now has a sketch) and the reduced response. The diagram for part 2 MUST show the token cookie that the browser cannot read, the readable `sessionActive` cookie and the clean-up on 401. The diagram for part 3 MUST show the local call inside the pod and the public route that leaves the pod and comes back.

### Key Entities

- **Diagram**: A drawing placed in a post. Has a title, a caption, a long description, a language, and the labels of its items.
- **Item**: One actor or marked fact in a diagram (the browser, the BFF, a cookie). Has a label in the post's language.
- **Connection**: A line or arrow between two items, with an optional label (for example "localhost").

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Each of the three BFF posts shows its diagrams in both languages, and 0 ASCII flow sketches remain in them.
- **SC-002**: 100% of diagrams have a title, a visible caption and a long description, and the build fails when one is missing.
- **SC-003**: Every text and line pair in every diagram passes the AA contrast rule in both themes (0 failures in the contrast check).
- **SC-004**: At 320 px, 768 px and 1280 px there is no sideways scroll on any page with a diagram, and the smallest label is at least 12 px tall on screen.
- **SC-005**: A page with a diagram adds 0 bytes of JavaScript and 0 extra file requests, and keeps layout shift at 0.
- **SC-006**: Pages with diagrams keep scores of 95 or more in every Lighthouse category on mobile and desktop.
- **SC-007**: A reader who only has the text description can answer, for each diagram, who calls whom and what is hidden or reduced (checked by reading the description alone).

## Assumptions

- The diagrams are drawn by hand for each post and kept in the post's folder or the content system. There is no generator and no visual editor.
- Labels are written per language in the post's own file, so the two language versions can differ in length and wording.
- The ASCII sketches are replaced, not kept as a fallback, because the long description already serves readers who cannot see the picture.
- The diagram style stays flat: boxes, lines and arrowheads in theme colours, mono labels, no gradients and no window chrome, because gloss is budgeted to a few places (`docs/design.md`).
- Posts other than the BFF series are not changed. Any later post can use the same figure.
- This feature depends on the post pipeline (feature 002) and the theme tokens (feature 001).
- Row glyph tiles for lists, covers and share cards are separate ideas and stay out of scope.
