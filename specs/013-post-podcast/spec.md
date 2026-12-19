# Feature Specification: Post podcast

**Feature Branch**: `feat/013-post-podcast`

**Created**: 2026-12-18

**Status**: Draft

**Input**: User description: "Feature 013: Podcast. (Superseded 2026-12-18: no transcript, no AI label; see Clarifications.) For some posts the owner generates an English audio overview with Google NotebookLM. The episode plays inside a dedicated iPod page, a separate entity like the About and 404 iPods: /podcast/ and /uk/podcast/ (Ukrainian interface, English episodes labelled "англійською"). iPod menu with an episode list (list screen) and Now Playing (cover = post cover or topic glyph, title, author, real progress and times); the click wheel works (Menu, Previous, Next, Play/Pause); sound starts only after a press. One page per episode at /podcast/<post-slug>/ (and /uk/podcast/<post-slug>/) that opens the iPod with that episode loaded, with its own title, description, canonical, share card, JSON-LD PodcastEpisode. Posts with an episode show a small "Listen · N min" pill near the byline linking to the episode page; no player and no JS on the post page. Audio is English only and lives on Cloudflare R2 (not in the repo); post frontmatter holds podcast: { url, duration, bytes } and the transcript. Every episode has a transcript (generated locally with Whisper, a local tool, not a project dependency; approved by owner 2026-12-18), committed next to the post and shown under the iPod, collapsed by default (WCAG 1.2.1). Episodes are labelled as AI-generated ("AI audio overview, made with NotebookLM"). Guest posts get an episode only with the author's consent. Out of scope for v1: podcast RSS feed, Apple Podcasts/Spotify listing, Media Session. (Update 2026-12-18: owner added speed, skip and resume to v1.) Design rule change needed: click wheel allowed on the Podcast page too (docs/design.md). Build fails if podcast frontmatter is incomplete or the transcript is missing."

## Clarifications

### Session 2026-12-18

- Q: Where does the podcast page appear in the navigation? → A: A "Podcast" tab in the main navigation, after Posts and Guides. It is hidden while no episode exists.
- Q: Does an episode need a transcript? → A: No (owner decision). Making and reviewing transcripts costs too much manual work per episode. This is a documented exception to WCAG 1.2.1 (audio-only, prerecorded). The episode page links to the post, which is the nearest text version. See the plan's complexity tracking.
- Q: Do the pages say that the audio is AI-made or name NotebookLM? → A: No (owner decision). No AI label and no NotebookLM mention on the site.
- Q: What cover does the iPod show? → A: One podcast album art for every episode (owner request, 2026-12-18). It is original art, drawn for this feature: a waveform that has played to the left of a playhead, with the wordmark "Notatki" and "Podcast". The file is `src/assets/podcast-cover.png` (3000 by 3000), made by `scripts/make-podcast-cover.ts`. It replaces the earlier rule "post cover or topic glyph". The same file is embedded in every audio file by the owner.
- Q: Does selecting an episode in the list start the sound? → A: No (owner decision, 2026-12-18). Select opens Now Playing, paused. Only Play starts the sound.
- Q: Does the menu have a "Now Playing" item? → A: No (owner decision, 2026-12-18). Now Playing opens from an episode in the list, or from an episode page.
- Q: Does the one podcast iPod hold all episodes, at `/podcast/`? → A: Yes. `/podcast/` lists every published episode, with no limit. The list scrolls and shows the position. Each episode also has its own page.

## Context

Owner decisions from the brainstorm (2026-12-18):

- The owner makes an audio overview of a post with Google NotebookLM. An overview is a discussion between two AI voices about the post.
- Episodes are in English only. The Ukrainian site plays the English episodes and says that they are in English.
- The audio files are not in the repository. They live on Cloudflare R2, a file host the owner controls.
- Episodes have no transcript (owner decision, 2026-12-18; replaces the earlier transcript decision). This is a documented exception to WCAG 1.2.1.
- The site does not label the episodes as AI-made and does not name NotebookLM (owner decision, 2026-12-18).
- The episodes play in a dedicated iPod page. The page is a separate entity: it is not the About iPod and it does not share the About Music section.
- In this feature (owner request, 2026-12-18, after the brainstorm): playback speed, skip back 15 seconds and forward 30 seconds, and resume from the last position.
- Not in this feature: a podcast RSS feed, a listing on Apple Podcasts or Spotify, and lock-screen controls.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Listen to a post's episode on the podcast iPod (Priority: P1)

A reader opens the podcast page. The page shows an iPod with a menu. The reader opens the episode list, selects an episode and presses Play. The Now Playing screen shows the cover, the episode title, the author of the post, the progress and the elapsed and remaining time. The reader controls the episode with the click wheel or the keyboard.

**Why this priority**: This is the feature. Without it, no episode can be heard.

**Independent Test**: Publish one post with an episode. Open `/podcast/`, select the episode, press Play, pause, and play again. Check that the sound, the progress and the times are correct.

**Acceptance Scenarios**:

1. **Given** at least one published episode, **When** a visitor opens `/podcast/`, **Then** the iPod shows a menu with an "Episodes" item and the episode list shows every episode, newest post first.
2. **Given** the episode list, **When** the visitor selects an episode, **Then** the Now Playing screen opens, paused, and shows the cover, the episode title, the author name, a progress bar, the elapsed time and the remaining time. No sound plays until the visitor presses Play.
3. **Given** the page has just opened, **When** no control was pressed, **Then** no sound plays and no audio file is downloaded.
4. **Given** an episode is playing, **When** the visitor presses Play/Pause on the wheel, the Space key or the on-screen control, **Then** the episode pauses, and the next press resumes it at the same position.
5. **Given** an episode is playing, **When** the visitor presses Next, **Then** the next episode in the list starts. On the last episode, playback stops and returns to the start of that episode.
6. **Given** an episode has played for more than 3 seconds, **When** the visitor presses Previous, **Then** the episode restarts. Otherwise the previous episode starts (the first episode restarts).
7. **Given** a keyboard-only visitor, **When** they use the arrow keys, Enter and Escape, **Then** they can reach every screen and every control, and the focus is always visible.
8. **Given** the audio file cannot be loaded, **When** the visitor presses Play, **Then** the screen shows a short message that the episode is not available and offers a link to the post.

---

### User Story 2 - Open one episode from a link (Priority: P1)

A reader gets a link to an episode, or follows the "Listen" pill on a post. The episode page opens the same iPod with that episode already selected on the Now Playing screen. The episode does not play until the reader presses Play. The page has its own title, description and share card, so a shared link shows the episode.

**Why this priority**: Episodes are shared one at a time. An episode with no address of its own cannot be shared or found by a search engine.

**Independent Test**: Open `/podcast/<slug>/` for one episode. Check that Now Playing shows that episode, that it is silent until Play is pressed, and that the page head has the episode title, description, canonical, hreflang, share card and structured data.

**Acceptance Scenarios**:

1. **Given** a post with an episode, **When** the site is built, **Then** the pages `/podcast/<slug>/` and `/uk/podcast/<slug>/` exist.
2. **Given** an episode page, **When** it opens, **Then** the Now Playing screen shows that episode, paused at 0:00.
3. **Given** an episode page, **When** its head is read, **Then** it has a title, a description, a canonical URL, hreflang links for both languages, Open Graph and Twitter tags, and structured data that describes a podcast episode with its audio address and duration.
4. **Given** an episode page, **When** a visitor presses Menu, **Then** the iPod goes to the podcast menu, and the episode list is one step away.
5. **Given** an episode page, **When** it is read, **Then** it shows a visible link to the post the episode discusses.

---

### User Story 3 - Change speed, skip and resume (Priority: P2)

A listener wants a long episode to go faster, to hear a part again, or to skip a part. They come back the next day and the episode continues where they stopped.

**Why this priority**: Podcast listeners expect these controls, and episodes run 10 to 20 minutes. But an episode can be heard without them.

**Independent Test**: Play an episode. Change the speed, skip back and forward, then close the page. Open the episode page again and check that the position and the speed are kept.

**Acceptance Scenarios**:

1. **Given** the Now Playing screen, **When** the listener presses Select (the wheel centre or Enter), **Then** the speed changes in this order: 1×, 1.25×, 1.5×, 2×, then 1× again. The screen shows the current speed.
2. **Given** the Now Playing screen, **When** the listener turns the wheel clockwise by one step or presses the Right arrow, **Then** the episode moves forward 30 seconds. It does not go past the end.
3. **Given** the Now Playing screen, **When** the listener turns the wheel counterclockwise by one step or presses the Left arrow, **Then** the episode moves back 15 seconds. It does not go before 0:00.
4. **Given** a listener stopped an episode at 7:42, **When** they open the same episode later in the same browser, **Then** Now Playing shows 7:42 and Play continues from there.
5. **Given** an episode was played to its end, **When** the listener opens it again, **Then** it starts at 0:00.
6. **Given** a saved position, **When** the listener presses Previous within the first 3 seconds after resuming, **Then** the rule of User Story 1 applies to the resumed position: the episode restarts from 0:00.
7. **Given** a screen reader, **When** the speed changes or the episode skips, **Then** the new speed or the new time is announced.

---

### User Story 4 - Find the episode from the post (Priority: P2)

A reader is on a post that has an episode. Near the byline is a small pill: "Listen · 14 min" (Ukrainian: "Слухати · 14 хв, англійською"). It links to the episode page. The post page itself has no player and no new script.

**Why this priority**: Most readers come to posts, not to the podcast page. But the podcast page and the episode pages work without this pill.

**Independent Test**: Build the site. Check that each post with an episode has the pill with the right length and link, that posts with no episode have no pill, and that the post page has no new script.

**Acceptance Scenarios**:

1. **Given** a post with an episode, **When** the post page opens, **Then** the pill shows the episode length in whole minutes (rounded up) and links to the episode page in the same language.
2. **Given** a post with no episode, **When** the post page opens, **Then** no pill is shown.
3. **Given** the Ukrainian post page, **When** it opens, **Then** the pill says that the episode is in English.
4. **Given** any post page, **When** its scripts are counted, **Then** this feature adds no script to it.

---

### User Story 5 - Add an episode to a post (Priority: P2)

The owner generates an overview in NotebookLM. They upload the audio to the file host and add the episode details to the English and Ukrainian files of the post. The build checks the details and fails with a clear message when something is missing.

**Why this priority**: The owner adds episodes over time. Each new episode must need no code change, and an incomplete episode must never reach the site.

**Independent Test**: Add an episode to a post with no file size and run the build. Check that the build fails and names the post and the missing field. Add the size and check that the build passes.

**Acceptance Scenarios**:

1. **Given** a post with complete episode details, **When** the site is built, **Then** the episode appears on the podcast page, on its episode page and as a pill on the post.
2. **Given** a post with an episode address but no duration or no file size, **When** the site is built, **Then** the build fails and the message names the post and the missing field.
3. **Given** the English and Ukrainian files of a post, **When** their episode details differ, **Then** the build fails.
4. **Given** an episode address that is not on the approved audio host, **When** the site is built, **Then** the build fails.
5. **Given** a step-by-step guide for the owner, **When** the owner follows it, **Then** they can add an episode without reading code.

---

### Edge Cases

- **No episode exists yet**: there is no podcast page and no link to it, in either language. This is the same rule as the hidden Life tab.
- **Draft post with an episode**: the episode is not published while the post is a draft.
- **Guest post**: an episode is added only with the author's consent. The owner records the consent in the pull request. The build cannot check consent.
- **Audio host is down or the file was deleted**: the iPod shows "Episode not available" and a link to the post.
- **Very long episode (over 60 minutes)**: the times show hours, for example 1:02:15.
- **Reduced motion**: no slide or tilt on screen changes, the same as the About iPod.
- **Dark theme**: the dark iPod body and dark screens, the same as About.
- **Saved position in the last 10 seconds of an episode**: the episode counts as finished and starts at 0:00.
- **Browser storage is blocked or full**: the player works, but it does not resume. No message is shown.
- **The speed is kept for the next episode**: the listener chose it, so it stays until they change it.
- **Visitor leaves the Now Playing screen while it plays**: the episode keeps playing. The visitor can pause it with Play/Pause on the wheel from any screen. To see it again, the visitor selects the same episode: Now Playing opens at the current position and keeps playing.
- **The selected episode ends**: playback stops at the end. It does not go to the next episode automatically.
- **Other pages**: this feature changes nothing on the About iPod or the 404 iPod.

## Requirements *(mandatory)*

### Functional Requirements

**Episode data**

- **FR-001**: A post MAY have one episode. An episode has an audio address, a duration in seconds and a file size in bytes.
- **FR-002**: The audio address, the duration and the file size MUST be the same in the English and Ukrainian files of the post. Otherwise the build fails.
- **FR-003**: Removed 2026-12-18 (no transcript, owner decision).
- **FR-004**: The audio address MUST be an `https` address on the approved audio host. The host is set in one config value.
- **FR-005**: The episode language is English. Every episode is published in both language versions of the site. Only the interface and the post metadata are in Ukrainian.
- **FR-006**: An episode is published only when its post is published.

**Podcast page**

- **FR-007**: The site MUST have a podcast page at `/podcast/` and `/uk/podcast/` when at least one episode is published.
- **FR-008**: The podcast page MUST show an iPod built from the approved list and Now Playing screens. It is a separate page from About and 404, and it reuses their look, wheel and behaviour.
- **FR-009**: The iPod menu MUST have two items: "Episodes" and "About this podcast". "About this podcast" says in one or two sentences what the episodes are: audio overviews of posts, in English.
- **FR-010**: The episode list MUST show every published episode, newest post first. Each row shows the post title and the episode length.
- **FR-010a**: The episode list MUST hold any number of episodes. The screen shows as many rows as fit, and the list scrolls with the wheel or the arrow keys. The header right slot shows the position, for example "3 of 24" ("3 з 24").
- **FR-010b**: Each row of the episode list MUST be a real link to its episode page. Without JavaScript, the page shows the full list as links, so every episode can be reached and found by search engines.
- **FR-011**: The Now Playing screen MUST show the cover, the episode title (the post title), the author name, a progress bar, the elapsed time and the remaining time. The cover is the podcast album art (the same image for every episode). The menu preview of the Episodes row shows it too.
- **FR-012**: The click wheel MUST work. Menu goes back. Previous, Next and Play/Pause follow the rules in User Story 1. Select opens the selected row. Turning the wheel moves the selection in lists.
- **FR-013**: The keyboard MUST be able to do every wheel action: the arrow keys move the selection, Enter opens, Escape goes back and Space plays or pauses.
- **FR-012a**: On the Now Playing screen, Select MUST change the speed in this order: 1×, 1.25×, 1.5×, 2×, then 1×. The current speed MUST be shown on the screen. The speed MUST NOT change the pitch of the voices.
- **FR-012b**: On the Now Playing screen, one wheel step clockwise or the Right arrow MUST move forward 30 seconds, and one step counterclockwise or the Left arrow MUST move back 15 seconds. The position stays between 0:00 and the end.
- **FR-012c**: The page MUST save the position of each episode and the chosen speed in the visitor's browser only. Nothing is sent to a server. A saved position MUST be used when the same episode opens again, unless fewer than 10 seconds were left.
- **FR-012d**: The page MUST NOT ask for consent to store the position, because the data never leaves the browser and is not used for tracking. The "0 trackers" claim stays true.
- **FR-014**: The page MUST NOT play sound or download any audio until the visitor presses Play. Selecting an episode, opening an episode page and moving the wheel never start the sound.
- **FR-015**: The iPod MUST announce changes for screen readers: the current screen, the selected episode, and the play and pause state.
- **FR-016**: The Ukrainian page MUST have a Ukrainian interface. Every episode row and the Now Playing screen MUST say that the episode is in English ("англійською").
- **FR-017**: Removed 2026-12-18. The pages carry no AI label and do not name NotebookLM (owner decision).

**Episode pages**

- **FR-018**: Every published episode MUST have a page at `/podcast/<post-slug>/` and `/uk/podcast/<post-slug>/`.
- **FR-019**: An episode page MUST open the iPod on Now Playing with that episode selected and paused at 0:00.
- **FR-020**: An episode page MUST have a title, a description, a canonical URL, hreflang links, Open Graph and Twitter tags, and structured data for a podcast episode with its audio address, duration, author and the post it discusses. The page title and description come from the post in that language.
- **FR-021**: The episode page share card MUST be the share card of its post.
- **FR-022**: An episode page MUST link to its post in the same language.
- **FR-023**: Removed 2026-12-18 (no transcript). The link to the post (FR-022) is the nearest text version. Documented WCAG 1.2.1 exception.
- **FR-024**: Every podcast page and episode page MUST be in the sitemap.

**Post page**

- **FR-025**: A post with an episode MUST show a "Listen · N min" pill near the byline. In Ukrainian, the pill also says that the episode is in English. N is the duration in whole minutes, rounded up.
- **FR-026**: The pill MUST link to the episode page in the same language.
- **FR-027**: This feature MUST NOT add a script or an audio element to the post page.

**Site navigation**

- **FR-028**: The main navigation MUST have a "Podcast" tab ("Подкаст" in Ukrainian) after Posts and Guides, on every page. The tab is hidden while no episode is published, like the Life tab. On the podcast page and the episode pages, the tab is marked as the current page (owner decision, 2026-12-18).

**Owner workflow**

- **FR-029**: The repository MUST have a short guide for the owner: how to generate the overview, convert and upload the audio, embed the podcast album art in the audio file, and fill in the episode details.
- **FR-030**: The contributor guide MUST say that the owner may add an audio overview to a guest post, and that the owner asks the author first.
- **FR-031**: The site checks (`check-seo` and the build) MUST check the episode pages and the episode rules in FR-002 to FR-004.

**Design and budget**

- **FR-032**: `docs/design.md` MUST allow the click wheel and the iPod hardware gloss on the podcast page. This change is an owner decision and MUST be recorded there before the page is built.
- **FR-033**: The podcast page script MUST stay within 5 KB (gzipped) more than the About iPod script. The plan measures the About script and sets the exact number.
- **FR-034**: The podcast page and the episode pages MUST reach Lighthouse 95+, cause no layout shift and meet WCAG AA, except the documented WCAG 1.2.1 exception (no transcript).

### Key Entities

- **Episode**: an audio overview of one post. It has an audio address, a duration, a file size and a link to its post. Its title, author, date and topics come from the post. It has no Ukrainian audio.
- **Podcast page**: the iPod page that lists all episodes and plays them.
- **Episode page**: the podcast iPod opened on one episode, with its own address, metadata and a link to the post.
- **Approved audio host**: the one place where episode audio files may live. It is set in one config value.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: A visitor can go from a post to a playing episode in 2 clicks: the pill, then Play.
- **SC-002**: A keyboard-only visitor can play, pause and change every episode with no mouse.
- **SC-003**: 100% of published episodes have complete, matching details in both language files. A build with a missing or different detail fails.
- **SC-004**: The podcast page, the episode pages and the post pages reach Lighthouse 95+ in each category, with a layout shift of 0.
- **SC-005**: Opening a podcast page or an episode page downloads 0 bytes of audio until the visitor presses Play.
- **SC-006**: Post pages load the same number of scripts as before this feature.
- **SC-007**: The owner can add a new episode with no code change, in under 15 minutes after the audio file exists.
- **SC-008**: Every podcast page and episode page in Ukrainian says that the episodes are in English.
- **SC-009**: A listener who closes an episode and opens it again in the same browser continues within 5 seconds of where they stopped, at the same speed.

## Assumptions

- Episodes are added by the owner only. Guest authors do not submit audio.
- NotebookLM gives an audio file that the owner converts to a compressed format before the upload. The plan picks the format and the bit rate.
- The audio host is `https://media.notatki.dev` (owner decision, 2026-12-18).
- Loading audio from the audio host does not break the "0 trackers" claim, because the host sets no cookies and has no analytics on those files. The plan verifies this.
- Note (2026-12-19, feature 015): "0 trackers" in this spec describes the podcast feature as written before GA4. Analytics now exists and runs only after a visitor accepts the consent banner; the site makes no "0 trackers" claim while a Measurement ID is set.
- Google's terms let the owner publish NotebookLM audio overviews. The owner is responsible for this check.
- The approved iPod screens, wheel and player rules from features 007 and 008 are reused. This feature makes no new screen type.
- One episode per post. Series (for example the BFF series) get one episode per part.

## Dependencies

- Owner decision to allow the click wheel and iPod gloss on the podcast page (FR-032): given 2026-12-18, recorded in `docs/design.md`.
- A bucket on Cloudflare R2 bound to `https://media.notatki.dev`, set up by the owner (decision 2026-12-18). This address goes into the config value of FR-004.
- Feature 005 (share cards, SEO builders, `check-seo`), feature 007 (About iPod) and feature 008 (click wheel).
