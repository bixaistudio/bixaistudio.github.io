import { describe, expect, it } from "vitest";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { es, en } from "../../src/i18n";
import { TOPICS, topicPath, topicsWithPosts } from "../../src/lib/blog/topics";

describe("blog topics (owner's six themes, 2026-12-20)", () => {
  it("are exactly the six themes, in order", () => {
    expect([...TOPICS]).toEqual(["strategy", "governance", "maturity", "fraud-aml", "open-finance", "cliodynamics"]);
  });
  it("have a name and a description in both languages", () => {
    for (const d of [es, en]) {
      expect(Object.keys(d.blog.topics)).toEqual([...TOPICS]);
      for (const k of TOPICS) {
        expect(d.blog.topics[k].name.length, k).toBeGreaterThan(2);
        expect(d.blog.topics[k].description.length, k).toBeGreaterThan(30);
      }
    }
    expect(es.blog.topics.cliodynamics.name).toBe("Cliodinámica");
    expect(es.blog.topics.governance.name).toMatch(/gobernanza/i);
  });
  it("use readable, localized paths", () => {
    expect(topicPath("strategy", "es")).toBe("/es/blog/tema/estrategia-ia/");
    expect(topicPath("strategy", "en")).toBe("/en/blog/topic/ai-strategy/");
    expect(topicPath("cliodynamics", "es")).toBe("/es/blog/tema/cliodinamica/");
  });
  it("only topics that have posts in that language get listed", () => {
    const posts = [{ locale: "es", topics: ["strategy"] }, { locale: "en", topics: ["strategy", "maturity"] }] as never;
    expect(topicsWithPosts(posts, "es")).toEqual(["strategy"]);
    expect(topicsWithPosts(posts, "en")).toEqual(["strategy", "maturity"]);
  });
  it("every post declares at least one topic; the AEO posts are AI strategy", () => {
    for (const l of ["es", "en"]) {
      for (const f of readdirSync(join("src/content/blog", l))) {
        const fm = readFileSync(join("src/content/blog", l, f), "utf8").split("---")[1];
        expect(fm, f).toMatch(/^topics: \[strategy\]$/m);
      }
    }
  });
});

describe("hero verdict wording", () => {
  it("says 'Gobierna primero' (owner, 2026-12-19)", () => {
    expect(es.home.hero.scorecard.verdicts.govern).toBe("Gobierna primero");
  });
});
