import katex from "katex";
import { htmlToHast } from "satteri";

/** LaTeX to HTML at build time, so posts need no script. MathML for screen readers, a drawn copy for everyone else. */
export function renderMath(tex: string, display: boolean): string {
  const html = katex.renderToString(tex, { displayMode: display, output: "htmlAndMathml", throwOnError: true, strict: "error" });
  // Wide formulas scroll inside their own box; tabindex lets the keyboard reach them, as code blocks already do.
  return display ? `<div class="math-display" tabindex="0">${html}</div>` : html;
}

const toHast = (tex: string, display: boolean) => {
  const tree = htmlToHast(renderMath(tex, display), { fragment: true });
  return "children" in tree ? tree.children[0] : undefined;
};

/** Draws the `$…$` and `$$…$$` that the Markdown engine has already recognized. */
export const mathPlugin = {
  name: "katex",
  element: {
    filter: ["pre", "code"],
    visit(node: any, ctx: any) {
      const code = node.tagName === "pre" ? node.children?.find((c: any) => c.tagName === "code") : node;
      const classes: unknown = code?.properties?.className;
      if (!Array.isArray(classes) || !classes.includes("language-math")) return;
      const display = node.tagName === "pre" || classes.includes("math-display");
      if (display && node.tagName === "code") return; // handled with its <pre>
      return toHast(ctx.textContent(code).trim(), display);
    },
  },
};

/** KaTeX ships each font in three formats; every browser we support reads woff2, so the others are never published. */
export const katexWoff2Only = {
  name: "katex-woff2-only",
  enforce: "pre" as const,
  transform(code: string, id: string) {
    if (!/katex(\.min)?\.css/.test(id)) return;
    return { code: code.replace(/,\s*url\([^)]*\.(?:woff|ttf)\)\s*format\(["'](?:woff|truetype)["']\)/g, ""), map: null };
  },
};
