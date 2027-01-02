import { describe, expect, it } from "vitest";
import { blog, blogPosting, breadcrumbs, collectionPage, faqPage, organization, person, website } from "../../src/lib/schema";
import { en, es, site, t } from "../../src/i18n";

describe("schema: organization", () => {
  for (const [locale, dict] of [["en", en], ["es", es]] as const) {
    it(`uses only facts from the site (${locale})`, () => {
      const o = organization(locale) as any;
      expect(o["@type"]).toBe("Organization");
      expect(o.name).toBe("BixAI Studio");
      expect(o.url).toBe(site.url);
      expect(o.email).toBe(site.email);
      expect(o.sameAs).toEqual(["https://www.linkedin.com/company/bixaistudio", "https://github.com/bixaistudio"]);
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
  it("links Eduardo Toledo to his etechoptimist profiles and the About page", () => {
    const p = person("Eduardo Toledo", "en") as any;
    expect(p.sameAs).toEqual([
      "https://etechoptimist.github.io/",
      "https://www.linkedin.com/in/etechoptimist/",
      "https://github.com/etechoptimist",
      "https://medium.com/@etechoptimist",
      "https://huggingface.co/etechoptimist",
      "https://x.com/etechoptimist",
    ]);
    expect(p.url).toBe("https://bixaistudio.com/en/about/");
    expect((person("Eduardo Toledo", "es") as any).url).toBe("https://bixaistudio.com/es/nosotros/");
  });
  it("adds no profiles for team members who have none listed", () => {
    expect((person("Eliana Pinto", "en") as any).sameAs).toBeUndefined();
  });
  it("organization lists only team members with public profiles", () => {
    const members = (organization("en") as any).member;
    expect(members.map((m: any) => m.name)).toEqual(["Eduardo Toledo"]);
    expect(members[0].sameAs).toContain("https://www.linkedin.com/in/etechoptimist/");
  });
});

describe("schema: blog", () => {
  const post = {
    locale: "en" as const, slug: "x-post", translationKey: "x", title: "A title that is long enough", description: "D", summary: "S",
    pubDate: new Date("2026-12-01"), updatedDate: new Date("2026-12-05"), author: "Eduardo Toledo", topics: ["strategy"],
    sources: [{ id: "s1", publisher: "Pub", title: "Report", year: 2026, url: "https://example.org/r", checked: "2026-12-01" }],
  };
  it("blogPosting describes the post, its author and its sources", () => {
    const b = blogPosting(post) as any;
    expect(b["@type"]).toBe("BlogPosting");
    expect(b.headline).toBe(post.title);
    expect(b.description).toBe("D");
    expect(b.inLanguage).toBe("en");
    expect(b.datePublished).toBe("2026-12-01");
    expect(b.dateModified).toBe("2026-12-05");
    expect(b.url).toBe(`${site.url}/en/blog/x-post/`);
    expect(b.mainEntityOfPage).toBe(`${site.url}/en/blog/x-post/`);
    expect(b.image).toBe(`${site.url}/img/og-default.png`);
    expect(b.author).toMatchObject({ "@type": "Person", name: "Eduardo Toledo", jobTitle: en.about.team[0].role });
    expect(b.publisher).toMatchObject({ "@type": "Organization", name: "BixAI Studio", logo: { "@type": "ImageObject" } });
    expect(b.citation).toEqual([{ "@type": "CreativeWork", name: "Report", url: "https://example.org/r", publisher: { "@type": "Organization", name: "Pub" }, datePublished: "2026" }]);
  });
  it("blog lists its posts", () => {
    const b = blog([post], "en") as any;
    expect(b["@type"]).toBe("Blog");
    expect(b.url).toBe(`${site.url}/en/blog/`);
    expect(b.blogPost.map((p: any) => p.url)).toEqual([`${site.url}/en/blog/x-post/`]);
  });
});

describe("schema: founding year", () => {
  it.each([["es", "Nacimos en 2023 y estamos en Bogotá."], ["en", "We started in 2023 and are based in Bogotá."]] as const)("%s: company data and the About intro agree", (locale, sentence) => {
    expect((organization(locale) as any).foundingDate).toBe("2023");
    expect(t(locale).about.intro).toContain(sentence);
  });
});

describe("schema: organization location", () => {
  for (const locale of ["en", "es"] as const) {
    it(`gives Bogotá, Colombia as the address (${locale})`, () => {
      const o = organization(locale) as any;
      expect(o.address).toEqual({ "@type": "PostalAddress", addressLocality: "Bogotá", addressCountry: "CO" });
    });
  }
});

describe("schema: what a post is about", () => {
  const post = (subtopics?: string[]) => ({
    locale: "es" as const, slug: "x-post", translationKey: "x", title: "Un título suficientemente largo", description: "D", summary: "S",
    pubDate: new Date("2027-01-01"), updatedDate: new Date("2027-01-01"), author: "Eduardo Toledo", topics: ["cliodynamics"], subtopics, sources: [],
  });
  it("names the topics and sub-topics in the post's language", () => {
    const b = blogPosting(post(["dynamical-systems"])) as any;
    expect(b.articleSection).toEqual(["Cliodinámica"]);
    expect(b.about).toEqual([{ "@type": "Thing", name: "Cliodinámica" }, { "@type": "Thing", name: "Sistemas dinámicos" }]);
  });
  it("works without sub-topics", () => {
    expect((blogPosting(post()) as any).about).toEqual([{ "@type": "Thing", name: "Cliodinámica" }]);
  });
});
