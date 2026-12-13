import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { logoData } from "../../src/components/brand/logo-data";

const read = (p: string) => readFileSync(p, "utf8");

describe("brand identity (JPG sheet, approved 2026-12-12)", () => {
  it("the icon uses the brand colours: navy tile, cyan-to-mint B, mint node", () => {
    expect(logoData.icon.colors).toEqual({ navy: "#0B132B", a: "#00B4D8", b: "#00D2FF", mint: "#00F5A0" });
  });

  it("the B is one continuous stroke, as in the JPG", () => {
    expect(logoData.icon.b.match(/M/g)).toHaveLength(1);
  });

  it("the wordmark spells Bix, AI and Studio", () => {
    expect(Object.keys(logoData.compact)).toEqual(expect.arrayContaining(["bix", "ai", "studio"]));
  });

  it("no logo file carries the Open Finance tagline", () => {
    for (const f of ["logo-compact-dark", "logo-compact-light", "logo-stacked-dark", "logo-stacked-light", "logo-mark-dark", "logo-mark-light"]) {
      expect(read(`public/img/${f}.svg`), f).not.toMatch(/open finance/i);
      expect(read(`public/img/${f}.svg`), f).toContain('aria-label="BixAI Studio"');
    }
  });

  it("the favicon is the navy tile with the mint node", () => {
    const svg = read("public/img/favicon.svg");
    expect(svg).toContain('fill="#0B132B"');
    expect(svg).toContain('fill="#00F5A0"');
  });

  it("headings use Inter; Space Grotesk is no longer loaded", () => {
    expect(read("src/styles/tokens.css")).toContain('--font-display: "Inter"');
    expect(read("src/styles/fonts.css")).not.toContain("space-grotesk");
    expect(read("src/layouts/BaseLayout.astro")).not.toContain("space-grotesk");
  });

  it("light-theme links use the darker blue, dark theme the bright cyan", () => {
    const css = read("src/styles/tokens.css");
    const light = css.slice(css.indexOf('[data-theme="light"]'));
    const dark = css.slice(0, css.indexOf('[data-theme="light"]'));
    expect(light).toContain("--accent-a: #006a9e;");
    expect(dark).toContain("--accent-a: #00d2ff;");
  });
});
