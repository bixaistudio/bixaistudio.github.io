import { expect, test } from "@playwright/test";

test("root without JS shows both language links", async ({ browser }) => {
  const ctx = await browser.newContext({ javaScriptEnabled: false });
  const page = await ctx.newPage();
  await page.goto("/");
  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByRole("link", { name: "Español" })).toHaveAttribute("href", "/es/");
  await expect(page.getByRole("link", { name: "English" })).toHaveAttribute("href", "/en/");
  await ctx.close();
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
