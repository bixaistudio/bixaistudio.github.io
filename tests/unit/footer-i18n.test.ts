import { describe, expect, it } from "vitest";
import { en, es } from "../../src/i18n";

describe("footer.rights", () => {
  it("has a {year} placeholder in both dictionaries", () => {
    expect(es.footer.rights).toContain("{year}");
    expect(en.footer.rights).toContain("{year}");
  });
});
