import { afterEach, describe, expect, it, vi } from "vitest";
import { ROI_PRESETS, breakEven, costPerContact, minShareLabel } from "../../../src/content/roiExample";
import { en, es, localePath, site } from "../../../src/i18n";
import { toolData } from "../../../src/lib/agent/toolData";
import { breakEvenTool, contactTool, offersTool, readOffers, registerAgentTools, type OffersData } from "../../../src/scripts/webmcp";

const FORBIDDEN = ["10–12", "10-12", "15%", "30%", "80%", "$0.09", "0.09"];
const offersOf = (d: typeof en | typeof es): OffersData => toolData(d === es ? "es" : "en");
/** Paths of every number in a value that is NaN or ±Infinity (JSON.stringify would hide them as null). */
function nonFinite(v: unknown, path = "$"): string[] {
  if (typeof v === "number") return Number.isFinite(v) ? [] : [path];
  if (v && typeof v === "object") return Object.entries(v).flatMap(([k, x]) => nonFinite(x, `${path}.${k}`));
  return [];
}
const run = async (tool: { execute: (i: object) => unknown }, input: object) => JSON.parse(JSON.stringify(await tool.execute(input)));

afterEach(() => {
  delete (window as any).toolManager;
  delete (document as any).modelContext;
  delete (navigator as any).modelContext;
  document.body.innerHTML = "";
});

describe("calculate_whatsapp_break_even", () => {
  it.each([
    ["small", "cop"],
    ["small", "usd"],
    ["medium", "cop"],
    ["medium", "usd"],
  ] as const)("matches the calculator for %s %s", async (size, cur) => {
    const preset = ROI_PRESETS[size][cur];
    const be = breakEven(preset)!;
    const out = await run(breakEvenTool("en"), preset);
    expect(out.breakEven).toEqual({
      year1Percent: minShareLabel(be.year1Share),
      runningCostsPercent: minShareLabel(be.runCostShare),
      threeYearPercent: minShareLabel(be.year3Share),
    });
    expect(out.costPerContact).toBeCloseTo(costPerContact(preset), 6);
    expect(out.scenarios).toHaveLength(3);
    expect(out.note).toMatch(/Illustrative/);
  });

  it("answers in Spanish on Spanish pages", async () => {
    const out = await run(breakEvenTool("es"), ROI_PRESETS.small.cop);
    expect(out.note).toMatch(/ilustrativ/i);
  });

  it.each([
    ["zero contacts", { ...ROI_PRESETS.small.cop, tasksPerMonth: 0 }],
    ["negative value", { ...ROI_PRESETS.small.cop, projectCost: -5 }],
    ["string value", { ...ROI_PRESETS.small.cop, minutesPerTask: "eight" }],
    ["missing field", (({ ratePerHour, ...rest }) => rest)(ROI_PRESETS.small.cop)],
    ["infinite value", { ...ROI_PRESETS.small.cop, ratePerHour: Infinity }],
    ["overflowing volume", { ...ROI_PRESETS.small.cop, tasksPerMonth: 1e308 }],
    ["overflowing cost per contact", { ...ROI_PRESETS.small.cop, ratePerHour: 1e308, minutesPerTask: 1e10 }],
  ])("%s: null shares and a message, never NaN or a throw", async (_n, input) => {
    const raw = await breakEvenTool("en").execute(input as object);
    expect(nonFinite(raw)).toEqual([]);
    const out = raw as any;
    expect(out.breakEven).toBeNull();
    expect(typeof out.message).toBe("string");
    expect(out.message.length).toBeGreaterThan(0);
  });

  it("declares a 7-number input schema and is read-only", () => {
    const tool = breakEvenTool("en");
    expect(tool.name).toBe("calculate_whatsapp_break_even");
    expect(tool.inputSchema.type).toBe("object");
    const fields = ["tasksPerMonth", "minutesPerTask", "ratePerHour", "projectCost", "runningCostPerYear", "whatsappCostPerYear", "reviewCostPerYear"];
    expect(tool.inputSchema.required).toEqual(fields);
    for (const f of fields) expect(tool.inputSchema.properties[f]).toMatchObject({ type: "number", minimum: 0 });
    expect(tool.annotations.readOnlyHint).toBe(true);
  });
});

describe("get_bixai_services", () => {
  it("returns the three steps in the page's language, no prices", async () => {
    for (const d of [en, es]) {
      const out = await run(offersTool(offersOf(d)), {});
      expect(out.steps.map((s: { name: string }) => s.name)).toEqual(d.offers.steps.map((s) => s.name));
      expect(out.steps.map((s: { duration: string }) => s.duration)).toEqual(d.offers.steps.map((s) => s.duration));
      for (const f of FORBIDDEN) expect(JSON.stringify(out)).not.toContain(f);
    }
    expect(offersTool(offersOf(en)).annotations.readOnlyHint).toBe(true);
  });

  it.each([["en", en], ["es", es]] as const)("lists the service areas and where to read about them (%s)", async (l, d) => {
    const out = await run(offersTool(offersOf(d), l), {});
    expect(out.services).toEqual(d.solutions.pillars.map((p) => p.title));
    expect(out.servicesPage).toBe(`${site.url}${localePath("solutions", l)}`);
  });

  it.each([["en", en], ["es", es]] as const)("explains quoting with the approved text, not as quotes on request (%s)", async (l, d) => {
    const q = d.assessment.quote;
    const tool = offersTool(offersOf(d), l);
    const out = await run(tool, {});
    expect(out.quoting).toEqual({ title: q.title, intro: q.intro, steps: q.steps.map((s) => s.lead + s.rest), factors: `${q.factorsTitle} ${q.factors}` });
    expect(out.prices).toBe(l === "es" ? "Sin precios publicados." : "No published prices.");
    expect(JSON.stringify(out) + tool.description).not.toMatch(/on request|a solicitud/);
  });

  it("reads the offers embedded in the page", () => {
    document.body.innerHTML = `<script type="application/json" id="bixai-offers">${JSON.stringify(offersOf(es))}</script>`;
    expect(readOffers(document)?.steps[0].name).toBe(es.offers.steps[0].name);
    document.body.innerHTML = "";
    expect(readOffers(document)).toBeNull();
  });
});

describe("get_bixai_contact", () => {
  it.each([["en", en], ["es", es]] as const)("gives the site's own contact details and is read-only (%s)", async (l, d) => {
    const tool = contactTool(offersOf(d).contact!, l);
    expect(tool.inputSchema).toEqual({ type: "object", properties: {}, required: [] });
    expect(tool.annotations.readOnlyHint).toBe(true);
    const out = await run(tool, {});
    expect(out).toEqual({
      message: l === "es"
        ? "No se ha enviado nada. Para agendar una llamada, escribe por WhatsApp o correo, o usa la página de contacto."
        : "Nothing has been sent. To arrange a call, write by WhatsApp or email, or use the contact page.",
      email: site.email,
      whatsapp: site.whatsappDisplay,
      whatsappUrl: `https://wa.me/${site.whatsapp}`,
      contactPage: `${site.url}${localePath("contact", l)}`,
      location: "Bogotá, Colombia",
    });
    expect(mismatches(tool.outputSchema, out)).toEqual([]);
  });
  it("is left out when the page has no contact data", () => {
    const { contact, ...rest } = offersOf(en);
    document.body.innerHTML = `<script type="application/json" id="bixai-offers">${JSON.stringify(rest)}</script>`;
    const registerTool = vi.fn();
    (document as any).modelContext = { registerTool };
    registerAgentTools("en");
    expect(registerTool.mock.calls.map((c) => c[0].name)).toEqual(["calculate_whatsapp_break_even", "get_bixai_services"]);
  });
});

describe("tool descriptions", () => {
  // Ora's browser audit read "it sends nothing" in this description as an instruction to the agent.
  it.each([["en", en], ["es", es]] as const)("describe the contact tool without saying what it does not do (%s)", (l, d) => {
    const { description } = contactTool(offersOf(d).contact!, l);
    expect(description).toBe(
      l === "en"
        ? "How to contact BixAI Studio or arrange a call: email, WhatsApp, contact page and city."
        : "Cómo contactar a BixAI Studio o agendar una llamada: correo, WhatsApp, página de contacto y ciudad.",
    );
  });
});

describe("registerAgentTools", () => {
  const embed = () => {
    document.body.innerHTML = `<script type="application/json" id="bixai-offers">${JSON.stringify(offersOf(en))}</script>`;
  };

  it("registers the three tools on window.toolManager, in the December 2026 draft's shape", () => {
    embed();
    const registerTool = vi.fn();
    (window as any).toolManager = { registerTool };
    registerAgentTools("en");
    const tools = registerTool.mock.calls.map((c) => c[0]);
    expect(tools.map((x) => x.name)).toEqual(["calculate_whatsapp_break_even", "get_bixai_services", "get_bixai_contact"]);
    for (const tool of tools) {
      expect(Object.keys(tool).sort()).toEqual(["execute", "name", "naturalLanguageProperties"]);
      const p = tool.naturalLanguageProperties;
      expect(p.title.length).toBeGreaterThan(0);
      expect(p.description.length).toBeGreaterThan(0);
      expect(p.inputSchema.type).toBe("object");
      expect(p.outputSchema.type).toBe("object");
      expect(p.annotations).toEqual({ effectHint: "none" });
    }
  });

  it("registers once, on the new object only, when a browser has old and new", () => {
    embed();
    const [now, doc, nav] = [vi.fn(), vi.fn(), vi.fn()];
    (window as any).toolManager = { registerTool: now };
    (document as any).modelContext = { registerTool: doc };
    (navigator as any).modelContext = { registerTool: nav };
    registerAgentTools("en");
    expect([now, doc, nav].map((f) => f.mock.calls.length)).toEqual([3, 0, 0]);
  });

  it("keeps the older shape on document.modelContext", () => {
    embed();
    const registerTool = vi.fn();
    (document as any).modelContext = { registerTool };
    registerAgentTools("en");
    expect(registerTool.mock.calls[0][0]).toMatchObject({ inputSchema: { type: "object" }, annotations: { readOnlyHint: true } });
    expect(registerTool.mock.calls[0][0].description.length).toBeGreaterThan(0);
    expect(registerTool.mock.calls.map((c) => c[0].name)).toEqual(["calculate_whatsapp_break_even", "get_bixai_services", "get_bixai_contact"]);
  });

  it("falls back to navigator.modelContext and prefers document when both exist", () => {
    embed();
    const [doc, nav] = [vi.fn(), vi.fn()];
    (navigator as any).modelContext = { registerTool: nav };
    registerAgentTools("en");
    expect(nav).toHaveBeenCalledTimes(3);
    (document as any).modelContext = { registerTool: doc };
    registerAgentTools("en");
    expect([doc.mock.calls.length, nav.mock.calls.length]).toEqual([3, 3]);
  });

  it("skips an object that has no registerTool method", () => {
    embed();
    const registerTool = vi.fn();
    (window as any).toolManager = {};
    (document as any).modelContext = { registerTool };
    registerAgentTools("en");
    expect(registerTool).toHaveBeenCalledTimes(3);
  });

  it("does nothing without a model context", () => {
    expect(() => registerAgentTools("en")).not.toThrow();
  });

  it.each([["toolManager", () => window], ["modelContext", () => document]])("never throws when %s.registerTool throws or rejects", (key, host) => {
    embed();
    (host() as any)[key] = { registerTool: () => { throw new Error("boom"); } };
    expect(() => registerAgentTools("en")).not.toThrow();
    (host() as any)[key] = { registerTool: () => Promise.reject(new Error("boom")) };
    expect(() => registerAgentTools("en")).not.toThrow();
  });

  it("registers only the break-even tool when the page has no offers data", () => {
    const registerTool = vi.fn();
    (document as any).modelContext = { registerTool };
    registerAgentTools("en");
    expect(registerTool.mock.calls.map((c) => c[0].name)).toEqual(["calculate_whatsapp_break_even"]);
  });
});

/** Where a value departs from a JSON Schema; covers only the keywords our schemas use. */
function mismatches(schema: any, v: any, path = "$"): string[] {
  const type = v === null ? "null" : Array.isArray(v) ? "array" : typeof v;
  if (![schema.type].flat().includes(type)) return [`${path}: ${type}`];
  if (type === "array") return v.flatMap((x: any, i: number) => mismatches(schema.items, x, `${path}[${i}]`));
  if (type !== "object") return [];
  return [
    ...(schema.required ?? []).filter((k: string) => !(k in v)).map((k: string) => `${path}.${k}: missing`),
    ...Object.entries(v).flatMap(([k, x]) => (schema.properties[k] ? mismatches(schema.properties[k], x, `${path}.${k}`) : [`${path}.${k}: undeclared`])),
  ];
}

describe("output schemas describe what the tools return", () => {
  it.each([
    ["a result", ROI_PRESETS.small.cop],
    ["a result with no payback", { ...ROI_PRESETS.small.cop, runningCostPerYear: 1e12 }],
    ["an invalid input", {}],
    ["no break-even", { ...ROI_PRESETS.small.cop, tasksPerMonth: 0 }],
    ["an overflow", { ...ROI_PRESETS.small.cop, tasksPerMonth: 1e308 }],
  ])("break-even: %s", async (_n, input) => {
    const tool = breakEvenTool("en");
    expect(mismatches(tool.outputSchema, await run(tool, input))).toEqual([]);
  });
  it("offers, in both languages", async () => {
    for (const [d, l] of [[en, "en"], [es, "es"]] as const) {
      const tool = offersTool(offersOf(d), l);
      expect(mismatches(tool.outputSchema, await run(tool, {}))).toEqual([]);
    }
  });
});

describe("review fix: pilot duration in the tool note comes from the page's offers", () => {
  it("uses the embedded pilot duration, and no hard-coded duration without offers", async () => {
    const offers = offersOf(es);
    offers.steps = offers.steps.map((s) => (s.name === "Piloto" ? { ...s, duration: "3 a 5 semanas" } : s));
    const withOffers = await run(breakEvenTool("es", offers), ROI_PRESETS.small.cop);
    expect(withOffers.note).toContain("3 a 5 semanas");
    const without = await run(breakEvenTool("en"), ROI_PRESETS.small.cop);
    expect(without.note).not.toMatch(/\d+ to \d+ week/);
  });
});

describe("review fix: nonFinite helper", () => {
  it("finds NaN and Infinity at any depth", () => {
    expect(nonFinite({ a: 1, b: { c: NaN, d: [Infinity, 2] } })).toEqual(["$.b.c", "$.b.d.0"]);
  });
});
