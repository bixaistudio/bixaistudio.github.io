import { readFileSync } from "node:fs";
import { join } from "node:path";
import AxeBuilder from "@axe-core/playwright";
import { readPostsMeta } from "../../src/lib/blog/readPosts";
import { topicPath, topicsWithPosts } from "../../src/lib/blog/topics";
import { expect, test } from "./fixtures";

// Every page in the built sitemap (the first test guards the list), root redirect page included.
const LOCALIZED = [
  ["", "servicios/", "casos-de-uso/", "casos-de-uso/maver/", "casos-de-uso/passport/", "casos-de-uso/convatec/", "productos/conversaiq/", "nosotros/", "contacto/", "diagnostico-ia/", "asistente-whatsapp/", "gobernanza-ia/", "arquitectura-empresarial/", "gobernanza-datos/", "blog/"].map((s) => "/es/" + s),
  ["", "services/", "use-cases/", "use-cases/maver/", "use-cases/passport/", "use-cases/convatec/", "products/conversaiq/", "about/", "contact/", "ai-assessment/", "whatsapp-assistant/", "ai-governance/", "enterprise-architecture/", "data-governance/", "blog/"].map((s) => "/en/" + s),
  // Every post, read from the content folder, so a new article is checked without editing this list.
  readPostsMeta("src/content/blog").map((p) => `/${p.locale}/blog/${p.slug}/`),
  // Topic pages exist only for topics that have posts.
  (["es", "en"] as const).flatMap((l) => topicsWithPosts(readPostsMeta("src/content/blog"), l).map((t) => topicPath(t, l))),
].flat();
const URLS = ["/", ...LOCALIZED];
const THEMES = ["dark", "light"] as const;

test("URL list matches the built sitemap", () => {
  const dist = (f: string) => readFileSync(join(process.cwd(), "dist", f), "utf8");
  const children = [...dist("sitemap-index.xml").matchAll(/<loc>[^<]*?\/(sitemap-[^<\/]+)<\/loc>/g)].map((m) => m[1]);
  expect(children.length).toBeGreaterThan(0);
  const locs = children.flatMap((c) =>
    [...dist(c).matchAll(/<loc>https:\/\/bixaistudio\.com(\/[^<]*)<\/loc>/g)].map((m) => m[1]),
  );
  expect(locs.sort()).toEqual([...URLS].sort());
});

for (const theme of THEMES) {
  test.describe(`a11y ${theme}`, () => {
    test.beforeEach(async ({ page }) => {
      await page.addInitScript((t) => localStorage.setItem("bixai-theme", t), theme);
    });
    for (const url of URLS) {
      test(`axe ${url}`, async ({ page }) => {
        await page.goto(url);
        if (url === "/") await page.waitForURL(/\/(es|en)\//); // root page redirects by language
        await expect(page.locator("html")).toHaveAttribute("data-theme", theme);
        const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag22aa"]).analyze();
        expect(
          results.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(" | ")}`),
        ).toEqual([]);
      });
    }
  });
}

test.describe("320px", () => {
  test.use({ viewport: { width: 320, height: 700 } });
  for (const url of URLS) {
    test(`no horizontal overflow ${url}`, async ({ page }) => {
      await page.goto(url);
      if (url === "/") await page.waitForURL(/\/(es|en)\//);
      const m = await page.evaluate(() => ({ s: document.documentElement.scrollWidth, w: window.innerWidth }));
      expect(m.s).toBeLessThanOrEqual(m.w);
    });
  }
});

test("first Tab focuses the skip link", async ({ page }) => {
  await page.goto("/es/");
  await page.keyboard.press("Tab");
  await expect(page.locator(":focus")).toHaveAttribute("href", "#main");
  await expect(page.locator(":focus")).toBeVisible();
});

test("theme persists across reload", async ({ page }) => {
  await page.goto("/en/");
  const html = page.locator("html");
  const before = await html.getAttribute("data-theme");
  await page.locator("[data-theme-toggle]").first().click();
  const after = await html.getAttribute("data-theme");
  expect(after).not.toBe(before);
  await page.reload();
  await expect(html).toHaveAttribute("data-theme", after!);
});

test.describe("reduced motion", () => {
  test.use({ reducedMotion: "reduce" });
  for (const url of ["/es/", "/en/"]) {
    test(`no running animations ${url}`, async ({ page }) => {
      await page.goto(url);
      await page.waitForTimeout(500);
      const running = await page.evaluate(() =>
        document
          .getAnimations()
          .filter((a) => a.playState === "running")
          .map((a) => (a as CSSAnimation).animationName ?? a.id ?? "anim"),
      );
      expect(running).toEqual([]);
    });
  }
});

for (const theme of THEMES) {
  test(`axe /404.html (${theme})`, async ({ page }) => {
    await page.addInitScript((t) => localStorage.setItem("bixai-theme", t), theme);
    await page.goto("/404.html");
    const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag22aa"]).analyze();
    expect(results.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(" | ")}`)).toEqual([]);
  });
}
