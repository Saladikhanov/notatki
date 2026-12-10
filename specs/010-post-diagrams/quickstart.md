# Quickstart: Post diagrams

```sh
npm run verify
npm run preview
```

| # | Story | Step | Expected |
|---|---|---|---|
| 1 | US1 | Open the three BFF posts in English; find each diagram | Part 1 has two (problem, what a BFF is), part 2 one, part 3 one. Each sits where the sketch was. No ` ```text ` flow sketch is left. |
| 2 | US1 | Same in Ukrainian | Same diagrams, Ukrainian labels; `BFF`, `JWT`, `localhost`, `sessionActive`, `401`, `pod`, `HTTPS` unchanged. |
| 3 | US1 | Compare each diagram with the post text | Every actor and fact the text names for that flow is in the picture. |
| 4 | US2 | Open the accessibility tree (or a screen reader) on one diagram | The figure is named by its caption; the picture is hidden; the "Text description" opens and lists the flow in order. |
| 5 | US2 | Read only the descriptions of the four diagrams | You can say who calls whom and what is hidden or reduced. |
| 6 | US3 | Light and dark theme at 1280, 768 and 320 px | Flat boxes in theme colours; row layout wide, column layout narrow; no sideways scroll. |
| 7 | US3 | Zoom to 200% | Labels stay readable; nothing clipped. |
| 8 | US3 | Turn on forced colours (and print preview) | Borders and text stay visible; print is dark on white. |
| 9 | SC-003 | `node scripts/check-contrast.ts` | The diagram pairs pass in both themes. |
| 10 | SC-005 | Network panel and layout shift on a post page | 0 added requests, 0 added scripts, shift 0. |
| 11 | FR-002 | In a scratch copy, empty one caption, then use an unknown name | The build or tests fail with the message from `data-model.md`. |
| 12 | SC-006 | Lighthouse on the three post pages, mobile and desktop | 95 or more in every category. |
