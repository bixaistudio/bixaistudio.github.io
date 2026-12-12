import { describe, expect, it } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { en, es } from "../../src/i18n";

// SEO/AEO checks against the built site. Run via `npm run test:dist` (builds first).
const DIST = join(process.cwd(), "dist");
const SITE = "https://bixaistudio.github.io";
const page = (p: string) => {
  const f = join(DIST, p, "index.html");
  return existsSync(f) ? readFileSync(f, "utf8") : "";
};
const decode = (s: string) =>
  s.replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&").trim();
export function jsonLd(html: string): any[] {
  return [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].flatMap((m) => {
    const j = JSON.parse(m[1]);
    return j["@graph"] ?? [j];
  });
}
const types = (html: string) => jsonLd(html).map((d) => d["@type"]);
function visibleFaq(html: string) {
  return [...html.matchAll(/<details[^>]*>\s*<summary[^>]*>\s*<span[^>]*>([\s\S]*?)<\/span>[\s\S]*?<\/summary>\s*<p[^>]*>([\s\S]*?)<\/p>/g)].map((m) => ({
    q: decode(m[1]),
    a: decode(m[2]),
  }));
}

describe("seo: home", () => {
  for (const loc of ["es", "en"]) {
    it(`carries Organization, WebSite and FAQPage (${loc})`, () => {
      expect(types(page(`${loc}/`))).toEqual(expect.arrayContaining(["Organization", "WebSite", "FAQPage"]));
    });
  }
  it("home x-default points to the root chooser; other pages to Spanish", () => {
    expect(page("en/")).toContain(`<link rel="alternate" hreflang="x-default" href="${SITE}/">`);
    expect(page("en/services/")).toContain(`<link rel="alternate" hreflang="x-default" href="${SITE}/es/servicios/">`);
  });
});

describe("seo: FAQPage matches the visible FAQ", () => {
  const pages = ["es/", "en/", "es/asistente-whatsapp/", "en/whatsapp-assistant/", "es/diagnostico-ia/", "en/ai-assessment/"];
  for (const p of pages) {
    it(p, () => {
      const html = page(p);
      const faq = jsonLd(html).find((d) => d["@type"] === "FAQPage");
      expect(faq, "FAQPage present").toBeTruthy();
      const fromLd = faq.mainEntity.map((q: any) => ({ q: q.name, a: q.acceptedAnswer.text }));
      const visible = visibleFaq(html);
      expect(visible.length).toBeGreaterThan(0);
      expect(fromLd).toEqual(visible);
    });
  }
});

describe("seo: breadcrumbs and collections", () => {
  for (const p of ["es/casos-de-uso/maver/", "en/use-cases/passport/", "en/use-cases/convatec/", "es/productos/conversaiq/", "en/products/conversaiq/"]) {
    it(`${p} has a BreadcrumbList ending at itself`, () => {
      const b = jsonLd(page(p)).find((d) => d["@type"] === "BreadcrumbList");
      expect(b).toBeTruthy();
      expect(b.itemListElement.at(-1).item).toBe(`${SITE}/${p}`);
    });
  }
  for (const [p, dict] of [["es/casos-de-uso/", es], ["en/use-cases/", en]] as const) {
    it(`${p} is a CollectionPage of the three cases`, () => {
      const c = jsonLd(page(p)).find((d) => d["@type"] === "CollectionPage");
      expect(c).toBeTruthy();
      expect(c.mainEntity.itemListElement.map((i: any) => i.name)).toEqual([dict.cases.maver.client, dict.cases.passport.client, dict.cases.convatec.client]);
    });
  }
});

describe("seo: 404 page", () => {
  const html = existsSync(join(DIST, "404.html")) ? readFileSync(join(DIST, "404.html"), "utf8") : "";
  it("exists and is noindex", () => {
    expect(html).toContain('<meta name="robots" content="noindex">');
    expect(html).not.toContain('rel="canonical"');
  });
  it("has a Spanish part, then an English part, each with useful links", () => {
    const es = html.indexOf('<section lang="es"');
    const enAt = html.indexOf('<section lang="en"');
    expect(es).toBeGreaterThan(-1);
    expect(enAt).toBeGreaterThan(es);
    const esPart = html.slice(es, enAt);
    const enPart = html.slice(enAt);
    for (const href of ["/es/", "/es/servicios/", "/es/blog/", "/es/contacto/"]) expect(esPart).toContain(`href="${href}"`);
    for (const href of ["/en/", "/en/services/", "/en/blog/", "/en/contact/"]) expect(enPart).toContain(`href="${href}"`);
    expect(html.match(/<h1[\s>]/g)?.length).toBe(1);
  });
  it("is kept out of the sitemap, llms.txt and Markdown copies", () => {
    const sm = readFileSync(join(DIST, "sitemap-0.xml"), "utf8");
    expect(sm).not.toContain("404");
    expect(readFileSync(join(DIST, "llms.txt"), "utf8")).not.toContain("404");
    expect(existsSync(join(DIST, "404.md"))).toBe(false);
    expect(existsSync(join(DIST, "404", "index.md"))).toBe(false);
  });
});
