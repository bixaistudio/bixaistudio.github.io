import { describe, expect, it } from "vitest";
import { t, type Locale } from "../../src/i18n";
import { CLIENT_LINKS, caseKeyFromRoute, showStack } from "../../src/page-components/caseHelpers";

const locales: Locale[] = ["es", "en"];
const keys = ["maver", "passport", "convatec"] as const;
const forbidden = /10[–-]12|15%|30%|80%|\$0\.09|0\.09|wound|herida/i;

function strings(v: unknown): string[] {
  if (typeof v === "string") return [v];
  if (Array.isArray(v)) return v.flatMap(strings);
  if (v && typeof v === "object") return Object.values(v).flatMap(strings);
  return [];
}

describe("case studies copy", () => {
  for (const l of locales) {
    it(`${l}: all cases exist and avoid forbidden claims`, () => {
      for (const k of keys) {
        const c = t(l).cases[k];
        expect(c.title.length).toBeGreaterThan(0);
        for (const s of strings(c)) expect(s).not.toMatch(forbidden);
      }
      for (const s of strings(t(l).cases.index)) expect(s).not.toMatch(forbidden);
    });
    it(`${l}: section counts`, () => {
      const c = t(l).cases;
      expect(c.passport.sections).toHaveLength(4);
      expect(c.maver.sections).toHaveLength(2);
      expect(c.convatec.sections).toHaveLength(1);
    });
    it(`${l}: convatec mentions course questions`, () => {
      expect(t(l).cases.convatec.summary).toMatch(/curso|course/i);
    });
  }
});

describe("helpers", () => {
  it("showStack is false for empty, true otherwise", () => {
    expect(showStack([])).toBe(false);
    expect(showStack(["AWS"])).toBe(true);
  });
  it("derives case key from route key", () => {
    expect(caseKeyFromRoute("case-maver")).toBe("maver");
    expect(caseKeyFromRoute("case-convatec")).toBe("convatec");
    expect(() => caseKeyFromRoute("cases")).toThrow();
  });
});

describe("Maver: two products", () => {
  it("links to Maver's real website", () => {
    expect(CLIENT_LINKS.maver).toBe("https://www.invmaver.com");
  });
  it("names the retrieval agent and ConversaIQ, used by staff and customers", () => {
    expect(t("en").cases.maver.sections.map((s) => s.title)).toEqual(["Conversational agent", "ConversaIQ"]);
    expect(t("es").cases.maver.sections.map((s) => s.title)).toEqual(["Agente conversacional", "ConversaIQ"]);
    expect(t("en").cases.maver.sections[0].body).toMatch(/retriev/i);
    expect(t("en").cases.maver.sections[0].body).toMatch(/staff/i);
    expect(t("en").cases.maver.sections[0].body).toMatch(/customers/i);
    expect(t("es").cases.maver.sections[0].body).toMatch(/equipo|personal/i);
    expect(t("es").cases.maver.sections[0].body).toMatch(/clientes/i);
  });
});

describe("product cards", () => {
  for (const l of ["es", "en"] as const) {
    it(`${l}: every Maver and Passport section has an icon and a result line`, () => {
      for (const k of ["maver", "passport"] as const)
        for (const s of t(l).cases[k].sections) {
          expect(typeof s.icon).toBe("string");
          expect((s.result ?? "").length).toBeGreaterThan(10);
        }
      expect(t(l).cases.labels.result.length).toBeGreaterThan(3);
    });
  }
});
