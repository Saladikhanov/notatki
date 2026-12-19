---
title: "Contribute"
description: "How to write for Notatki: what to send, how review works and which rules apply."
---

Notatki is a blog for people who build software: engineers, designers, QA, engineering managers and mobile developers. Anyone with real work to share can write here.

## What you send

You send a pull request to the public repository. It has three kinds of files. Every text exists in English and in Ukrainian.

1. An author profile, once, in both languages.
2. A post, in both languages.
3. A new topic, only if none of the existing ones fits.

If you do not use Git, see "No Git? Start here" below.

### Author profile

Create two files: `src/content/authors/<id>/index.en.md` and `src/content/authors/<id>/index.uk.md`. The `<id>` is your name in lowercase letters, digits and hyphens, for example `jane-doe`.

```md
---
name: "Jane Doe"
role: "Product designer"
links:
  - label: "Portfolio"
    href: "https://example.com"
---

Two or three sentences about you, in the language of the file.
```

- `name` and `role`: required, up to 80 characters each. Write them in the language of the file.
- `links`: optional. Each link has a `label` and an `href`. The `href` starts with `https://`. The links must be the same in both files.
- `email`: optional. Add it only if you want it on your page. It must be the same in both files.
- `photo`: optional. A square picture, at least 320 by 320 pixels. If you add a photo, add `photoAlt` too: a short description of the photo.

Your page appears with your first published post.

### Post

Create two files: `src/content/posts/<slug>/index.en.mdx` and `src/content/posts/<slug>/index.uk.mdx`. Use the same `<slug>` for both.

```yaml
---
title: "A clear title"
summary: "One or two sentences that say what the reader learns."
date: 2026-12-10
tags: [accessibility]
type: note
author: jane-doe
topics: [design, frontend]
---
```

- `title`: required, up to 120 characters.
- `summary`: required, up to 200 characters.
- `date`: required, in the form `YYYY-MM-DD`.
- `tags`: lowercase letters, digits and hyphens.
- `type`: `note` (short), `guide` (lasting) or `story` (a postmortem or a decision).
- `author`: your author `<id>`. It must be the same in both files.
- `topics`: 1 to 3 topic ids, for example `[ai, qa]`. Both files list the same topics in the same order. A post tagged `life` does not need any. The old `discipline` field is not accepted.
- Optional: `updated`, `draft`, `featured` and `cover` (your own share image).
- `podcast`: for the site owner only. Do not add it. The owner may add an English audio overview to your post, and asks you first.

If a field is missing or wrong, the build stops and names the file and the problem.

### Topic

Topics are open. Add one only when no existing one fits. Create `src/content/topics/<id>.en.md` and `src/content/topics/<id>.uk.md`:

```md
---
label: "Frontend"
description: "Web interfaces: React, state, components and design systems."
---
```

The `label` has up to 40 characters. The `description` has up to 160 characters.

## Write with Claude Code

If you use Claude Code, it can guide you through this whole flow. Clone the repository (or your fork), open the folder in Claude Code and say: "I want to write a post." Claude follows a skill called `write-post`.

1. It asks about your topic and the real work behind it.
2. It writes the English text in a plain style: short sentences, active voice, no filler.
3. It suggests diagrams and builds the ones you choose.
4. It writes the Ukrainian version.
5. It runs the checks and opens the pull request.

If you are new, Claude also helps you write your author profile: your name, role, a short bio, links and, if you want, a photo. Claude asks before it adds anything, and you approve the exact words. The profile and the photo are public.

You do not need to read Ukrainian. Claude writes the Ukrainian version, and the site owner validates it before the post is published. You confirm the facts and the English. Claude does not invent facts: if something is missing, it asks you.

## Both languages

Every author and every post needs English and Ukrainian before it is published. This is a rule, and the build enforces it.

If you write in one language only, ask for help in the pull request. A reviewer can suggest a translator. You approve the final text.

## Writing standard

- Write one instruction or one idea per sentence. Keep sentences at about 20 words or fewer.
- Use the active voice.
- Use one word for one meaning.
- Do not use idioms or jargon without a definition.
- Put a warning before the step it applies to.

Stories and personal essays may keep your own voice. Ukrainian text must read as natural Ukrainian, not as a word-for-word copy of the English.

Write only what you know from real work. Do not invent facts, numbers or quotes.

## Review

The site owner reviews and approves every post and every author profile before it is merged. The review checks three things: the facts, both languages, and the writing standard. Nothing is published without this approval.

## Licence

Your text is published under the Creative Commons Attribution 4.0 International licence (CC BY 4.0). You keep the credit as the author. Anyone may share and adapt the text if they credit you and link to the licence. Code samples in a post follow the same licence unless the post says otherwise.

You can ask to remove your text from this site. Copies that others already reused under the licence cannot be recalled.

## Cross-posting

You may publish the same text on another site. Add a link back to the Notatki post as the canonical address, and set the same canonical link on the other site.

## No Git? Start here

1. Create a free account on the site that hosts the repository.
2. Open the repository and choose to make your own copy (a "fork").
3. In your copy, choose to add a new file. Type the path of the first file, for example `src/content/authors/jane-doe/index.en.md`. Paste your text.
4. Save the file in a new branch. Repeat for each file.
5. Open a pull request from your branch to the main repository.
6. Answer the review comments in the pull request. The owner merges it when the review is done.

If a step is unclear, open an issue and ask.
