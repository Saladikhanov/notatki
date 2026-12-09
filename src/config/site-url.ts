// The only place where the site URL default and its rule live.
// The default is the real domain (owner decision 2026-12-09, apex is canonical; www redirects to it).
// Set PUBLIC_SITE_URL to override, for example 'http://localhost:4321' for a local check.
// No import.meta.env here, so plain Node tests can import this file.
export const DEFAULT_SITE_URL = 'https://notatki.dev';

export function resolveSiteUrl(value?: string): string {
  const trimmed = value?.trim();
  if (!trimmed) return DEFAULT_SITE_URL;
  return trimmed.replace(/\/+$/, '');
}
