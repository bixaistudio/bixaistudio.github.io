import { describe, expect, it } from "vitest";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { markdownToHtml } from "satteri";
import { mathPlugin, renderMath } from "../../src/lib/blog/math";

/** Dollar signs the Markdown engine would read as math: outside front matter and code, and not escaped. */
const looseDollars = (mdx: string) =>
  (mdx.replace(/^---\r?\n[\s\S]*?\r?\n---/, "").replace(/```[\s\S]*?```|`[^`]*`/g, "").match(/(?<!\\)\$/g) ?? []).length;

describe("renderMath", () => {
  it("gives screen readers MathML and hides the drawn copy from them", () => {
    const html = renderMath("x^2", false);
    expect(html).toContain("<math");
    expect(html).toContain('<annotation encoding="application/x-tex">x^2</annotation>');
    expect(html).toMatch(/class="katex-html" aria-hidden="true"/);
  });
  it("lets the keyboard scroll a wide display formula", () => {
    expect(renderMath("x^2", true)).toMatch(/^<div class="math-display" tabindex="0">/);
  });
  it("stops the build on a formula with a mistake", () => {
    expect(() => renderMath(String.raw`\frac{x`, false)).toThrow();
  });
});

describe("dollar signs in posts", () => {
  it("knows a price from an escaped price", () => {
    expect(looseDollars("It costs $5 and $10")).toBe(2);
    expect(looseDollars(String.raw`It costs \$5 and \$10`)).toBe(0);
  });
  const root = join("src", "content", "blog");
  const files = ["es", "en"].flatMap((l) => readdirSync(join(root, l)).map((f) => join(root, l, f)));
  it.each(files)("%s: a post without formulas escapes its prices, so none turns into a formula", (f) => {
    const mdx = readFileSync(f, "utf8");
    if (!mdx.includes("katex.min.css")) expect(looseDollars(mdx)).toBe(0);
  });
});

describe("mathPlugin", () => {
  it("draws a ```math block as a display formula, like $$", async () => {
    const { html } = await markdownToHtml("```math\nx^2\n```\n", { features: { math: true }, hastPlugins: [mathPlugin] });
    expect(html).toContain('class="math-display"');
  });
});
