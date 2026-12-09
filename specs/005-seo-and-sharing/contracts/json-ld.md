# Contract: structured data

One JSON-LD block per page, `@context` `https://schema.org`.

| Page | Type | Fields |
|---|---|---|
| Home (both languages) | `WebSite` | `name`, `url`, `inLanguage` |
| About (both) | `Person` | `name` (owner to confirm), `jobTitle` "Software engineer", `address.addressLocality` "Lisbon", `url` (About page), `sameAs`: LinkedIn, GitHub, Tláloc site, CUTLER site |
| Post (both) | `BlogPosting` | `headline`, `description` (summary), `datePublished`, `dateModified` (`updated` or `date`), `inLanguage`, `author` (`Person` with the same name and the About URL), `image` (absolute), `mainEntityOfPage` (canonical) |
| Other pages | none | |

No email, no phone, no street address. Drafts produce none. JSON is escaped so `</script>` in a title cannot end the block.
