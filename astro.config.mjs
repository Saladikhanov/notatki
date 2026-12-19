import { defineConfig, fontProviders } from 'astro/config';
import mdx from '@astrojs/mdx';
import { transformerMetaHighlight, transformerNotationDiff, transformerNotationHighlight } from '@shikijs/transformers';
import { darkTheme, lightTheme } from './src/config/shiki/themes.ts';
import { codeBlock } from './src/config/shiki/transformers.ts';
import { resolveSiteUrl } from './src/config/site-url.ts';
import { devPodcastAudio } from './scripts/dev-podcast-audio.mjs';

// Fonts are self-hosted: variable woff2 files in src/assets/fonts (OFL-1.1 licenses in ./licenses).
// Weight range 400 to 700 only. Cyrillic is a separate file, loaded only when a page uses it.
const ranges = (await import('./src/assets/fonts/unicode-ranges.json', { with: { type: 'json' } })).default;

/** @param {string} file @param {string} range */
const variant = (file, range) => ({
  weight: '400 700',
  style: 'normal',
  display: 'swap',
  src: [`./src/assets/fonts/${file}-wght-normal.woff2`],
  unicodeRange: range.split(',').map((part) => part.trim()),
});

/** @param {'open-sans' | 'source-sans-3' | 'jetbrains-mono'} id */
const variants = (id) => [
  variant(`${id}-latin`, ranges[id].latin),
  variant(`${id}-cyrillic`, ranges[id].cyrillic),
];

export default defineConfig({
  site: resolveSiteUrl(process.env.PUBLIC_SITE_URL),
  trailingSlash: 'always',
  build: { format: 'directory' },
  // Former discipline pages (feature 012: topics replaced disciplines). Only these four were ever built.
  // Without an adapter Astro writes a static page with a meta refresh for each one (no status code).
  redirects: {
    '/disciplines/engineering/': '/posts/',
    '/uk/disciplines/engineering/': '/uk/posts/',
    '/disciplines/qa/': '/topics/qa/',
    '/uk/disciplines/qa/': '/uk/topics/qa/',
  },
  i18n: {
    locales: ['en', 'uk'],
    defaultLocale: 'en',
    routing: { prefixDefaultLocale: false },
  },
  fonts: [
    {
      provider: fontProviders.local(),
      name: 'Open Sans',
      cssVariable: '--font-shell',
      fallbacks: ['sans-serif'],
      options: { variants: variants('open-sans') },
    },
    {
      provider: fontProviders.local(),
      name: 'Source Sans 3',
      cssVariable: '--font-ipod',
      fallbacks: ['sans-serif'],
      options: { variants: variants('source-sans-3') },
    },
    {
      provider: fontProviders.local(),
      name: 'JetBrains Mono',
      cssVariable: '--font-mono',
      fallbacks: ['monospace'],
      options: { variants: variants('jetbrains-mono') },
    },
  ],
  markdown: {
    // Two themes built from the site palette. defaultColor false puts both colour sets in the HTML as
    // --shiki-light and --shiki-dark; post.css picks one with the same rule as the page theme.
    shikiConfig: {
      themes: { light: lightTheme, dark: darkTheme },
      defaultColor: false,
      transformers: [
        transformerNotationHighlight(),
        transformerNotationDiff(),
        transformerMetaHighlight(),
        codeBlock(),
      ],
    },
  },
  integrations: [mdx()],
  vite: { plugins: [devPodcastAudio()] },
});
