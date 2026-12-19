# Quickstart: validate the privacy page (015)

Run after each slice.

1. `npm run verify` with no Measurement ID: passes.
2. `PUBLIC_GA_MEASUREMENT_ID=G-TEST123456 npm run verify`: passes (checks the "0 trackers" rule).
3. Without an ID: open `/privacy/` and `/uk/privacy/` from the build. The page shows the device-storage list, the contact line, the rights section and "Analytics is not active". No mention of a banner or button.
4. With an ID: the page also shows the analytics section; the banner has a link; the footer has "Privacy"; back from the page returns to the same page with the banner still showing and `localStorage.analytics` still unset.
5. Keyboard: Tab from the skip link reaches the banner first, then its Privacy link; the focus ring is visible.
6. Storage test: add `localStorage.setItem('x','1')` to any file under `src/` and run `npm test`: it fails and names the file. Remove it.
7. Both languages: every label exists; no English left on the Ukrainian page except proper names (Google, GA4, `_ga`).
8. Owner review: every sentence maps to the spec's "Facts the page may state" table or a recorded owner answer. The Ukrainian text is marked for native review.
