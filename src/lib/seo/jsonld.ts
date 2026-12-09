// Structured data builders (feature 005). Pure: tests import this file without Astro.

export type JsonLd = Record<string, unknown>;

// One block for the page head. "<" is escaped so a title with "</script>" cannot end the block.
export function serializeJsonLd(data: JsonLd): string {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}
