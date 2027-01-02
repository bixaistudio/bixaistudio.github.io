import { JSDOM } from "jsdom";
import TurndownService from "turndown";
import { site } from "../../i18n";

/** Removed before conversion: not content, or only meaningful with JavaScript running. */
const NOISE = "script, style, noscript, svg, template, [aria-hidden='true'], .skip-link, [data-calculator], button, input, select, textarea";

export function isRedirectStub(html: string): boolean {
  return /http-equiv=["']refresh["']/i.test(html);
}

/** Markdown copy of a built page's <main>, for agents. The HTML page stays authoritative. */
export function pageToMarkdown(html: string, pageUrl: string, languages?: string): string {
  const { document } = new JSDOM(html).window;
  const main = document.querySelector("main");
  if (!main) throw new Error(`no <main> in ${pageUrl}`);
  const chart = document.documentElement.lang === "en" ? "Chart" : "Gráfico";
  // A labelled drawing carries its description for screen readers; agents need it too.
  main.querySelectorAll("svg[role='img'][aria-label]").forEach((svg) => {
    if (svg.closest("[aria-hidden='true']")) return;
    const p = document.createElement("p");
    p.textContent = `${chart}: ${svg.getAttribute("aria-label")}`;
    svg.replaceWith(p);
  });
  main.querySelectorAll(NOISE).forEach((el) => el.remove());
  main.querySelectorAll("a[href]").forEach((a) => a.setAttribute("href", new URL(a.getAttribute("href")!, pageUrl).href));
  main.querySelectorAll("img[src]").forEach((i) => i.setAttribute("src", new URL(i.getAttribute("src")!, site.url).href));

  const td = new TurndownService({ headingStyle: "atx", bulletListMarker: "-", codeBlockStyle: "fenced" });
  // Turndown has no table rule by default and flattens tables into loose lines; emit GFM pipe tables.
  td.addRule("table", {
    filter: "table",
    replacement: (_content, node) => {
      // Turndown parses with its own DOM in Node: NodeLists are not iterable, so use Array.from.
      const rows = Array.from((node as HTMLTableElement).querySelectorAll("tr")).map((tr) =>
        Array.from(tr.querySelectorAll("th, td")).map((c) => td.turndown(c.innerHTML).replace(/\s*\n+\s*/g, " ").replace(/\|/g, "\\|").trim()),
      );
      if (!rows.length) return "";
      const width = Math.max(...rows.map((r) => r.length));
      const line = (r: string[]) => `| ${[...r, ...Array(width - r.length).fill("")].join(" | ")} |`;
      return `\n\n${[line(rows[0]), line(Array(width).fill("---")), ...rows.slice(1).map(line)].join("\n")}\n\n`;
    },
  });
  // KaTeX keeps the LaTeX source in an annotation; give agents that, once, instead of the drawn symbols.
  const tex = (node: Node) => (node as Element).querySelector("annotation")?.textContent?.trim() ?? "";
  td.addRule("displayMath", { filter: (n) => n.classList.contains("math-display"), replacement: (_c, n) => `\n\n$$\n${tex(n)}\n$$\n\n` });
  td.addRule("inlineMath", { filter: (n) => n.classList.contains("katex"), replacement: (_c, n) => `$${tex(n)}$` });
  const body = td.turndown(main.innerHTML);
  const title = document.querySelector("title")?.textContent?.trim() ?? "BixAI Studio";
  const lang = languages ?? (document.documentElement.lang || "es");
  const head = `# ${title}\n\nSource: ${pageUrl} (language: ${lang}). Markdown copy of the page for agents; the HTML page is authoritative.\n`;
  return `${head}\n${body}\n`.replace(/\r\n?/g, "\n").replace(/[ \t]+\n/g, "\n").replace(/\n{3,}/g, "\n\n");
}
