# Quickstart: Post pipeline

Run these checks after the build. Each maps to a user story or a success criterion.

## Setup

```sh
npm install
npm run build
npm run preview   # http://localhost:4321
```

## Checks

| # | Story | Step | Expected |
|---|---|---|---|
| 1 | US1 | Open the sample posts in both languages at 375, 768, 1280px | H1, summary, date, tags, type, reading time, article. No sideways scroll. |
| 2 | US1 | Use the language switcher on a post | It opens the same slug in the other language. |
| 3 | US2 | Open `/posts/`, `/guides/`, `/life/` and the `/uk/` twins | Rows, newest first. Guides show only the guide. Life shows the written empty message. |
| 4 | US3 | Delete one language file of a published sample, run `npm run build` | The build fails and names the missing language. Restore the file. |
| 5 | US3 | Set `draft: true` in one file only | The build fails and names both files and `draft`. Restore. |
| 6 | US3 | Add a summary of 201 characters | The build fails and names the file and the field. Restore. |
| 7 | US4 | Open the sample guide | Colours, file-name tab, line highlight, `+` and `-` markers, a working copy button by mouse and keyboard, a "Copied" announcement. |
| 8 | US4 | Turn JavaScript off | Code is readable and selectable. No copy button. |
| 9 | US5 | Open a post with headings at 1280px and at 375px | Table of contents sticks on wide screens and is a plain list on narrow ones. Anchor links land below the sticky bar. |
| 10 | US5 | Open the middle of three posts | Previous and next links show. The first and last show one link. |
| 11 | US6 | Tag a copy of a sample with `life` in both files | It shows in `/life/` and not in `/posts/`. Remove the copy. |
| 12 | SC-002 | Measure layout shift on a post page | 0. |
| 13 | SC-006 | Test 320px, 200% text, the longest Ukrainian title, a very wide code line | No clipping, no sideways page scroll, nav does not overflow. |
| 14 | SC-007 | Check the script size and network requests on a post page | Under 2 KB added, no third-party request. |
| 15 | SC-008 | `npx tsx scripts/check-contrast.ts` (or the project's command) | Every code colour pair passes 4.5:1 in both themes. |

## Commands to run before each review gate

```sh
npm test
npx astro check
npm run build
```
