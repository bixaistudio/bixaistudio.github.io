import { describe, expect, it } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { readPostsMeta } from "../../src/lib/blog/readPosts";
import { AEO_POST_KEYS } from "../../src/lib/blog/posts";
import { localePath, t } from "../../src/i18n";

// Blog checks against the built site. Run via `npm run test:dist` (builds first).
const DIST = join(process.cwd(), "dist");
const SITE = "https://bixaistudio.com";
const file = (p: string) => (existsSync(join(DIST, p)) ? readFileSync(join(DIST, p), "utf8") : "");
const page = (p: string) => file(join(p, "index.html"));
const posts = readPostsMeta("src/content/blog");
const AUTHOR = {
  en: "Author: Eduardo Toledo, Chief AI Officer (CAIO) · AI Strategy, Governance &amp; Maturity, BixAI Studio",
  es: "Autor: Eduardo Toledo, Chief AI Officer (CAIO) · Estrategia, gobernanza y madurez de IA, BixAI Studio",
} as const;
const strip = (html: string) => html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
const scriptsNoLd = (html: string) =>
  [...html.matchAll(/<script(?![^>]*application\/ld\+json)[^>]*>/g)].map((m) => m[0].replace(/\.[A-Za-z0-9_-]{8}\.js/, ".js")).sort();

describe("blog index", () => {
  for (const locale of ["es", "en"] as const) {
    it(`/${locale}/blog/ lists its posts with title, date, summary and reading time`, () => {
      const html = page(`${locale}/blog`);
      expect(html).toContain("<h1");
      for (const p of posts.filter((x) => x.locale === locale)) {
        expect(html).toContain(`href="/${locale}/blog/${p.slug}/"`);
        expect(html).toContain(p.summary.replace(/&/g, "&amp;").replace(/'/g, "&#39;"));
        expect(html).toContain(`datetime="${p.pubDate.toISOString().slice(0, 10)}"`);
        expect(html).toMatch(/\d+ min/);
      }
      expect(html).toContain(`<link rel="alternate" type="application/rss+xml"`);
    });
  }
});

describe("blog posts", () => {
  for (const p of posts) {
    const path = `${p.locale}/blog/${p.slug}`;
    const html = page(path);
    const other = posts.find((x) => x.translationKey === p.translationKey && x.locale !== p.locale);
    it(`${path}: one H1, canonical, og article with times`, () => {
      expect(html.match(/<h1[\s>]/g)?.length).toBe(1);
      expect(html).toContain(`<link rel="canonical" href="${SITE}/${path}/">`);
      expect(html).toContain(`<meta property="og:type" content="article">`);
      expect(html).toContain(`<meta property="article:published_time" content="${p.pubDate.toISOString()}">`);
      expect(html).toContain(`<meta property="article:modified_time" content="${p.updatedDate.toISOString()}">`);
    });
    it(`${path}: hreflang and switcher point to its translation`, () => {
      expect(other).toBeTruthy();
      expect(html).toContain(`<link rel="alternate" hreflang="${other!.locale}" href="${SITE}/${other!.locale}/blog/${other!.slug}/">`);
      expect(html).toMatch(new RegExp(`class="lang-switch"[^>]*href="/${other!.locale}/blog/${other!.slug}/"|href="/${other!.locale}/blog/${other!.slug}/"[^>]*class="lang-switch"`));
    });
    it(`${path}: author name links to his LinkedIn, text unchanged`, () => {
      const line = html.match(/<p class="author-line[\s\S]*?<\/p>/)?.[0] ?? "";
      expect(line).toMatch(/<a [^>]*href="https:\/\/www\.linkedin\.com\/in\/etechoptimist\/"[^>]*>Eduardo Toledo<\/a>/);
      expect(line).toMatch(/<a [^>]*rel="(noopener )?me( noopener)?"/);
      expect(strip(line).trim().replace(/ ,/g, ",")).toBe(AUTHOR[p.locale]);
    });
    it(`${path}: author line, CTA and sources`, () => {
      expect(strip(html).replace(/ ,/g, ",")).toContain(AUTHOR[p.locale]);
      const cta = html.match(/<aside class="blog-cta[\s\S]*?<\/aside>/)?.[0] ?? "";
      expect(cta).toContain(`href="${localePath("contact", p.locale)}"`);
      expect(cta).toContain(`href="${localePath("assessment", p.locale)}"`);
      // the closing box speaks to the post's first topic, falling back to the general (AEO) one
      const b = t(p.locale).blog;
      const ctaCopy = (b.topicCta as Partial<Record<string, { title: string }>>)[p.topics[0]] ?? b.cta;
      expect(cta).toContain(ctaCopy.title.replace(/&/g, "&amp;").replace(/'/g, "&#39;"));
      if (p.topics[0] === "fraud-aml") expect(cta).not.toContain(b.cta.title);
      const list = html.match(/<ol class="sources[\s\S]*?<\/ol>/)?.[0] ?? "";
      for (const s of p.sources) {
        expect(list).toContain(`id="source-${s.id}"`);
        expect(list).toContain(`href="${s.url}"`);
      }
    });
    it(`${path}: the source list is in the page's language`, () => {
      const list = html.match(/<ol class="sources[\s\S]*?<\/ol>/)?.[0] ?? "";
      if (p.locale === "es") expect(list).not.toMatch(/\band Ora\b/);
    });
    it(`${path}: no scripts beyond what every page loads`, () => {
      expect(scriptsNoLd(html)).toEqual(scriptsNoLd(page(`${p.locale}/${p.locale === "es" ? "nosotros" : "about"}`)));
    });
  }
});

describe("blog navigation and feeds", () => {
  it("every content page links the blog in nav and footer", () => {
    for (const [locale, p] of [["es", "es/servicios"], ["en", "en/about"], ["es", "es/blog"]] as const) {
      const html = page(p);
      const label = t(locale).nav.blog;
      const links = html.match(new RegExp(`<a[^>]*href="/${locale}/blog/"[^>]*>\\s*${label}\\s*</a>`, "g")) ?? [];
      expect(links.length, p).toBeGreaterThanOrEqual(2);
    }
  });
  for (const locale of ["es", "en"] as const) {
    it(`/${locale}/blog/rss.xml is RSS 2.0 with the posts`, () => {
      const xml = file(`${locale}/blog/rss.xml`);
      expect(xml).toMatch(/<rss[^>]*version="2.0"/);
      expect(xml).toContain(`<language>${locale}</language>`);
      for (const p of posts.filter((x) => x.locale === locale)) expect(xml).toContain(`<link>${SITE}/${locale}/blog/${p.slug}/</link>`);
    });
  }
  it("blog text has no leftover Markdown syntax", () => {
    for (const p of posts) expect(strip(page(`${p.locale}/blog/${p.slug}`))).not.toMatch(/\]\(|\*\*|^#+ /m);
  });
});

describe("blog structured data and discovery", () => {
  const ld = (html: string) =>
    [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => JSON.parse(m[1])["@type"]);
  for (const p of posts) {
    it(`${p.locale}/blog/${p.slug} carries BlogPosting and BreadcrumbList`, () => {
      expect(ld(page(`${p.locale}/blog/${p.slug}`))).toEqual(expect.arrayContaining(["BlogPosting", "BreadcrumbList"]));
    });
  }
  for (const l of ["es", "en"]) {
    it(`/${l}/blog/ carries Blog and BreadcrumbList`, () => {
      expect(ld(page(`${l}/blog`))).toEqual(expect.arrayContaining(["Blog", "BreadcrumbList"]));
    });
  }
  it("sitemap has lastmod on blog URLs only", () => {
    const xml = file("sitemap-0.xml");
    const urls = [...xml.matchAll(/<url>([\s\S]*?)<\/url>/g)].map((m) => m[1]);
    expect(urls.length).toBeGreaterThan(20);
    for (const u of urls) {
      const loc = u.match(/<loc>([^<]+)<\/loc>/)![1];
      if (/\/blog\//.test(loc)) expect(u, loc).toMatch(/<lastmod>\d{4}-\d{2}-\d{2}/);
      else expect(u, loc).not.toContain("<lastmod>");
    }
  });
  it("llms.txt lists the posts in both languages", () => {
    const txt = file("llms.txt");
    for (const p of posts) expect(txt).toContain(`${SITE}/${p.locale}/blog/${p.slug}/index.md`);
  });
});

const READY_ES = ["1,9×", "2,6×", "78\u00a0%", "58\u00a0%", "64\u00a0%", "3,7×", "99\u00a0%", "2,1×", "23\u00a0%"];
const READY_EN = ["1.9×", "2.6×", "78%", "58%", "64%", "3.7×", "99%", "2.1×", "23%"];

describe("article diagrams", () => {
  for (const p of posts.filter((x) => x.translationKey === "aeo-launch")) {
    const html = page(`${p.locale}/blog/${p.slug}`);
    const figures = html.match(/<figure class="diagram[\s\S]*?<\/figure>/g) ?? [];
    it(`${p.locale}: five figures, each with a caption`, () => {
      expect(figures).toHaveLength(5);
      for (const f of figures) expect(f).toMatch(/<figcaption[\s\S]+?<\/figcaption>/);
    });
    it(`${p.locale}: traffic figure lists each year's share with its source, SVG hidden from AT`, () => {
      const f = figures.find((x) => x.includes('data-diagram="traffic-share"')) ?? "";
      expect(f).toMatch(/<svg[^>]*aria-hidden="true"/);
      const dl = f.match(/<dl[\s\S]*?<\/dl>/)?.[0] ?? "";
      for (const v of ["49,6", "51", "53"].map((x) => (p.locale === "es" ? x : x.replace(",", ".")))) expect(dl).toContain(`${v}`);
      expect(dl).toContain('href="#source-imperva-2026"');
    });
    it(`${p.locale}: agent-readiness figure lists each figure with its source`, () => {
      const f = figures.find((x) => x.includes('data-diagram="agent-readiness"')) ?? "";
      const dl = f.match(/<dl[\s\S]*?<\/dl>/)?.[0] ?? "";
      const vals = p.locale === "es" ? READY_ES : READY_EN;
      for (const v of vals) expect(dl, v).toContain(v);
      expect(dl).toContain('href="#source-ora-2026"');
      const txt = strip(dl);
      expect(txt).toContain(p.locale === "es" ? "de las respuestas se arman con tus propias páginas" : "of answers are built from your own pages");
      expect(txt).not.toMatch(/~|\+\d|'|AX is the New AEO/); // no tilde or doubled "+…more", curly apostrophes, no clashing AEO title
      expect(txt).toContain("≈99");
      expect(txt).toContain(p.locale === "es" ? "más turnos" : "more turns");
    });
    it(`${p.locale}: the Markdown copy keeps the readiness figures, the paper and the new section`, () => {
      const md = file(`${p.locale}/blog/${p.slug}/index.md`);
      for (const v of p.locale === "es" ? READY_ES : READY_EN) expect(md, v).toContain(v);
      expect(md).toContain("https://arxiv.org/abs/2609.34951");
      expect(md).toContain(p.locale === "es" ? "## Lo que vale que un agente te pueda leer" : "## What it\u2019s worth to be readable by agents");
    });
    it(`${p.locale}: failure-memory flow lists its four steps in order, ending with the agent routing around you`, () => {
      const f = figures.find((x) => x.includes('data-diagram="failure-memory"')) ?? "";
      const steps = [...f.matchAll(/<li[^>]*>([\s\S]*?)<\/li>/g)].map((m) => strip(m[1]).trim());
      expect(steps).toHaveLength(4);
      expect(steps[3]).toMatch(p.locale === "es" ? /te salta/ : /routes around you/);
      expect(steps[1]).toBe(p.locale === "es" ? "La tarea falla" : "The task fails"); // memory is about failures, not cost
      expect(f).toMatch(/<ol[^>]*role="list"/);
    });
    it(`${p.locale}: the signals diagram leaves the technical names to the steps`, () => {
      const f = figures.find((x) => x.includes('data-diagram="agent-signals"')) ?? "";
      expect(f).not.toBe("");
      expect(strip(f)).not.toMatch(/llms\.txt|robots\.txt|JSON-LD|WebMCP|Markdown/);
    });
    it(`${p.locale}: concept diagrams show no numbers`, () => {
      for (const kind of ["journey", "agent-signals", "failure-memory"]) {
        const f = figures.find((x) => x.includes(`data-diagram="${kind}"`)) ?? "";
        expect(f, kind).not.toBe("");
        expect(strip(f).replace(/&#\d+;/g, "'"), kind).not.toMatch(/\d/);
      }
    });
    it(`${p.locale}: the Markdown copy keeps every figure and source`, () => {
      const md = file(`${p.locale}/blog/${p.slug}/index.md`);
      for (const v of p.locale === "es" ? ["49,6\u00a0%", "51\u00a0%", "53\u00a0%"] : ["49.6%", "51%", "53%"]) expect(md).toContain(v);
      for (const s of p.sources) expect(md).toContain(s.url);
    });
  }
});

describe("article Markdown keeps the SEO/AEO table", () => {
  for (const p of posts.filter((x) => x.translationKey === "aeo-launch")) {
    it(`${p.locale}: pipe table with header and separator`, () => {
      const md = file(`${p.locale}/blog/${p.slug}/index.md`);
      expect(md).toContain("|  | SEO | AEO |");
      expect(md).toContain("| --- | --- | --- |");
    });
  }
});

describe("old Answer Engine article URLs redirect to the Agentic ones", () => {
  const moved = [
    ["en/blog/answer-engine-optimization", "/en/blog/agentic-engine-optimization/"],
    ["es/blog/optimizacion-motores-de-respuesta", "/es/blog/optimizacion-para-motores-agenticos/"],
  ] as const;
  for (const [from, to] of moved) {
    it(`/${from}/ redirects to ${to}, noindex, not in the sitemap`, () => {
      const html = page(from);
      expect(html).toMatch(new RegExp(`http-equiv="refresh" content="0;\\s*url=(${SITE})?${to}"`));
      expect(html).toMatch(new RegExp(`rel="canonical" href="(${SITE})?${to}"`));
      expect(html).toMatch(/name="robots" content="noindex/);
      expect(file("sitemap-0.xml")).not.toContain(`/${from}/`);
      expect(file("sitemap-0.xml")).toContain(`${SITE}${to}`);
    });
  }
});

describe("measure-AEO article page", () => {
  for (const p of posts.filter((x) => x.translationKey === "measure-aeo")) {
    const html = page(`${p.locale}/blog/${p.slug}`);
    it(`${p.locale}: try-it form opens ChatGPT with the question, in a new tab, without scripts`, () => {
      const form = html.match(/<form[^>]*class="try-ask[\s\S]*?<\/form>/)?.[0] ?? "";
      expect(form).toMatch(/action="https:\/\/chatgpt\.com\/"/);
      expect(form).toMatch(/method="get"/);
      expect(form).toMatch(/target="_blank"/);
      expect(form).toMatch(/<textarea[^>]*name="q"/);
      const id = form.match(/<textarea[^>]*id="([^"]+)"/)?.[1];
      expect(id).toBeTruthy();
      expect(form).toContain(`<label for="${id}"`);
    });
    it(`${p.locale}: measurement diagram has a caption and no numbers`, () => {
      const f = html.match(/<figure class="diagram[^>]*data-diagram="measure-loop"[\s\S]*?<\/figure>/)?.[0] ?? "";
      expect(f).toMatch(/<figcaption/);
      expect(strip(f).replace(/&#\d+;/g, "'")).not.toMatch(/\d/);
    });
  }
});

describe("round 9 polish: built blog", () => {
  for (const locale of ["es", "en"] as const) {
    it(`/${locale}/blog/rss.xml has an atom self link`, () => {
      const xml = file(`${locale}/blog/rss.xml`);
      expect(xml).toContain('xmlns:atom="http://www.w3.org/2005/Atom"');
      expect(xml).toContain(`<atom:link href="${SITE}/${locale}/blog/rss.xml" rel="self" type="application/rss+xml"/>`);
    });
  }
});

describe("services and governance links on the built site", () => {
  for (const locale of ["es", "en"] as const) {
    it(`${locale}: services page links to both AEO posts and the governance page`, () => {
      const html = page(localePath("solutions", locale));
      for (const p of posts.filter((p) => p.locale === locale && AEO_POST_KEYS.includes(p.translationKey))) expect(html, p.slug).toContain(`href="/${locale}/blog/${p.slug}/"`);
      expect(html).toContain(`href="${localePath("governance", locale)}"`);
    });
  }
  it("every page's footer links to the governance page", () => {
    for (const [locale, p] of [["es", "es/contacto"], ["en", "en/contact"], ["es", "es"], ["en", "en/blog"]] as const) {
      const footer = page(p).split("<footer")[1] ?? "";
      expect(footer, p).toContain(`href="${localePath("governance", locale)}"`);
    }
  });
});

describe("Colombia population article page", () => {
  for (const p of posts.filter((x) => x.translationKey === "colombia-population")) {
    const html = page(`${p.locale}/blog/${p.slug}`);
    const es = p.locale === "es";
    it(`${p.locale}: six described charts with captions`, () => {
      const figures = html.match(/<figure class="diagram[\s\S]*?<\/figure>/g) ?? [];
      expect(figures).toHaveLength(6);
      for (const f of figures) {
        expect(f).toMatch(/<svg[^>]*role="img"[^>]*aria-label="[^"]{40,}"|<svg[^>]*aria-label="[^"]{40,}"[^>]*role="img"/);
        expect(f).toMatch(/<figcaption[\s\S]+?<\/figcaption>/);
      }
    });
    it(`${p.locale}: shows the sub-topic beside the topic, on the post and on its card`, () => {
      const label = es ? "Sistemas dinámicos" : "Dynamical systems";
      expect(strip(html.match(/<p class="topics[\s\S]*?<\/p>/)?.[0] ?? "")).toContain(label);
      expect(page(es ? "es/blog/tema/cliodinamica" : "en/blog/topic/cliodynamics")).toContain(label);
    });
    it(`${p.locale}: the Markdown copy keeps tables, formulas and the chart captions`, () => {
      const md = file(`${p.locale}/blog/${p.slug}/index.md`);
      expect(md.match(/^\| --- /gm)).toHaveLength(9);
      expect(md).toContain(String.raw`\frac{dx}{dt} = r\,x\left(1 - \frac{x}{K}\right)`);
      expect(md).toContain(es ? "El eje vertical empieza en 30 millones" : "The vertical axis starts at 30 million");
    });
  }
  it("posts without a sub-topic show none", () => {
    expect(page("en/blog/money-laundering-with-ai")).not.toContain("Dynamical systems");
  });
});

describe("review fixes: Colombia article page", () => {
  for (const l of ["es", "en"] as const) {
    it(`${l}: topic and sub-topic stay apart in the Markdown copy`, () => {
      const md = file(l === "es" ? "es/blog/index.md" : "en/blog/index.md");
      expect(md).toContain(l === "es" ? "Cliodinámica Sistemas dinámicos" : "Cliodynamics Dynamical systems");
    });
    it(`${l}: an undated source shows no checked note; the history line names its source`, () => {
      const p = posts.find((x) => x.translationKey === "colombia-population" && x.locale === l)!;
      const html = page(`${l}/blog/${p.slug}`);
      const li = html.match(/<li id="source-banrep"[\s\S]*?<\/li>/)?.[0] ?? "";
      expect(li).toContain("banrep.gov.co");
      expect(li).not.toMatch(/checked|consultada/);
      expect(strip(html)).toContain(l === "es" ? "La línea hasta 2025 son datos del Banco Mundial" : "The line until 2025 is World Bank data");
    });
  }
});

describe("Colombia article: links inside the page", () => {
  for (const p of posts.filter((x) => x.translationKey === "colombia-population")) {
    it(`${p.locale}: every in-page link has a target`, () => {
      const html = page(`${p.locale}/blog/${p.slug}`);
      const ids = [...p.body.matchAll(/\]\(#([^)]+)\)/g)].map((m) => m[1]);
      expect(ids.length).toBeGreaterThanOrEqual(3);
      for (const id of ids) expect(html, id).toContain(`id="${id}"`);
    });
  }
});

describe("Colombia article: agents can read the charts", () => {
  for (const p of posts.filter((x) => x.translationKey === "colombia-population")) {
    it(`${p.locale}: the Markdown copy describes all seven drawings`, () => {
      const md = file(`${p.locale}/blog/${p.slug}/index.md`);
      expect(md.match(p.locale === "es" ? /^Gráfico: /gm : /^Chart: /gm)).toHaveLength(7);
    });
  }
});

describe("formulas", () => {
  for (const p of posts) {
    const math = p.translationKey === "colombia-population";
    it(`${p.locale}/${p.slug}: ${math ? "draws its formulas" : "carries no formula styles"}`, () => {
      const html = page(`${p.locale}/blog/${p.slug}`);
      expect(html.match(/class="math-display"/g) ?? []).toHaveLength(math ? 8 : 0);
      expect(html.includes("KaTeX_Main")).toBe(math);
      expect(html).not.toContain("language-math");
      expect(strip(html)).not.toContain("$$");
    });
    if (math) {
      it(`${p.locale}: agents get the LaTeX of every formula`, () => {
        const md = file(`${p.locale}/blog/${p.slug}/index.md`);
        expect(md.match(/^\$\$$/gm)).toHaveLength(16);
        expect(md).toContain(p.locale === "es" ? "$c = r/K = 0{,}000516$" : "$c = r/K = 0.000516$");
        expect(md).toContain(String.raw`x^* = \frac{a + \sqrt{a^2 + 4cm}}{2c}`);
      });
    }
  }
});
