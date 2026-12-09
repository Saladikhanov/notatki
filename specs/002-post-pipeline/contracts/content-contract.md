# Contract: post content

For the author. One post is one folder with one file per language.

```text
src/content/posts/theme-without-flash/
├── index.en.mdx
├── index.uk.mdx
└── (images used by the post)
```

## Front matter

```yaml
---
title: "A dark theme with no flash"
summary: "How the theme is set before the first paint, with one inline line."
date: 2026-12-09
updated: 2026-12-12      # optional
tags: [accessibility, performance]
type: note               # note | guide | story
draft: false
featured: false
---
```

Rules: see [data-model.md](../data-model.md). The summary has 1 to 200 characters.

## Code blocks

````md
```ts title="theme-init.js" {2}
const saved = localStorage.getItem('theme');
if (saved) document.documentElement.dataset.theme = saved; // [!code highlight]
```

```diff
- const old = 1; // [!code --]
+ const next = 2; // [!code ++]
```
````

- `title="…"` shows a file name tab.
- `{2}` or `{1,3}` highlights lines. `// [!code highlight]` highlights one line.
- `// [!code ++]` and `// [!code --]` mark added and removed lines. A `+` or `-` shows in the gutter.

## Images

```md
![Alt text that describes the photo](./bike.jpg)
```

Alt text is required. The build fails without it. Width and height come from the file. Video is not supported (FR-030): link to it as plain text.

## Life posts

Add the tag `life` in both files. The post then shows in `/life/` and not in `/posts/` or `/guides/`. It still lives at `/posts/<slug>/`.
