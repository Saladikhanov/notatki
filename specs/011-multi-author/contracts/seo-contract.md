# SEO, feed and card contract

Extends the contracts of feature 005 (`specs/005-seo-and-sharing/contracts/`).

## Head tags

Every new page has title, description, canonical, hreflang (only when the page exists in both languages), Open Graph and Twitter tags, built by the existing head builder.

| Page | Title | Description |
|------|-------|-------------|
| Authors index | `Authors \| Notatki` | what the publication is and who writes (UI string) |
| Author | `<name>, <role> \| Notatki` | the first sentence of the bio, trimmed to 160 characters |
| Discipline | `<label> \| Notatki` | the discipline `description` |
| Contribute | the guide `title` \| Notatki | the guide `description` |

The home and About meta descriptions are rewritten (US4) and no longer say "personal blog".

## Structured data

- **Every page**: `WebSite` with `name`, `url`, `inLanguage` and `publisher` `{ "@type": "Organization", name, url }`. No logo, no `sameAs`, no address.
- **Post**: `BlogPosting` with `author` `{ "@type": "Person", name, url: <author page> }` (the post's author, in the post's language). `datePublished`, `dateModified`, `image` as today.
- **Author page**: `Person` with `@id` = the author page URL, `name`, `jobTitle` (role), `url`, `sameAs` (the author's https links), `image` when a photo exists. Never the email.
- **About page**: the existing owner `Person`, with `@id` equal to the owner's author page URL so the two merge.

## RSS

Each `<item>` adds `<dc:creator>` with the author name; the channel declares `xmlns:dc="http://purl.org/dc/elements/1.1/"`. The channel title and description use the new publication wording. No email in the feed.

## Share card

The meta row shows: type, date, author name. The author name passes through `fitTitle` with a limit sized so the row does not overflow in Cyrillic. The card contract (1200 by 630, fonts, contrast pairs) is otherwise unchanged; `scripts/check-contrast.ts` still covers the colour pairs.

## Sitemap and page types

- Sitemap entries: authors index, every live author page, every live discipline page, contribute; alternates only where both languages exist.
- `src/lib/page-types.ts` adds `authors`, `author`, `discipline`, `contribute` so the Lighthouse audit (feature 006) covers them.

## Checks (`scripts/check-seo.ts`)

New failures it must report, naming the page:

- an author, discipline or contribute page without the standard head tags
- a post whose `BlogPosting` author differs from the author named in its frontmatter page (the byline link target)
- a post page whose author link points to a missing page
- a feed item without `dc:creator`
- the `WebSite` block without `publisher`
- text in the built HTML of the home, footer or any description that matches "personal blog" (case-insensitive; the About page is exempt only for first-person wording, not for this phrase)
