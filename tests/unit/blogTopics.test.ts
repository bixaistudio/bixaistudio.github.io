import { describe, expect, it } from "vitest";
import { readPostsMeta } from "../../src/lib/blog/readPosts";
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
  it("every post declares known topics; the two AEO posts are filed under AI strategy (owner's choice)", () => {
    for (const p of readPostsMeta("src/content/blog")) {
      expect(p.topics.length, p.slug).toBeGreaterThan(0);
      for (const t of p.topics) expect(TOPICS, `${p.slug}: ${t}`).toContain(t);
      if (["aeo-launch", "measure-aeo"].includes(p.translationKey)) expect(p.topics, p.slug).toContain("strategy");
    }
  });
});

describe("hero verdict wording", () => {
  it("says 'Gobierna primero' (owner, 2026-12-19)", () => {
    expect(es.home.hero.scorecard.verdicts.govern).toBe("Gobierna primero");
  });
});
