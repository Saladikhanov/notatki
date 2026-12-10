# US1 review: bylines

Date: 2026-12-10. Slice: T020 to T023.

## Built

- `src/components/Byline.astro`: "By <name>, <role>" (uk: "Автор: <name>, <role>") under the metadata line of a post; the name links to the author page of the post's language.
- `PostRow` and `PostList`: the author name joins the meta line as a link (`linkAuthor`, plain text on the author page, where it is the page itself).
- `Post` gets optional `authorName` and `authorRole`, filled by the pure `attachAuthors` in `src/lib/authors.ts` (tested) and used in `src/lib/posts-data.ts`.
- Styles `.byline` and `.meta a` in `src/styles/post.css`: 44 px targets by block size with a negative margin, so the header and rows do not grow.

## Real results

- `npm run verify`: astro check 0 errors; 202 tests pass; 34 pages built; `check-seo`, contrast, fonts and `check-links` passed.
- SC-001 on the built site: 6 of 6 post pages (en and uk) have one byline; 5 of 5 checked lists (`/posts/`, `/uk/posts/`, `/guides/`, `/uk/guides/`, `/tags/bff/`) show an author link in every row (3 rows, 3 links each). Each link points to a page that lists the post.
- Overflow check with real viewports, 4 pages x 3 widths x 2 themes: 0 of 24 overflow (`overflow-check.txt`). Screenshots in this folder.

## Audit

Checked against the rules in `web-design-guidelines/guidelines.md` by reading the new markup and styles (the skill was not run again for this slice; it ran in US2): links are real `<a>`, visible focus comes from the global `:focus-visible`, hover has a flat tint, targets are 44 px, names carry `translate="no"`, the text wraps at 320 px, nothing animates. No finding.

## Notes and gaps

- The discipline link on the post page comes with US3 (T028).
- A long name or role was only tested with the real values; a very long name relies on normal wrapping.
- The byline text "Software engineer" is the role as given; the Ukrainian name and strings still need native review.
