// Google Analytics 4 (owner request 2026-12-19). Off unless PUBLIC_GA_MEASUREMENT_ID holds a valid ID.
// The script loads only after a visitor accepts in the consent banner (src/components/Analytics.astro).
// No import.meta.env here, so plain Node tests can import this file.
export function parseMeasurementId(value?: string): string | null {
  const trimmed = value?.trim().toUpperCase();
  return trimmed && /^G-[A-Z0-9]{4,20}$/.test(trimmed) ? trimmed : null;
}
