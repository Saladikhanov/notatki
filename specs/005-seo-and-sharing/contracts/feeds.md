# Contract: RSS feeds

- `/rss.xml` (English) and `/uk/rss.xml` (Ukrainian). RSS 2.0 with the `atom` namespace for `atom:link rel=self`.
- Channel: `title` "Notatki", `link` home of that language, `description` the language's home description, `language` `en` or `uk`, `lastBuildDate` from the newest post (omitted when none).
- Items: published posts of that language, newest first; fields in `data-model.md`.
- No posts: a valid channel with no `item`.
- Drafts never appear. Dates are RFC 822 in UTC.
