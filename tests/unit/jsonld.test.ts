import { describe, expect, it } from "vitest";
import { serializeJsonLd } from "../../src/lib/jsonld";

describe("serializeJsonLd", () => {
  it("escapes script breakouts and round-trips", () => {
    const data = { name: "</script><script>alert(1)", c: "<!-- x", sep: "a\u2028b\u2029c" };
    const out = serializeJsonLd(data);
    expect(out).not.toContain("<");
    expect(out).not.toContain("\u2028");
    expect(out).not.toContain("\u2029");
    expect(JSON.parse(out)).toEqual(data);
  });
});
