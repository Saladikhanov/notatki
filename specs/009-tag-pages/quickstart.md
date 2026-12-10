# Quickstart: Tag pages

Run after the build. Each step maps to a story or criterion.

```sh
npm run verify          # type check, tests, build, SEO, contrast, fonts, links
npm run preview         # http://localhost:4321
```

| # | Story | Step | Expected |
|---|---|---|---|
| 1 | US1 | Open a post, click a tag (mouse, then Tab and Enter) | The tag page opens; it lists every published post with that tag, newest first. Same in `/uk/`. |
| 2 | US1 | Read the tag page | H1 is the tag, a count line, then the standard rows. "All tags" link back. |
| 3 | US2 | Open `/tags/` and `/uk/tags/` | Every tag once, with the right count text; most posts first. No placeholder text. |
| 4 | US2 | Compare each count with the rows on its tag page | They match, for every tag, in both languages. |
| 5 | US2 | Temporarily set all posts to `draft: true` and build | The tags page shows the written empty sentence. Restore. |
| 6 | US3 | Read the head of a tag page in each language | Title, description, canonical, hreflang for existing languages, x-default, share tags. |
| 7 | US3 | Add a tag to one language file only and build | A tag page exists in that language only; no hreflang for the other; the switcher opens the other language's tags page; the sitemap lists one URL. Restore. |
| 8 | US3 | Break a tag page (remove its description in a scratch copy) | `check-seo` fails and names the page. |
| 9 | FR-015 | Add the tag `Привіт` to a post and build | The build fails and names the file and the tag. Restore. |
| 10 | SC-004 | Lighthouse (mobile and desktop) on `/tags/`, one tag page, in both languages | 95 or more in every category; layout shift 0. |
| 11 | SC-005 | Turn JavaScript off; check the page's network requests | The pages work; no page-specific script. |
| 12 | SC-007 | 320 px width and 200% text | No sideways scroll; nothing clipped. |
| 13 | FR-014 | Read the Ukrainian pages with counts 1, 2, 5 | `1 допис`, `2 дописи`, `5 дописів`. |
