import { readFileSync } from "node:fs";
import { join } from "node:path";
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
    const html = readFileSync(join(process.cwd(), "dist", "index.html"), "utf8");
    const still = html.replace(/<script>var l=[^<]*location\.replace[^<]*<\/script>/, "");
    expect(still).not.toContain("location.replace");
    await page.route("**/", (route) => route.fulfill({ contentType: "text/html; charset=utf-8", body: still }));
    await page.setViewportSize({ width, height: 800 });
    await page.goto("/");
    await expect(page).toHaveURL(/4321\/$/);
    await expect(page.locator("h1")).toHaveCount(1);
    for (const l of ["es", "en"]) await expect(page.locator(`#door-${l}`)).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
    expect((await new AxeBuilder({ page }).analyze()).violations.map((v) => v.id)).toEqual([]);
  });
}

test("the page stays hidden while the redirect runs, and shows itself if it never does", async ({ page }) => {
  const html = readFileSync(join(process.cwd(), "dist", "index.html"), "utf8").replace(/location\.replace\([^;]*;/, "");
  await page.route("**/", (route) => route.fulfill({ contentType: "text/html; charset=utf-8", body: html }));
  await page.goto("/");
  await expect(page.locator("h1")).toBeHidden({ timeout: 500 });
  await expect(page.locator("h1")).toBeVisible({ timeout: 6000 });
});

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
