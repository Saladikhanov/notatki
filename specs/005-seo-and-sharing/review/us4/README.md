# US4 review: RSS feeds (2026-12-09)

Method: `scripts/with-sample-posts.sh` (scratch copy with the samples published; the repo keeps `draft: true`).

## Results

| Check | Result |
|---|---|
| `tests/seo-feed.test.ts` | 5 tests pass: newest first, channel fields, item fields, escaping, empty feed. |
| Default build (all drafts) | 14 pages; `rss.xml` and `uk/rss.xml` are valid channels with no item and no `lastBuildDate`. |
| Scratch build (samples published) | 20 pages; each feed has 3 items; `check-seo` passes. |
| Feed link | Every page except the 404 page has `<link rel="alternate" type="application/rss+xml">` for its own language (`/rss.xml` or `/uk/rss.xml`); the 404 page has none. |
| `check-seo` rules | Feed file exists; RSS 2.0; balanced tags; `language`; `atom:link rel=self`; items equal the post pages of that language; dates parse and are newest first; the feed link on each page points at an existing file. |
| Negative test | Removing one item gives `rss.xml: items (2) differ from the post pages (3)`. |
| Parsers | Python `xml.etree` parses both feeds and the empty feed. `feedparser` 6: `bozo=False`, language `en` and `uk`, 3 entries each, first entry date "Wed, 09 Dec 2026 00:00:00 GMT". |

## Gaps

- The W3C Feed Validation Service was not used: it needs a public URL. Run it after deploy on `https://notatki.dev/rss.xml` and `/uk/rss.xml`.
- Items carry the summary only, not the full text (a choice, not a bug).
- The feed has no image or author field.
- Ukrainian summaries in the feed are the same text as on the site and are not native-reviewed.
