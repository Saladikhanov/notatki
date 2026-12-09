// Code colours for Shiki, one theme per site theme. Every foreground comes from the site palette in
// src/styles/tokens.css (the token is named in each comment); a few dark ones are lighter steps of the
// palette hue so they pass AA on the dark surface. Backgrounds are not set here: the page CSS paints
// the block with --c-surface and the --code-* tokens. scripts/check-contrast.ts checks every pair below
// against the surface, the highlight and the diff backgrounds (4.5:1).

export interface CodePalette {
  text: string;
  comment: string;
  keyword: string;
  string: string;
  number: string;
  fn: string;
  type: string;
}

export const lightPalette: CodePalette = {
  text: '#1d1d1f', // --c-text
  comment: '#6b6b70', // --c-muted
  keyword: '#1a56b8', // --c-link
  string: '#176b5e', // --ipod-cover-3, one step darker
  number: '#8a5a00', // --ipod-cover-4
  fn: '#7b3fa0', // --ipod-cover-1
  type: '#b3305e', // --ipod-cover-5
};

export const darkPalette: CodePalette = {
  text: '#ececec', // --c-text (dark)
  comment: '#9a9aa0', // --c-muted (dark)
  keyword: '#6cb2ff', // --c-link (dark)
  string: '#5fd0bb', // --ipod-cover-3, lighter step
  number: '#e0b060', // --ipod-cover-4, lighter step
  fn: '#c99bea', // --ipod-cover-1, lighter step
  type: '#f08aae', // --ipod-cover-5, lighter step
};

function theme(name: string, type: 'light' | 'dark', p: CodePalette, surface: string) {
  const rule = (scope: string[], foreground: string) => ({ scope, settings: { foreground } });
  return {
    name,
    type,
    colors: { 'editor.background': surface, 'editor.foreground': p.text },
    fg: p.text,
    bg: surface,
    tokenColors: [
      rule(['comment', 'punctuation.definition.comment'], p.comment),
      rule(['keyword', 'storage', 'storage.type', 'storage.modifier', 'entity.name.tag', 'keyword.operator.new'], p.keyword),
      rule(['string', 'string.regexp', 'punctuation.definition.string'], p.string),
      rule(['constant', 'constant.numeric', 'constant.language', 'support.constant', 'entity.other.attribute-name'], p.number),
      rule(['entity.name.function', 'support.function', 'meta.function-call', 'entity.name.function.member'], p.fn),
      rule(['entity.name.type', 'entity.name.class', 'support.class', 'support.type', 'entity.other.inherited-class'], p.type),
      rule(['variable', 'punctuation', 'meta.brace', 'keyword.operator'], p.text),
    ],
  };
}

export const lightTheme = theme('notatki-light', 'light', lightPalette, '#ffffff'); // --c-surface
export const darkTheme = theme('notatki-dark', 'dark', darkPalette, '#1c1c1e'); // --c-surface (dark)
