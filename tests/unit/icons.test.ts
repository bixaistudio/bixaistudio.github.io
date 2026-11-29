import { describe, expect, it } from "vitest";
import { iconNames, iconSvg } from "../../src/components/ui/icons";

describe("icons", () => {
  it("includes the required icon names", () => {
    for (const n of ["bot", "network", "brain", "database", "phone", "graduation-cap", "shield-check", "chart", "workflow", "mail", "link"]) {
      expect(iconNames).toContain(n);
    }
  });

  it.each(iconNames)("%s resolves to a non-empty, currentColor SVG", (name) => {
    const svg = iconSvg(name, 24);
    expect(svg.startsWith("<svg")).toBe(true);
    expect(svg).toContain('aria-hidden="true"');
    expect(svg).toContain('focusable="false"');
    expect(svg).toContain('stroke="currentColor"');
    expect(svg).toMatch(/<(path|rect|circle|line|polyline|ellipse)/);
  });

  it("applies the size", () => {
    expect(iconSvg("bot", 40)).toContain('width="40"');
  });

  it("throws on unknown names", () => {
    // @ts-expect-error deliberately invalid
    expect(() => iconSvg("nope", 24)).toThrow(/unknown icon/i);
  });
});
