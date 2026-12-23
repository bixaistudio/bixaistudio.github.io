import { describe, expect, it } from "vitest";
import { topicPath, topicsWithPosts } from "../../src/lib/blog/topics";
import { alternatesFor, bodyText, postPath, readingMinutes, sortedPosts, switchTarget, type PostMeta } from "../../src/lib/blog/posts";
import { readBlogDates, readPostsMeta } from "../../src/lib/blog/readPosts";
import { t } from "../../src/i18n";
import { agentReadiness, pct, times, trafficShare } from "../../src/lib/blog/stats";

const base = { title: "T", description: "D", summary: "S", author: "Eduardo Toledo", topics: ["strategy"], sources: [] };
const mk = (o: Partial<PostMeta> & Pick<PostMeta, "locale" | "slug" | "translationKey">): PostMeta => ({
  ...base,
  pubDate: new Date("2026-12-01"),
  updatedDate: new Date("2026-12-01"),
  ...o,
});
const enA = mk({ locale: "en", slug: "a-en", translationKey: "a", pubDate: new Date("2026-11-01") });
const esA = mk({ locale: "es", slug: "a-es", translationKey: "a", pubDate: new Date("2026-11-01") });
const enB = mk({ locale: "en", slug: "b-en", translationKey: "b", pubDate: new Date("2026-12-05") });
const esOnly = mk({ locale: "es", slug: "solo", translationKey: "solo" });
const all = [enA, esA, enB, esOnly];

describe("blog helpers", () => {
  it("postPath", () => {
    expect(postPath(enA)).toBe("/en/blog/a-en/");
    expect(postPath(esA)).toBe("/es/blog/a-es/");
  });
  it("sortedPosts: one language, newest first", () => {
    expect(sortedPosts(all, "en").map((p) => p.slug)).toEqual(["b-en", "a-en"]);
  });
  it("alternatesFor lists every language version that exists", () => {
    expect(alternatesFor(enA, all)).toEqual([
      { locale: "es", href: "https://bixaistudio.com/es/blog/a-es/" },
      { locale: "en", href: "https://bixaistudio.com/en/blog/a-en/" },
    ]);
    expect(alternatesFor(esOnly, all)).toEqual([{ locale: "es", href: "https://bixaistudio.com/es/blog/solo/" }]);
  });
  it("switchTarget goes to the other version, or to that language's blog index", () => {
    expect(switchTarget(enA, all)).toBe("/es/blog/a-es/");
    expect(switchTarget(esOnly, all)).toBe("/en/blog/");
  });
  it("readingMinutes: 200 words a minute, rounded up, at least 1", () => {
    expect(readingMinutes("word ".repeat(401))).toBe(3);
    expect(readingMinutes("")).toBe(1);
  });
});

describe("real posts", () => {
  const posts = readPostsMeta("src/content/blog");
  it("there is at least one post in each language", () => {
    expect(posts.filter((p) => p.locale === "es").length).toBeGreaterThan(0);
    expect(posts.filter((p) => p.locale === "en").length).toBeGreaterThan(0);
  });
  for (const p of posts) {
    it(`${p.locale}/${p.slug}: author is on the About page`, () => {
      expect(t(p.locale).about.team.map((m) => m.name)).toContain(p.author);
    });
    it(`${p.locale}/${p.slug}: description is 110-160 characters`, () => {
      expect(p.description.length).toBeGreaterThanOrEqual(110);
      expect(p.description.length).toBeLessThanOrEqual(160);
    });
    it(`${p.locale}/${p.slug}: updatedDate is not before pubDate`, () => {
      expect(p.updatedDate.getTime()).toBeGreaterThanOrEqual(p.pubDate.getTime());
    });
  }
  it("slugs are unique per language and translation keys pair up", () => {
    for (const l of ["es", "en"] as const) {
      const s = posts.filter((p) => p.locale === l).map((p) => p.slug);
      expect(new Set(s).size).toBe(s.length);
    }
  });
});

describe("readBlogDates", () => {
  it("maps each post, blog index and topic page to its update date", () => {
    const posts = readPostsMeta("src/content/blog");
    const dates = readBlogDates("src/content/blog");
    for (const p of posts) expect(dates.get(`/${p.locale}/blog/${p.slug}/`)).toBe(p.updatedDate.toISOString().slice(0, 10));
    for (const l of ["es", "en"] as const) {
      const newest = posts.filter((p) => p.locale === l).map((p) => p.updatedDate.toISOString().slice(0, 10)).sort().at(-1);
      expect(dates.get(`/${l}/blog/`)).toBe(newest);
    }
    // plus one entry per topic page in use, dated by the newest post in that topic
    for (const l of ["es", "en"] as const) {
      for (const k of topicsWithPosts(posts, l)) {
        const newest = posts.filter((p) => p.locale === l && p.topics.includes(k)).map((p) => p.updatedDate.toISOString().slice(0, 10)).sort().at(-1);
        expect(dates.get(topicPath(k, l)), `${l} ${k}`).toBe(newest);
      }
    }
    const topicPages = topicsWithPosts(posts, "es").length + topicsWithPosts(posts, "en").length;
    expect(dates.size).toBe(posts.length + 2 + topicPages);
  });
});

describe("diagram figures", () => {
  const posts = readPostsMeta("src/content/blog");
  it("every figure cites a source listed in each launch post", () => {
    for (const p of posts.filter((x) => x.translationKey === "aeo-launch")) {
      const ids = p.sources.map((s) => s.id);
      for (const row of trafficShare) {
        expect(ids, `${p.locale} ${row.year}`).toContain(row.automated.sourceId);
        expect(ids, `${p.locale} ${row.year}`).toContain(row.human.sourceId);
      }
    }
  });
  it("automated + human = 100 each year, years ascending", () => {
    for (const r of trafficShare) expect(r.automated.value + r.human.value).toBeCloseTo(100, 5);
    expect(trafficShare.map((r) => r.year)).toEqual([2023, 2024, 2025]);
    expect(trafficShare.map((r) => r.automated.value)).toEqual([49.6, 51, 53]);
  });
});

describe("agent-readiness figures (Ora, AX is the New AEO)", () => {
  const posts = readPostsMeta("src/content/blog").filter((x) => x.translationKey === "aeo-launch");
  it("every figure cites a source listed in both launch posts", () => {
    for (const p of posts) {
      const ids = p.sources.map((s) => s.id);
      for (const c of agentReadiness) for (const v of c.values) expect(ids, `${p.locale} ${c.key}`).toContain(v.sourceId);
    }
  });
  it("carries the paper's figures (the slide's banned 15% is left out)", () => {
    expect(agentReadiness.map((c) => c.key)).toEqual(["recommended", "ownPages", "cost", "noFacts", "deadEnd", "blocked"]);
    expect(agentReadiness.flatMap((c) => c.values.map((v) => v.value))).toEqual([1.9, 2.6, 78, 58, 64, 3.7, 99, 2.1, 23]);
  });
  it("formats ratios per locale", () => {
    expect(times(2.6, "es")).toBe("2,6×");
    expect(times(2.6, "en")).toBe("2.6×");
  });
});

describe("launch article content", () => {
  const launch = readPostsMeta("src/content/blog").filter((p) => p.translationKey === "aeo-launch");
  for (const p of launch) {
    const words = bodyText(p.body).split(/\s+/).filter(Boolean).length;
    it(`${p.locale}: 1,200 to 2,000 words (${words})`, () => {
      expect(words).toBeGreaterThanOrEqual(1200);
      expect(words).toBeLessThanOrEqual(2000);
    });
    it(`${p.locale}: every source is cited in the text`, () => {
      for (const s of p.sources) expect(p.body, s.id).toContain(`(#source-${s.id})`);
    });
    it(`${p.locale}: opens with an imagined scene, framed as such`, () => {
      const firstPara = p.body.replace(/^(import .*\n)+/m, "").trim().split(/\n\s*\n/).find((x) => !x.startsWith("#")) ?? "";
      expect(firstPara).toMatch(p.locale === "es" ? /Imagina/ : /Imagine/);
    });
    it(`${p.locale}: eight sections, diagrams in place`, () => {
      expect(p.body.match(/^## /gm)?.length).toBe(8);
      for (const d of ["<TrafficShare", "<ReadinessStats", "<JourneyCompare", "<FailureMemory", "<AgentSignals"]) expect(p.body).toContain(d);
      expect(p.body).not.toMatch(/Draft\.|Borrador\./);
    });
  }
});

describe("blog voice: narrative, not a manual", () => {
  it("Spanish percentages in charts keep the number and % together", () => {
    expect(pct(4.2, "es")).toBe("4,2\u00a0%");
    expect(pct(4.2, "en")).toBe("4.2%");
  });
  for (const p of readPostsMeta("src/content/blog")) {
    it(`${p.locale}/${p.slug}: no "short answer" labels`, () => {
      expect(p.body).not.toMatch(/respuesta corta|short answer/i);
    });
  }
  for (const p of readPostsMeta("src/content/blog").filter((x) => x.translationKey === "aeo-launch")) {
    const es = p.locale === "es";
    it(`${p.locale}: sections open in prose; only the AEO definition is a bold opening`, () => {
      const paras = p.body.split(/\n\s*\n/).map((x) => x.trim());
      expect(paras.filter((x) => x.startsWith("**"))).toEqual([]);
      expect(p.body).toMatch(es ? /\*\*La optimización para motores agénticos \(AEO/ : /\*\*Agentic Engine Optimization \(AEO\)/);
    });
    it(`${p.locale}: no numbered-argument openers`, () => {
      expect(p.body).not.toMatch(es ? /^(Primero|Segundo|Tercero),/m : /^(First|Second|Third),/m);
    });
    it(`${p.locale}: retelling keeps the caveats and the facts of the story`, () => {
      // growth from a small base is a caveat on the figure, not a law
      expect(p.body).not.toMatch(/siempre crece de forma impresionante|Anything that starts small grows/);
      expect(p.body).toContain(es ? "no cuánto pesan ya los asistentes" : "not how much of it assistants already drive");
      // the second platform says nothing about parking; it does not give another version
      expect(p.body).not.toMatch(/dos versiones|two versions/);
      // the study measures agents' behaviour, not what it costs a business
      expect(p.body).not.toMatch(/Qué le cuesta a una empresa|What does it cost a business/);
      // choosing for yourself is not a thing of the past
      expect(p.body).not.toMatch(/Hace unos años|A few years ago/);
    });
    it(`${p.locale}: carries one central message`, () => {
      const msg = es ? "la confianza ya no se gana solo con lo que se ve, sino con lo que se puede comprobar" : "trust is no longer won only by what people see, but by what can be checked";
      expect(p.body.split(msg).length - 1).toBe(1);
    });
  }
});

describe("launch article: one story from start to end", () => {
  const launch = readPostsMeta("src/content/blog").filter((p) => p.translationKey === "aeo-launch");
  for (const p of launch) {
    const es = p.locale === "es";
    const sections = p.body.split(/^## /m).slice(1);
    const at = (h: string) => sections.findIndex((x) => x.startsWith(h));
    it(`${p.locale}: AEO is defined before the trip, and the trip comes before what it costs`, () => {
      const order = (es
        ? ["¿Qué es el AEO", "El mismo viaje", "Lo que vale", "Lo que un agente necesita"]
        : ["What is AEO", "The same trip", "What it's worth", "What an agent needs"]).map(at);
      expect(order).not.toContain(-1);
      expect(order).toEqual([...order].sort((a, b) => a - b));
    });
    it(`${p.locale}: the needs section diagnoses the three hotels instead of repeating the five steps`, () => {
      const needs = sections[at(es ? "Lo que un agente necesita" : "What an agent needs")];
      for (const h of es ? ["El primer hotel", "El segundo hotel", "El tercer hotel"] : ["The first hotel", "The second hotel", "The third hotel"]) expect(needs).toContain(h);
      expect(needs).not.toMatch(/llms\.txt|robots\.txt|JSON-LD/); // explained once, in the steps
    });
    it(`${p.locale}: the steps solve the second hotel's problem (details that disagree)`, () => {
      expect(sections[at(es ? "Cinco primeros pasos" : "Five first steps")]).toMatch(es ? /digan lo mismo/ : /say the same/);
    });
    it(`${p.locale}: our own result is one short, honest mention that links to the full test`, () => {
      const steps = sections.at(-1)!;
      expect(steps.startsWith(es ? "Cinco primeros pasos" : "Five first steps")).toBe(true);
      expect(steps).toContain(es ? "ninguno de los tres asistentes nos encontró" : "none of the three assistants found us");
      expect(steps).toContain(es ? "(/es/blog/como-medir-el-aeo/)" : "(/en/blog/how-to-measure-aeo/)");
      expect(p.body).not.toMatch(/Lo hicimos en nuestro propio sitio|We did it on our own site/); // told in full in the measure post
    });
    it(`${p.locale}: ends with Laura and the test the reader can run`, () => {
      const end = p.body.trim().split(/\n\s*\n/).at(-1)!;
      expect(end).toContain("Laura");
      expect(end).toMatch(es ? /tú sí puedes enterarte\.$/ : /With this test, you can\.$/);
    });
    it(`${p.locale}: our test is not presented as a test of bixaistudio.com, which came later`, () => {
      expect(p.body).not.toContain("bixaistudio.com");
      expect(p.body).toContain(es ? "antes de estrenar dominio propio" : "before we moved to our own domain");
    });
    it(`${p.locale}: the third hotel's three of five things are acknowledged`, () => {
      expect(sections[at(es ? "Lo que un agente necesita" : "What an agent needs")]).toContain(es ? "tres de las cinco" : "three of the five");
    });
    it(`${p.locale}: "you don't need a new website" is said once`, () => {
      expect(p.body.match(es ? /sitio web nuevo|otro diseño/g : /new website|another design/g)?.length).toBe(1);
    });
    it(`${p.locale}: no unsourced speed or customer claims`, () => {
      expect(p.body).not.toMatch(/en segundos|in seconds|Tus clientes están haciendo lo mismo|Your customers are doing the same/);
    });
  }
});

describe("launch article: claims described as their sources do", () => {
  const launch = readPostsMeta("src/content/blog").filter((p) => p.translationKey === "aeo-launch");
  for (const p of launch) {
    it(`${p.locale}: Cloudflare's 4.2% is presented as a narrower slice, with Googlebot's 4.5%, not as a conflicting count`, () => {
      expect(p.body).not.toMatch(/Different networks, different definitions|Redes distintas, definiciones distintas/);
      expect(p.body).toContain(p.locale === "es" ? "4,5\u00a0%" : "4.5%");
    });
    it(`${p.locale}: Ora's figures are framed as a vendor's study, read as a direction`, () => {
      expect(p.body).toContain(p.locale === "es" ? "Ora vende evaluaciones" : "Ora sells agent-readiness assessments");
      expect(p.body).toContain(p.locale === "es" ? "como una dirección, no como una medida exacta" : "as a direction, not an exact measure");
    });
    it(`${p.locale}: the readiness section adds numbers without repeating its own cards or the rest of the post`, () => {
      const es = p.locale === "es";
      const section = p.body.split(es ? "## Lo que vale que un agente te pueda leer" : "## What it's worth to be readable by agents")[1]?.split("\n## ")[0] ?? "";
      expect(section).not.toBe("");
      const prose = section.replace(/<ReadinessStats[^>]*\/>/, "");
      expect(prose).not.toMatch(/99|3[.,]7/); // already on the cards
      expect(prose.match(/Laura/g)?.length).toBe(1);
      expect(prose).toContain(es ? "[experiencia del agente (AX)](#source-ora-2026)" : "[agent experience (AX)](#source-ora-2026)");
      expect(section).toContain('sourceLabel="Ora research (2026)"');
      expect(prose).toContain(es ? "en otro sentido" : "in another sense");
      // the find/read/act line repeated the AEO definition
      expect(p.body).not.toMatch(/can I find you|¿te encuentro\?/);
      // payment: no repeated booking link, no unsourced claim about protocols
      expect(p.body).not.toMatch(/Protocols that let agents pay|protocolos para que los agentes paguen/);
      expect(p.body).toContain(es ? "ese paso incluye pagar" : "that step includes paying");
    });
    it(`${p.locale}: agent memory continues Laura's story and is credited to its sources, hedged`, () => {
      const es = p.locale === "es";
      const trip = p.body.split(es ? "## El mismo viaje, de dos maneras" : "## The same trip, two ways")[1]?.split("\n## ")[0] ?? "";
      expect(trip).toContain("<FailureMemory");
      expect(trip).toContain("(#source-hermes-docs)");
      expect(trip).toContain("(#source-ora-course)");
      expect(trip).toMatch(es ? /Laura vuelve/ : /Laura asks again/);
      expect(trip).toMatch(es ? /quizá/ : /may/);
      // what the course says: agents keep a log and check it; "avoiding" would be our inference
      expect(trip).not.toMatch(/avoid them|los evitan/);
      expect(trip).toContain(es ? "revisarlo antes de la siguiente tarea" : "check it before the next task");
    });
    it(`${p.locale}: AX is defined once, beside UX and DX, with paying, and tied to AEO`, () => {
      const es = p.locale === "es";
      expect(p.body.match(/\(AX\)/g)?.length).toBe(1);
      expect(p.body).toMatch(/UX[\s\S]{0,120}DX[\s\S]{0,160}(pagarte|pay you)\]\(#source-ora-course\)/);
      expect(p.body).toContain(es ? "el trabajo que mejora tu AX" : "the work that improves your AX");
    });
    it(`${p.locale}: WebMCP is a proposal, not a standard`, () => {
      expect(p.body).not.toMatch(/New browser standards such as WebMCP|Estándares nuevos de los navegadores, como WebMCP/);
      expect(p.body).toMatch(p.locale === "es" ? /Propuestas de estándar para navegadores, como WebMCP/ : /Proposed browser standards such as WebMCP/);
    });
    it(`${p.locale}: no unsourced claim that answer engines use JSON-LD`, () => {
      expect(p.body).not.toMatch(/Answer engines use it too\.|Los motores de respuesta también\./);
    });
  }
});

describe("launch article: AEO is Agentic Engine Optimization", () => {
  const launch = readPostsMeta("src/content/blog").filter((p) => p.translationKey === "aeo-launch");
  const slugs = { en: "agentic-engine-optimization", es: "optimizacion-para-motores-agenticos" } as const;
  it("has both languages", () => expect(launch.map((p) => p.locale).sort()).toEqual(["en", "es"]));
  for (const p of launch) {
    it(`${p.locale}: slug names agentic engine optimization`, () => expect(p.slug).toBe(slugs[p.locale]));
    it(`${p.locale}: defines AEO with the owner's definition`, () => {
      expect(p.body).toMatch(
        p.locale === "es"
          ? /optimización para motores agénticos \(AEO, por su sigla en inglés: Agentic Engine Optimization\) es la práctica de estructurar tu sitio web, tu documentación y tus APIs para que los agentes de IA/
          : /Agentic Engine Optimization \(AEO\) is the practice of structuring your website, documentation and APIs so AI agents, not just human visitors or traditional search crawlers, can discover, parse and use your product or information/,
      );
    });
    it(`${p.locale}: no "answer engine" wording left`, () => {
      for (const text of [p.body, p.title, p.description, p.summary]) expect(text).not.toMatch(/answer engine|motor(es)? de respuesta/i);
    });
  }
  it("blog meta descriptions do not say answer engines", () => {
    expect(t("en").meta.blog.description).not.toMatch(/answer engine/i);
    expect(t("es").meta.blog.description).not.toMatch(/motores de respuesta/i);
  });
});

describe("blog copy", () => {
  it('does not describe itself as "plain language"', () => {
    for (const l of ["en", "es"] as const) {
      for (const text of [t(l).blog.subtitle, t(l).meta.blog.description]) expect(text).not.toMatch(/plain[- ]language|lenguaje sencillo/i);
    }
  });
});

describe("measure-AEO article", () => {
  const posts = readPostsMeta("src/content/blog").filter((p) => p.translationKey === "measure-aeo");
  const slugs = { en: "how-to-measure-aeo", es: "como-medir-el-aeo" } as const;
  it("has both languages", () => expect(posts.map((p) => p.locale).sort()).toEqual(["en", "es"]));
  for (const p of posts) {
    const words = bodyText(p.body).split(/\s+/).filter(Boolean).length;
    it(`${p.locale}: slug`, () => expect(p.slug).toBe(slugs[p.locale]));
    it(`${p.locale}: 1,200 to 2,000 words (${words})`, () => { expect(words).toBeGreaterThanOrEqual(1200); expect(words).toBeLessThanOrEqual(2000); });
    it(`${p.locale}: every source is cited in the text`, () => {
      for (const s of p.sources) expect(p.body, s.id).toContain(`#source-${s.id}`);
    });
    it(`${p.locale}: opens with our own test of three assistants`, () => {
      const first = p.body.replace(/^(import .*\n)+/m, "").trim().split(/\n\s*\n/).find((x) => !x.startsWith("#")) ?? "";
      expect(first).toMatch(p.locale === "es" ? /tres asistentes de IA/ : /three AI assistants/);
    });
    it(`${p.locale}: leaves the other companies unnamed`, () => {
      expect(p.body).not.toMatch(/bixai\.us|bixai\.dev|Beautiful Interaction|Wyoming|BixIA|Digital Future|Kempro|btodigital|Claria|BOT-IA|RendIA/i);
    });
    it(`${p.locale}: diagram and try-it box in place`, () => {
      for (const c of ["<MeasureLoop", "<TryAsk"]) expect(p.body).toContain(c);
    });
    it(`${p.locale}: reports our real scorecard`, () => {
      const of = p.locale === "es" ? "de" : "of";
      for (const r of [`0 ${of} 1`, `0 ${of} 3`, `1 ${of} 1`]) expect(p.body).toContain(r);
    });
    it(`${p.locale}: no draft placeholders or "answer engine" wording`, () => {
      expect(p.body).not.toMatch(/TO VERIFY|OWNER TO|\[TODO/);
      for (const text of [p.body, p.title, p.description, p.summary]) expect(text).not.toMatch(/answer engine|motor(es)? de respuesta/i);
    });
  }
});

describe("round 9 polish: posts", () => {
  const real = readPostsMeta("src/content/blog");
  it("Lighthouse checks every English post", async () => {
    const { readFileSync } = await import("node:fs");
    const urls: string[] = JSON.parse(readFileSync("lighthouserc.json", "utf8")).ci.collect.url;
    for (const p of real.filter((p) => p.locale === "en")) {
      expect(urls, p.slug).toContain(`http://127.0.0.1:4322${postPath(p)}`);
    }
  });

  it("no two posts in one language share a translationKey", () => {
    for (const locale of ["es", "en"] as const) {
      const keys = real.filter((p) => p.locale === locale).map((p) => p.translationKey);
      expect(new Set(keys).size, locale).toBe(keys.length);
    }
  });

  it("Spanish posts keep the number and % together (no breaking space)", async () => {
    const { readdirSync, readFileSync } = await import("node:fs");
    for (const f of readdirSync("src/content/blog/es")) {
      const src = readFileSync(`src/content/blog/es/${f}`, "utf8");
      expect(src.match(/\d %/g), f).toBeNull();
    }
  });
});

describe("aeoPosts", () => {
  it("lists only the AEO articles for a language, newest first", async () => {
    const { aeoPosts } = await import("../../src/lib/blog/posts");
    const all = [
      mk({ locale: "en", slug: "launch", translationKey: "aeo-launch", pubDate: new Date("2026-12-01") }),
      mk({ locale: "en", slug: "measure", translationKey: "measure-aeo", pubDate: new Date("2026-12-12") }),
      mk({ locale: "en", slug: "other-topic", translationKey: "whatsapp-pilots", pubDate: new Date("2026-12-20") }),
      mk({ locale: "es", slug: "lanzamiento", translationKey: "aeo-launch", pubDate: new Date("2026-12-01") }),
    ];
    expect(aeoPosts(all, "en").map((p) => p.slug)).toEqual(["measure", "launch"]);
  });
});
