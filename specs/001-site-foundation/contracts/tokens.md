# Contract: Design tokens

Values are the starting values from `docs/design.md`. Contrast is verified by `scripts/check-contrast.ts` before use. A token that fails is changed, not ignored.

## Scales

| Group | Tokens |
|---|---|
| Space (4px base) | `--space-1` 4px, `--space-2` 8px, `--space-3` 12px, `--space-4` 16px, `--space-6` 24px, `--space-8` 32px, `--space-12` 48px, `--space-16` 64px |
| Radius | `--radius-window` 8px, `--radius-pill` 9999px, `--radius-row` 0 |
| Type size | `--text-sm`, `--text-base`, `--text-lg`, `--text-xl`, `--text-2xl`, `--text-3xl` on a fixed scale |
| Type family | `--font-shell` (Open Sans), `--font-ipod` (Source Sans 3), `--font-mono` (JetBrains Mono) |
| Weight | 400, 600, 700 only |
| Motion | `--motion-fast` 150ms; `0ms` under reduced motion |
| Focus | `--focus-ring` 3px, `--focus-offset` 2px |
| Measure | `--measure` 65ch |

## Colour (light and dark)

| Token | Light | Dark |
|---|---|---|
| `--c-pinstripe-a` / `--c-pinstripe-b` | #ececec / #dedede | #2b2b2d / #232325 |
| `--c-window` | #ececec | #3a3a3c |
| `--c-surface` | #ffffff | #1c1c1e |
| `--c-text` | #1d1d1f | #ececec |
| `--c-muted` | #6b6b70 | #9a9aa0 |
| `--c-link` | #1a56b8 | #6cb2ff |
| `--c-hairline` | #e6e8ea | #333333 |
| `--c-jelly-top` / `--c-jelly-bottom` | #8fc3ff / #1e72e0 | same |
| `--c-focus` | to be chosen to pass 3:1 on both themes | to be chosen |

## Pairs that `check-contrast.ts` MUST test

- text on surface, text on window, text on pinstripe (both stripes)
- muted on surface only (it is not used on the window or pinstripe)
- link on surface and on window
- white text on the jelly gradient (the active pill and the primary button) is the documented exception (owner decision, 2026-12-07; 2.43:1 to 5.38:1). Report the ratios. Do not fail on them.
- focus ring on surface, window and pinstripe

Thresholds: 4.5:1 for normal text, 3:1 for large text and UI parts.

## Dark block rule

The dark tokens appear in two selectors (media query and `data-theme="dark"`). The script fails if their values differ.
