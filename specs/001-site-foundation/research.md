# Research: Site foundation

All items are resolved. Astro facts come from the `astro-docs` MCP server, checked 2026-12-07.

## R-01: Astro version and Node

- **Decision**: Astro 7.4.x, Node 22.23.4 or later. `.nvmrc` is `22`.
- **Rationale**: npm shows `astro@7.4.14` as latest. Its `engines.node` is `>=22.23.4`. The Astro docs match this: v7 uses the Rust compiler and Vite 8.
- **Alternatives**: Astro 6. Rejected: the stack says "latest stable".
- **Impact**: the Rust compiler rejects unclosed tags. Write strict, valid HTML.

## R-02: i18n routing

- **Decision**: `i18n: { locales: ["en", "uk"], defaultLocale: "en", routing: { prefixDefaultLocale: false } }`. English files at `src/pages/`, Ukrainian at `src/pages/uk/`.
- **Rationale**: matches the spec assumption. `prefixDefaultLocale: false` is the default. No `redirectToDefaultLocale`: in Astro 6 and later it is `false` by default and only works with a prefixed default, so nothing redirects. This matches FR-008a (no automatic redirect).
- **Alternatives**: `/en/` and `/uk/` both prefixed. Rejected: longer English URLs and a root page that must redirect or stand alone. Manual routing. Rejected: more code, no gain.
- **Impact**: no `fallback` option. Every page exists in both languages, so Astro's fallback pages are not needed. The "no translation" state is built in the switcher for later posts.

## R-03: Fonts

- **Decision**: Astro Fonts API (stable since Astro 6) with `fontProviders.local()`. Files live in `src/assets/fonts/`, not in `public/`. Each family gets `variants` with a variable weight range `"400 700"` and one variant per subset, with `unicodeRange`.
- **Rationale**: Astro hashes the files, adds preload hints, and generates metric-based fallbacks. The docs warn against `public/` because it duplicates files. The weight range keeps the file count small (constitution: weights 400, 600, 700).
- **Source of files**: copy the woff2 files once from the `@fontsource-variable/open-sans`, `source-sans-3` and `jetbrains-mono` packages (all OFL-1.1). Use `npm pack` in a scratch directory. These packages are not project dependencies. Keep each license file in `src/assets/fonts/licenses/`.
- **Alternatives**: `fontProviders.fontsource()` or Google at build time. Rejected: the build then needs the network and the files come from a third party at build time. The `npm` provider. Rejected: it would add the Fontsource packages as dependencies.
- **Check**: `scripts/check-fonts.ts` confirms і, ї, є and ґ lie inside each family's declared Cyrillic `unicode-range` (saved in `unicode-ranges.json`). It does not parse woff2 files, because that needs a font-parsing package. A browser check in the US2 slice confirms the real glyphs by comparing rendered widths with the fallback font.

## R-04: Theme without a flash

- **Decision**: tokens in `tokens.css` with the light set on `:root`. The dark set applies in two places: `@media (prefers-color-scheme: dark) { :root:not([data-theme="light"]) { … } }` and `:root[data-theme="dark"] { … }`. A small `is:inline` script in `<head>` reads `localStorage` and sets `data-theme` before first paint. The toggle script saves the choice.
- **Rationale**: the inline script runs before paint, so there is no flash. The media query covers visitors without JavaScript (FR-005a). The Astro docs use the same `is:inline` approach for theme scripts.
- **Alternatives**: class on `<html>` (`.dark`). Equivalent; `data-theme` is clearer. A cookie. Rejected: needs a server.
- **Cost**: the dark token block exists twice. `check-contrast.ts` reads both blocks and fails if they differ.
- **Impact**: later view transitions must re-run the script on `astro:after-swap`. Noted for feature 005.

## R-05: Where each page's content lives

- **Decision**: one component per page type in `src/components/pages/`, with a `locale` prop. Route files only import the layout and the component.
- **Rationale**: a change in one language cannot be forgotten in the other. The route files are about five lines each.
- **Alternatives**: duplicate full pages in each folder. Rejected: drift.

## R-06: Route table and alternates

- **Decision**: `routes.ts` is a typed map: `{ home: { en: "/", uk: "/uk/" }, posts: {...}, … }`. `alternateFor(key, locale)` returns the other language path, or `undefined` if none exists. `LangSwitch`, `PageHead` (hreflang, canonical) and `SiteNav` read it.
- **Rationale**: one source of truth. Posts in feature 002 will add their own lookup with the same shape, which makes the "no translation" message real.
- **Test**: `tests/routes.test.ts` checks that every key has both paths and that `alternateFor` is symmetric.

## R-07: Site URL and canonical

- **Decision**: `src/config/site-url.ts` holds the default (`http://localhost:4321`) and the pure helper `resolveSiteUrl()`. Only `astro.config.mjs` calls it, with `process.env.PUBLIC_SITE_URL`. Pages and components read the result from `Astro.site`. `src/config/site.ts` holds no URL, because reading `process.env` in TypeScript needs `@types/node`, which is not approved.
- **Rationale**: the domain is not chosen. The spec requires one config value. Canonical and hreflang need an absolute URL.
- **Open**: the production domain. Needed before the first deploy (feature 006). Not invented.

## R-08: 404 pages

- **Decision**: build `src/pages/404.astro` and `src/pages/uk/404.astro`. Both use `NotFoundPage` with a locale. The English page also shows a short Ukrainian line with a link to `/uk/`.
- **Rationale**: Astro's static build supports a root `404.html`. A per-language 404 on Vercel needs a routing rule, which is deploy configuration. That is feature 006 (risk R1).

## R-09: Decorative chrome and accessibility

- **Decision**: the traffic lights and the title-bar dots are `aria-hidden="true"` spans, never buttons. The window title bar is not a landmark. Landmarks: `header`, `nav` (labelled), `main`, `footer`.
- **Rationale**: `docs/design.md`: "never fake controls".

## R-10: Motion and focus

- **Decision**: state changes only, at most 150ms. `@media (prefers-reduced-motion: reduce)` sets transition duration to 0. Focus ring: 3px outline with 2px offset, colour from a token that passes 3:1 on both themes.
- **Rationale**: matches the spec (FR-011, FR-012).

## R-11: Test tooling

- **Decision**: `node:test` for unit tests. Scripts for contrast and fonts. Browser checks through the Chrome tools in this session.
- **Rationale**: no new dependency. Node 22.18 and later runs `.ts` files directly by stripping types.
- **Alternatives**: Vitest, Playwright, axe. Deferred to feature 006 and need approval.
