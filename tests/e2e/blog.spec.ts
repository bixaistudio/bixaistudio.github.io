import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "./fixtures";

import { readPostsMeta } from "../../src/lib/blog/readPosts";

// Every post is checked (axe, 320px); the launch pair also drives the switcher and diagram tests.
const ALL_POSTS = readPostsMeta("src/content/blog").map((p) => `/${p.locale}/blog/${p.slug}/`);
const launch = readPostsMeta("src/content/blog").filter((p) => p.translationKey === "aeo-launch");
const POSTS = Object.fromEntries(launch.map((p) => [p.locale, `/${p.locale}/blog/${p.slug}/`])) as { en: string; es: string };

for (const url of ["/es/blog/", "/en/blog/", ...ALL_POSTS]) {
  test(`axe: ${url}`, async ({ page }) => {
    await page.goto(url);
    const r = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag22aa"]).analyze();
    expect(r.violations.map((v) => v.id)).toEqual([]);
  });
  test(`no horizontal scroll at 320px: ${url}`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 800 });
    await page.goto(url);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
  });
}

test("language switcher on the EN post opens the ES post", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto(POSTS.en);
  await page.locator(".lang-switch").click();
  await expect(page).toHaveURL(new RegExp(`${POSTS.es}$`));
});

for (const [locale, url] of Object.entries(POSTS)) {
  for (const width of [320, 1280]) {
    test(`traffic diagram labels readable at ${width}px (${locale})`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(url);
      const svg = page.locator('[data-diagram="traffic-share"] svg');
      await expect(svg).toBeVisible();
      const m = await svg.evaluate((el: SVGSVGElement) => {
        const scale = el.getBoundingClientRect().width / el.viewBox.baseVal.width;
        const r = el.getBoundingClientRect();
        return [...el.querySelectorAll("text")].map((t) => {
          const b = t.getBoundingClientRect();
          return { text: t.textContent, px: parseFloat(getComputedStyle(t).fontSize) * scale, inside: b.left >= r.left - 0.5 && b.right <= r.right + 0.5 };
        });
      });
      expect(m.length).toBeGreaterThan(0);
      for (const l of m) {
        expect(l.px, `${l.text} size`).toBeGreaterThanOrEqual(12);
        expect(l.inside, `${l.text} inside the diagram`).toBe(true);
      }
    });
  }
}
