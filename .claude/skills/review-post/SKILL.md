---
name: review-post
description: Owner-side review of a guest post pull request. Use when the owner says review a post PR, check a contributor's pull request, or gives a PR number for a post. Reads the diff, checks facts, English style, Ukrainian quality and diagrams, builds a preview, and reports. Never merges.
argument-hint: <pull request number>
---

# Review a guest post

Review pull request `$ARGUMENTS` for the site owner. You report. You do not merge, approve, comment or push unless the owner asks.

## Steps
1. `gh pr view <n>` and `gh pr diff <n>`. List the changed files. Flag anything outside `src/content/authors/`, `src/content/posts/`, `src/components/diagrams/`, `src/components/mdx/Diagram.astro`, and `src/styles/diagram.css`. A guest PR should not touch other code.
2. Check out the branch in a scratch worktree or branch. Run `npm run verify` and report the real result.
3. **Facts.** List every claim, number, name, date and link in the English text. Mark each: given by the author in the PR, checkable from a source, or unverified. Never fix a fact yourself. Write questions for the author.
4. **English style (STE style).** Find sentences over about 25 words, passive voice, idioms, filler, stacked hedges, repeated pull quotes, synonyms for one term, and undefined jargon. Quote each with the line and a shorter rewrite.
5. **Ukrainian.** The owner validates it, so make that easy. Compare both versions section by section. Report: missing or extra paragraphs, different numbers or links, calques from English, terms translated inconsistently, wrong or unusual terms, and anything unnatural. Quote the Ukrainian line and a suggested fix. Do not mark the Ukrainian as correct: only the owner can.
6. **Frontmatter and rules.** Same `slug`, `author`, `topics` (same ids in the same order), `type`, `tags`, `draft` in both files. `topics` has 1 to 3 ids, each defined in `src/content/topics/`, and they fit the post; a new topic has both language files. Author profile exists in both languages. Summary says what the reader learns.
7. **Diagrams.** Labels exist in both languages and mean the same. Captions and descriptions read well. The drawing follows `docs/design.md` (flat, no one-sided stripes).
8. **Licence and privacy.** CC BY 4.0 is acknowledged. No private data, no employer name the author did not choose to publish.
9. Build a preview if useful: `scripts/with-sample-posts.sh` builds a scratch copy with drafts published. Clean it up afterwards.

## Report
Short, in this order: verdict (ready, ready after small fixes, needs the author), blocking issues, questions for the author, Ukrainian points for the owner, style suggestions. Keep each item to one line and a file:line where you can.
