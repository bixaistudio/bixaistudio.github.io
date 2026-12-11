import { afterEach, describe, expect, it, vi } from "vitest";
import { ROI_PRESETS, breakEven, costPerContact, minShareLabel } from "../../../src/content/roiExample";
import { en, es } from "../../../src/i18n";
import { breakEvenTool, findModelContext, offersTool, readOffers, registerAgentTools, type OffersData } from "../../../src/scripts/webmcp";

const FORBIDDEN = ["10–12", "10-12", "15%", "30%", "80%", "$0.09", "0.09"];
const offersOf = (d: typeof en | typeof es): OffersData => ({ title: d.offers.title, intro: d.offers.intro, steps: d.offers.steps.map((s) => ({ ...s })) });
/** Paths of every number in a value that is NaN or ±Infinity (JSON.stringify would hide them as null). */
function nonFinite(v: unknown, path = "$"): string[] {
  if (typeof v === "number") return Number.isFinite(v) ? [] : [path];
  if (v && typeof v === "object") return Object.entries(v).flatMap(([k, x]) => nonFinite(x, `${path}.${k}`));
  return [];
}
const run = async (tool: { execute: (i: object) => unknown }, input: object) => JSON.parse(JSON.stringify(await tool.execute(input)));

afterEach(() => {
  delete (document as any).modelContext;
  delete (navigator as any).modelContext;
  document.body.innerHTML = "";
});

describe("bixai_break_even", () => {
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
    expect(tool.name).toBe("bixai_break_even");
    expect(tool.inputSchema.type).toBe("object");
    const fields = ["tasksPerMonth", "minutesPerTask", "ratePerHour", "projectCost", "runningCostPerYear", "whatsappCostPerYear", "reviewCostPerYear"];
    expect(tool.inputSchema.required).toEqual(fields);
    for (const f of fields) expect(tool.inputSchema.properties[f]).toMatchObject({ type: "number", minimum: 0 });
    expect(tool.annotations.readOnlyHint).toBe(true);
  });
});

describe("bixai_offers", () => {
  it("returns the three steps in the page's language, no prices", async () => {
    for (const d of [en, es]) {
      const out = await run(offersTool(offersOf(d)), {});
      expect(out.steps.map((s: { name: string }) => s.name)).toEqual(d.offers.steps.map((s) => s.name));
      expect(out.steps.map((s: { duration: string }) => s.duration)).toEqual(d.offers.steps.map((s) => s.duration));
      for (const f of FORBIDDEN) expect(JSON.stringify(out)).not.toContain(f);
    }
    expect(offersTool(offersOf(en)).annotations.readOnlyHint).toBe(true);
  });

  it("reads the offers embedded in the page", () => {
    document.body.innerHTML = `<script type="application/json" id="bixai-offers">${JSON.stringify(offersOf(es))}</script>`;
    expect(readOffers(document)?.steps[0].name).toBe(es.offers.steps[0].name);
    document.body.innerHTML = "";
    expect(readOffers(document)).toBeNull();
  });
});

describe("registerAgentTools", () => {
  const embed = () => {
    document.body.innerHTML = `<script type="application/json" id="bixai-offers">${JSON.stringify(offersOf(en))}</script>`;
  };

  it("registers both tools on document.modelContext", () => {
    embed();
    const registerTool = vi.fn();
    (document as any).modelContext = { registerTool };
    registerAgentTools(document, navigator, "en");
    expect(registerTool.mock.calls.map((c) => c[0].name)).toEqual(["bixai_break_even", "bixai_offers"]);
  });

  it("falls back to navigator.modelContext and prefers document when both exist", () => {
    const nav = { registerTool: vi.fn() };
    (navigator as any).modelContext = nav;
    expect(findModelContext(document, navigator)).toBe(nav);
    const doc = { registerTool: vi.fn() };
    (document as any).modelContext = doc;
    expect(findModelContext(document, navigator)).toBe(doc);
  });

  it("does nothing without a model context", () => {
    expect(findModelContext(document, navigator)).toBeNull();
    expect(() => registerAgentTools(document, navigator, "en")).not.toThrow();
  });

  it("never throws when registerTool throws or rejects", () => {
    embed();
    (document as any).modelContext = { registerTool: () => { throw new Error("boom"); } };
    expect(() => registerAgentTools(document, navigator, "en")).not.toThrow();
    (document as any).modelContext = { registerTool: () => Promise.reject(new Error("boom")) };
    expect(() => registerAgentTools(document, navigator, "en")).not.toThrow();
  });

  it("registers only the break-even tool when the page has no offers data", () => {
    const registerTool = vi.fn();
    (document as any).modelContext = { registerTool };
    registerAgentTools(document, navigator, "en");
    expect(registerTool.mock.calls.map((c) => c[0].name)).toEqual(["bixai_break_even"]);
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
