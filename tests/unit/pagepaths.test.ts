import { describe, expect, it } from "vitest";
import { pagePaths, pagePaths2, registeredPaths, registeredPaths2 } from "../../src/i18n/pagePaths";

describe("pagePaths", () => {
  it("emits translated slugs for a single-segment key", () => {
    expect(pagePaths("cases")).toEqual([
      { params: { locale: "es", slug: "casos-de-uso" }, props: { locale: "es" } },
      { params: { locale: "en", slug: "use-cases" }, props: { locale: "en" } },
    ]);
  });
  it("rejects two-segment keys in the single-segment helper", () => {
    expect(() => pagePaths("conversaiq")).toThrow();
  });
  it("emits section + item for two-segment keys", () => {
    expect(pagePaths2("conversaiq")).toEqual([
      { params: { locale: "es", section: "productos", item: "conversaiq" }, props: { locale: "es" } },
      { params: { locale: "en", section: "products", item: "conversaiq" }, props: { locale: "en" } },
    ]);
    expect(pagePaths2("case-maver")[1].params).toEqual({ locale: "en", section: "use-cases", item: "maver" });
  });
  it("only emits routes whose key is registered", () => {
    const reg = new Set(["solutions"] as const);
    const out = registeredPaths(["solutions", "cases", "about"], reg);
    expect(out.map((p) => p.props.routeKey)).toEqual(["solutions", "solutions"]);
    expect(out.map((p) => p.params.slug)).toEqual(["servicios", "services"]);
    expect(registeredPaths2(["conversaiq"], reg)).toEqual([]);
  });
});
