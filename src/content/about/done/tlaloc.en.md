---
title: "Tláloc, restaurant platform"
meta: "Lisbon, live"
order: 5
links:
  - label: "Website"
    href: "https://www.tlaloc-restaurant.pt/en"
  - label: "Source on GitHub"
    href: "https://github.com/Saladikhanov/tlaloc_lisboa"
---

A platform for a Mexican restaurant in Lisbon: a landing page, a QR menu, online reservations and a back office, in English and Portuguese.

Reservations are stored in PostgreSQL through Prisma. Staff get a Telegram alert with a Confirm link, and guests get branded emails. An alert that fails never loses a booking. The form is protected by a bot trap, rate limits and email checks. The back office has an access log and a message usage view.
