# Sample posts: types and fact trace (T043)

Checked 2026-12-09. Three samples, each in `index.en.mdx` and `index.uk.mdx`: one note, one guide, one story.

| Slug | Type | Files |
| --- | --- | --- |
| `theme-without-flash` | note | en, uk |
| `skip-link-and-focus-ring` | guide | en, uk |
| `language-switcher-layout-shift` | story | en, uk |

## Claims and where they come from

| Post | Claim | Source |
| --- | --- | --- |
| theme | Inline script in `<head>` sets `data-theme` and a `js` class before paint | `src/scripts/theme-init.js`, inlined in `src/components/PageHead.astro` |
| theme | Storage key is `theme`; only `light` or `dark` count; `try`/`catch` around storage | `src/scripts/theme-init.js` (the post shows the same code) |
| theme | The choice is saved by the footer toggle | `src/components/ThemeToggle.astro` (`localStorage.setItem('theme', …)`) |
| theme | Without JavaScript the toggle is hidden; the page follows the system | feature 001 T071 (checked in a script-blocked frame) |
| skip link | First focusable element, target `#main`, `main` has `tabindex="-1"` | `src/layouts/Base.astro` (`SkipLink` then `<main id="main" tabindex="-1">`) |
| skip link | Ring is 3px with a 2px offset | `src/styles/tokens.css` (`--focus-ring`, `--focus-offset`) |
| skip link | `:focus-visible` rule; `main:focus` has no outline | `src/styles/base.css` lines 81 and 87 |
| skip link | Minimum control height 44px | `src/styles/tokens.css` (`--target-min`), `src/styles/base.css` |
| story | Switcher names the other language, so Cyrillic shows on English pages | `src/components/PageHead.astro` comment; feature 001 spec |
| story | Both Open Sans faces are preloaded on every page | `src/components/PageHead.astro` |
| story | 0 shifts in 72 loads, 12 pages, both themes; earlier only home and `/uk/about/` traced | feature 001 `tasks.md` T070 |

## Not traced to the record (author to confirm if wanted)

- The story's wording that the Cyrillic file "was requested late, after the first paint" is the likely mechanism, not a recorded measurement.
- The skip-link post says the ring keeps at least 3:1 against every background: `scripts/check-contrast.ts` checks the focus colour; the exact pairs were not re-run for this trace.

## Review marks

The three Ukrainian files carry `{/* uk: needs native review */}`.
