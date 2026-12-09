# Feature Specification: About as iPod

**Feature Branch**: `007-about-ipod`

**Created**: 2026-12-09

**Status**: Draft

**Input**: User description: "007 about as iPod: an About page designed as an iPod classic with a working click wheel. The screen shows career information as menu, list and Now Playing screens. On desktop the full page text shows beside the iPod, larger and readable, and the section selected on the iPod is highlighted. On mobile only the iPod shows, with the information inside the screen. The page must work as plain HTML without JavaScript."

Scope: the About page (`/about/` and `/uk/about/`). It shows the author's profile as an iPod classic with a working click wheel. A visitor turns the wheel to move through sections on the iPod screen. On wide screens the full text of the page shows beside the iPod, and the section chosen on the iPod is highlighted there. On phones only the iPod shows. The page is plain, readable HTML without JavaScript. This feature does not build the home page, tag pages, the post pipeline, search, comments or deployment.

## Clarifications

### Session 2026-12-09

- Q: Should this be part of feature 003 or its own feature? → A: Its own feature, numbered 007. The planned features 003 to 006 keep their numbers.
- Q: Should the text beside the iPod show only the chosen section, or the whole page? → A: The whole page. The section chosen on the iPod is highlighted.
- Q: `docs/design.md` excludes the click wheel. Is it allowed here? → A: Yes. The owner asked for a working click wheel on this page (sketch, 2026-12-09). It is allowed on the About page only, as original flat art with no Apple logo, icon or copied artwork. `docs/design.md` is amended to say so.
- Q: The selected row on the iPod screen has white text on the approved gradient, which is below AA contrast at its light end. Should the gradient be darkened, or should the exception be extended? → A: Extend the exception. The approved gradient stays. The constitution is amended (through `/speckit-constitution`) so the exception also covers the iPod selected row, under the same label rules as the pill.
- Q: What happens when the author supplies a section in one language only? → A: The build fails and names the missing language. A section needs content in both languages to appear, as posts do under feature 002.
- Q: What should the page show on screens between 600px and about 900px wide? → A: The iPod only, centred at a comfortable size, as on phones. The side-by-side layout starts at about 900px.
- Q: In what order should the main menu list the sections? → A: About me, What I have done, Talks, What I use, This blog, Contact. A section with no content is skipped, and the order of the others stays.
- Q: What should the iPod look like? → A: Owner reference photos (2026-12-09): a silver iPod classic with a white wheel for the light theme, and a black one with a dark wheel for the dark theme. They are recreated as original art drawn in CSS with realistic shading (owner decision: not flat). Nothing is copied: no photo, no cover art, no Apple mark. The wheel shows Menu, Previous, Next and Play/Pause, and all of them work (Previous and Next step the selection; Play/Pause runs an automatic tour, added at the owner's request on 2026-12-09). The battery is left out because it would do nothing (FR-010). The preview panel shows a large original typographic cover of the selected section.
- Q: What should Play/Pause do? → A: Play real music (owner decision, 2026-12-09). A short playlist of 3 royalty-free tracks, with Play, Pause, Next track and Previous track, and a Now Playing screen. The owner finds and supplies the music. Until tracks exist, the Music section and the Play button do not appear, and the automatic tour built earlier is removed.
- Q: Which content should the About page carry? → A: Three sections: what the author uses, what the author has done, and the public talks the author gave at meetups. The author supplies the facts. No fact is invented. A section with no supplied content does not appear in the menu or on the page.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Read the About page as plain text (Priority: P1)

A visitor opens the About page with JavaScript off, with a screen reader, or on a slow connection. They see a normal article: one H1, then one heading and text for each section. Nothing depends on the iPod.

**Why this priority**: This is the base layer. Every visitor, and every search engine, can read the page. The iPod only improves it.

**Independent Test**: Turn JavaScript off and open `/about/` and `/uk/about/`. All section text shows in reading order, and every control on the page works.

**Acceptance Scenarios**:

1. **Given** JavaScript is off, **When** a visitor opens the About page, **Then** all sections show as a plain article in a 65ch column, and no iPod control shows.
2. **Given** a screen reader, **When** it reads the page, **Then** it reads each section once, in order, with correct headings, and does not read the same text twice.
3. **Given** a section with no supplied content, **When** the page renders, **Then** that section does not appear in the article or on the iPod.
4. **Given** a section with content in English only, **When** the site builds, **Then** the build fails and names the section and the missing language.
5. **Given** the page has loaded and JavaScript runs, **When** the iPod appears, **Then** nothing on the page moves (no layout shift).

---

### User Story 2 - Browse with the click wheel on a wide screen (Priority: P1)

A visitor on a laptop sees the iPod on the left and the full page text on the right, in larger readable type. They turn the click wheel. The iPod screen moves its selection, and the matching section in the text is highlighted and shown. They press the centre button to open a section, and the Menu button to go back.

**Why this priority**: This is the reason for the feature. It is the memorable part of the site.

**Independent Test**: At 1280px, turn the wheel through every section. The highlight in the text always matches the selection on the screen.

**Acceptance Scenarios**:

1. **Given** the main menu, **When** the visitor turns the wheel clockwise, **Then** the selection moves down one row per step, and counter-clockwise moves it up.
2. **Given** a section is selected, **When** the visitor presses the centre button, **Then** the screen opens that section. A section with several items opens a list. A section with one text opens the reading screen.
3. **Given** a list, **When** the visitor selects an item and presses the centre button, **Then** the reading screen opens for that item.
4. **Given** the reading screen, **When** the visitor turns the wheel, **Then** the text on the screen scrolls, and the progress bar shows how far they have read.
5. **Given** any screen except the main menu, **When** the visitor presses the Menu button, **Then** the screen goes back one level.
6. **Given** the selection changes, **When** the screen updates, **Then** the matching section in the text beside the iPod is highlighted and scrolled into view.
7. **Given** reduced motion is on, **When** screens change, **Then** no slide, tilt or smooth scroll plays.

---

### User Story 3 - Use the iPod on a phone (Priority: P1)

A visitor on a phone sees only the iPod, full width. They drag a finger around the wheel and tap the buttons. The sections show inside the screen in text that is large enough to read.

**Why this priority**: Most visitors arrive on a phone. The page must work there as the author designed it.

**Independent Test**: At 375px, open the About page and read one full section on the iPod screen without zooming.

**Acceptance Scenarios**:

1. **Given** a viewport narrower than 600px, **When** the page loads, **Then** only the iPod shows, full-bleed, and the text beside it does not show.
2. **Given** a viewport from 600px to the wide breakpoint, **When** the page loads, **Then** only the iPod shows, centred, and it is never hidden.
3. **Given** a touch, **When** the visitor drags a finger around the wheel, **Then** the selection moves and the page does not scroll.
4. **Given** a touch outside the wheel, **When** the visitor drags, **Then** the page scrolls as normal.
5. **Given** the reading screen on a 375px phone, **When** a section opens, **Then** its body text is at least 16px and fits the screen width with no sideways scroll.
6. **Given** a phone user who prefers plain text, **When** they follow the "Read as plain text" link under the iPod, **Then** the page shows the plain article from User Story 1.

---

### User Story 4 - Operate the iPod by keyboard and assistive technology (Priority: P2)

A visitor who does not use a pointer moves through the iPod with the keyboard. The page tells assistive technology what is selected and which screen is open.

**Why this priority**: A working control that only a pointer can use is a fake control. The craft rules forbid fake controls.

**Independent Test**: Use only the keyboard to open every section, read it and return to the main menu.

**Acceptance Scenarios**:

1. **Given** the wheel has keyboard focus, **When** the visitor presses the arrow keys, **Then** the selection moves like a wheel turn.
2. **Given** a selection, **When** the visitor presses Enter or activates the centre button, **Then** the item opens. **When** they press Escape or activate the Menu button, **Then** the screen goes back.
3. **Given** any control, **When** it has focus, **Then** a visible focus ring shows in both themes.
4. **Given** the selection or screen changes, **When** the change happens, **Then** assistive technology announces the screen title and the selected item.
5. **Given** the keyboard focus order, **When** the visitor tabs through the page, **Then** focus never gets trapped, and the skip link still works.

---

### User Story 5 - Read it in Ukrainian and in both themes (Priority: P2)

A visitor reads the About page in Ukrainian, in light or dark. All labels, sections and screens are in the page language. The iPod follows the active theme.

**Why this priority**: The site is bilingual and themed. Every page must be both.

**Independent Test**: Open `/uk/about/` in light and dark at 375px and 1280px. Text is Ukrainian, the Cyrillic letters і, ї, є and ґ render in the iPod font, and every colour pair passes contrast.

**Acceptance Scenarios**:

1. **Given** the Ukrainian page, **When** it renders, **Then** every label, section title and button name is Ukrainian, and the language switcher goes to the English About page.
2. **Given** the dark theme, **When** the page renders, **Then** the iPod uses the approved dark iPod screens and no wrong-theme flash occurs.
3. **Given** a long Ukrainian title, **When** it shows in a row or a header, **Then** it wraps or shortens without breaking the layout.

---

### User Story 6 - Share a section (Priority: P3)

A visitor sends a link to one section. The person who opens it sees that section selected on the iPod and highlighted in the text. Without JavaScript the link jumps to that section in the plain article.

**Why this priority**: A link to a talk list or a tool list is useful. It is not needed for the first release.

**Independent Test**: Open `/about/#<section>` with and without JavaScript. The right section is shown each time.

**Acceptance Scenarios**:

1. **Given** a link to a section, **When** the page loads with JavaScript, **Then** the iPod opens on that section and the text highlights it.
2. **Given** a link to a section, **When** the page loads without JavaScript, **Then** the page scrolls to that section in the plain article.
3. **Given** the visitor opens a section on the iPod, **When** the section opens, **Then** the address updates to the section link without adding a history step.

---

### User Story 7 - Play music on the iPod (Priority: P2)

A visitor opens Music on the iPod, picks one of three songs and presses Select. The Now Playing screen opens and the song plays. They press Pause to stop it, Next for the next song and Previous to go back. The progress bar shows the song time.

**Why this priority**: It makes the iPod feel real, and it gives Play/Pause a true job. The page works without it.

**Independent Test**: With three tracks present, open Music, play track 1, pause, resume, skip to track 2 and back, and let a track end. No sound plays before the first press.

**Acceptance Scenarios**:

1. **Given** the page just loaded, **When** nothing was pressed, **Then** no audio is requested and nothing plays.
2. **Given** the Music list, **When** the visitor selects a track and presses Select, **Then** the Now Playing screen opens and that track plays.
3. **Given** a playing track, **When** the visitor presses Play/Pause, **Then** it pauses. **When** they press it again, **Then** it resumes from the same time.
4. **Given** a playing track, **When** the visitor presses Next, **Then** the next track plays. **When** they press Previous after 3 seconds, **Then** the track restarts. **When** they press it within 3 seconds, **Then** the previous track plays.
5. **Given** the last track ends, **When** it finishes, **Then** playback stops and the screen shows the track at the start, paused. A track that ends earlier moves on to the next track.
6. **Given** the Now Playing screen, **When** the visitor turns the wheel, **Then** nothing changes. There is no volume control (owner decision 2026-12-09: iOS ignores the page volume).
7. **Given** the visitor leaves the Now Playing screen with Menu, **When** a track is playing, **Then** it keeps playing, and Play/Pause still pauses it.
8. **Given** a track file that cannot load, **When** the visitor presses Play, **Then** the screen shows a written message, playback stops and the button resets.
9. **Given** JavaScript is off, **When** the visitor opens the page, **Then** each track in the plain article has a native audio control.

---

### Edge Cases

- Only one section has content. The menu shows one row and the page stays usable.
- No section has content. The page shows a written message instead of an empty iPod.
- A section has one item. It opens the reading screen directly, with no list.
- A talk or item has a very long title. It wraps in the reading screen and stays on one line, shortened, in a list row.
- A section links to a talk page, slides or a video on another site. The link is a plain link. The page never loads content from that site.
- The script fails or loads late. The iPod controls stay disabled until the script works, and the "Read as plain text" link shows the plain article.
- A visitor turns the wheel faster than the screen can update. The selection still ends on the right item.
- The viewport is a phone in landscape. The iPod fits without hiding the wheel or the screen.
- Text is enlarged to 200%. The page reflows with no sideways scroll. On a small phone the iPod screen keeps its shape, so it shows about one row and long titles shorten; the "Read the full text" link gives the full article at the larger size (owner decision 2026-12-09: accepted limit).
- The pointer leaves the wheel during a drag. The drag ends cleanly.
- Two tracks never play at once. Pressing Select on another track stops the first.
- The visitor presses Play with no track chosen. Track 1 starts.
- The tab is hidden while a track plays. It keeps playing, as a browser tab does.
- The visitor uses the browser back button. It leaves the About page, because section changes do not add history steps.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The About pages `/about/` and `/uk/about/` MUST show the author's profile as an iPod classic with a working click wheel, built from the three approved iPod screens in `docs/design.md`: main menu, list, and Now Playing.
- **FR-002**: The page MUST work as plain HTML without JavaScript. Without JavaScript, the page MUST show all sections as a readable article and MUST NOT show any iPod control.
- **FR-003**: The article text MUST exist once in the page and MUST be the source for both the plain article and the iPod screen. A screen reader MUST NOT read the same text twice.
- **FR-004**: The page MUST carry three sections, each shown only when the author has supplied content: what the author uses, what the author has done, and the public talks the author gave at meetups. The page MAY also carry sections built from facts already in the project record (the bio line, the purpose of the blog, and the contact links).
- **FR-005**: A section with no supplied content MUST NOT appear in the menu, on the iPod, or in the article. No section MUST show an empty or placeholder message. A section with content in one language only MUST fail the build with a message that names the section and the missing language. An item inside a section follows the same rule.
- **FR-006**: The main menu MUST list the sections that have content, in this order: About me, What I have done, Talks, What I use, This blog, Music, Contact, with the selected row in the approved selected-row style and a preview panel with an original cover. A section with several items MUST open the list screen. A section with one text MUST open the reading screen.
- **FR-007**: The reading screen MUST show the title and the meta line of the item, the scrollable text, and a progress bar that shows how far the visitor has read.
- **FR-008**: The click wheel MUST move the selection one step for each fixed amount of turn. Clockwise moves down or forward. Counter-clockwise moves up or back. Turning the wheel on the reading screen MUST scroll the text.
- **FR-009**: The wheel MUST accept a pointer drag, a touch drag, and a scroll gesture made over the wheel. A drag starts after the pointer has turned 12 degrees, so a tap does not count as a turn. A mouse wheel turns the click wheel only while keyboard focus is inside it. A touch drag on the wheel MUST NOT scroll the page. A touch outside the wheel MUST scroll the page as normal.
- **FR-010**: The iPod MUST have a centre button that opens the selected item, a Menu button that goes back one screen, and Previous and Next buttons. On the Now Playing screen of a track, Previous and Next skip tracks. On every other screen they step the selection like a wheel turn. A Play/Pause button MUST appear only when the Music section has tracks. Every visible control MUST work. The iPod MUST NOT show a battery or any control that does nothing.
- **FR-011**: Every control MUST work by keyboard: arrow keys turn the wheel, Enter acts as the centre button, and Escape acts as the Menu button. Every control MUST show a visible focus ring in both themes and have a target of at least 44px. The picture on the iPod screen (rows, header arrow) scales with the device and is exempt from 44px: its targets stay at least 24px high (WCAG 2.5.8), and the full-size controls (wheel buttons, Menu, Select, the plain-text link) cover the same actions.
- **FR-012**: When the screen or the selection changes, the page MUST announce the screen title and the selected item to assistive technology. The iPod MUST have an accessible name, and the wheel MUST have an accessible description of how to use it.
- **FR-013**: On viewports of about 900px and wider, the page MUST show the iPod beside the full page text. The text MUST be larger and more readable than the text on the iPod screen. The plan sets the exact breakpoint.
- **FR-014**: The section chosen on the iPod MUST be highlighted in the text beside it and MUST scroll into view. The highlight MUST NOT rely on colour alone.
- **FR-015**: On viewports narrower than the wide breakpoint, the page MUST show only the iPod, with the same text inside the screen. The iPod keeps a small gap to the screen edges. Up to the wide breakpoint the iPod is centred at a comfortable size, with the page ground around it.
- **FR-016**: On the reading screen at a 375px viewport, body text MUST be at least 16px and MUST NOT scroll sideways.
- **FR-017**: Under the iPod on phones, the page MUST show a "Read as plain text" link. It MUST switch the page to the plain article from FR-002. The plain article view MUST have a link back to the iPod view.
- **FR-018**: A section link MUST open the page with that section selected and highlighted. Without JavaScript the link MUST jump to that section in the plain article. Opening a section on the iPod MUST update the address without adding a history step.
- **FR-019**: The wheel, the iPod body and all covers MUST be original art drawn in CSS (two exceptions: the album cover supplied with the tracks, see FR-033, and the author's own photo on the About me cover; an LCD pixel grid lies over every menu cover, owner decision 2026-12-09): realistic shading (gradients, highlights, one soft drop shadow) is allowed on the iPod hardware, no Apple logo, no Apple icon, no copied artwork. Sound plays only after the visitor presses Play or Select on a track. Shading MUST stay inside the budget in `docs/design.md`: the selected row, the traffic lights and the iPod hardware (body, bezel, wheel, centre button) may use gradients. Nothing else on the page may. No glow, blur or backdrop-filter.
- **FR-020**: The selected row MUST use the approved jelly gradient with white text. This is a documented exception to the AA contrast rule, the same as the active pill and the primary button. Its labels MUST stay semibold, 16px or larger, with the dark text shadow. The constitution (v1.4.0) covers the selected row. The exception covers no other element.
- **FR-021**: Every other text and background pair on the page, in both themes, MUST meet AA contrast. Only the jelly-gradient pairs in FR-020 are exempt.
- **FR-022**: Every label, section title, button name and announcement MUST exist in English and Ukrainian, except the words printed on the iPod hardware itself. "Menu" on the wheel stays English in both languages (owner decision, 2026-12-09: a real iPod never had it in Ukrainian). The language switcher MUST go to the same page in the other language. The iPod font MUST show і, ї, є and ґ.
- **FR-023**: The page MUST follow the active theme and the manual toggle, with the approved light and dark iPod screens, and MUST NOT flash the wrong theme.
- **FR-024**: Screen changes MUST be state changes of at most 150ms. Under reduced motion, no slide, tilt, smooth scroll or animation MUST play.
- **FR-025**: The page MUST send no analytics and MUST NOT load content from any third-party site. The script for the iPod MUST be loaded only on this page.
- **FR-026**: The page MUST have a localized title, a description, a canonical URL and links to its language alternates, as every page does under feature 001.
- **FR-027**: The page MUST NOT invent personal facts, dates, employers, talk titles, metrics or quotes. Every fact MUST come from the author or from the project record.
- **FR-028**: All accessibility rules from feature 001 apply: skip link, visible focus, 44px targets, no hover-only meaning, and no layout overflow at 320px or at 200% text size.
- **FR-029**: The page content MUST live in one content source that the author can edit without changing page code. Adding a section or an item MUST NOT need a change to the iPod code.
- **FR-030**: `docs/design.md` MUST be updated so that it allows the click wheel on the About page only, as original art, and records the page as the user of all three iPod screens.
- **FR-031**: The page MUST carry a Music section with up to 4 tracks, shown only when the owner supplies tracks. Each track MUST have a title, an artist, a licence name, a link to its source, and an audio file stored on this site. A track without licence and source MUST fail the build. Licensed tracks (owner decision 2026-12-09): four CC BY 4.0 tracks by Ketsa from the Free Music Archive, cut to 60 seconds with fades. The credit says so. The audio files are committed.
- **FR-032**: No audio MAY load or play before the visitor presses Play or Select on a track. The audio file of a track MUST load only when that track is chosen. There MUST be no autoplay.
- **FR-033**: The Now Playing screen of a track MUST show an original typographic cover (exception, owner decision 2026-12-09: the album cover that came with the tracks, shown on Now Playing; the source page does not state a separate licence for the art; the owner confirmed on 2026-12-09 that the cover belongs to the artist's tracks and falls under the same CC BY 4.0 licence), the title, the artist, "n of N", a progress bar with elapsed and remaining time in mono type, and the state (playing or paused) by the Play/Pause button.
- **FR-034**: Play/Pause MUST toggle playback of the current track. With no current track it MUST start track 1. Next and Previous MUST follow User Story 7 scenario 4. A track that ends MUST move on to the next one, and playback MUST stop after the last.
- **FR-035**: The page MUST NOT offer a volume control. The wheel and the arrow keys do nothing on the Now Playing screen. The device sets the volume (owner decision 2026-12-09).
- **FR-036**: The credit (title, artist, licence, source link) of every track MUST show in the plain article, in both languages, so the licence terms are met without JavaScript.
- **FR-037**: When JavaScript is off, each track in the plain article MUST have a native audio control that loads its file only when played. With JavaScript on, those controls MUST be hidden because the iPod replaces them.
- **FR-038**: When a track fails to load or play, the screen MUST show a written message in the page language, playback MUST stop, and Play/Pause MUST reset.

- **FR-039**: On a reading screen that has links, Select MUST open a links screen. The wheel moves between the links and Select follows the selected link. The reading screen MUST show the hint "Select: links (n)".
- **FR-040**: A tap on a row of the menu or the list MUST select and open it. A tap on a row of the links screen MUST follow the link.
- **FR-041**: The first visit MUST show a short tip about the wheel. The tip MUST go away at the first use.
- **FR-042**: The reading screen MUST show a scroll indicator. Its header MUST show the section title. The body title MUST be left out when it equals the section title.
- **FR-043**: A press on a wheel button MUST give visible feedback: a shade on the pressed wedge and a sunk centre button. On Android the device MUST vibrate for 8 ms. Reduced motion MUST be respected.
- **FR-044**: Text on the iPod MUST NOT be selectable, and a double tap MUST NOT zoom the page.
- **FR-045**: The four wheel buttons MUST be quarter wedges that fill the circle, so the whole wheel is a target.
- **FR-046**: A tap on the arrow at the left of the screen header MUST go back one screen, like the Menu button. On the main menu the arrow MUST be hidden and do nothing.
- **FR-047**: Each menu cover MUST be a drawn glyph in one stroke weight (flat, no gradient), except About me, which shows the author's photo, and Music, which shows the album cover. An LCD pixel grid lies over every menu cover (see FR-019).
- **FR-048**: The address MUST name the selected section (`#<section>`) whenever the selection changes, including when Music opens Now Playing. Opening Now Playing leaves Music as the selected section until another section is chosen.

### Key Entities

- **About section**: one block of the profile, such as "What I use", "What I have done" or "Talks". It has an id, a title in each language, and either one text or a list of items. A section with no content does not exist on the page.
- **Item**: one entry in a list section, such as one talk or one tool group. It has a title, a meta line, and text. A talk item can carry the event name, the date, and a plain link to slides or a recording.
- **Screen**: one of the three iPod screens: main menu, list, Now Playing (reading). The screen stack records where Menu goes back to.
- **Click wheel**: the control with a ring that turns the selection, a centre button and a Menu button.
- **Selection**: the section or item that is chosen now. It drives the iPod screen, the highlight in the text, the announcement and the address.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: The About page, in both languages and both themes, on desktop and mobile, scores 95 or higher on the Lighthouse accessibility, best-practices and SEO categories, and on performance once feature 006 measures it.
- **SC-002**: Cumulative layout shift is 0 on the About page, including the moment the iPod appears.
- **SC-003**: With JavaScript off, 100% of the section text is readable in the page, in order, with no iPod control shown.
- **SC-004**: A visitor reaches any section from the main menu and opens any item using only the wheel and the centre button. The Menu button returns to the main menu in at most 2 presses from any screen.
- **SC-005**: A keyboard-only visitor completes the same tasks as SC-004 with no pointer. 100% of controls show a visible focus ring.
- **SC-006**: In 100% of tested selection changes, the section highlighted in the text matches the section selected on the iPod.
- **SC-007**: The page renders without clipping or sideways scroll at 320, 375, 768 and 1280px, at 200% text size, with the longest Ukrainian title.
- **SC-008**: On a 375px phone, a visitor reads one full section on the iPod screen with body text at 16px or larger and without zooming.
- **SC-009**: The page sends less than 8 KB of script on top of the theme scripts from feature 001, and makes zero third-party requests.
- **SC-010**: 100% of text and background pairs on the page, in both themes, meet AA contrast (4.5:1 for text), except the white text on the jelly gradient (the selected row, as documented in FR-020).
- **SC-011**: The page contains no fact that the author did not supply or that is not in the project record. The author confirms each fact before release.
- **SC-012**: The slice passes the review gate in `docs/design.md`: a representative set of screenshots (three widths, both themes, both languages), plus the craft-rules walkthrough.
- **SC-013**: With up to four tracks present, a visitor starts a track, pauses, resumes, skips forward and back, and lets a track end, using only the iPod controls and the keyboard. No audio request appears before the first press.
- **SC-014**: The script stays under 8 KB gzip with the music code (SC-009 still holds), and no audio file is fetched on page load.

## Assumptions

- The About page stays at `/about/` and `/uk/about/`. It replaces the placeholder body from feature 001 and keeps one H1 named "About" or "Про мене".
- The feature has its own number, 007, so that the planned features 003 to 006 keep their numbers. `CLAUDE.md` lists it.
- The author supplies the content for "what I use", "what I have done" and "talks" in English and Ukrainian. Until then, the page ships with only the sections built from the project record: a short bio and the purpose of the blog, plus the contact links.
- A section that holds several items (for example talks) uses the list screen. A section that holds one text opens the reading screen directly.
- The right-hand text shows the whole page. When the selection changes, the matching section is highlighted and scrolled into view. A click on a section in the text selects it on the iPod. A link inside the text works as a normal link.
- The wide breakpoint is about 900px. The plan sets the exact value. Between 600px and that breakpoint the layout is the iPod only, centred.
- The click wheel and the iPod body are original CSS art with realistic shading, in a silver (light) and a black (dark) finish. The wheel has no sound and no haptics.
- Audio files live in `public/audio/` on this site. Formats the browser plays natively (MP3 is the default). Music is never preloaded.
- Section links use the page address with a hash. Section changes use "replace", so the browser back button leaves the page.
- The "Read as plain text" link is an addition for readers who prefer or need plain text on a phone. It is not in the original sketch.
- The interactive part is the only script on the page. This spec states the need, and constitution v1.4.1 allows a page-scoped script (a custom element) that fits the budget in SC-009.
- Dependencies stay within the list in `CLAUDE.md` and the constitution. Any other dependency needs the owner's approval first.
- Ukrainian copy is written for this slice and gets native review before publishing.

## Open Questions

- Content from the author: the tools and practices to list under "what I use", the roles and work to list under "what I have done", and each public talk (title, event, date, and any link to slides or a recording). Without it, the page ships with the bio and blog purpose only.
- Music from the owner: three royalty-free tracks (files, title, artist, licence, source link). No music is invented or downloaded by the assistant. Until they arrive, the Music section and the Play button do not appear.
- Where Music sits in the menu: between This blog and Contact (proposed; the owner may move it to the top, as on a real iPod).
- Closed 2026-12-09: no volume control, because iOS ignores the page volume. The wheel may later scrub the track; not decided.
- Native Ukrainian review of the labels, the profile text and the new content.
- Closed 2026-12-09: the role is "tech lead" and the Mercedes-Benz.io talk date is 29 Oct 2025. The owner then changed the site bio to "Software engineer, Lisbon (remote-friendly)" (no years count), applied to `CLAUDE.md`, the footer, home and About me.
- Closed 2026-12-09: the owner took part in DevFest (not a speaker). Whether it stays under Talks is open.
- Whether the iPod should also appear on the home page later, as a small preview.
