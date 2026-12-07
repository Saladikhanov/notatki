import { defineConfig } from 'astro/config';
import { resolveSiteUrl } from './src/config/site-url.ts';

export default defineConfig({
  site: resolveSiteUrl(process.env.PUBLIC_SITE_URL),
  trailingSlash: 'always',
  build: { format: 'directory' },
  i18n: {
    locales: ['en', 'uk'],
    defaultLocale: 'en',
    routing: { prefixDefaultLocale: false },
  },
});
