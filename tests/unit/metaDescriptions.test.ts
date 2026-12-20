import { describe, expect, it } from "vitest";
import { en, es } from "../../src/i18n";

// Requirement 5.6: every meta description is 110-160 characters, in both languages.
describe("meta descriptions are 110-160 characters", () => {
  for (const [locale, dict] of [["es", es], ["en", en]] as const) {
    for (const [key, meta] of Object.entries(dict.meta)) {
      it(`${locale} ${key}`, () => {
        const len = (meta as { description: string }).description.length;
        expect(len, `${locale}.meta.${key}.description is ${len} chars`).toBeGreaterThanOrEqual(110);
        expect(len, `${locale}.meta.${key}.description is ${len} chars`).toBeLessThanOrEqual(160);
      });
    }
  }
});

describe("blog topic pages: meta descriptions are 110-160 characters", () => {
  for (const [locale, dict] of [["es", es], ["en", en]] as const) {
    for (const [key, topic] of Object.entries(dict.blog.topics)) {
      it(`${locale} topic ${key}`, () => {
        const len = topic.metaDescription.length;
        expect(len, `${locale}.blog.topics.${key}.metaDescription is ${len} chars`).toBeGreaterThanOrEqual(110);
        expect(len, `${locale}.blog.topics.${key}.metaDescription is ${len} chars`).toBeLessThanOrEqual(160);
      });
    }
  }
});
