# Notatki Constitution

## Core Principles

### I. Fast, Accessible, Zero-JS by Default
Every page MUST ship no client JavaScript unless an interactive need is stated in the spec.
Interactivity uses a script scoped to that need (a custom element or a small module) that is
loaded only on the pages that need it and stays inside the script budget the spec states. A React
island is used only when that script would exceed the budget or needs framework state, and it is
loaded lazily when not needed at first paint. Every page type MUST reach Lighthouse 95+, cause no layout shift, and meet
WCAG AA: semantic HTML, visible focus, keyboard operation, a skip link, and
`prefers-reduced-motion` support. Images MUST be AVIF or WebP with explicit width and height.
Documented exception (owner decisions, 2026-12-07 and 2026-12-09): white text on the approved jelly
gradient is exempt from the AA contrast rule. It measures 2.43:1 to 5.38:1. The exception covers three
elements: the active pill, the primary button and the iPod selected row (added 2026-12-09 for the
About page). Every other text and background pair MUST still pass AA. The exception covers no other
element, and the labels MUST stay semibold at 16px or larger with the dark text shadow.
Documented exception (owner decision, 2026-12-18, feature 013): recorded audio episodes of the post
podcast have no transcript, so WCAG 1.2.1 (audio-only, prerecorded, level A) is not met for them.
Reason: making and reviewing a transcript costs too much manual work for each episode of 10 to 20
minutes. Mitigation: every episode page links to the post it discusses, which is the nearest text
version, and every episode covers exactly one post. The exception covers the episode audio only.
Every other page and element MUST still meet WCAG AA. Any new recorded audio needs its own
decision. Revisit this exception if an automatic transcript with no manual step becomes available.
Rationale: the site is part of the proof of craft; a slow or inaccessible site contradicts it.

### II. Bilingual from Day One
English and Ukrainian are first-class. A post and its author profile MUST exist in both
languages before the post is published. Every page MUST carry localized metadata, a canonical URL and hreflang links.
Ukrainian copy MUST be natural, not machine-pasted. Any font MUST cover і, ї, є, ґ, and that
MUST be checked before adoption. The site URL lives in exactly one config value.
Rationale: bilingual publishing was decided up front; retrofitting it costs more than building it in.

### III. Honest Content and Facts
Unknown facts (LinkedIn, GitHub, email, domain, metrics, personal details) MUST NOT be invented;
they become open questions in the spec. This covers every author: no author's fact, link, photo
or quote is invented, and each author's profile shows only what that author provided. Footer quality claims MUST match measured results.
The site MUST keep "0 trackers" true until a Measurement ID is set: Google Analytics 4 is the one approved analytics tool (owner decision 2026-12-19). It loads only after a visitor accepts the consent banner, and the site then no longer claims "0 trackers". Availability
copy MUST NOT say "Open to roles". Fonts are self-hosted. Original art only: no Apple logo,
icons, wallpapers or Lucida Grande, and no borrowed covers.
Rationale: a publication that many people write for loses all value the first time a claim about
the site or an author is false.

### IV. Crafted, Not Generated, Design
The Aqua look and the three approved iPod classic 7G screens in `docs/design.md` are the
design authority. A UI slice that breaks the "Craft rules" there is not done. Gloss is budgeted
to the places `docs/design.md` names; everything else is flat. Styling is plain CSS with custom
properties; no UI framework, and Tailwind only on request. Reading width is 65ch. Parallax,
particles, heavy hero animation, cluttered sidebars and fake controls are forbidden. Light and
dark themes follow `prefers-color-scheme` with a persistent manual toggle.
Rationale: distinctive, deliberate design is the second half of the site's proof.

### V. Boring, Minimal Dependencies
The stack is Astro, TypeScript, Zod content collections, MDX, Shiki, Pagefind, Giscus and
plain CSS. Adding any dependency beyond that list MUST be approved by the owner first.
Prefer maintainable solutions over clever ones, and state trade-offs briefly. Astro code MUST be
written against the current API from the `astro-docs` MCP server, not from memory, and only
documentation queries may be sent to it.
Rationale: a small publication must stay cheap to maintain for years.

## Engineering Standards

- Every page has title, description, canonical, hreflang, Open Graph, Twitter cards and, for
  posts, JSON-LD `BlogPosting`.
- Post frontmatter is validated by Zod: title, summary, date, updated?, tags, type
  (note|guide|story), draft, featured, author (required, an existing author), topics
  (1 to 3 existing topics, the same list and order in both languages; optional for `life`
  posts). Authors and topics are content, each in
  both languages. Language is part of the entry or path.
- Every post starts with a 2-line summary and shows date, tags and reading time.
- The owner's LinkedIn, GitHub and email links MUST be reachable in one click from every page
  once their URLs are provided. Every post names its author and links to the author's page.
- Every post and author profile is approved by the owner before it is merged.
- Code blocks use Shiki with a palette-derived theme and a copy button.
- CI (GitHub Actions) runs typecheck, build, Lighthouse CI and a link check.
- Commits MUST follow Conventional Commits. Releases MUST be automated with release-please
  (GitHub Action): it opens a release PR with the version and `CHANGELOG.md`, and tags on merge.
  The site is not versioned by hand. Site version numbers are markers only: they carry no
  compatibility meaning, and semver rules are binding only for this constitution.
  Releases do not gate deploys. Set-up happens in feature 006.

## Writing Standard

Guides, specs, plans, tasks and project documentation MUST follow STE-style rules. This is a
guideline inspired by ASD-STE100, not a certified or measured conformance claim.

- Write one instruction per sentence. Keep sentences short (about 20 words or fewer).
- Use the active voice and the imperative for instructions.
- Use one word for one meaning, and keep each term the same across a document.
- Do not use idioms, jargon without definition, or figurative language.
- Put warnings and conditions before the step they apply to.

Notes (short posts) SHOULD follow these rules. Stories (postmortems) and personal essays are
exempt, to keep the author's voice. Ukrainian text follows the same intent (short, direct,
active) but MUST read as natural Ukrainian, not as a word-for-word rule transfer.
Rationale: clear, direct writing helps the many readers who are not native speakers of English.

## Workflow and Quality Gates

- Work is spec-driven: constitution, specify, clarify, plan, tasks, analyze, implement, converge.
  Review gates MUST NOT be skipped. No feature code exists without an approved spec and plan.
- Feature artifacts live in `specs/<NNN-feature>/`.
- Work proceeds one small slice at a time. After each slice: list changed files; run lint,
  typecheck, tests and build; report actual output; list gaps against the spec; stop at the next
  gate. A check that was not run MUST NOT be reported as passed.
- UI is planned with `frontend-design` before building and audited with `web-design-guidelines`
  afterward. Copy stays sentence case despite that skill's Title Case rule.
- Deploying, connecting Vercel, or attaching a domain requires explicit owner approval.

## Governance

This constitution supersedes other practices in the repository. Where `CLAUDE.md` or a spec
conflicts with it, the constitution wins until amended. Amendments MUST be made through
`/speckit-constitution`, state the reason, and bump the version: MAJOR for removed or redefined
principles, MINOR for added principles or materially expanded guidance, PATCH for wording fixes.
Every plan MUST include a constitution check, and `/speckit-analyze` treats a violation as
critical. Violations MUST be fixed or justified in the plan's complexity section.

**Version**: 1.7.0 | **Ratified**: 2026-12-07 | **Last Amended**: 2026-12-18

**Amendment 1.5.0 (2026-12-10, MINOR)**: Notatki became a multi-author publication (feature 011). Principle III
no longer rests on recruiters; it covers every author's facts. Principle II adds the author profile to the
bilingual rule. The Engineering Standards add `author` and `discipline` to post frontmatter and owner approval.
No principle was removed.

**Amendment 1.6.0 (2026-12-18, MINOR)**: Topics replace disciplines (feature 012, owner decision). A visitor
browses by subject (AI, Frontend), and a post can belong to several topics. The Engineering Standards replace
`discipline` with `topics` (1 to 3 existing topics, the same in both languages; optional for `life` posts), and
"Authors and disciplines are content" becomes "Authors and topics are content". No principle was removed or
redefined.

**Amendment 1.7.0 (2026-12-18, MINOR)**: Feature 013 (post podcast) adds a documented WCAG 1.2.1 exception to
Principle I: the recorded episodes have no transcript (owner decision). The exception covers episode audio only,
names its mitigation (a link to the post) and says when to revisit it. No principle was removed or redefined.
