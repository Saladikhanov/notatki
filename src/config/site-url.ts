// The only place where the site URL default and its rule live.
// No import.meta.env here, so plain Node tests can import this file.
export const DEFAULT_SITE_URL = 'http://localhost:4321';

export function resolveSiteUrl(value?: string): string {
  const trimmed = value?.trim();
  if (!trimmed) return DEFAULT_SITE_URL;
  return trimmed.replace(/\/+$/, '');
}
