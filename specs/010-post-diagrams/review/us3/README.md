# Review gate: user story 3 (T015 to T018)

Date: 2026-12-10. Real results.

## T015: contrast
`scripts/check-contrast.ts` now has the diagram pairs. All pass, light and dark:
- Lines and box borders (graphics, 3:1): muted on the page 5.30 light / 6.08 dark; muted inside a pod 4.49 / 4.06; accent border on the page 6.85 / 7.66; accent border inside a pod 5.80 / 5.11.
- The check found a real problem: muted text on the pod tint is 4.49:1 (light) and 4.06:1 (dark), below 4.5. The link labels and the title inside a pod now use the page text colour (`.dgm-pod .dgm-link`, `.dgm-pod__title`); the other text sits on a white box or the page surface.

## T016: zoom, forced colours, print, size
- 36 combinations (six post pages x six settings: text at 200% on 1280, 640 and 320 px wide; 100% on 320, 768 and 1280): no sideways scroll, no box outside its figure.
- First run found one failure (Ukrainian part 1, 320 px, text 200%: the endpoint boxes ran past the figure). Fixed: boxes in a tree may shrink and break a word that cannot fit, with hyphenation; checked again, 0 failures. The result at that extreme is a broken word, not a cut-off one.
- Forced colours (browser emulation, part 3): all borders, lines and text are `CanvasText` on `Canvas`; the accent box has a 3px border; nothing disappears.
- Print: not emulated (the browser tool has no print media setting). Checked by reading the rules only: `@media print` sets black lines, white boxes and black text, avoids a break inside a figure. Not seen on paper or in a preview.
- Smallest label: 13px (needs 12).

## T017: Lighthouse and trace (production build, preview on port 4321)
- Mobile and desktop, three post pages: Accessibility 100, Best Practices 100, SEO 100 on all six runs. Performance score: not measured here (the tool leaves it out); it is an open gap for feature 006's CI.
- One failed audit on part 1 (both devices): `td-has-header` on the two comparison tables of the post. These tables are not diagrams; this is a gap in how post tables are marked up (not caused by this feature). Left as a separate item.
- Trace, cold load, no throttling: part 1 LCP 83 ms, CLS 0.00; part 2 LCP 182 ms, CLS 0.00. Part 3 traced earlier in the session only through the audit.
- Requests of part 2: the page, 3 fonts, 2 stylesheets. No request comes from a diagram. The diagram styles were first a third stylesheet; they are now imported into `post.css` (5.9 KB more raw, the file is 13.97 KB, gzip size printed above), so a post page still loads two stylesheets. Scripts: 0 added.

## Gaps
- Performance score (CI in feature 006); print not seen; part 3 not traced; English dark and 768 px not looked at for parts 2 and 3.
- The two tables of part 1 fail `td-has-header` (not part of this feature).
