// Everything the site keeps in the visitor's browser storage (feature 015). The privacy page lists these items.
// tests/privacy-storage.test.ts fails when a file under src/ writes to storage without being listed here.
// when: 'analytics' items exist only when a GA4 Measurement ID is set (the analytics choice).
export interface StorageItem {
  id: 'analytics' | 'theme' | 'podcast';
  key: string;
  file: string;
  when: 'always' | 'analytics';
}

export const storageItems: readonly StorageItem[] = [
  { id: 'analytics', key: 'analytics', file: 'src/components/Analytics.astro', when: 'analytics' },
  { id: 'theme', key: 'theme', file: 'src/components/ThemeToggle.astro', when: 'always' },
  { id: 'podcast', key: 'notatki.podcast.v1', file: 'src/scripts/ipod/podcast-rules.ts', when: 'always' },
];
