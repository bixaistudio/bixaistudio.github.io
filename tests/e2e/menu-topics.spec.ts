import { readPostsMeta } from "../../src/lib/blog/readPosts";
import { expect, test } from "./fixtures";

const menus = {
  es: ["/es/servicios/", "/es/casos-de-uso/", "/es/productos/conversaiq/", "/es/blog/", "/es/nosotros/"],
  en: ["/en/services/", "/en/use-cases/", "/en/products/conversaiq/", "/en/blog/", "/en/about/"],
} as const;

for (const [locale, hrefs] of Object.entries(menus)) {
  test(`${locale}: the menu has 5 links; contact and assessment stay reachable`, async ({ page }) => {
    await page.goto(`/${locale}/`);
    const links = page.locator("[data-menu-list] a:not(.lang-switch)");
    expect(await links.evaluateAll((as) => as.map((a) => a.getAttribute("href")))).toEqual([...hrefs]);
    await expect(page.locator(".site-header a.cta")).toHaveAttribute("href", locale === "es" ? "/es/contacto/" : "/en/contact/");
    await expect(page.locator(`footer a[href="${locale === "es" ? "/es/contacto/" : "/en/contact/"}"]`)).toHaveCount(1);
    await expect(page.locator(`footer a[href="${locale === "es" ? "/es/diagnostico-ia/" : "/en/ai-assessment/"}"]`)).toHaveCount(1);
  });
}

test("at 1024px the full menu fits in one row, without the burger", async ({ page }) => {
  await page.setViewportSize({ width: 1024, height: 800 });
  await page.goto("/es/");
  await expect(page.locator("[data-menu-toggle]")).toBeHidden();
  await expect(page.locator("[data-menu-list] a").first()).toBeVisible();
  const h = await page.locator(".site-header").evaluate((e) => e.getBoundingClientRect().height);
  expect(h).toBeLessThan(90);
  expect(await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth)).toBe(false);
});

test("hero verdict reads 'Gobierna primero'", async ({ page }) => {
  await page.goto("/es/");
  await expect(page.locator(".hero .verdict", { hasText: "Gobierna primero" })).toHaveCount(1);
});

test("blog cards show the topic; the post header links to the topic page", async ({ page }) => {
  await page.goto("/es/blog/");
  const card = page.locator("main .posts li", { has: page.locator('a[href="/es/blog/como-medir-el-aeo/"]') });
  await expect(card.locator(".topic")).toHaveText("Estrategia de IA");
  const aml = page.locator("main .posts li", { has: page.locator('a[href="/es/blog/lavado-de-activos-con-ia/"]') });
  await expect(aml.locator(".topic")).toHaveText("Fraude y AML");
  await page.goto("/es/blog/como-medir-el-aeo/");
  await page.locator('main a[href="/es/blog/tema/estrategia-ia/"]').first().click();
  await expect(page).toHaveURL(/\/es\/blog\/tema\/estrategia-ia\/$/);
  const strategy = readPostsMeta("src/content/blog").filter((p) => p.locale === "es" && p.topics.includes("strategy"));
  await expect(page.locator("main .posts li")).toHaveCount(strategy.length);
});

test("the hero example table stays inside its frame at 1024px (Spanish labels)", async ({ page }) => {
  await page.setViewportSize({ width: 1024, height: 900 });
  await page.goto("/es/");
  const [frame, table] = await Promise.all([page.locator(".hero .scorecard-wrap").boundingBox(), page.locator(".hero table.scorecard").boundingBox()]);
  expect(table!.x + table!.width).toBeLessThanOrEqual(frame!.x + frame!.width);
});
