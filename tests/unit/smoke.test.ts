import { describe, it, expect } from "vitest";
import config from "../../astro.config.mjs";

describe("site config", () => {
  it("loads the site config", () => {
    expect(config.site).toBe("https://bixaistudio.github.io");
    expect(config.i18n?.defaultLocale).toBe("es");
  });
});
