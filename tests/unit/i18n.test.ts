import { describe, expect, it } from "vitest";
import { alternates, localePath, routes, t } from "../../src/i18n";
import { es } from "../../src/i18n/es";
import { en } from "../../src/i18n/en";

function flatten(v: unknown, prefix = ""): [string, unknown][] {
  if (typeof v === "string") return [[prefix, v]];
  if (Array.isArray(v)) return v.flatMap((x, i) => flatten(x, `${prefix}[${i}]`));
  if (v && typeof v === "object")
    return Object.entries(v).flatMap(([k, x]) => flatten(x, prefix ? `${prefix}.${k}` : k));
  return [[prefix, v]];
}

describe("routes", () => {
  it("builds locale paths", () => {
    expect(localePath("cases", "en")).toBe("/en/use-cases/");
    expect(localePath("home", "es")).toBe("/es/");
    expect(localePath("case-maver", "es")).toBe("/es/casos-de-uso/maver/");
    expect(localePath("conversaiq", "en")).toBe("/en/products/conversaiq/");
  });
  it("has every route in both locales", () => {
    for (const r of Object.values(routes)) expect(Object.keys(r).sort()).toEqual(["en", "es"]);
  });
  it("builds absolute hreflang alternates", () => {
    expect(alternates("about")).toEqual([
      { locale: "es", href: "https://bixaistudio.com/es/nosotros/" },
      { locale: "en", href: "https://bixaistudio.com/en/about/" },
    ]);
  });
});

describe("dictionaries", () => {
  it("t returns the right dictionary", () => {
    expect(t("es")).toBe(es);
    expect(t("en")).toBe(en);
  });
  it("have identical key sets", () => {
    const keys = (d: unknown) => flatten(d).map(([k]) => k).sort();
    expect(keys(en)).toEqual(keys(es));
  });
  it("have no empty or non-string values", () => {
    for (const d of [es, en])
      for (const [k, v] of flatten(d)) {
        expect(typeof v, k).toBe("string");
        expect((v as string).trim().length, k).toBeGreaterThan(0);
      }
  });
  it("contain no forbidden content", () => {
    const forbidden = [/wound|herida/i, /10[–-]12/, /15%/, /30%/, /80%/, /0\.09/];
    for (const d of [es, en])
      for (const [k, v] of flatten(d))
        for (const re of forbidden) expect(re.test(v as string), `${k} matches ${re}`).toBe(false);
  });
  it("carries over the four team members", () => {
    expect(en.about.team.map((m) => m.initials)).toEqual(["ET", "EP", "AG", "PS"]);
    expect(es.about.team.map((m) => m.name)).toEqual(en.about.team.map((m) => m.name));
  });
  it("uses the exact primary CTA labels", () => {
    expect(en.cta.primary).toBe("Book a call");
    expect(es.cta.primary).toBe("Agenda una llamada");
  });
  it("labels ConversaIQ mockups as illustrative", () => {
    expect(en.conversaiq.illustrative).toBe("Illustrative");
    expect(es.conversaiq.illustrative).toBe("Ilustrativo");
    expect(en.conversaiq.mockupsNote).toMatch(/^Illustrative/);
    expect(es.conversaiq.mockupsNote).toMatch(/^Ilustrativo/);
    expect(en.home.product.illustrative).toBe("Illustrative");
    expect(es.home.product.illustrative).toBe("Ilustrativo");
  });
  it("has required list lengths in both locales", () => {
    for (const d of [es, en]) {
      expect(d.flow.steps).toHaveLength(5);
      expect(d.solutions.pillars).toHaveLength(9);
      expect(d.about.team).toHaveLength(4);
      expect(d.home.faq.items.length).toBeGreaterThanOrEqual(4);
      expect(d.offers.steps.map((s) => s.key)).toEqual(["assess", "pilot", "build"]);
      expect(d.offers.steps.map((s) => "credit" in s)).toEqual([true, true, false]); // only assess and pilot fees are credited forward
      // credits are conditional: the intro must say so and must not promise "never pay twice"
      expect(d.offers.intro).toMatch(/3/);
      expect(d.offers.intro).not.toMatch(/never|nunca/i);
      // WhatsApp fees: no unverified billing claims (Meta pricing changes; often billed through a provider)
      const fees = d.whatsappPage.faq.items[0].a;
      expect(fees).not.toMatch(/directly to your business account|directamente a la cuenta/i);
      expect(fees).toMatch(/provider|proveedor/i);
      expect(JSON.stringify(d.offers)).not.toMatch(/\$|COP\s?\d|USD\s?\d/); // no prices on the ladder
      expect(d.home.hero.subtitle.length).toBeLessThanOrEqual(170);
      expect(d.assessment.get).toHaveLength(6);
      expect(d.assessment.timeline.steps).toHaveLength(3);
      expect(Object.keys(d.assessment.calculator.fields)).toEqual(Object.keys(es.assessment.calculator.fields));
      expect(Object.keys(d.assessment.calculator.fields)).toHaveLength(7);
      for (const k of ["headline", "run", "year3"] as const) expect(d.assessment.calculator.breakEven[k]).toContain("{share}");
      expect(d.assessment.calculator.costPerContact).toContain("{amount}");
      expect(d.assessment.method.inputsTemplate).toContain("{review}");
      for (const k of ["maver", "passport", "convatec"] as const) expect(d.assessment.cases.items[k].measured).toHaveLength(3);
      expect(d.conversaiq.features).toHaveLength(6);
      // case `stack` may be empty (Convatec): the UI must hide an empty stack
      expect(Array.isArray(d.cases.convatec.stack)).toBe(true);
    }
  });
  it("covers every route key in meta", () => {
    for (const k of Object.keys(routes))
      for (const d of [es, en]) expect(d.meta[k as keyof typeof routes].title.length).toBeGreaterThan(0);
  });
});

describe("company location in copy", () => {
  it("the About intro names Bogotá in both languages", async () => {
    const { en, es } = await import("../../src/i18n");
    expect(en.about.intro).toContain("Bogotá");
    expect(es.about.intro).toContain("Bogotá");
  });
});

describe("round 9 polish: copy", () => {
  it("contact has no unused whatsappTitle key", () => {
    expect("whatsappTitle" in en.contact).toBe(false);
    expect("whatsappTitle" in es.contact).toBe(false);
  });
  it("English WhatsApp button says Message us on WhatsApp", () => {
    expect(en.cta.whatsapp).toBe("Message us on WhatsApp");
  });
  it("the FX note uses the {fx} placeholder, not a literal rate", () => {
    for (const d of [en, es]) {
      expect(d.assessment.calculator.currencyNote).toContain("{fx}");
      expect(d.assessment.calculator.currencyNote).not.toMatch(/3[.,]300/);
    }
  });
  it("the worked example calls it resolved, like the calculator", () => {
    expect(en.assessment.method.rows.yield).toMatch(/resolved/);
    expect(es.assessment.method.rows.yield).toMatch(/resuelt/);
  });
});

describe("five steps, one team", () => {
  const flow = {
    en: { title: "Five steps, one team", names: ["Enterprise architecture", "Data strategy and governance", "AI Strategy, Governance & Maturity", "AI solutions and products", "Adoption and operations"], optional: /not every company has to take them all/ },
    es: { title: "Cinco pasos, un solo equipo", names: ["Arquitectura empresarial", "Estrategia y gobernanza de datos", "Estrategia, gobernanza y madurez de IA", "Soluciones y productos de IA", "Adopción y operación"], optional: /no todas las empresas tienen que recorrerlos todos/ },
  };
  for (const [locale, d] of [["en", en], ["es", es]] as const) {
    it(`${locale}: architecture, data, AI strategy, solutions, adoption, in that order`, () => {
      expect(d.flow.title).toBe(flow[locale].title);
      expect(d.flow.steps.map((s) => s.id)).toEqual(["enterprise-architecture", "data-governance", "governance-maturity", "ai-solutions", "adoption-operations"]);
      expect(d.flow.steps.map((s) => s.name)).toEqual(flow[locale].names);
      for (const s of d.flow.steps) expect(s.body.length).toBeGreaterThan(20);
    });
    it(`${locale}: the flow is not presented as mandatory`, () => {
      expect(d.flow.intro).toMatch(flow[locale].optional);
    });
    it(`${locale}: every service belongs to exactly one step, in the same order`, () => {
      expect(d.flow.steps.map((s) => s.services.length)).toEqual([1, 1, 1, 4, 2]);
      expect(d.flow.steps[4].services).toEqual(["adoption-training", "data-mlops"]);
      expect(d.flow.steps.flatMap((s) => s.services)).toEqual(d.solutions.pillars.map((p) => p.id));
      expect(d.solutions.pillars.map((p) => p.id)).toEqual(["enterprise-architecture", "data-governance", "ai-governance-maturity", "ai-agents", "multi-agent", "machine-learning", "aeo", "adoption-training", "data-mlops"]);
    });
    it(`${locale}: no two-pillar wording left, and Open Finance stays out of the flow and services`, () => {
      expect(JSON.stringify(d)).not.toMatch(/two pillars|dos pilares/i);
      expect(JSON.stringify([d.flow, d.solutions, d.home, d.meta])).not.toMatch(/open finance/i);
    });
    it(`${locale}: the intro starts from a business goal`, () => {
      expect(d.flow.intro).toMatch(/^It all starts with a business goal\.|^Todo parte de un objetivo de negocio\./);
    });
    it(`${locale}: adoption promises training by role and measures use`, () => {
      const p = d.solutions.pillars.find((x) => x.id === "adoption-training")!;
      expect(p.title).toMatch(/^(Adoption and training|Adopción y capacitación)$/);
      expect(p.how).toMatch(/in person or online.*After launch we stay with you|presenciales o en línea.*Después del lanzamiento seguimos contigo/);
      expect(p.deliverables).toHaveLength(4);
      expect(p.deliverables[0]).toMatch(/^(Training by role|Capacitación por rol)$/);
      expect(p.deliverables[3]).toMatch(/^(Tracking of use and results|Medición de uso y resultados)$/);
    });
    it(`${locale}: no answer-engine wording`, () => {
      expect(JSON.stringify(d)).not.toMatch(/answer engine|motor(es)? de respuesta/i);
    });
  }
  it("governance route", () => {
    expect(localePath("governance", "es")).toBe("/es/gobernanza-ia/");
    expect(localePath("governance", "en")).toBe("/en/ai-governance/");
  });
  it("hero and home titles", () => {
    expect(en.home.hero.title).toBe("AI that pays back, governed from day one.");
    expect(es.home.hero.title).toBe("IA que se paga, gobernada desde el primer día.");
    expect(en.meta.home.title).toBe("BixAI Studio | AI solutions and AI strategy, governance & maturity");
    expect(es.meta.home.title).toBe("BixAI Studio | Soluciones de IA y estrategia, gobernanza y madurez de IA");
  });
});

describe("governance page claims", () => {
  it("describes the assessment as the usual first step, not as what most clients do", () => {
    expect(en.governance.startBody).not.toMatch(/most clients/i);
    expect(es.governance.startBody).not.toMatch(/la mayoría de los clientes/i);
    expect(en.governance.startBody).toMatch(/usual first step/);
    expect(es.governance.startBody).toMatch(/primer paso habitual/);
  });
});

describe("Spanish copy: consistent terms", () => {
  const text = JSON.stringify(es);
  it("uses gobernanza, not gobierno, for AI governance", () => {
    expect(text).not.toMatch(/[Gg]obierno/);
  });
  it("people are accountable, not systems: no 'rendir cuentas' wording", () => {
    expect(text).not.toMatch(/rind[ea]n? cuentas/);
  });
  it("AEO copy does not repeat 'datos'", () => {
    expect(text).not.toMatch(/datos claros, datos estructurados|tus datos clave/);
  });
  it("agent-visibility review is 'para agentes', as in the blog", () => {
    expect(text).not.toMatch(/visibilidad ante agentes/);
    expect(text).toMatch(/visibilidad para agentes/);
  });
});

describe("pillar renamed to strategy, governance & maturity", () => {
  it("old pillar name is gone", () => {
    expect(JSON.stringify(en)).not.toMatch(/AI Governance & Maturity/);
    expect(JSON.stringify(es)).not.toMatch(/Gobernanza y madurez de IA/);
  });
  it("CAIO role matches the pillar", () => {
    expect(en.about.team[0].role).toBe("Chief AI Officer (CAIO) · AI Strategy, Governance & Maturity");
    expect(es.about.team[0].role).toBe("Chief AI Officer (CAIO) · Estrategia, gobernanza y madurez de IA");
  });
  it("governance page lists strategy first", () => {
    expect(en.governance.what[0].title).toBe("AI strategy and roadmap");
    expect(es.governance.what[0].title).toBe("Estrategia de IA y hoja de ruta");
    expect(en.governance.what).toHaveLength(3);
  });
});

describe("design phase 2 copy", () => {
  it("hero subtitle names maturity again", () => {
    expect(es.home.hero.subtitle).toMatch(/madurez/);
    expect(en.home.hero.subtitle).toMatch(/matur/);
  });
  it("Spanish measures line reads naturally", () => {
    expect(es.home.hero.measures).toMatch(/^Medimos lo que le importa al área financiera/);
  });
  it("About title does not repeat the footer tagline", () => {
    const norm = (s: string) => s.toLowerCase().replace(/[^a-záéíóúñ ]/g, "").trim();
    expect(norm(es.about.heading)).not.toBe(norm(es.footer.tagline));
    expect(norm(en.about.heading)).not.toBe(norm(en.footer.tagline));
  });
});

describe("pages for the first two steps: copy", () => {
  it("routes", () => {
    expect(localePath("architecture", "es")).toBe("/es/arquitectura-empresarial/");
    expect(localePath("architecture", "en")).toBe("/en/enterprise-architecture/");
    expect(localePath("data", "es")).toBe("/es/gobernanza-datos/");
    expect(localePath("data", "en")).toBe("/en/data-governance/");
  });
  it("examples are labelled as illustrative and never claim a client", () => {
    for (const [d, label, open, client] of [[es, /^Ejemplo ilustrativo: /, /^Imagina /, /nuestro cliente|un cliente nuestro/i], [en, /^Illustrative example: /, /^Picture /, /our client|a client of ours/i]] as const)
      for (const p of [d.stepPages.architecture, d.stepPages.data]) {
        expect(p.example.title).toMatch(label);
        expect(p.example.body[0]).toMatch(open);
        expect(p.example.body).toHaveLength(3);
        expect(JSON.stringify(p)).not.toMatch(client);
      }
  });
});

describe("public cases say no more than their source", () => {
  it("Unity named two causes, and the customer's data was only part of one", () => {
    expect(es.stepPages.data.facts[0].body).toMatch(/dos problemas.*falla de la plataforma.*en parte por datos defectuosos/);
    expect(en.stepPages.data.facts[0].body).toMatch(/two problems.*platform fault.*in part because of bad data/);
  });
  it("TSB was fined for how it ran the migration, by more than one regulator", () => {
    expect(es.stepPages.architecture.facts[0].body).toMatch(/Los reguladores lo multaron con 48,65 millones de libras por no organizar ni controlar/);
    expect(en.stepPages.architecture.facts[0].body).toMatch(/Regulators fined it £48\.65 million for failing to organize and control/);
  });
});

describe("one story: assess first, then build and run", () => {
  it("the home description does not stop at building", () => {
    expect(es.meta.home.description).toContain("construimos y operamos las soluciones");
    expect(en.meta.home.description).toContain("build and run the AI solutions");
  });
  it("the first-project answer starts after the assessment", () => {
    expect(es.home.faq.items.map((i) => i.a)).toContain("Después del diagnóstico, construimos un prototipo sobre datos reales. El plazo depende de la integración y de la calidad de los datos.");
    expect(en.home.faq.items.map((i) => i.a)).toContain("After the assessment, we build a prototype on real data. The timeline depends on integration and data quality.");
  });
});

describe("closing call to action", () => {
  it("fits every step, not only automation", () => {
    expect(es.home.ctaBand.body).toBe("Agenda una llamada y cuéntanos qué quieres resolver.");
    expect(en.home.ctaBand.body).toBe("Book a call and tell us what you want to solve.");
  });
});

describe("four-step flow: search text and assessment extra", () => {
  it("home description and About intro cover architecture, data, AI governance and solutions", () => {
    for (const s of [es.meta.home.description, es.about.intro]) for (const w of [/arquitectura/, /datos/, /gobernanza de (tu|su) IA/, /soluciones/]) expect(s).toMatch(w);
    for (const s of [en.meta.home.description, en.about.intro]) for (const w of [/architecture/, /data/, /AI strategy and governance/, /solutions/]) expect(s).toMatch(w);
  });
  it("the Services description names every step, in both languages, and says where to start", () => {
    for (const w of ["Arquitectura empresarial", "gobernanza de datos", "madurez de IA", "soluciones de IA", "adopción y operación", "empieza en el paso que necesites"]) expect(es.meta.solutions.description).toContain(w);
    for (const w of ["Enterprise architecture", "data governance", "AI strategy, governance & maturity", "AI solutions", "adoption and operations", "start at the step you need"]) expect(en.meta.solutions.description).toContain(w);
  });
  it("the optional visibility review is explained below what you get, not squeezed into the quote note", () => {
    expect(es.assessment.hero.note).toBe("Alcance fijo. Cotización bajo solicitud.");
    expect(en.assessment.hero.note).toBe("Fixed scope. Quote on request.");
    expect(es.assessment.getExtra).toMatch(/asistentes de IA encuentran tu empresa/);
    expect(en.assessment.getExtra).toMatch(/AI assistants find your company/);
  });
});

describe("data and architecture on the AI pillar page", () => {
  const cases = [
    { d: es, title: "Sobre qué se apoya tu IA", cards: ["Gobernanza de datos", "Arquitectura empresarial"], quality: /calidad/i, ai: /^Marco de gobernanza de IA:/ },
    { d: en, title: "What your AI stands on", cards: ["Data governance", "Enterprise architecture"], quality: /quality/i, ai: /^AI governance framework:/ },
  ] as const;
  for (const c of cases) {
    it(`${c.title}: two cards of their own, after the three services`, () => {
      expect(c.d.governance.foundationsTitle).toBe(c.title);
      expect(c.d.governance.foundations.map((f) => f.title)).toEqual([...c.cards]);
      expect(c.d.governance.foundations[1].body).toContain("TOGAF");
      expect(c.d.governance.what).toHaveLength(3);
      expect(c.d.governance.what[1].body).not.toMatch(c.quality);
    });
    it(`${c.title}: the search description names both`, () => {
      for (const name of c.cards) expect(c.d.meta.governance.description.toLowerCase()).toContain(name.toLowerCase());
    });
    it(`${c.title}: AI deliverables cover AI only; data and architecture have their own services`, () => {
      const by = (id: string) => c.d.solutions.pillars.find((p) => p.id === id)!;
      const ai = by("ai-governance-maturity").deliverables;
      expect(ai.filter((x) => c.ai.test(x))).toHaveLength(1);
      expect(ai.join(" ")).not.toMatch(/\bdatos\b|\bdata\b|arquitectura|architecture/i);
      expect(by("enterprise-architecture").deliverables).toHaveLength(4);
      expect(by("enterprise-architecture").how).toContain("TOGAF");
      expect(by("data-governance").deliverables).toHaveLength(4);
    });
  }
  it("the next step after the assessment includes data and architecture", () => {
    expect(es.governance.startBody).toContain("ampliamos a un trabajo completo de gobernanza, madurez, datos o arquitectura si lo necesitas.");
    expect(en.governance.startBody).toContain("we extend into a full engagement on governance, maturity, data or architecture if you need it.");
  });
  it("English intro can't be read as nobody owning the systems", () => {
    expect(en.governance.foundationsLead).toContain("when nobody owns the data or when the systems don't talk to each other");
  });
});
