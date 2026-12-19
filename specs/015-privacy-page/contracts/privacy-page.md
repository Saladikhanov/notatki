# Contract: Privacy page (015)

## Addresses

| Language | Path | Source |
|---|---|---|
| en | `/privacy/` | page key `privacy` in `src/i18n/routes.ts` |
| uk | `/uk/privacy/` | same |

Both appear in the sitemap with hreflang to each other and `x-default` English.

## Links in

- Footer, Explore list: "Privacy" / «Приватність», on every page, whether or not analytics is on.
- Consent banner (only with a Measurement ID): a link to the page of the banner's language; it saves nothing.

## Page structure (per language)

1. `h1`: page title; lead line: description.
2. Always: what the site keeps on your device (list from the registry), contact line (email from `site.links.email`; absent without one), your rights and the authority to complain to (CNPD).
3. With a Measurement ID: the analytics document (what is measured, only after Accept, Google processes it under its data processing terms with a link, how to withdraw via the footer "Analytics choice" button, the `_ga` cookies).
4. Without one: the sentence that analytics is not active.

No sentence about network-address handling or data location until the owner confirms Google's wording.

## Check-script rules (`scripts/check-seo.ts`)

- Both privacy pages exist, with canonical, hreflang and a sitemap entry (the existing per-page rules).
- With analytics on: no "0 trackers", "no trackers" or «без трекерів» on any page.
- With analytics off: the privacy page has no mention of the banner or the "Analytics choice" button.
