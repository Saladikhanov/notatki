# Design brief: post diagrams (T003, frontend-design pass)

Subject: a developer blog. Four small architecture sketches that replace ASCII arrows. Audience: engineers skimming a post. Job: show who calls whom and what is hidden, faster than the paragraph does.

## Plan (small, because the brief is tight)

- **Colour**: no new colours. Surface `--c-surface` for boxes, `--c-window` for a pod, `--c-muted` for lines and borders (5.3:1 on white, 4.49:1 on the window colour; the lines also pass 3:1), `--c-link` for the one accent box.
- **Type**: JetBrains Mono (`--font-mono`), box names at `--text-sm` (14px), notes at 13px, link labels at 13px. Nothing under 12px. Sentence case.
- **Layout**: a flow. Row (left to right) when the figure is 36em or wider; column below, left aligned, with all vertical lines on one rail 1.5rem from the left edge. A `branches` group draws a tree (rail + short arrows) for "one source, three endpoints".
- **Principles**: one memorable thing per diagram (the BFF box in the link colour); line style carries meaning (solid = local or normal call, dashed = public route, dashed box = a value the browser cannot read); no icons, shadows, gradients or motion.

## Review against the plan and the craft rules

- Pods: the plan said "thin dashed outline". Dashed already means "public route" and "hidden", so a third dashed meaning would blur the code. Changed: a pod is a solid outline with the window tint and a title.
- Arrowheads in CSS (two borders rotated 45°) so they stay sharp at any zoom and follow the text colour in forced colours.
- Accent by colour plus weight 600, not colour alone. Under forced colours the accent drops; the box still carries its name, so nothing is lost.
- No numbered steps: the flows are not sequences (parts 1, 3). Part 2's second lane is a separate lane with a title, not "step 2".
- Lane titles are plain mono lines in the muted colour, not all caps.

## Check against docs/design.md craft rules

Flat, no gloss, no Apple art, original drawing, 4px radius on boxes and 8px on a pod, 44px target on the one control (the `summary`), visible focus from the base styles.
