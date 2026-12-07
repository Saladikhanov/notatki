# Implementation Plan: Site foundation

**Branch**: `001-site-foundation` | **Date**: 2026-12-07 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `/specs/001-site-foundation/spec.md`

## Summary

Build the base of the site: design tokens, self-hosted fonts, the Aqua page shell, English and
Ukrainian routing, light and dark themes, and the accessibility baseline. Six placeholder pages
exist in both languages. The site is static Astro with plain CSS. The only client JavaScript is
two tiny scripts: one sets the theme before first paint, one runs the theme toggle.

## Technical Context

**Language/Version**: TypeScript; Astro 7.4.x (latest stable, checked 2026-12-07); Node.js 22.23.4 or later (Astro's minimum)

**Primary Dependencies**: `astro`, `typescript`, `@astrojs/check` (see "Dependencies needing approval"). No UI framework. No React in this slice.

**Storage**: None. Strings and routes live in typed TypeScript modules. Fonts are files in `src/assets/fonts/`.

**Testing**: `node:test` (built into Node) for pure helpers. `astro check` for types. Manual and browser-tool checks for Lighthouse, contrast, keyboard and screenshots. No new test dependency.

**Target Platform**: Static HTML on Vercel (deploy is feature 006). Evergreen browsers, 320px and wider.

**Project Type**: Static web site (single project).

**Performance Goals**: Lighthouse 95+ in all four categories on every page; CLS 0; no render-blocking third-party requests.

**Constraints**: Zero third-party requests; narrow breakpoint is 600px; client JS only for theme (see FR-013); weights 400, 600, 700 only; gloss only where `docs/design.md` allows it.

**Scale/Scope**: 6 page types, 2 languages, 12 pages, 2 themes. About 10 components.

## Constitution Check

*GATE: passes before research and after design.*

| Principle or rule | Result | How the plan meets it |
|---|---|---|
| I. Fast, accessible, zero-JS | Pass | Static output; two small inline scripts only; skip link, focus ring, 44px targets, reduced motion in the shell. |
| II. Bilingual from day one | Pass | All 6 pages exist in en and uk; one route table drives switcher, hreflang and canonical; Cyrillic check is a task. |
| III. Honest content | Pass | Contact links are `null` until given; footer shows only true statements; site URL read from one config value, no invented domain. |
| IV. Crafted design | Pass | Tokens come from `docs/design.md`; gloss budget enforced by a review check; review gate runs at the end. |
| V. Minimal dependencies | Pass | Three packages listed below, approved 2026-12-07. Anything else needs a new approval. |
| Writing standard | Pass | Plan and docs use short, active sentences. |
| Conventional Commits | Pass | One commit per slice. |

No violations. The Complexity Tracking table stays empty.

## Key decisions

Details and alternatives are in [research.md](research.md).

1. **Routing**: English at `/`, Ukrainian at `/uk/`, no prefix for English (`prefixDefaultLocale: false`). Trailing slash always.
2. **Page code is shared**: each page body is one component that takes a `locale`. The route files in `src/pages/` and `src/pages/uk/` stay thin, so a page never drifts between languages.
3. **One route table** (`src/i18n/routes.ts`) maps a page key to its path in each language. The switcher, hreflang, canonical and navigation all read it.
4. **Fonts**: Astro Fonts API with the `local` provider. Variable woff2 files are copied once into `src/assets/fonts/` from the OFL-licensed Fontsource packages. They are not added as dependencies. Latin and Cyrillic files use `unicodeRange`.
5. **Theme**: CSS custom properties. A tiny inline script in `<head>` sets `data-theme` before first paint. Without JavaScript, a `prefers-color-scheme` media query gives the same result. The toggle is hidden until JavaScript shows it.
6. **404**: both `/404` and `/uk/404` are built. The English 404 also links to Ukrainian. Mapping `/uk/*` errors to `/uk/404` is a deploy setting (feature 006). Risk R1.
7. **Site URL**: one value, `PUBLIC_SITE_URL`, with a local default. The real domain is an open question.
8. **View transitions are out of scope.** They belong to feature 005. The theme script is written so that it can later re-run on `astro:after-swap`.

## Project Structure

### Documentation (this feature)

```text
specs/001-site-foundation/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   ├── routes.md
│   ├── shell-and-a11y.md
│   └── tokens.md
├── checklists/requirements.md
└── tasks.md              # created by /speckit-tasks
```

### Source Code (repository root)

```text
astro.config.mjs          # site, i18n, fonts, build.format, trailingSlash
tsconfig.json
package.json              # private, version 0.0.0
.nvmrc                    # 22
src/
├── config/site.ts        # name, bio, site URL, contact links (null until given)
│   └── site-url.ts       # DEFAULT_SITE_URL and the pure resolveSiteUrl() helper
├── i18n/
│   ├── locales.ts        # en, uk, default, labels, BCP-47 tags
│   ├── routes.ts         # page key → path per locale
│   ├── ui.ts             # UI strings per locale (nav, footer, 404, placeholders)
│   └── utils.ts          # t(), alternateFor(), localizedPath()
├── layouts/Base.astro    # html lang, head, shell slots
├── components/
│   ├── PageHead.astro    # title, description, canonical, hreflang
│   ├── SkipLink.astro
│   ├── WindowChrome.astro
│   ├── SiteNav.astro
│   ├── ThemeToggle.astro
│   ├── LangSwitch.astro
│   ├── SiteFooter.astro
│   └── pages/            # HomePage, SectionPage, AboutPage, NotFoundPage (take `locale`)
├── pages/
│   ├── index.astro  posts/index.astro  guides/index.astro  about.astro  tags/index.astro  404.astro
│   └── uk/              # the same six routes
├── styles/
│   ├── tokens.css        # light and dark tokens, spacing, radius, type, motion
│   ├── base.css          # reset, typography, focus ring, skip link, reduced motion
│   └── shell.css         # window, pinstripe, nav, pills, footer, mobile full-bleed
├── scripts/theme-init.js # inline: sets data-theme before paint
└── assets/fonts/         # woff2: Open Sans, Source Sans 3, JetBrains Mono (latin + cyrillic)
scripts/
├── check-contrast.ts     # reads tokens.css, checks every text/background pair
└── check-fonts.ts        # checks і ї є ґ against each font's declared Cyrillic range
tests/
├── routes.test.ts        # every key has both languages; alternates are symmetric
├── switcher.test.ts      # missing translation returns the "no translation" state
└── i18n.test.ts          # en and uk string keys match
```

**Structure Decision**: single static Astro project. No `components/ui` library, because the shell has about ten components and plain CSS.

## Verification plan

Each slice reports real output for these checks. A check that did not run is reported as not run.

1. `astro check` (types) and `astro build`.
2. `node --test tests/` for route, switcher and string-key tests.
3. `scripts/check-contrast.ts`: every pair in both themes meets AA (SC-005).
4. `scripts/check-fonts.ts`: і ї є ґ are inside the declared Cyrillic range of every shipped font. A browser check in the US2 slice confirms the real glyphs (spec User Story 2).
5. Browser checks with the Chrome tools: Lighthouse on all 6 page types in both languages (SC-001), CLS (SC-002), keyboard walk (SC-003), screenshots at 375, 768 and 1280px in light and dark, en and uk (SC-008), 320px and 200% zoom (SC-006).
6. Network check: zero third-party requests (SC-007).
7. Run `web-design-guidelines` on the finished UI, and walk the craft rules in `docs/design.md`.

## Dependencies needing approval

Approved by the owner on 2026-12-07: `astro`, `typescript` and `@astrojs/check`. Nothing else may be installed without a new approval.

| Package | Why | Dev only |
|---|---|---|
| `astro` | The framework. It is already in the stack. | No |
| `typescript` | Already in the stack. Pin to a version that `@astrojs/check` supports; the latest 7.0.2 needs a compatibility check first. | Yes |
| `@astrojs/check` | Provides `astro check` for the typecheck gate. | Yes |

Decisions for you, none needed to start:

- **Lint**: the slice protocol asks for lint. Options: ESLint with `eslint-plugin-astro` and its a11y rules, or no linter in 001 and rely on `astro check`. I recommend ESLint in feature 006 with CI. This needs your approval then.
- **Browser tests** (Playwright and axe): proposed for feature 006 only.

## Risks

- **R1: language-aware 404 on Vercel.** Static hosting serves one `404.html`. A `/uk/404` page needs a Vercel rule. I will confirm this in feature 006. Fallback: the English 404 links to Ukrainian.
- **R2: Astro 7 and TypeScript 7 are new.** Pin exact versions. Run `astro check` early.
- **R3: Rust compiler is strict about HTML.** Write valid, closed markup. `astro build` will catch errors.
- **R4: font files.** Variable woff2 files from Fontsource must include Cyrillic and cover weights 400 to 700. `check-fonts.ts` and the browser check in the US2 slice verify this.
- **R5: gloss budget creep.** Gradients allowed on four things only. The review gate checks this.

## Complexity Tracking

No constitution violations. Nothing to justify.
