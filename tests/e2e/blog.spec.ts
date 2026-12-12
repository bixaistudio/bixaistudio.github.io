import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "./fixtures";

const POSTS = { en: "/en/blog/answer-engine-optimization/", es: "/es/blog/optimizacion-motores-de-respuesta/" };

for (const url of ["/es/blog/", "/en/blog/", POSTS.en, POSTS.es]) {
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
