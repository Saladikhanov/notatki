# Review: US3, publishing with safe rules

Date: 2026-12-09. Each case: a scratch post `zz-test/` (or a changed copy), `npx astro build`, then the files removed. After the last case the build is back to 14 pages and the sample note is untouched.

## Real build messages

| Case | Result | Message (real output) |
|---|---|---|
| Good pair, no other edit | Builds, 16 pages (two new post pages) | none |
| Missing language (en only, published) | Build fails | `Posts: "zz-test" has no uk version` |
| Pair differs in `draft` | Build fails | `Posts: "zz-test" differs in draft: zz-test/index.en, zz-test/index.uk` |
| 201-character summary | Build fails | `[InvalidContentEntryDataError] posts → zz-test/index.en data does not match collection schema.` `summary: Too big: expected string to have <=200 characters` |
| Missing summary | Build fails | `[InvalidContentEntryDataError] posts → zz-test/index.en data does not match collection schema.` `summary: Required` |
| Invalid slug (`Bad_Slug`) | Build fails | `Posts: invalid slug "Bad_Slug" in Bad_Slug/index.en. Use 1 to 80 lowercase letters, digits or hyphens.` |
| Bad file name (`post.en.mdx`) | Build fails | `Posts: bad file name "zz-test/post.en". Use <slug>/index.<locale>.mdx.` |
| Duplicate slug (`index.en.md` and `index.en.mdx`) | Build fails (after the fix below) | `Posts: duplicate slug "zz-test" (en): zz-test/index.en.md, zz-test/index.en.mdx` |
| Image without alt text | Build fails (US1 scratch post) | `Posts: image without alt text in scratch-image/index.en` |

Every message names the file and the field, or the rule that failed.

## Defect found and fixed

The duplicate-slug case first built without any error. Astro's glob loader keys entries by id, and the id had no extension, so `index.en.md` and `index.en.mdx` collapsed into one entry and the second silently replaced the first. Fix: the id now keeps the extension (`generateId` returns the full path) and `posts.ts` accepts `.md` or `.mdx` in the id. Test added in `tests/posts.test.ts`; `npm test` is 81 of 81.

## T022: every reader goes through the checks

`grep` over `src` shows posts are read only in `src/lib/posts-data.ts`. `ListPage.astro` and both `[slug].astro` pages import from it, and `getPosts()` calls `validatePosts` before returning. `AboutPage.astro` reads the separate `about` collection. The Life list (US6) must use `ListPage` too.

## Gaps

- Zod messages come from Astro and read in its own style; they do name the file and field.
- Drafts hidden in production: not exercised here (covered by `publishedPosts` unit tests); T043 checks it in the built output.
