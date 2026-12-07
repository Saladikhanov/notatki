# Data Model: Site foundation

There is no database. These are the typed structures in code. Names match the spec's Key Entities.

## Locale

| Field | Type | Rule |
|---|---|---|
| `code` | `"en" \| "uk"` | The only two values. `en` is the default. |
| `tag` | `"en" \| "uk"` | BCP-47 tag used in `<html lang>` and hreflang. |
| `label` | string | Name shown in the switcher, written in that language: "English", "Українська". |
| `prefix` | `"" \| "/uk"` | URL prefix. Empty for English. |

## Page key and route table

`PageKey` is one of: `home`, `posts`, `guides`, `about`, `tags`, `notFound`.

| Field | Type | Rule |
|---|---|---|
| `key` | `PageKey` | Unique. |
| `paths` | `Record<Locale, string>` | Every key has a path for every locale. All paths start and end with `/` (trailing slash always), except `notFound`, which is `/404` and `/uk/404` because it builds to a file. |

Rules:
- `alternateFor(key, locale)` returns the path in the other language. It returns `undefined` when none exists.
- `alternateFor` is symmetric: the alternate of the alternate is the page itself.
- English paths do not start with `/uk/`. Ukrainian paths always do.

## UI strings

| Field | Type | Rule |
|---|---|---|
| `ui[locale][key]` | string | The key set is identical in both languages. A test fails if one language lacks a key. |

Groups: navigation labels, skip link, language switcher (including the "no translation" message), theme toggle labels, footer lines, 404 text, placeholder page text.

## Site settings

| Field | Type | Rule |
|---|---|---|
| `name` | string | "Notatki". |
| `url` | not stored | Pages read the site URL from `Astro.site`. `astro.config.mjs` sets it once from `PUBLIC_SITE_URL` through `resolveSiteUrl()` in `src/config/site-url.ts`. |
| `bio[locale]` | string | en: "Frontend team lead, 8+ years, Lisbon (remote-friendly)". uk: natural Ukrainian, reviewed before publishing. |
| `links.linkedin` | `string \| null` | `null` until you give the URL. |
| `links.github` | `string \| null` | `null` until you give the URL. |
| `links.email` | `string \| null` | `null` until you give the address. |
| `quality.lighthouse` | `number \| null` | `null` until measured. The footer omits it when `null`. |

A `null` link renders nothing. It never renders a made-up address.

## Theme

| Field | Type | Rule |
|---|---|---|
| `stored` | `"light" \| "dark" \| null` | In `localStorage` under one key. Any other value counts as `null`. |
| `effective` | `"light" \| "dark"` | `stored` if set, else the system setting. |

State: `system` → `chosen(light | dark)`. The toggle only moves to `chosen`. Returning to `system` is not offered (a low-impact open point from the clarify step).

## Design token

| Field | Type | Rule |
|---|---|---|
| name | CSS custom property | Groups: colour, space (4px base), radius, type, motion, focus. |
| light value | CSS value | Starting values are in `docs/design.md`. |
| dark value | CSS value | Same name, different value, where relevant. |

Rules:
- No one-off pixel values in components. Use a token.
- Every text token and its background token form a pair that `check-contrast.ts` tests.
- The two dark blocks in `tokens.css` hold the same values.
