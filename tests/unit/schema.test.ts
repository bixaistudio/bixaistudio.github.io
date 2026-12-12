import { describe, expect, it } from "vitest";
import { breadcrumbs, collectionPage, faqPage, organization, person, website } from "../../src/lib/schema";
import { en, es, site } from "../../src/i18n";

describe("schema: organization", () => {
  for (const [locale, dict] of [["en", en], ["es", es]] as const) {
    it(`uses only facts from the site (${locale})`, () => {
      const o = organization(locale) as any;
      expect(o["@type"]).toBe("Organization");
      expect(o.name).toBe("BixAI Studio");
      expect(o.url).toBe(site.url);
      expect(o.email).toBe(site.email);
      expect(o.sameAs).toContain(site.linkedin);
      expect(o.description).toBe(dict.meta.home.description);
      expect(JSON.stringify(o.areaServed)).toContain("Colombia");
      expect(o.areaServed).toHaveLength(2);
      expect(o.knowsAbout).toEqual(dict.solutions.pillars.map((p) => p.title));
    });
  }
});

describe("schema: website", () => {
  it("names the site and its language", () => {
    const w = website("es") as any;
    expect(w["@type"]).toBe("WebSite");
    expect(w.url).toBe(`${site.url}/es/`);
    expect(w.inLanguage).toBe("es");
    expect(w.publisher.name).toBe("BixAI Studio");
  });
});

describe("schema: faqPage", () => {
  it("has one Question per item with the exact answer", () => {
    const f = faqPage([{ q: "Q1?", a: "A1." }, { q: "Q2?", a: "A2." }]) as any;
    expect(f["@type"]).toBe("FAQPage");
    expect(f.mainEntity).toHaveLength(2);
    expect(f.mainEntity[1]).toEqual({ "@type": "Question", name: "Q2?", acceptedAnswer: { "@type": "Answer", text: "A2." } });
  });
});

describe("schema: breadcrumbs", () => {
  it("numbers items from 1 with absolute URLs", () => {
    const b = breadcrumbs([{ name: "Home", url: "/en/" }, { name: "Use cases", url: "/en/use-cases/" }]) as any;
    expect(b["@type"]).toBe("BreadcrumbList");
    expect(b.itemListElement.map((i: any) => [i.position, i.item])).toEqual([[1, `${site.url}/en/`], [2, `${site.url}/en/use-cases/`]]);
  });
});

describe("schema: collectionPage", () => {
  it("lists its items", () => {
    const c = collectionPage("en", "Use cases", "/en/use-cases/", [{ name: "Maver", url: "/en/use-cases/maver/" }]) as any;
    expect(c["@type"]).toBe("CollectionPage");
    expect(c.mainEntity.itemListElement[0].url).toBe(`${site.url}/en/use-cases/maver/`);
  });
});

describe("schema: person", () => {
  it("takes the job title from the About page", () => {
    const p = person("Eduardo Toledo", "en") as any;
    expect(p.jobTitle).toBe(en.about.team.find((m) => m.name === "Eduardo Toledo")!.role);
    expect(p.worksFor.name).toBe("BixAI Studio");
    expect((person("Eduardo Toledo", "es") as any).jobTitle).toBe(es.about.team.find((m) => m.name === "Eduardo Toledo")!.role);
  });
  it("refuses a name that is not on the About page", () => {
    expect(() => person("Nobody", "en")).toThrow();
  });
});
