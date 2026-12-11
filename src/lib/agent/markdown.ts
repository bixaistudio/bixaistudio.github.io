import { JSDOM } from "jsdom";
import TurndownService from "turndown";
import { site } from "../../i18n";

/** Removed before conversion: not content, or only meaningful with JavaScript running. */
const NOISE = "script, style, noscript, svg, template, [aria-hidden='true'], .skip-link, [data-calculator], button, input, select, textarea";

export function isRedirectStub(html: string): boolean {
  return /http-equiv=["']refresh["']/i.test(html);
}

/** Markdown copy of a built page's <main>, for agents. The HTML page stays authoritative. */
export function pageToMarkdown(html: string, pageUrl: string): string {
  const { document } = new JSDOM(html).window;
  const main = document.querySelector("main");
  if (!main) throw new Error(`no <main> in ${pageUrl}`);
  main.querySelectorAll(NOISE).forEach((el) => el.remove());
  main.querySelectorAll("a[href]").forEach((a) => a.setAttribute("href", new URL(a.getAttribute("href")!, pageUrl).href));
  main.querySelectorAll("img[src]").forEach((i) => i.setAttribute("src", new URL(i.getAttribute("src")!, site.url).href));

  const td = new TurndownService({ headingStyle: "atx", bulletListMarker: "-", codeBlockStyle: "fenced" });
  const body = td.turndown(main.innerHTML);
  const title = document.querySelector("title")?.textContent?.trim() ?? "BixAI Studio";
  const lang = document.documentElement.lang || "es";
  const head = `# ${title}\n\nSource: ${pageUrl} (language: ${lang}). Markdown copy of the page for agents; the HTML page is authoritative.\n`;
  return `${head}\n${body}\n`.replace(/\r\n?/g, "\n").replace(/[ \t]+\n/g, "\n").replace(/\n{3,}/g, "\n\n");
}
