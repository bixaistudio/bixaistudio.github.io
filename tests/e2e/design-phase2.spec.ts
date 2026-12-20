import { expect, test } from "./fixtures";

test.describe("light theme is the default", () => {
  test("a first visit shows light, even when the device prefers dark", async ({ browser }) => {
    const ctx = await browser.newContext({ colorScheme: "dark" });
    const page = await ctx.newPage();
    await page.goto("/es/");
    await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
    await ctx.close();
  });
  test("choosing dark is remembered", async ({ page }) => {
    await page.goto("/en/");
    await page.locator("[data-theme-toggle]").first().click();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
    await page.reload();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  });
});

for (const [path, example] of [["/es/", /ejemplo/i], ["/en/", /example/i]] as const) {
  test(`${path}: hero shows an example use-case scorecard instead of the agent diagram`, async ({ page }) => {
    await page.goto(path);
    await expect(page.locator(".hero .agent-diagram")).toHaveCount(0);
    const card = page.locator(".hero table.scorecard");
    await expect(card).toHaveCount(1);
    await expect(card.locator("caption")).toContainText(example);
    await expect(card.locator("tbody tr")).toHaveCount(3);
    await expect(card.locator("thead th")).toHaveCount(5);
    expect(await card.innerText()).not.toMatch(/\d/);
    await expect(page.locator(".hero .bracket")).toHaveCount(1);
  });
}

test("hero scorecard fits a 320px phone without horizontal scroll", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto("/es/");
  expect(await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth)).toBe(false);
  await expect(page.locator(".hero table.scorecard tbody tr").first()).toBeVisible();
});

const allowed = 'a.primary, a.cta, [type="submit"], .btn-send, .try-ask button';
for (const path of ["/es/", "/en/about/", "/es/productos/conversaiq/", "/en/contact/", "/es/diagnostico-ia/", "/es/casos-de-uso/maver/"]) {
  test(`${path}: the brand gradient appears only on primary actions`, async ({ page }) => {
    await page.goto(path);
    const offenders = await page.locator("body *").evaluateAll((els, sel) =>
      els.filter((e) => getComputedStyle(e).backgroundImage.includes("gradient") && !e.matches(sel)).map((e) => `${e.tagName}.${(e as HTMLElement).className}`.slice(0, 60)),
    allowed);
    expect(offenders).toEqual([]);
  });
}

test("case results are framed with the bracket device", async ({ page }) => {
  await page.goto("/es/casos-de-uso/passport/");
  await expect(page.locator("main .result.bracket")).toHaveCount(4);
});

test("cards do not lift or glow on hover", async ({ page }) => {
  await page.goto("/es/casos-de-uso/");
  const card = page.locator("main a.card").first();
  await card.hover();
  await page.waitForTimeout(400);
  const s = await card.evaluate((e) => ({ t: getComputedStyle(e).transform, sh: getComputedStyle(e).boxShadow }));
  expect(s.t === "none" || s.t === "matrix(1, 0, 0, 1, 0, 0)").toBe(true);
  expect(s.sh).toBe("none");
});
