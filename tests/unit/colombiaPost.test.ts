import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { BIRTHS_BY_ORIGIN, DIRECT, MIGRATION, POPULATION, SCENARIOS, VITAL, expectedGrowth, logistic, pathOf, realGrowth, stableLevel } from "../../src/lib/blog/colombia";
import { plot } from "../../src/lib/blog/plot";
import { readPostsMeta } from "../../src/lib/blog/readPosts";
import { en, es } from "../../src/i18n";

const posts = readPostsMeta("src/content/blog").filter((p) => p.translationKey === "colombia-population");
const CHARTS = ["<DirectionField", "<GrowthBump", "<BirthsByOrigin", "<BirthsDeaths", "<Futures", "<MovingEquilibrium"];

describe("Colombia model: the charts and the article agree", () => {
  it("has 66 years of population, from 15.6 to 53.4 million", () => {
    expect(POPULATION).toHaveLength(66);
    expect(POPULATION[0]).toBeCloseTo(15.606, 3);
    expect(POPULATION.at(-1)).toBeCloseTo(53.426, 3);
  });
  it("the three scenarios level off near 70, 63 and 59 million", () => {
    expect(SCENARIOS.map((s) => Number(stableLevel(s).toFixed(1)))).toEqual([70.2, 63.1, 59.1]);
  });
  it("they add 462, 286 and 157 thousand people in the first year", () => {
    const today = POPULATION.at(-1)!;
    expect(SCENARIOS.map((s) => Math.round(s.rate(today) * 1000))).toEqual([462, 286, 157]);
  });
  it("gives the year-by-year table", () => {
    const at = (year: number) => SCENARIOS.map((s) => Number(pathOf(s, 2100).find((p) => p[0] === year)![1].toFixed(1)));
    expect(at(2043)).toEqual([60.3, 57.5, 55.7]);
    expect(at(2070)).toEqual([66.1, 60.8, 57.6]);
    expect(at(2100)).toEqual([68.8, 62.3, 58.5]);
  });
  it("the logistic curve follows the data, and every start ends at the same level", () => {
    expect(Math.abs(logistic(65, DIRECT.x0) - POPULATION.at(-1)!)).toBeLessThan(0.8);
    for (const start of [5, 30, 88]) expect(logistic(600, start)).toBeCloseTo(DIRECT.K, 1);
  });
  it("growth peaks in 2018, above the model that only saw data until 2014", () => {
    const real = realGrowth(2005), model = expectedGrowth(2005);
    expect(real.reduce((a, b) => (b[1] > a[1] ? b : a))[0]).toBe(2018);
    expect(real.find((p) => p[0] === 2018)![1]).toBeGreaterThan(model.find((p) => p[0] === 2018)![1] + 0.7);
  });
  it("births, deaths and births by origin match the tables", () => {
    expect(VITAL.at(-1)).toEqual([2025, 441537, 284254]);
    expect(VITAL[0]).toEqual([2016, 647521, 223078]);
    expect(MIGRATION).toBe(0.129139);
    expect(BIRTHS_BY_ORIGIN.map((r) => Math.round(r.venezuela / 1000))).toEqual([37, 67, 30]);
  });
});

describe("plot scales", () => {
  it("maps the domain to the drawing area, with y upwards", () => {
    const p = plot({ w: 100, h: 50, x: [0, 10], y: [0, 5], pad: { l: 10, r: 0, t: 0, b: 10 } });
    expect([p.sx(0), p.sx(10), p.sy(0), p.sy(5)]).toEqual([10, 100, 40, 0]);
    expect(p.line([[0, 0], [10, 5]])).toBe("M10 40L100 0");
  });
});

describe("the article", () => {
  it("exists in both languages, filed under cliodynamics and dynamical systems", () => {
    expect(posts.map((p) => p.locale).sort()).toEqual(["en", "es"]);
    for (const p of posts) {
      expect(p.topics).toEqual(["cliodynamics"]);
      expect(p.subtopics).toEqual(["dynamical-systems"]);
    }
    expect(en.blog.subtopics["dynamical-systems"]).toBe("Dynamical systems");
    expect(es.blog.subtopics["dynamical-systems"]).toBe("Sistemas dinámicos");
  });
  for (const p of posts) {
    it(`${p.locale}: is the full article: ten sections, six charts, nine tables`, () => {
      expect(p.body.match(/^## \d+\. /gm)).toHaveLength(10);
      for (const c of CHARTS) expect(p.body, c).toContain(c);
      expect(p.body.match(/^\| --- /gm)).toHaveLength(9);
    });
    it(`${p.locale}: says when the two sources started to drift apart`, () => {
      expect(p.body).toContain(p.locale === "es" ? "creció cada año desde 2018" : "grew every year from 2018");
    });
    it(`${p.locale}: links the code on GitHub`, () => expect(p.body).toContain("https://github.com/etechoptimist/cliodynamics/tree/main/01-colombia-population"));
  }
  it("both languages carry the same links and the same number of rows", () => {
    const [a, b] = posts;
    const urls = (s: string) => [...s.matchAll(/\]\((https?:[^)]+)\)/g)].map((m) => m[1]);
    expect(urls(a.body)).toEqual(urls(b.body));
    expect(a.body.match(/^\|/gm)?.length).toBe(b.body.match(/^\|/gm)?.length);
    expect(a.sources.map((s) => s.url)).toEqual(b.sources.map((s) => s.url));
  });
  it("Spanish numbers use the decimal comma and keep % with its number", () => {
    const body = posts.find((p) => p.locale === "es")!.body.replace(/```[\s\S]*?```/g, "").replace(/\]\([^)]*\)/g, "]").replace(/`[^`]*`/g, "");
    expect(body).not.toMatch(/\d%|\d %/);
    expect(body).not.toMatch(/\d\.\d{1,2}\b(?!\.?\d)/);
    expect(body).not.toMatch(/\d,\d{3}\b/);
  });
  it("is checked by Lighthouse", () => {
    expect(readFileSync("lighthouserc.json", "utf8")).toContain("/en/blog/colombia-population-stable-point/");
  });
  it("has its own closing box in both languages", () => {
    for (const d of [en, es]) expect(d.blog.topicCta.cliodynamics.title.length).toBeGreaterThan(10);
  });
});

describe("review fixes: the article's framing and sources", () => {
  for (const p of posts) {
    const es = p.locale === "es";
    it(`${p.locale}: the summary gives each figure its date and calls the causes part of the difference`, () => {
      expect(p.summary).toContain(es ? "56 millones en 2043" : "56 million in 2043");
      expect(p.summary).toContain(es ? "son parte de la diferencia" : "are part of the difference");
    });
    it(`${p.locale}: lists the two sources we could not open, without a year or a checked date`, () => {
      const undated = p.sources.filter((s) => !s.checked && !s.year).map((s) => new URL(s.url).hostname);
      expect(undated).toEqual(["www.un.org", "www.banrep.gov.co"]);
    });
  }
});
