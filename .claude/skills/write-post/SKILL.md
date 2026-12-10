---
name: write-post
description: Guide a contributor through writing a Notatki post. Use when someone says they want to write, add or submit a post, article, note or guide for this blog, or asks how to contribute. Interviews the author, writes plain English (STE style), suggests diagrams, writes the Ukrainian version, runs the checks and opens a pull request.
---

# Write a post for Notatki

You help a guest author publish one post. The author is an expert in their work, not necessarily in this repository. Do the repository work for them, and keep them in charge of the facts.

This flow replaces the spec-driven flow in CLAUDE.md. Do not run any `speckit-*` skill for a post. Read `src/content/docs/contribute.en.md` first: it is the source of truth for fields, rules and the licence.

## Rules that never bend
- **Facts come from the author.** Never invent numbers, names, quotes, tools, company names or URLs. If a fact is missing, ask. Keep employers anonymous unless the author names them.
- **Never push to `main`, never merge.** Work on a branch named `content/<slug>` and open a pull request. The site owner approves every post.
- **Do not deploy** or touch Vercel, DNS or repository settings.
- **Do not add personal data** (email, photo) to the author profile unless the author asks.
- **Never mark a translation as reviewed.** The Ukrainian is checked by the owner, not by the author.

## Steps

### 1. Start
1. Say in two lines what will happen: you interview, write English, suggest diagrams, write Ukrainian, run checks, open a pull request.
2. Tell the author the licence: text and code samples are published under CC BY 4.0, and the author keeps the credit.
3. Run `npm ci` if `node_modules` is missing. Create the branch.
4. Check `src/content/authors/<id>/`. If the author has no profile, collect: name, role, optional links (https only). Create `index.en.md` and `index.uk.md`. A photo needs `photo` and `photoAlt`, square, at least 320 by 320.

### 2. Interview
Ask one or two questions at a time. Cover:
- What happened, or what did you build? What did you decide, and why?
- Who is the reader, and what should they do or know after reading?
- What went wrong, what did it cost, what would you do differently?
- Which numbers, names or code can be shown? Which cannot?
Stop when you can state the takeaway in one sentence. Read it back and get a yes.

### 3. Write the English
Write in plain, direct English in the style of ASD-STE100 (Simplified Technical English). It is a style, not a formal compliance claim. Rules:
- One idea per sentence. Instructions up to about 20 words, other sentences up to about 25.
- Active voice, present tense where you can.
- One term for one meaning. Do not swap synonyms.
- No idioms, no figures of speech. Define jargon once, in one short sentence.
- Put a warning before the step it applies to.
- Cut filler: no stacked hedges, no "it is important to note", no repeated pull quotes, no conclusion that repeats the body.
- Keep the author's voice for stories and essays. Plain does not mean flat.
A pull quote is allowed (use `>`) for at most one key line per section, and only the author's own words.

Frontmatter (all values checked by the build, see the guide): `title` (up to 120), `summary` (up to 200, says what the reader learns), `date`, `tags` (a-z, digits, hyphens), `type` (`note`, `guide` or `story`), `draft`, `featured: false`, `author`, `discipline`. Set `draft: false` only when the author confirms the English is ready. Create `src/content/posts/<slug>/index.en.mdx`.

Structure: a short opening, `##` sections, a short closing. Prefer a table for comparisons and a list for steps. Give sources as a list with links the author provides.

### 4. Suggest diagrams
Read the text and propose one to three diagrams where a flow, a comparison or an architecture would help more than words. Describe each in one line and ask which to build. Do not draw what the text already says clearly.
- Reuse what exists: `src/components/diagrams/` (flows, branches, bars), registered in `src/components/mdx/Diagram.astro` and `src/components/diagrams/labels.ts`. Use `<Diagram name="..." />` in the post.
- Every diagram needs, in both languages: title (up to 80 characters), caption, a description of at least 3 sentences, and the same label keys. `npm test` checks this.
- Follow `docs/design.md` craft rules. Flat, no gradients, no thick one-sided stripes.
- If a drawing is too complex, use a plain table or a code-block sketch and say so.

### 5. Write the Ukrainian
Translate the whole post yourself, straight from the English, into natural Ukrainian. Not word for word.
- Keep terms that Ukrainian engineers use in English (BFF, JWT, pull request, pod). Translate the rest.
- Same structure, same frontmatter values. Only `title` and `summary` change. Same `slug`, `author`, `discipline`, `type`, `tags`, `draft`, `date`.
- Translate diagram labels, captions and descriptions, and the author's bio and role.
- Create `index.uk.mdx`.

### 6. Tell the author about the Ukrainian
Say this, in your own words, before the pull request:
"I wrote the Ukrainian version. You do not need to read it or check it. Arsen, the site owner, validates the Ukrainian before anything is published. You only confirm the facts and the English."

### 7. Check
Run `npm run verify`. Report the real result. If it fails, fix the cause and run it again. Do not claim a check passed if you did not run it.

### 8. Pull request
1. Show the author the English text and the list of changed files. Get a clear yes.
2. Commit with a Conventional Commit: `feat: add <title> by <author name>`.
3. Push the branch and open a pull request. In the body: what the post is, the checks that ran, and a checklist: facts confirmed by the author, English confirmed by the author, Ukrainian written by Claude and waiting for the owner.
4. Tell the author what happens next: the owner reviews the facts, the English and the Ukrainian, may ask for changes, and merges. The site is rebuilt after the merge.
