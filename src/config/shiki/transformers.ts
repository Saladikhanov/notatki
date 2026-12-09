// One own Shiki transformer: wraps every code block in <figure class="code">, adds the file-name caption
// from the fence meta (```ts title="app.ts"), and gives the <pre> an accessible name and role so the
// scrollable box can take focus (FR-014, FR-016). It does not use the `postprocess` hook (research R-3).
// Local minimal types: the Shiki types package is not a direct dependency.

interface HastNode {
  type: string;
  tagName?: string;
  properties?: Record<string, unknown>;
  children?: HastNode[];
  value?: string;
}

interface Context {
  options: { meta?: { __raw?: string }; lang?: string };
  meta: Record<string, unknown>;
}

// title="app.ts" or title='app.ts' in the fence meta; undefined when absent or empty.
export function parseTitle(raw: string | undefined): string | undefined {
  const match = /(?:^|\s)title=(?:"([^"]*)"|'([^']*)')/.exec(raw ?? '');
  const title = (match?.[1] ?? match?.[2] ?? '').trim();
  return title || undefined;
}

// The name of the block for assistive technology: the file name, else the language.
export function blockLabel(title: string | undefined, lang: string | undefined): string {
  return title ?? (lang && lang !== 'text' ? lang : 'code');
}

export function codeBlock() {
  return {
    name: 'notatki:code-block',
    pre(this: Context, node: HastNode) {
      const title = parseTitle(this.options.meta?.__raw);
      this.meta.title = title;
      node.properties = {
        ...node.properties,
        tabindex: '0',
        role: 'region',
        'aria-label': blockLabel(title, this.options.lang),
      };
    },
    root(this: Context, root: HastNode) {
      const title = this.meta.title as string | undefined;
      const caption: HastNode[] = title
        ? [
            {
              type: 'element',
              tagName: 'figcaption',
              properties: { className: ['code__title'] },
              children: [{ type: 'text', value: title }],
            },
          ]
        : [];
      root.children = [
        {
          type: 'element',
          tagName: 'figure',
          properties: { className: ['code'] },
          children: [...caption, ...(root.children ?? [])],
        },
      ];
    },
  };
}
