# US5 review: contact links and bio line

Checked on 2026-12-07 against the built site.

## Results
- All three links are `null` in `src/config/site.ts`. The footer renders no contact list on any page.
- A build with fake values (reverted afterwards) rendered LinkedIn and email links in the footer with localized text, `mailto:` for email, and the Lighthouse number. The footer showed none of them before.
- The bio line appears on all 12 built pages (the English 404 is `dist/404.html`). On home it shows as the lead under the H1; elsewhere in the footer.
- Search for "open to roles" in `src/` and `dist/`: no match.
- Tests: 13 of 13 pass (4 new in `tests/site.test.ts`).

## Gaps
- Footer link size was measured later, after the URLs were provided: 44px tall, 3px ring (see quickstart-results.md).
- The owner gave the three URLs on 2026-12-07; they are now in `src/config/site.ts`.
