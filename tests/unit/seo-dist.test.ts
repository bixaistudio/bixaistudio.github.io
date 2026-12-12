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
