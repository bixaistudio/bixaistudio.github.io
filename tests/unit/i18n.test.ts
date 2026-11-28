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
      { locale: "es", href: "https://bixaistudio.github.io/es/nosotros/" },
      { locale: "en", href: "https://bixaistudio.github.io/en/about/" },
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
  it("carries over the five team members", () => {
    expect(en.about.team.map((m) => m.initials)).toEqual(["ET", "EP", "AG", "HE", "PS"]);
    expect(es.about.team.map((m) => m.name)).toEqual(en.about.team.map((m) => m.name));
  });
});
