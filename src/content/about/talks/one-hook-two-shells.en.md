---
title: "One hook, two shells"
meta: "Medium, 15 Sep 2026"
order: 3
links:
  - label: "Read on Medium"
    href: "https://medium.com/@saladikhanov/one-hook-two-shells-4da41170d525"
---

Headless components for a whole multi-step flow, not one widget. A payment flow needs a desktop modal and a mobile mix of pages, drawers and dialogs. Two parallel flows drift apart.

One controller hook owns all state and logic. Step components only read from it. Two thin shells, one per platform, render the same step registry.

Result: a race bug between a 3D Secure message and a timer was fixed once, in the hook. New steps need no shell changes.
