# Research: Post pipeline

Sources: the `astro-docs` MCP server (content collections, `glob()` loader, `render()`, Shiki config, `getStaticPaths()`), queried 2026-12-09, and the existing code in `src/`.

## Decisions

### R-0 Collection layout and ids

- **Decision**: `glob({ pattern: '**/*.{md,mdx}', base: './src/content/posts', generateId })` with the id equal to the path without the extension (for example `theme-without-flash/index.en`). The pure module parses the id with one regular expression.
- **Rationale**: the `about` collection already uses this pattern. Astro's default id slugs the path, which would break the `.<locale>` part. The docs confirm `generateId` receives the `entry` path.
- **Alternatives**: one folder per language (`en/`, `uk/`). Rejected: two folders per post move apart and the pair check needs path joins. Frontmatter `lang` field. Rejected: the spec says the language comes from the location (FR-002).

### R-1 Images with alt text, size and AVIF or WebP

- **Decision (spike done 2026-12-09)**: map `img` in MDX to a small component that renders Astro's `<Image>` with `format="webp"`, and fail the build in the pure module when a Markdown image has empty alt text.
- **Spike result**: with `<Content components={{ img: Component }} />`, the component receives `alt` and `src` as image metadata (`{ src, width, height, format }`) for a relative path such as `./photo.jpg`. An image written as `![](./photo.jpg)` arrives with `alt` equal to an empty string, so the empty alt check is a build rule in the pure module, not something Astro does.
- **Rationale**: Astro's image pipeline gives width and height, so the page has no layout shift.
- **Alternatives**: plain `<img>` with manual size. Rejected: easy to forget.

### R-2 Code highlighting

- **Decision**: `markdown.shikiConfig` with `themes: { light, dark }` (custom theme JSON built from the site tokens), `defaultColor: false`, and `transformers`. CSS selects `--shiki-light` or `--shiki-dark` from `:root[data-theme]` and the media query, the same rule as the page theme.
- **Rationale**: the docs describe this exact dual-theme set-up and the `.astro-code` class. It adds no client script and no flash, because both colour sets are in the HTML.
- **Alternatives**: `<Code />` component per block. Rejected: it does not inherit `shikiConfig`, so every block repeats options. Prism. Rejected: not on the approved stack.

### R-3 Transformers

- **Decision**: add `@shikijs/transformers` for `transformerNotationHighlight`, `transformerNotationDiff` and `transformerMetaHighlight`. Write one own transformer for the file-name tab (`title="app.ts"` in the fence meta) and the accessible name of the block.
- **Rationale**: the Astro docs import transformers from this package. Astro 5 and later run Shiki as a rehype plugin on hast, so transformers must not use the `postprocess` hook (docs, v5 upgrade note). These ones do not.
- **Alternatives**: write all three by hand. Rejected: more code to keep, and the types come from a transitive dependency. The owner confirmed on 2026-12-09 and it is installed (D-1).

### R-4 Copy control

- **Decision**: a page-scoped script on post pages. It adds a `<button>` to every `pre`, copies the text of the `code` element with `navigator.clipboard.writeText`, and writes "Copied" into one shared `role="status"` region. If the clipboard is unavailable, it selects the text and shows "Press Ctrl+C".
- **Rationale**: spec FR-015 needs no button without script, so the button must come from script. Under 2 KB.
- **Alternatives**: a `<button>` in the HTML, hidden by default. Rejected: a hidden control that needs a class switch is the same script plus more markup.

### R-5 Headings and anchors

- **Decision**: use Astro's built-in heading ids. They come from `github-slugger`, which keeps Cyrillic and appends `-1` to duplicate headings. A mapped `h2` and `h3` component adds the anchor link and `scroll-margin-top` equal to the sticky header height.
- **Rationale**: matches FR-017 with no plugin. `render()` returns `headings` for the table of contents.
- **Alternatives**: a rehype autolink plugin. Rejected: a new dependency.

### R-6 Routing, alternates and the language switcher

- **Decision**: dynamic routes `[slug].astro` for both languages. The route table gets `life` (`/life/`, `/uk/life/`) and a `post` key. `Base`, `PageHead` and `LangSwitch` get an optional `paths` prop that overrides the table for one page. When the other language has no post, the prop leaves that language out and the switcher shows "not translated yet".
- **Rationale**: the switcher logic already supports a missing alternate. Only the source of the paths changes.
- **Alternatives**: one table entry per slug generated at build time. Rejected: the table is typed by page key, not by slug.

### R-7 Drafts

- **Decision**: the pure module takes `includeDrafts` as an argument. The Astro wrapper passes `import.meta.env.DEV`. A draft in one language only is allowed (FR-004 applies to published posts).
- **Rationale**: testable without Astro. No draft reaches a list, page, link or output in production (FR-005).

### R-8 Reading time

- **Decision**: count runs of letters and digits (`/[\p{L}\p{N}]+/gu`) in the body text, divide by 200, round up, minimum 1. Both languages use 200.
- **Rationale**: one rule that works for Latin and Cyrillic. A fixed rate is simple and honest. Code counts as words, which slightly raises the time for guides, as readers do read code.
- **Alternatives**: a package such as `reading-time`. Rejected: a dependency for one line.

### R-9 Tag normalising

- **Decision**: trim, lowercase, spaces and underscores to hyphens, collapse repeats, drop duplicates. `life` after normalising decides the Life section.

### R-10 Navigation width

- **Decision (updated 2026-12-09)**: the nav is Posts, Guides, About. Home left the nav (the site name in the title bar is the home link) and Tags moved to the footer. The Life task adds the Life pill after Guides. On phones the pills share one full-width row with the normal padding and text size. Measured in Ukrainian at 360px with four pills (Дописи, Гайди, Життя, Про мене): one row, 336px of 344px. At 320px or 200% text the row may wrap; it never scrolls. Re-measure when the Life pill lands.

### R-13 Markdown processor in Astro 7

- **Finding (docs, 2026-12-09)**: since Astro 7, Sätteri is the default Markdown and MDX processor, not remark and rehype. `@astrojs/markdown-remark` is not installed. The Shiki options stay under `markdown.shikiConfig`.
- **Decision**: keep the default processor. Do not install `@astrojs/markdown-remark`. The MDX integration brought `@astrojs/markdown-satteri` as its own dependency (installed with `npx astro add mdx`, pinned to 0.4.10; `@astrojs/mdx` pinned to 8.1.6).
- **Spike result**: Sätteri keeps Cyrillic in heading ids, lowercases them and joins words with hyphens (`привіт-світ`). A duplicate heading gets `-1` (`привіт-світ-1`). `getHeadings()` returns the same slugs, so FR-017 holds with no plugin. The three transformers from `@shikijs/transformers` work: `{2}` and `[!code highlight]` give `line highlighted`, `[!code ++]` and `[!code --]` give `line diff add` and `line diff remove`, and the `pre` gets `has-highlighted` and `has-diff`. The fence meta reaches a transformer as `this.options.meta.__raw` (for example `title="theme-init.js" {2}`). The `pre` already has `tabindex="0"`.

## Risks

| ID | Risk | Plan |
|---|---|---|
| R-1 | The mapped `img` may not get image metadata. | Closed: the spike shows it does (see R-1). |
| D-1 | `@shikijs/transformers` is not named in the constitution list. | Ask the owner before install. |
| R-11 | The `@astrojs/mdx` version must match Astro 7.4. | Install with `npx astro add mdx` and check `astro check` and the build. |
| R-14 | Sätteri is newer than the remark pipeline; a plugin ecosystem is smaller. | The plan needs no plugin. If one is needed later, write a small Sätteri plugin or switch to `unified()` with the owner's approval. |
| R-12 | Dual-theme CSS must match the toggle (`data-theme`) and the media query. | Reuse the selectors from `tokens.css`; test both themes in the review. |
