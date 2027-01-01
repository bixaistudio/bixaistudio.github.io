import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "./fixtures";

test("root without JS shows both language links", async ({ browser }) => {
  const ctx = await browser.newContext({ javaScriptEnabled: false });
  const page = await ctx.newPage();
  await page.goto("/");
  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByRole("link", { name: "Español" })).toHaveAttribute("href", "/es/");
  await expect(page.getByRole("link", { name: "English" })).toHaveAttribute("href", "/en/");
  await ctx.close();
});

for (const width of [320, 1280]) {
  test(`root without JS reads well at ${width}px: no overflow, no accessibility problems`, async ({ page }) => {
    // Same page with the language redirect removed, so axe can run on it.
    await page.route("**/", async (route) => {
      const res = await route.fetch();
      await route.fulfill({ response: res, body: (await res.text()).replace(/location\.replace\([^;]*;/, "") });
    });
    await page.setViewportSize({ width, height: 800 });
    await page.goto("/");
    await expect(page).toHaveURL(/4321\/$/);
    await expect(page.locator("h1")).toHaveCount(1);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
    expect((await new AxeBuilder({ page }).analyze()).violations.map((v) => v.id)).toEqual([]);
  });
}

test("root redirects en-US browsers to /en/", async ({ browser }) => {
  const ctx = await browser.newContext({ locale: "en-US" });
  const page = await ctx.newPage();
  await page.goto("/");
  await expect(page).toHaveURL(/\/en\/$/);
  await ctx.close();
});

test("root redirects default (es) browsers to /es/", async ({ browser }) => {
  const ctx = await browser.newContext({ locale: "es-ES" });
  const page = await ctx.newPage();
  await page.goto("/");
  await expect(page).toHaveURL(/\/es\/$/);
  await ctx.close();
});

test("legacy URL /en/use-cases.html lands on /en/use-cases/", async ({ page }) => {
  await page.goto("/en/use-cases.html");
  await expect(page).toHaveURL(/\/en\/use-cases\/$/);
});

test("legacy URL /es/servicios.html lands on /es/servicios/", async ({ page }) => {
  await page.goto("/es/servicios.html");
  await expect(page).toHaveURL(/\/es\/servicios\/$/);
});
