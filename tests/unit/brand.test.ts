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

  it("the mint node is an AI star: a main star plus a tiny star, no dot (owner, 2026-12-20)", () => {
    expect(logoData.icon.stars).toHaveLength(2);
    for (const d of logoData.icon.stars) expect(d).toMatch(/^M[\d. ]+(Q[\d. ]+){4}Z$/);
    expect((logoData.icon as Record<string, unknown>).node).toBeUndefined();
    for (const f of ["favicon", "logo-compact-dark", "logo-compact-light", "logo-horizontal-dark", "logo-stacked-light", "logo-mark-dark"]) {
      const svg = read(`public/img/${f}.svg`);
      expect(svg, f).not.toContain("<circle");
      for (const d of logoData.icon.stars) expect(svg, f).toContain(d);
    }
  });

  it("the stars keep clear of the B and the bracket (at least 3 units beyond the stroke)", () => {
    const strokes: [number, number, number, number, number][] = [
      [61, 29, 96, 70, logoData.icon.stroke], // B upper diagonal
      [96, 70, 61, 93, logoData.icon.stroke], // B lower diagonal
      [61, 93, 61, 110, logoData.icon.stroke], // B stem
      [31, 35, 31, 104, logoData.icon.bracketStroke], // bracket
    ];
    const seg = (px: number, py: number, [ax, ay, bx, by]: number[]) => {
      const dx = bx - ax, dy = by - ay;
      const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy)));
      return Math.hypot(px - (ax + t * dx), py - (ay + t * dy));
    };
    for (const d of logoData.icon.stars) {
      const n = d.match(/-?[\d.]+/g)!.map(Number); // M x y, then 4 × Q cx cy x y
      const pts: [number, number][] = [];
      let [x0, y0] = [n[0], n[1]];
      for (let q = 0; q < 4; q++) {
        const [cx, cy, x1, y1] = n.slice(2 + q * 4, 6 + q * 4);
        for (let i = 0; i <= 20; i++) {
          const t = i / 20;
          pts.push([(1 - t) ** 2 * x0 + 2 * (1 - t) * t * cx + t * t * x1, (1 - t) ** 2 * y0 + 2 * (1 - t) * t * cy + t * t * y1]);
        }
        [x0, y0] = [x1, y1];
      }
      for (const s of strokes) {
        const gap = Math.min(...pts.map(([x, y]) => seg(x, y, s))) - s[4] / 2;
        expect(gap, `${d.slice(0, 12)} vs ${s.slice(0, 4).join(",")}`).toBeGreaterThanOrEqual(3);
      }
    }
  });

  it("the old dot logo is backed up", () => {
    expect(read("docs/brand/logo-v1-dot/favicon.svg")).toContain("<circle");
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
