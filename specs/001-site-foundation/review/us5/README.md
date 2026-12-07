# US5 review: contact links and bio line

Checked on 2026-12-07 against the built site.

## Results
- All three links are `null` in `src/config/site.ts`. The footer renders no contact list on any page.
- A build with fake values (reverted afterwards) rendered LinkedIn and email links in the footer with localized text, `mailto:` for email, and the Lighthouse number. The footer showed none of them before.
- The bio line appears on all 12 built pages (the English 404 is `dist/404.html`). On home it shows as the lead under the H1; elsewhere in the footer.
- Search for "open to roles" in `src/` and `dist/`: no match.
- Tests: 13 of 13 pass (4 new in `tests/site.test.ts`).

## Gaps
- The 44px footer link size is set in CSS but not measured in a browser: no real links exist yet. Measure when the URLs are provided.
- Still waiting for the LinkedIn URL, GitHub URL and email. They are not invented.
