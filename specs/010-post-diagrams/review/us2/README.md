# Review gate: user story 2 (T012 to T014)

Date: 2026-12-10. Real results.

## T012: read the diagram without seeing it
Checked on part 2 (English) with the accessibility tree and the keyboard in the browser:
- The picture is `aria-hidden` and holds 0 focusable elements. The tree shows the caption and one control, "Text description" (expandable), and no boxes or arrows in pieces.
- The figure is labelled by its caption (`aria-labelledby="dgm-token-cookies-cap"`, the caption text matches).
- Keyboard: focus on the control, Enter opens it; the three description items are read in order. Focus ring: solid 3px. Target height 44px.
- Names that stay the same in both languages (`BFF`, `JWT`, `httpOnly`, `sessionActive`, `401`) carry `translate="no"` in the drawing, the caption and the description.
- Descriptions compared with drawings and posts, item by item, for all four diagrams: every actor, connection and marked fact in the drawing is in the text (part 1: browser, three endpoints, one call to the BFF and the small response; part 2: two cookies, which one JavaScript can read, JWT to the backend, 401 and the clean-up; part 3: HTTPS, the two containers in one pod, `localhost`, the public route that leaves the pod and comes back). No change to the text was needed.
- Fixed: the focus ring was a full-width box and the control had no sign that it opens. The control is now as wide as its label and has a chevron that turns when open.

## T013: a broken diagram stops the build (scratch copies, restored after)
- Empty caption in Ukrainian: `Diagrams: "pod-calls" has no caption in uk`.
- The Ukrainian entry of `bff-with` removed: `Diagrams: "bff-with" has no title in uk`.
- A post with an unknown name: `Diagrams: unknown diagram "token-cookie"`, and Astro names the page `/posts/bff-hide-the-token/`.
- Each build was written to a scratch folder; no scratch change is in the repository (`git status` shows only the stylesheet change).

## Gaps
- Not tested with a real screen reader (VoiceOver); the check used the browser's accessibility tree.
- Only part 2 was opened by keyboard; the other three use the same shell.
- The Ukrainian descriptions have no native review.
