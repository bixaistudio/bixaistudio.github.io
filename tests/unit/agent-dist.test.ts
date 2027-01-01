import { describe, expect, it } from "vitest";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { readPostsMeta } from "../../src/lib/blog/readPosts";
import { topicsWithPosts } from "../../src/lib/blog/topics";

// Agent-readiness checks against the built site. Run via `npm run test:dist` (builds first).
const DIST = join(process.cwd(), "dist");
const SITE = "https://bixaistudio.com";

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((n) => {
    const p = join(dir, n);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
}
const rel = (p: string) => p.slice(DIST.length).replace(/\\/g, "/");
const read = (p: string) => readFileSync(p, "utf8");
const isStub = (html: string) => /http-equiv="refresh"/i.test(html);

const allFiles = existsSync(DIST) ? walk(DIST) : [];
/** Every real HTML page (root chooser included), no redirect stubs. */
export const htmlPages = allFiles.filter((p) => p.endsWith(".html") && !isStub(read(p))).sort();
/** ES/EN content pages: no root chooser, no stubs. */
export const contentPages = htmlPages.filter((p) => /^\/(es|en)\//.test(rel(p)) && p.endsWith("index.html"));
const pathOf = (p: string) => rel(p).replace(/index\.html$/, "");

describe("agent: robots.txt", () => {
  const robots = existsSync(join(DIST, "robots.txt")) ? read(join(DIST, "robots.txt")).replace(/\r\n/g, "\n") : "";
  const lines = robots.split("\n");

  it("has content signals inside the User-agent * group", () => {
    const ua = lines.findIndex((l) => /^User-agent:\s*\*$/i.test(l));
    expect(ua).toBeGreaterThan(-1);
    const group: string[] = [];
    for (let i = ua + 1; i < lines.length && lines[i].trim() !== "" && !/^User-agent:/i.test(lines[i]); i++) group.push(lines[i]);
    expect(group).toContain("Content-Signal: search=yes, ai-input=yes, ai-train=yes");
    expect(group).toContain("Allow: /");
    expect(lines.slice(0, ua).some((l) => l.startsWith("#"))).toBe(true);
  });

  it("keeps the sitemap and only directives Lighthouse accepts", () => {
    expect(lines).toContain(`Sitemap: ${SITE}/sitemap-index.xml`);
    // Lighthouse's robots-txt audit fails on "Agentmap" (unknown directive), dropping SEO below budget.
    // The ARD manifest is announced by <link rel="ard"> on every page and the /.well-known/ files instead.
    expect(lines.some((l) => /^Agentmap:/i.test(l))).toBe(false);
  });
});

const mdOf = (p: string) => p.replace(/index\.html$/, "index.md");
const h1Of = (html: string) => (html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i)?.[1] ?? "").replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();

describe("agent: markdown copies", () => {
  it("finds the content pages", () => {
    // 28 site pages + 2 blog indexes + one page per post + one page per topic in use (per language)
    const meta = readPostsMeta("src/content/blog");
    const topics = topicsWithPosts(meta, "es").length + topicsWithPosts(meta, "en").length;
    expect(contentPages.length).toBe(30 + meta.length + topics);
  });

  it.each(contentPages.map((p) => [rel(p), p]))("%s links its markdown copy", (_r, p) => {
    expect(read(p)).toContain(`<link rel="alternate" type="text/markdown" href="${pathOf(p)}index.md"`);
  });

  it("the front door has a markdown copy too, with both languages", () => {
    expect(read(join(DIST, "index.html"))).toContain('<link rel="alternate" type="text/markdown" href="/index.md"');
    const md = read(join(DIST, "index.md"));
    expect(md.startsWith("# ")).toBe(true);
    for (const s of ["Cinco pasos, un solo equipo", "Five steps, one team", `${SITE}/es/servicios/`, `${SITE}/en/services/`]) expect(md).toContain(s);
    expect(md).toContain("(language: es, en)");
    expect(md, "links stuck together").not.toMatch(/\)\[/);
  });
  it("the front door links llms.txt in both languages, and llms.txt lists the front door's copy", () => {
    const html = read(join(DIST, "index.html"));
    const links = [...html.matchAll(/<a[^>]*href="\/llms\.txt"[^>]*>([^<]+)<\/a>/g)].map((m) => m[1].trim());
    expect(links).toEqual(["Resumen para agentes de IA", "Summary for AI agents"]);
    expect(html.match(/<a[^>]*href="\/llms\.txt"[^>]*hreflang="en"/g), "the file is mostly in English").toHaveLength(2);
    expect(read(join(DIST, "index.md"))).toContain(`[Summary for AI agents](${SITE}/llms.txt)`);
    expect(read(join(DIST, "llms.txt"))).toContain(`](${SITE}/index.md)`);
  });
  it("the front door files each language's summary under its own heading", async () => {
    const { en, es } = await import("../../src/i18n");
    const md = read(join(DIST, "index.md"));
    for (const d of [es, en]) {
      const heading = md.lastIndexOf("\n#", md.indexOf(d.meta.home.description));
      expect(md.slice(heading)).toMatch(new RegExp(`^\\n## ${d.home.hero.title.replace(/[.?]/g, "\\$&")}`));
    }
  });

  it.each(contentPages.map((p) => [rel(p), p]))("%s has a clean markdown copy", (_r, p) => {
    expect(existsSync(mdOf(p))).toBe(true);
    const md = read(mdOf(p));
    expect(md.startsWith("# ")).toBe(true);
    const h1 = h1Of(read(p)).replace(/&amp;/g, "&").replace(/&#39;/g, "'");
    expect(h1.length).toBeGreaterThan(0);
    expect(md.replace(/\\/g, "").replace(/\s+/g, " ")).toContain(h1);
    expect(md).not.toContain("<script");
    expect(md).not.toContain("\r");
    expect(md).not.toMatch(/Skip to content|Saltar al contenido/);
  });

  it.each([
    ["en", "/en/whatsapp-assistant/"],
    ["es", "/es/asistente-whatsapp/"],
  ])("%s whatsapp copy explains the calculator inputs", async (locale, path) => {
    const { t } = await import("../../src/i18n");
    const md = read(join(DIST, path, "index.md"));
    for (const label of Object.values(t(locale as "es" | "en").assessment.calculator.fields)) expect(md).toContain(label);
    expect(md).toContain("/.well-known/agent-skills/bixai-whatsapp-break-even/SKILL.md");
  });
});

describe("agent: how we quote", () => {
  // Agents asked "how does it quote a project?" read the visible page, so the answer lives there.
  it.each([
    ["es", "/es/diagnostico-ia/", "Cómo cotizamos", ["No publicamos precios porque cada proyecto es distinto.", "Nos cuentas qué quieres resolver", "Cotizamos solo el primer paso", "Cotizamos el piloto y la construcción después", "Qué cambia el valor", "van en una línea aparte"]],
    ["en", "/en/ai-assessment/", "How we quote", ["We don't publish prices because every project is different.", "You tell us what you want to solve", "We quote only the first step", "We quote the pilot and the build later", "What changes the price", "go on a separate line"]],
  ])("%s assessment page explains it after the three steps, on the page and in its copy", (_l, path, title, parts) => {
    const html = read(join(DIST, path, "index.html"));
    expect(html).toMatch(new RegExp(`<h2 id="quote-title"[^>]*>${title}</h2>`));
    expect(html.indexOf('id="quote"')).toBeGreaterThan(html.indexOf('id="offers"'));
    expect(html.indexOf('id="quote"')).toBeLessThan(html.indexOf('id="method"'));
    const md = read(join(DIST, path, "index.md"));
    expect(md).toContain(`## ${title}`);
    for (const p of parts) expect(md).toContain(p);
  });
  it.each([["es", "/es/diagnostico-ia/"], ["en", "/en/ai-assessment/"]])("%s copy keeps the full text as numbered steps", async (locale, path) => {
    const { t } = await import("../../src/i18n");
    const q = t(locale as "es" | "en").assessment.quote;
    const md = read(join(DIST, path, "index.md"));
    q.steps.forEach((s, i) => expect(md).toContain(`${i + 1}.  **${s.lead}**${s.rest}`));
    expect(md).toContain(`**${q.factorsTitle}** ${q.factors}`);
  });
});

describe("agent: skills", () => {
  const indexPath = join(DIST, ".well-known/agent-skills/index.json");

  it("index.json exists with three skills", () => {
    expect(existsSync(indexPath)).toBe(true);
    const idx = JSON.parse(read(indexPath));
    expect(idx.$schema).toBe("https://schemas.agentskills.io/discovery/0.2.0/schema.json");
    expect(idx.skills.map((s: { name: string }) => s.name)).toEqual(["bixai-whatsapp-break-even", "bixai-offers", "bixai-contact"]);
  });

  it("digests match the served files", async () => {
    const { createHash } = await import("node:crypto");
    const idx = JSON.parse(read(indexPath));
    for (const s of idx.skills) {
      const bytes = readFileSync(join(DIST, s.url));
      expect(`sha256:${createHash("sha256").update(bytes).digest("hex")}`, s.name).toBe(s.digest);
    }
  });

  it("skill names match folders and frontmatter", () => {
    const idx = JSON.parse(read(indexPath));
    for (const s of idx.skills) {
      expect(s.url).toBe(`/.well-known/agent-skills/${s.name}/SKILL.md`);
      const md = read(join(DIST, s.url));
      expect(md.startsWith(`---\nname: ${s.name}\ndescription: ${JSON.stringify(s.description)}\n---\n`)).toBe(true);
    }
  });
});

describe("agent: catalogs and llms.txt", () => {
  const ardPath = join(DIST, ".well-known/ard.json");
  const legacyPath = join(DIST, ".well-known/ai-catalog.json");
  const llmsPath = join(DIST, "llms.txt");
  const localFile = (url: string) => join(DIST, url.replace(SITE, ""));

  it.each(htmlPages.map((p) => [rel(p), p]))("%s links the ARD catalogs", (_r, p) => {
    const html = read(p);
    expect(html).toContain('<link rel="ard" href="/.well-known/ard.json"');
    expect(html).toContain('<link rel="ai-catalog" href="/.well-known/ai-catalog.json"');
  });

  it("catalog files parse and are identical", () => {
    expect(existsSync(ardPath) && existsSync(legacyPath)).toBe(true);
    const ard = JSON.parse(read(ardPath));
    expect(Array.isArray(ard.entries)).toBe(true);
    // AI Catalog format: specVersion is required; each entry has an identifier, a type and exactly one of url or data.
    expect(ard.specVersion).toBe("0.9");
    for (const e of ard.entries) {
      expect(e.identifier && e.type, e.identifier).toBeTruthy();
      expect(["url", "data"].filter((k) => k in e), e.identifier).toHaveLength(1);
    }
    expect(read(legacyPath)).toBe(read(ardPath));
  });

  it("every catalog url exists in dist", () => {
    const ard = JSON.parse(read(ardPath));
    for (const e of ard.entries) {
      expect(e.url.startsWith(SITE), e.url).toBe(true);
      expect(existsSync(localFile(e.url)), e.url).toBe(true);
    }
  });

  it("every llms.txt link exists in dist", () => {
    const urls = [...read(llmsPath).matchAll(/\]\((https:\/\/bixaistudio\.com[^)]+)\)/g)].map((m) => m[1]);
    expect(urls.length).toBeGreaterThan(20);
    for (const u of urls) expect(existsSync(localFile(u)), u).toBe(true);
  });
});

describe("agent: webmcp bundle", () => {
  it("every page embeds the offers JSON for the tools", () => {
    for (const p of htmlPages) expect(read(p), rel(p)).toContain('<script type="application/json" id="bixai-offers">');
  });

  it("the webmcp chunk stays small (no dictionaries bundled)", () => {
    const chunks = allFiles.filter((f) => f.endsWith(".js") && read(f).includes("calculate_whatsapp_break_even"));
    expect(chunks.length).toBeGreaterThan(0);
    for (const c of chunks) {
      expect(statSync(c).size, rel(c)).toBeLessThan(8 * 1024);
      expect(read(c), rel(c)).not.toContain("Five capabilities to turn data and AI");
    }
  });
});

describe("agent: no BixAI price wording", () => {
  const PRICE = /our price|nuestro precio|starting at|desde \$|fee of|tarifa de/i;
  const agentFiles = allFiles.filter((f) => /\.(md|txt|json)$/.test(f) && /^\/(\.well-known|llms\.txt|es\/|en\/)/.test(rel(f)));

  it("finds the agent files", () => expect(agentFiles.length).toBeGreaterThan(25));
  it.each(agentFiles.map((p) => [rel(p), p]))("%s has no price wording", (_r, p) => {
    expect(read(p)).not.toMatch(PRICE);
  });
});
