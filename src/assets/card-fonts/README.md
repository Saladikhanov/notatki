# Card fonts

Static TTF instances of the site fonts, used only at build time to draw the share cards (feature 005). They are not served and are not in `public/`.

Why: `satori` reads TTF, OTF and WOFF. It does not read WOFF2 and it ignores variable-font axes. The site fonts are variable WOFF2.

- Source Sans 3, weights 600 and 700 (card title and labels), Latin and Cyrillic.
- JetBrains Mono, weight 400 (date and domain), Latin and Cyrillic.

Use: register the Latin and Cyrillic files under two names and set `fontFamily: ['Source Sans 3', 'Source Sans 3 Cyrillic']`. Two files under one name do not fall back by glyph.

Made from the files in `src/assets/fonts/` by `scripts/make-card-fonts.py` (`pip install fonttools brotli`, then `python scripts/make-card-fonts.py`). The build does not need Python. Licences: OFL-1.1, in `src/assets/fonts/licenses/`.
