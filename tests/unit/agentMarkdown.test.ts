import { describe, expect, it } from "vitest";
import { isRedirectStub, pageToMarkdown } from "../../src/lib/agent/markdown";
import { renderMath } from "../../src/lib/blog/math";

const URL = "https://bixaistudio.com/en/services/";

function page(main: string, extra = ""): string {
  return `<!doctype html><html lang="en"><head><title>Services | BixAI Studio</title></head><body>
<a class="skip-link" href="#main">Skip to content</a>
<header><nav><a href="/en/">Home</a><button>Menu</button></nav></header>
<main id="main">${main}</main>
<footer><p>Footer text</p></footer>${extra}</body></html>`;
}

describe("pageToMarkdown", () => {
  it("starts with title, canonical url and authority note", () => {
    const md = pageToMarkdown(page("<h1>Hi</h1>"), URL);
    expect(md.startsWith("# Services | BixAI Studio\n")).toBe(true);
    expect(md).toContain(URL);
    expect(md).toContain("the HTML page is authoritative");
  });

  it("keeps main content only, with absolute links", () => {
    const md = pageToMarkdown(page('<h1>Hi</h1><p>Body <a href="/en/contact/">contact</a></p>'), URL);
    expect(md).toContain("Hi");
    expect(md).toContain("Body");
    expect(md).toContain("[contact](https://bixaistudio.com/en/contact/)");
    expect(md).not.toContain("Footer text");
    expect(md).not.toContain("Menu");
    expect(md).not.toContain("Skip to content");
  });

  it("drops noise", () => {
    const md = pageToMarkdown(
      page(`<h1>Hi</h1>
<script>var secret = "SCRIPT";</script><style>.x{color:red}</style><noscript>NOSCRIPT</noscript>
<svg><text>SVGTEXT</text></svg><span aria-hidden="true">HIDDEN</span>
<a class="skip-link" href="#x">SKIPLINK</a>
<section data-calculator><p>CALCWIDGET</p><td>n/a</td></section>`),
      URL,
    );
    for (const s of ["SCRIPT", "color:red", "NOSCRIPT", "SVGTEXT", "HIDDEN", "SKIPLINK", "CALCWIDGET"]) expect(md).not.toContain(s);
  });

  it("uses LF line endings and no triple blank lines", () => {
    const md = pageToMarkdown(page("<h1>Hi</h1><p>A</p><p>B</p>"), URL);
    expect(md).not.toContain("\r");
    expect(md).not.toMatch(/\n{3,}/);
    expect(md.endsWith("\n")).toBe(true);
  });

  it("throws without a main element", () => {
    expect(() => pageToMarkdown("<html><body><p>x</p></body></html>", URL)).toThrow();
  });
});

describe("isRedirectStub", () => {
  it("detects meta refresh stubs", () => {
    expect(isRedirectStub('<meta http-equiv="refresh" content="0; url=/es/">')).toBe(true);
    expect(isRedirectStub(page("<h1>Hi</h1>"))).toBe(false);
  });
});

describe("pageToMarkdown: tables", () => {
  it("keeps a table as a pipe table, rows and columns intact", () => {
    const html = `<html lang="en"><head><title>T</title></head><body><main>
      <table><thead><tr><th></th><th>SEO</th><th>AEO</th></tr></thead>
      <tbody><tr><td>Who reads</td><td>People | users</td><td>Agents</td></tr></tbody></table></main></body></html>`;
    const md = pageToMarkdown(html, "https://bixaistudio.com/en/x/");
    expect(md).toContain("|  | SEO | AEO |");
    expect(md).toContain("| --- | --- | --- |");
    expect(md).toContain("| Who reads | People \\| users | Agents |");
  });
});

describe("pageToMarkdown: described drawings", () => {
  it("keeps the description of a labelled drawing, in the page's language", () => {
    const main = '<h1>Hi</h1><svg role="img" aria-label="Births fall from 648 to 442."><text>AXIS</text></svg>';
    const en = pageToMarkdown(page(main), URL);
    expect(en).toContain("Chart: Births fall from 648 to 442.");
    expect(en).not.toContain("AXIS");
    expect(pageToMarkdown(page(main).replace('lang="en"', 'lang="es"'), URL)).toContain("Gráfico: Births fall");
  });
  it("still drops drawings that are hidden or have no description", () => {
    const md = pageToMarkdown(page('<h1>Hi</h1><svg><text>PLAIN</text></svg><span aria-hidden="true"><svg role="img" aria-label="SECRET"></svg></span>'), URL);
    expect(md).not.toMatch(/PLAIN|SECRET|Chart/);
  });
});

describe("pageToMarkdown: formulas", () => {
  const tex = String.raw`x^* = \frac{a_1 + \sqrt{a^2}}{2c}`;
  it("keeps the LaTeX source once, unescaped", () => {
    const md = pageToMarkdown(page(`<h1>Hi</h1><p>Here ${renderMath("K_0", false)} is the level.</p>${renderMath(tex, true)}<p>End</p>`), URL);
    expect(md).toContain("Here $K_0$ is the level.");
    expect(md).toContain(`\n\n$$\n${tex}\n$$\n\n`);
    expect(md.split("sqrt")).toHaveLength(2);
  });
  it("keeps formulas inside tables", () => {
    const md = pageToMarkdown(page(`<h1>Hi</h1><table><tr><th>${renderMath("x^* = 0", false)}</th></tr></table>`), URL);
    expect(md).toContain("| $x^* = 0$ |");
  });
});
