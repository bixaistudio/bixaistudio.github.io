import { describe, expect, it } from "vitest";
import { whatsappHref } from "../../src/lib/whatsapp";
import { site } from "../../src/i18n";

describe("whatsappHref", () => {
  it("links to the studio number without text when empty", () => {
    expect(whatsappHref("")).toBe("https://wa.me/573166182161");
    expect(whatsappHref()).toBe("https://wa.me/573166182161");
  });
  it("encodes characters that would break the link", () => {
    expect(whatsappHref("Hola & #1\nok")).toBe("https://wa.me/573166182161?text=" + encodeURIComponent("Hola & #1\nok"));
  });
  it("exposes the display number", () => {
    expect(site.whatsapp).toBe("573166182161");
    expect(site.whatsappDisplay).toBe("+57 316 6182161");
  });
});
