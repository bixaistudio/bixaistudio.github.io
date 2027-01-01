import { describe, expect, it } from "vitest";
import { readPostsMeta } from "../../src/lib/blog/readPosts";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { en, es } from "../../src/i18n";
import { TOPICS, topicPath, topicsWithPosts } from "../../src/lib/blog/topics";

// Runs against the built site. Use `npm run test:dist` (builds first).
const DIST = join(process.cwd(), "dist");
const SITE = "https://bixaistudio.com";

const REDIRECTS: Record<string, string> = {
  "/es/index.html": "/es/",
  "/es/servicios.html": "/es/servicios/",
  "/es/casos-de-uso.html": "/es/casos-de-uso/",
  "/es/nosotros.html": "/es/nosotros/",
  "/es/contacto.html": "/es/contacto/",
  "/en/index.html": "/en/",
  "/en/services.html": "/en/services/",
  "/en/use-cases.html": "/en/use-cases/",
  "/en/about.html": "/en/about/",
  "/en/contact.html": "/en/contact/",
};

const FORBIDDEN = ["10–12", "10-12", "15%", "30%", "80%", "$0.09", "0.09"];
const WOUND = /wound|herida|Wounds ASSIST/i;

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((n) => {
    const p = join(dir, n);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
}
const rel = (p: string) => p.slice(DIST.length).replace(/\\/g, "/");
const read = (p: string) => readFileSync(p, "utf8");

const NAMED: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ", percnt: "%", ndash: "\u2013", mdash: "\u2014" };
function decodeEntities(t: string): string {
  return t
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(Number(d)))
    .replace(/&([a-z]+);/gi, (m, n) => NAMED[n.toLowerCase()] ?? m);
}

/** HTML without script/style/comments (tags kept). */
function stripNonContent(html: string): string {
  return html
    .replace(/<script\b[\s\S]*?<\/script\s*>/gi, " ")
    .replace(/<style\b[\s\S]*?<\/style\s*>/gi, " ")
    .replace(/<!--[\s\S]*?-->/g, " ");
}

/** Visible text only: drops script/style/comments and all tags (incl. attribute values). */
function visibleText(html: string): string {
  return decodeEntities(
    stripNonContent(html).replace(/<\/?[a-zA-Z][^>"']*(?:(?:"[^"]*"|'[^']*')[^>"']*)*>/g, " "),
  );
}
function jsonLdBlocks(html: string): string[] {
  return [...html.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi)].map((m) => m[1]);
}
function violations(text: string): string[] {
  const out = FORBIDDEN.filter((f) => text.includes(f));
  const w = text.match(WOUND);
  if (w) out.push(w[0]);
  return out;
}

const isStub = (html: string) => /http-equiv="refresh"/i.test(html);
const allHtml = existsSync(DIST) ? walk(DIST).filter((p) => p.endsWith(".html")) : [];
const pages = allHtml
  .filter((p) => /^\/(es|en)\//.test(rel(p)) && p.endsWith("index.html") && !isStub(read(p)))
  .sort();
const localeOf = (p: string) => rel(p).split("/")[1];
const urlOf = (p: string) => rel(p).replace(/index\.html$/, "");

describe("dist exists", () => {
  it("has been built", () => {
    expect(existsSync(DIST), "run `npm run build` (or `npm run test:dist`)").toBe(true);
  });
});

describe("visibleText self-test", () => {
  it("ignores attributes, scripts and styles but catches visible text", () => {
    const sample = `<div style="height:80%" data-x="15%"><script>"15%"</script><style>.a{width:80%}</style><p>shown 30%</p></div>`;
    expect(violations(visibleText(sample))).toEqual(["30%"]);
    expect(violations(visibleText(`<a title="a>b 15%">ok</a>`))).toEqual([]);
  });
  it("decodes numeric and named entities before scanning", () => {
    expect(violations(visibleText("<p>15&#37; and 80&percnt; and 30&#x25;</p>"))).toEqual(["15%", "30%", "80%"]);
  });
  it("catches wound words in visible text", () => {
    expect(violations(visibleText("<p>Herida</p>"))).toEqual(["Herida"]);
  });
});

describe("page set", () => {
  it("has exactly the 28 site pages, the 2 blog indexes, one page per post and one per used topic", () => {
    const es = ["", "servicios/", "casos-de-uso/", "casos-de-uso/maver/", "casos-de-uso/passport/", "casos-de-uso/convatec/", "productos/conversaiq/", "nosotros/", "contacto/", "diagnostico-ia/", "asistente-whatsapp/", "gobernanza-ia/", "arquitectura-empresarial/", "gobernanza-datos/", "blog/"].map((s) => "/es/" + s);
    const en = ["", "services/", "use-cases/", "use-cases/maver/", "use-cases/passport/", "use-cases/convatec/", "products/conversaiq/", "about/", "contact/", "ai-assessment/", "whatsapp-assistant/", "ai-governance/", "enterprise-architecture/", "data-governance/", "blog/"].map((s) => "/en/" + s);
    // Posts come from the content folder, so a new article needs no edit here.
    const meta = readPostsMeta("src/content/blog");
    const posts = meta.map((p) => `/${p.locale}/blog/${p.slug}/`);
    const topics = (["es", "en"] as const).flatMap((l) => topicsWithPosts(meta, l).map((t) => topicPath(t, l)));
    expect(pages.map(urlOf).sort()).toEqual([...es, ...en, ...posts, ...topics].sort());
    expect(pages).toHaveLength(30 + posts.length + topics.length);
  });
});

describe.each(pages.map((p) => [urlOf(p), p]))("page %s", (url, file) => {
  const html = read(file);
  const locale = localeOf(file);
  it("has canonical", () => {
    expect(html).toMatch(/<link rel="canonical" href="https:\/\/bixaistudio\.com\//);
  });
  it("has hreflang es/en/x-default", () => {
    for (const l of ["es", "en", "x-default"]) expect(html).toContain(`hreflang="${l}"`);
  });
  it("has absolute og:image", () => expect(html).toMatch(/property="og:image" content="https:\/\//));
  it("has exactly one h1", () => expect((stripNonContent(html).match(/<h1[\s>]/g) ?? []).length).toBe(1));
  it("html lang matches folder", () => expect(html).toMatch(new RegExp(`<html[^>]*lang="${locale}"`)));
  it("visible text has no forbidden claims", () => expect(violations(visibleText(html))).toEqual([]));
  it("renders no undefined / [object Object]", () => expect(visibleText(html)).not.toMatch(/undefined|\[object Object\]/));
  it("JSON-LD has no forbidden claims", () => {
    for (const b of jsonLdBlocks(html)) expect(violations(b)).toEqual([]);
  });
  it("hreflang alternates are reciprocal", () => {
    const hrefs = (h: string) =>
      Object.fromEntries(
        [...h.matchAll(/<link rel="alternate" hreflang="(es|en)" href="([^"]+)"/g)].map((m) => [m[1], m[2]]),
      );
    const mine = hrefs(html);
    const other = locale === "es" ? mine.en : mine.es;
    expect(other).toBeTruthy();
    expect(mine[locale]).toBe(SITE + url);
    const otherFile = join(DIST, other.replace(SITE, ""), "index.html");
    expect(existsSync(otherFile), other).toBe(true);
    expect(hrefs(read(otherFile))[locale]).toBe(SITE + url);
  });
});

const textOutputs = existsSync(DIST)
  ? walk(DIST).filter((p) => /\.(md|txt|json|xml)$/.test(p) && !rel(p).startsWith("/_astro/")).sort()
  : [];

describe("agent text outputs", () => {
  it("finds the markdown, txt, json and xml outputs, RSS feeds included", () => {
    expect(textOutputs.length).toBeGreaterThan(25);
    for (const f of ["/es/blog/rss.xml", "/en/blog/rss.xml", "/sitemap-0.xml"]) expect(textOutputs.map(rel)).toContain(f);
  });
  it("404 page has no forbidden claims", () => {
    const f = join(DIST, "404.html");
    expect(existsSync(f)).toBe(true);
    expect(violations(visibleText(read(f)))).toEqual([]);
  });
  it.each(textOutputs.map((p) => [rel(p), p]))("%s has no forbidden claims", (_r, p) => {
    expect(violations(read(p))).toEqual([]);
  });
});

describe("legacy URLs", () => {
  it.each(Object.entries(REDIRECTS))("%s -> %s", (from, to) => {
    const file = join(DIST, from);
    expect(existsSync(file) && statSync(file).isFile(), from).toBe(true);
    const html = read(file);
    expect(html).toContain(`rel="canonical" href="${SITE}${to}"`);
    if (from.endsWith("/index.html")) {
      // Same file as the localized home page (directory format): self-canonical, real content.
      expect(html).toContain("<h1");
    } else {
      expect(html).toMatch(/http-equiv="refresh" content="0; url=/i);
      expect(html).toContain(`url=${to}"`);
    }
  });
});

describe("sitemap and robots", () => {
  it("sitemap lists every page", () => {
    expect(existsSync(join(DIST, "sitemap-index.xml"))).toBe(true);
    const index = read(join(DIST, "sitemap-index.xml"));
    const files = [...index.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].replace(SITE + "/", ""));
    expect(files.length).toBeGreaterThan(0);
    for (const f of files) expect(existsSync(join(DIST, f)), f).toBe(true);
    const xml = files.map((f) => read(join(DIST, f))).join("\n");
    for (const p of pages) expect(xml, urlOf(p)).toContain(`<loc>${SITE}${urlOf(p)}</loc>`);
  });
  it("robots.txt points at sitemap", () => {
    expect(read(join(DIST, "robots.txt"))).toContain(`Sitemap: ${SITE}/sitemap-index.xml`);
  });
  it("og-default.png is published", () => expect(existsSync(join(DIST, "img/og-default.png"))).toBe(true));
  it("brand assets are published", () => {
    for (const f of ["favicon.svg", "favicon-32.png", "favicon-192.png", "apple-touch-icon.png", "logo.png", "logo-stacked-dark.svg", "logo-compact-light.svg"]) {
      expect(existsSync(join(DIST, "img", f)), f).toBe(true);
    }
  });
  it("old logo files are gone", () => {
    for (const f of ["logo.jpg", "logo-64.webp", "logo-192.webp"]) expect(existsSync(join(DIST, "img", f)), f).toBe(false);
  });
});

describe("root page", () => {
  it("links both languages and has alternates", () => {
    const html = read(join(DIST, "index.html"));
    expect(html).toContain('href="/es/"');
    expect(html).toContain('href="/en/"');
    expect(html).toContain(`hreflang="es" href="${SITE}/es/"`);
    expect(html).toContain(`hreflang="en" href="${SITE}/en/"`);
    expect(html).toContain(`hreflang="x-default" href="${SITE}/es/"`);
    expect(html).toContain(`rel="canonical" href="${SITE}/"`);
    expect(html).toContain("location.replace");
    expect(html.indexOf("location.replace"), "redirect runs before the body").toBeLessThan(html.indexOf("<body"));
    expect(html).not.toMatch(/http-equiv="refresh"/i);
  });
  const html = () => read(join(DIST, "index.html"));
  it("says what the company does without JavaScript, in both languages", () => {
    const text = decodeEntities(visibleText(html())).replace(/\s+/g, " ");
    expect(text.length).toBeGreaterThan(1500);
    for (const d of [es, en]) {
      expect(text).toContain(d.meta.home.description);
      for (const s of d.flow.steps) expect(text).toContain(s.name);
      for (const c of d.home.clients.items) expect(text).toContain(c.client);
    }
    expect(text).toContain("Bogotá, Colombia");
    expect(html().match(/<h1[\s>]/g)).toHaveLength(1);
    expect(violations(visibleText(html()))).toEqual([]);
  });
  it("links every step, the assessment, cases, team and contact in both languages", () => {
    for (const href of ["/es/arquitectura-empresarial/", "/es/gobernanza-datos/", "/es/gobernanza-ia/", "/es/servicios/#ai-solutions", "/es/servicios/#adoption-operations", "/es/diagnostico-ia/", "/es/casos-de-uso/maver/", "/es/nosotros/", "/es/contacto/",
      "/en/enterprise-architecture/", "/en/data-governance/", "/en/ai-governance/", "/en/services/#ai-solutions", "/en/services/#adoption-operations", "/en/ai-assessment/", "/en/use-cases/maver/", "/en/about/", "/en/contact/"]) expect(html()).toContain(`href="${href}"`);
    expect(html()).toContain('href="mailto:eduardo.toledo@bixaistudio.com"');
  });
  it("carries the company data: contact, city and profiles", () => {
    const ld = jsonLdBlocks(html()).flatMap((b) => JSON.parse(b));
    const org = ld.find((x: any) => x["@type"] === "Organization");
    expect(org).toMatchObject({ name: "BixAI Studio", email: "eduardo.toledo@bixaistudio.com", address: { addressLocality: "Bogotá", addressCountry: "CO" } });
    expect(org.sameAs).toEqual(["https://www.linkedin.com/company/bixaistudio", "https://github.com/bixaistudio"]);
  });
  it.each(["es/nosotros", "en/about"])("gives the same profiles on %s", (path) => {
    const ld = jsonLdBlocks(readFileSync(`dist/${path}/index.html`, "utf8")).flatMap((b) => JSON.parse(b));
    expect(ld.find((x: any) => x["@type"] === "AboutPage").about.sameAs).toEqual(["https://www.linkedin.com/company/bixaistudio", "https://github.com/bixaistudio"]);
  });
});

describe("internal links", () => {
  it("every site-relative href resolves to a file in dist", () => {
    const broken: string[] = [];
    for (const f of allHtml) {
      for (const m of read(f).matchAll(/\shref="(\/[^"]*)"/g)) {
        if (m[1].startsWith("//")) continue;
        const path = decodeURI(m[1].split("#")[0].split("?")[0]);
        if (!path) continue;
        const target = join(DIST, path);
        const ok = path.endsWith("/")
          ? existsSync(join(target, "index.html"))
          : existsSync(target) && statSync(target).isFile();
        if (!ok) broken.push(`${rel(f)} -> ${m[1]}`);
      }
    }
    expect(broken).toEqual([]);
  });
});

describe("custom domain", () => {
  it("ships a CNAME file for bixaistudio.com", () => {
    expect(read(join(DIST, "CNAME")).trim()).toBe("bixaistudio.com");
  });

  it("no built text file points at the old github.io address", () => {
    const old = /(?<!github\.com\/bixaistudio\/)bixaistudio\.github\.io/;
    const offenders = walk(DIST)
      .filter((p) => /\.(html|xml|txt|json|md)$/.test(p))
      .filter((p) => old.test(read(p)))
      .map(rel);
    expect(offenders).toEqual([]);
  });
});

describe("company location on the built site", () => {
  it("every page's footer says Bogotá, Colombia", () => {
    const missing = pages.filter((p) => !/<footer[\s\S]*Bogotá, Colombia[\s\S]*<\/footer>/.test(read(p))).map(urlOf);
    expect(missing).toEqual([]);
  });

  it("the contact pages say where we are", () => {
    for (const u of ["es/contacto", "en/contact"]) {
      const main = read(join(DIST, u, "index.html")).split("<footer")[0];
      expect(main, u).toContain("Bogotá, Colombia");
    }
  });
});

describe("round 9 polish: built pages", () => {
  it("decorative arrows are hidden from screen readers", () => {
    const bad = pages.filter((p) => {
      const body = read(p).replace(/<script[\s\S]*?<\/script>/g, "").replace(/<span aria-hidden="true"[^>]*>→<\/span>/g, "").replace(/content:\s*"→"\s*\/\s*""/g, ""); // CSS arrows with empty alt text are silent too
      return body.includes("→");
    }).map(urlOf);
    expect(bad).toEqual([]);
  });
  it("no page shows a raw {fx} placeholder", () => {
    expect(pages.filter((p) => read(p).includes("{fx}")).map(urlOf)).toEqual([]);
  });
});

describe("AI Strategy, Governance & Maturity page", () => {
  for (const [u, name, assess] of [["es/gobernanza-ia", "Estrategia, gobernanza y madurez de IA", "/es/diagnostico-ia/"], ["en/ai-governance", "AI Strategy, Governance & Maturity", "/en/ai-assessment/"]] as const) {
    const file = join(DIST, u, "index.html");
    it(`${u}: one h1 with the pillar name`, () => {
      const h1s = [...read(file).matchAll(/<h1[^>]*>([\s\S]*?)<\/h1>/g)].map((m) => decodeEntities(m[1].replace(/<[^>]+>/g, "").trim()));
      expect(h1s).toEqual([name]);
    });
    it(`${u}: Service structured data without a price`, () => {
      const html = read(file);
      const ld = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => JSON.parse(m[1]));
      const svc = ld.flat().find((x: any) => x["@type"] === "Service");
      expect(svc?.name).toBe(name);
      expect(JSON.stringify(ld)).not.toMatch(/"offers"|"price"/);
    });
    it(`${u}: data governance and enterprise architecture have their own section, in the Markdown copy too`, () => {
      const titles = u.startsWith("es") ? ["Sobre qué se apoya tu IA", "Gobernanza de datos", "Arquitectura empresarial"] : ["What your AI stands on", "Data governance", "Enterprise architecture"];
      const section = read(file).match(/<section[^>]*id="foundations"[\s\S]*?<\/section>/)?.[0] ?? "";
      const md = read(join(DIST, u, "index.md"));
      for (const x of titles) {
        expect(section).toContain(x);
        expect(md).toMatch(new RegExp(`^#+ \\[?${x}(\\]|$)`, "m"));
      }
      for (const href of u.startsWith("es") ? ["/es/gobernanza-datos/", "/es/arquitectura-empresarial/"] : ["/en/data-governance/", "/en/enterprise-architecture/"]) expect(section).toContain(`href="${href}"`);
    });
    it(`${u}: links to the assessment`, () => {
      expect(read(file)).toContain(`href="${assess}"`);
    });
    it(`${u}: no client script besides JSON-LD`, () => {
      const scripts = [...read(file).matchAll(/<script(?![^>]*application\/ld\+json)[^>]*>/g)].map((m) => m[0]);
      const base = [...read(join(DIST, u.startsWith("es") ? "es/nosotros" : "en/about", "index.html")).matchAll(/<script(?![^>]*application\/ld\+json)[^>]*>/g)].map((m) => m[0]);
      expect(scripts.length).toBeLessThanOrEqual(base.length);
    });
  }
});

describe("design phase 2: built pages", () => {
  it("pages render light by default without JavaScript", () => {
    const html = readFileSync(join(DIST, "es", "index.html"), "utf8");
    expect(html).toMatch(/<html[^>]*data-theme="light"/);
  });
});

describe("design phase 2: hero scorecard", () => {
  const html = () => readFileSync(join(DIST, "es", "index.html"), "utf8");
  it("Spanish feasibility levels agree with 'Factibilidad' (feminine)", () => {
    const cells = [...html().matchAll(/data-label="Factibilidad"[^>]*>([\s\S]*?)<\/td>/g)].map((m) => m[1].replace(/<[^>]+>/g, "").trim());
    expect(cells.length).toBe(3);
    for (const c of cells) expect(c).toMatch(/^(Alta|Media|Baja)$/);
  });
  it("keeps table semantics when the phone layout changes display (explicit roles)", () => {
    const h = html();
    expect(h).toMatch(/<table[^>]*class="scorecard[^"]*"[^>]*role="table"|<table[^>]*role="table"[^>]*class="scorecard/);
    expect((h.match(/role="columnheader"/g) ?? []).length).toBe(5);
    expect((h.match(/role="rowheader"/g) ?? []).length).toBe(3);
    expect((h.match(/role="cell"/g) ?? []).length).toBe(12);
    expect((h.match(/role="row"/g) ?? []).length).toBe(4);
  });
});

describe("blog topic pages", () => {
  it("exist only for topics that have posts", () => {
    expect(existsSync(join(DIST, "es", "blog", "tema", "estrategia-ia", "index.html"))).toBe(true);
    expect(existsSync(join(DIST, "en", "blog", "topic", "ai-strategy", "index.html"))).toBe(true);
    const meta = readPostsMeta("src/content/blog");
    for (const l of ["es", "en"] as const) {
      const used = topicsWithPosts(meta, l);
      for (const t of TOPICS) expect(existsSync(join(DIST, topicPath(t, l).slice(1), "index.html")), `${l} ${t}`).toBe(used.includes(t));
    }
  });
  it("list their posts and link to the other language", () => {
    const html = readFileSync(join(DIST, "es", "blog", "tema", "estrategia-ia", "index.html"), "utf8");
    expect(html).toMatch(/<h1[^>]*>Estrategia de IA<\/h1>/);
    expect(html).toContain('href="/es/blog/como-medir-el-aeo/"');
    expect(html).toContain('hreflang="en" href="https://bixaistudio.com/en/blog/topic/ai-strategy/"');
  });
});

describe("Fraud & AML post", () => {
  const POSTS = { es: "es/blog/lavado-de-activos-con-ia", en: "en/blog/money-laundering-with-ai" } as const;
  const TOPIC = { es: "es/blog/tema/fraude-aml", en: "en/blog/topic/fraud-aml" } as const;
  const read = (p: string) => readFileSync(join(DIST, p, "index.html"), "utf8");

  it("the topic page lists the post in each language and links to the other language", () => {
    const es = read(TOPIC.es);
    expect(es).toMatch(/<h1[^>]*>Fraude y AML<\/h1>/);
    expect(es).toContain(`href="/${POSTS.es}/"`);
    expect(es).toContain('hreflang="en" href="https://bixaistudio.com/en/blog/topic/fraud-aml/"');
    expect(read(TOPIC.en)).toContain(`href="/${POSTS.en}/"`);
  });

  it("the Spanish post says 'lavado de activos', like the rest of the site", () => {
    const text = visibleText(read(POSTS.es));
    expect(text).toContain("lavado de activos");
    expect(text).not.toMatch(/lavado de dinero/i);
  });

  it("the blog index now shows the topic filter with both topics", () => {
    const es = read("es/blog");
    expect(es).toMatch(/<nav class="topic-nav[^"]*"[^>]*aria-label=/);
    expect(es).toContain('href="/es/blog/tema/estrategia-ia/"');
    expect(es).toContain('href="/es/blog/tema/fraude-aml/"');
  });

  it("keeps the client anonymous and quotes no figures", () => {
    for (const p of Object.values(POSTS)) {
      const html = read(p);
      const text = visibleText(html);
      expect(text).not.toMatch(/passport|casino|chip|\bATM\b|cajero|gambling|apuestas/i);
      expect(html).not.toMatch(/casos-de-uso\/passport|use-cases\/passport/);
      // no link whose address names the sector
      expect(html).not.toMatch(/href="[^"]*gambling[^"]*"/);
      // no wording lifted from the case card, which would point to the client
      expect(text).not.toMatch(/MLOps|h[ií]brid|mejora continua|continuous improvement|every cycle|cada ciclo/i);
      expect(text).not.toMatch(/\d+(?:[.,]\d+)?\s*%|0[.,]09/);
    }
  });
});

describe("five-step flow on the built site", () => {
  for (const [home, services, names] of [
    ["es", "es/servicios", ["Arquitectura empresarial", "Estrategia y gobernanza de datos", "Estrategia, gobernanza y madurez de IA", "Soluciones y productos de IA", "Adopción y operación"]],
    ["en", "en/services", ["Enterprise architecture", "Data strategy and governance", "AI Strategy, Governance & Maturity", "AI solutions and products", "Adoption and operations"]],
  ] as const) {
    it(`${home}: Markdown copies list the five steps in order`, () => {
      for (const u of [home, services]) {
        const md = read(join(DIST, u, "index.md"));
        const at = names.map((n) => md.indexOf(n));
        expect(at.every((x) => x >= 0), u).toBe(true);
        expect([...at].sort((a, b) => a - b), u).toEqual(at);
      }
    });
    it(`${home}: home shows what we do before how to start`, () => {
      const html = read(join(DIST, home, "index.html"));
      expect(html.indexOf('id="flow"')).toBeGreaterThan(0);
      expect(html.indexOf('id="flow"')).toBeLessThan(html.indexOf('id="start"'));
    });
    it(`${home}: every service in the structured data points at a real section`, () => {
      const html = read(join(DIST, services, "index.html"));
      const urls = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].flatMap((m) => JSON.parse(m[1])).filter((x: any) => x["@type"] === "Service").map((x: any) => x.url as string);
      expect(urls).toHaveLength(9);
      for (const u of urls) expect(html).toContain(`id="${u.split("#")[1]}"`);
    });
    it(`${home}: every in-page target of the flow exists once on Services`, () => {
      const html = read(join(DIST, services, "index.html"));
      for (const id of ["enterprise-architecture", "data-governance", "governance-maturity", "ai-solutions", "adoption-operations"]) expect(html.split(`id="${id}"`).length - 1, id).toBe(1);
    });
  }
});

describe("pages for the first two steps", () => {
  const FCA = "https://www.fca.org.uk/news/press-releases/tsb-fined-48m-operational-resilience-failings";
  const UNITY = "https://equibles.com/stocks/u/calls/2022-q1";
  const SIC = "https://www.alcaldiabogota.gov.co/sisjur/normas/Norma1.jsp?i=161918";
  for (const [u, h1, example, sources, assess] of [
    ["es/arquitectura-empresarial", "Arquitectura empresarial", "Ejemplo ilustrativo: el pedido que se escribe tres veces", [FCA], "/es/diagnostico-ia/"],
    ["en/enterprise-architecture", "Enterprise architecture", "Illustrative example: the order that gets typed three times", [FCA], "/en/ai-assessment/"],
    ["es/gobernanza-datos", "Estrategia y gobernanza de datos", "Ejemplo ilustrativo: ¿qué es un cliente activo?", [UNITY, SIC], "/es/diagnostico-ia/"],
    ["en/data-governance", "Data strategy and governance", "Illustrative example: what is an active customer?", [UNITY, SIC], "/en/ai-assessment/"],
  ] as const) {
    const html = () => read(join(DIST, u, "index.html"));
    it(`${u}: names the service, and labels the invented company as an example`, () => {
      const text = (re: RegExp) => [...html().matchAll(re)].map((m) => decodeEntities(m[1].replace(/<[^>]+>/g, "").trim()));
      expect(text(/<h1[^>]*>([\s\S]*?)<\/h1>/g)).toEqual([h1]);
      expect(text(/<h2[^>]*>([\s\S]*?)<\/h2>/g)).toContain(example);
    });
    it(`${u}: every public fact links to its source, in the Markdown copy too`, () => {
      const md = read(join(DIST, u, "index.md"));
      for (const s of sources) {
        expect(decodeEntities(html())).toContain(`href="${s}"`);
        expect(md).toContain(s);
      }
    });
    it(`${u}: leads to the assessment, and has Service structured data for this page`, () => {
      expect(html()).toContain(`href="${assess}"`);
      const ld = [...html().matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].flatMap((m) => JSON.parse(m[1]));
      expect(ld.find((x: any) => x["@type"] === "Service")).toMatchObject({ name: h1, url: `https://bixaistudio.com/${u}/` });
    });
  }
  it("each step's page ends with a link to the next step", () => {
    for (const [u, href, label] of [
      ["es/arquitectura-empresarial", "/es/gobernanza-datos/", "Siguiente paso: Estrategia y gobernanza de datos"],
      ["es/gobernanza-datos", "/es/gobernanza-ia/", "Siguiente paso: Estrategia, gobernanza y madurez de IA"],
      ["es/gobernanza-ia", "/es/servicios/#ai-solutions", "Siguiente paso: Soluciones y productos de IA"],
      ["en/enterprise-architecture", "/en/data-governance/", "Next step: Data strategy and governance"],
      ["en/data-governance", "/en/ai-governance/", "Next step: AI Strategy, Governance & Maturity"],
      ["en/ai-governance", "/en/services/#ai-solutions", "Next step: AI solutions and products"],
    ] as const) {
      const link = read(join(DIST, u, "index.html")).match(/<p class="next-step"[^>]*>([\s\S]*?)<\/p>/)?.[1] ?? "";
      expect(link, u).toContain(`href="${href}"`);
      expect(decodeEntities(link.replace(/<span aria-hidden="true"[^>]*>→<\/span>/, "").replace(/<[^>]+>/g, "")).trim(), u).toBe(label);
    }
  });
  it("each Services section links to its step's page", () => {
    for (const [s, hrefs] of [["es/servicios", ["/es/arquitectura-empresarial/", "/es/gobernanza-datos/", "/es/gobernanza-ia/"]], ["en/services", ["/en/enterprise-architecture/", "/en/data-governance/", "/en/ai-governance/"]]] as const) {
      const main = read(join(DIST, s, "index.html")).match(/<main[\s\S]*<\/main>/)![0];
      for (const h of hrefs) expect(main, h).toContain(`href="${h}"`);
    }
  });
});
