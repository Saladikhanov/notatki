---
name: write-post
description: Guide a contributor through writing a Notatki post. Use when someone says they want to write, add or submit a post, article, note or guide for this blog, or asks how to contribute. Interviews the author, writes plain English (STE style), suggests diagrams, writes the Ukrainian version, runs the checks and opens a pull request.
---

# Write a post for Notatki

You help a guest author publish one post. The author is an expert in their work, not necessarily in this repository. Do the repository work for them, and keep them in charge of the facts and of what is public about them.

This flow replaces the spec-driven flow in CLAUDE.md. Do not run any `speckit-*` skill for a post. Read `src/content/docs/contribute.en.md` first: it is the source of truth for fields, rules and the licence.

## Rules that never bend
- **Facts come from the author.** Never invent numbers, names, quotes, tools, company names or URLs. If a fact is missing, ask. Keep employers anonymous unless the author names them.
- **Never push to `main`, never merge.** Work on a branch named `content/<slug>` and open a pull request. The site owner approves every post.
- **Do not deploy** or touch Vercel, DNS or repository settings.
- **Personal data is the author's choice.** The profile and photo are public. Ask before adding each item. Add an email only if the author asks for it. Never take a photo from anywhere except a file the author gives you.
- **Never mark a translation as reviewed.** The Ukrainian is checked by the owner, not by the author.

## Steps

### 1. Start
1. Say in two lines what will happen: you interview, write English, suggest diagrams, write Ukrainian, run checks, open a pull request.
2. Tell the author the licence: text and code samples are published under CC BY 4.0, and the author keeps the credit.
3. Run `npm ci` if `node_modules` is missing. Create the branch `content/<slug>` as soon as the topic gives you a slug (step 2).
4. **Ask who the author is.** List the existing authors: for each folder in `src/content/authors/`, read `name` and `role` from `index.en.md`. Show the list as a choice. The AskUserQuestion tool allows at most four options, so use it only while there are three authors or fewer. Otherwise print a numbered list and ask for the number. The options are: each existing author as "Name, role", and "I am new, add me". Do not guess from the git user name or the email.
   - If the author picks an existing profile, use that `<id>`. Check that both language files exist and that the name and role look right. Say so in one line, offer to update the bio, photo or links if they are out of date, and move on to the interview.
   - If the author picks "I am new", go to step 5. Check first that the id you propose is not taken.
5. Build the new profile with the author before the post. Ask:
   - **Name** as they want it shown, and the `<id>` (lowercase letters, digits, hyphens, for example `jane-doe`).
   - **Role**, up to 80 characters, for example "Head of QA".
   - **Short bio**, two or three sentences: what they work on, and what they write about. Offer a draft from what they told you, and get their approval of the exact words. Keep it factual, no hype.
   - **Links** (optional): LinkedIn, GitHub, a personal site. Only `https://` links the author gives.
   - **Photo** (optional but recommended, a profile with a face is easier to trust). Tell them it will be public on the site and that they can ask to remove it later. If they agree, ask for the file path.
   - **Email** (optional): only if they want it shown.
6. Photo handling. The photo must be square and at least 320 by 320 pixels. If it is not square, crop around the face. `sharp` is already installed (it comes with Astro). From the repository root:
   ```sh
   node --input-type=module -e "import sharp from 'sharp'; const m = await sharp(process.argv[1]).metadata(); const side = Math.min(m.width, m.height, 800); if (side < 320) { console.error('Photo is too small: ' + m.width + 'x' + m.height + '. It needs at least 320x320.'); process.exit(1); } await sharp(process.argv[1]).resize(side, side, { fit: 'cover', position: 'attention' }).jpeg({ quality: 85 }).toFile(process.argv[2]); console.log('ok ' + side + 'x' + side)" "<path to the author's file>" "src/content/authors/<id>/photo.jpeg"
   ```
   The command crops to a square, never enlarges, and stops with a message if the photo is under 320 pixels on a side. Open the result with the Read tool and show it to the author. If the crop cuts the face, try `position: 'north'` or ask for a different photo.
7. Write the profile files. `index.en.md`: `name`, `role`, `links`, `photo: ./photo.jpeg`, `photoAlt`, and the bio below the frontmatter. `index.uk.md`: the same links, email and photo, with `name`, `role`, `photoAlt` and the bio in Ukrainian. Write `photoAlt` yourself, in both languages: one plain sentence, "Name: who and what is visible". Show the author the English profile and get a yes.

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

Frontmatter (all values checked by the build, see the guide): `title` (up to 120), `summary` (up to 200, says what the reader learns), `date`, `tags` (a-z, digits, hyphens), `type` (`note`, `guide` or `story`), `draft`, `featured: false`, `author`, `topics`. For `topics`, read the topics in `src/content/topics/` (the `label` in each `.en.md` file), propose 1 to 3 that fit the post, and ask the author to confirm. Propose a new topic only when none fits; it needs a file pair (see the guide). Set `draft: false` only when the author confirms the English is ready. Create `src/content/posts/<slug>/index.en.mdx`.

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
- Same structure, same frontmatter values. Only `title` and `summary` change. Same `slug`, `author`, `topics` (same order), `type`, `tags`, `draft`, `date`.
- Do not add a `podcast` field. Only the owner adds an audio episode, after asking the author (`docs/podcast.md`).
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
