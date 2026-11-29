import { describe, expect, it } from "vitest";
import { en, es } from "../../src/i18n";
import { formatFooterRights } from "../../src/lib/footer";

describe("formatFooterRights", () => {
  for (const [name, dict] of [["es", es], ["en", en]] as const) {
    it(`fills the year for ${name}`, () => {
      const out = formatFooterRights(dict.footer.rights, 2031);
      expect(out).toContain("2031");
      expect(out).not.toMatch(/[{}]/);
    });
  }
  it("throws when the placeholder is missing", () => {
    expect(() => formatFooterRights("© 2026 X", 2031)).toThrow();
  });
});
