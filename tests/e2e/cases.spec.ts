import { expect, test } from "./fixtures";

const L = {
  es: { index: "/es/casos-de-uso/", other: "/en/use-cases/", base: "/es/casos-de-uso/", cq: "/es/productos/conversaiq/" },
  en: { index: "/en/use-cases/", other: "/es/casos-de-uso/", base: "/en/use-cases/", cq: "/en/products/conversaiq/" },
} as const;
const slugs = ["maver", "passport", "convatec"] as const;

for (const loc of ["es", "en"] as const) {
  const o = loc === "es" ? "en" : "es";
  test.describe(`cases ${loc}`, () => {
    test("index: one h1, three cards to detail routes, nav current", async ({ page }) => {
      await page.goto(L[loc].index);
      await expect(page.locator("h1")).toHaveCount(1);
      const cards = page.locator("main a.card");
      await expect(cards).toHaveCount(3);
      for (let i = 0; i < 3; i++) await expect(cards.nth(i)).toHaveAttribute("href", `${L[loc].base}${slugs[i]}/`);
      const cur = page.locator('header nav a[aria-current="page"]');
      await expect(cur).toHaveCount(1);
      await expect(cur).toHaveAttribute("href", L[loc].index);
      await expect(page.locator("header .lang-switch")).toHaveAttribute("href", L[o].index);
    });

    for (const slug of slugs) {
      test(`detail ${slug}`, async ({ page }) => {
        const url = `${L[loc].base}${slug}/`;
        const otherUrl = `${L[o].base}${slug}/`;
        await page.goto(url);
        await expect(page.locator("h1")).toHaveCount(1);
        const cur = page.locator('header nav a[aria-current="page"]');
        await expect(cur).toHaveCount(1);
        await expect(cur).toHaveAttribute("href", L[loc].index);

        const sw = page.locator("header .lang-switch");
        await expect(sw).toHaveAttribute("href", otherUrl);

        // Overflow at 320
        await page.setViewportSize({ width: 320, height: 800 });
        expect(await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth)).toBe(false);

        // External links
        const ext = page.locator('main a[target="_blank"]:not([href^="https://wa.me/"])'); // the WhatsApp CTA is checked in layout.spec
        const n = await ext.count();
        if (slug === "convatec") expect(n).toBe(0);
        else expect(n).toBe(1);
        for (let i = 0; i < n; i++) await expect(ext.nth(i)).toHaveAttribute("rel", /noopener/);

        // Stack
        const stack = page.locator("main .stack-chips");
        if (slug === "convatec") {
          await expect(stack).toHaveCount(0);
          await expect(page.locator("main ul:empty")).toHaveCount(0);
          await expect(page.locator("main .stack-heading")).toHaveCount(0);
        } else {
          await expect(stack).toHaveCount(1);
        }

        // Cross link
        const cq = page.locator(`main a[href="${L[loc].cq}"]`);
        await expect(cq).toHaveCount(slug === "maver" ? 1 : 0);

        await page.setViewportSize({ width: 1280, height: 800 });
        await sw.click();
        await expect(page).toHaveURL(new RegExp(`${otherUrl}$`));
        await expect(page.locator("h1")).toHaveCount(1);
      });
    }

    test("detail back link returns to index", async ({ page }) => {
      await page.goto(`${L[loc].base}passport/`);
      await page.locator("main a.back").click();
      await expect(page).toHaveURL(new RegExp(`${L[loc].index}$`));
    });
  });
}

for (const [path, n] of [["/es/casos-de-uso/maver/", 2], ["/en/use-cases/maver/", 2], ["/es/casos-de-uso/passport/", 4], ["/en/use-cases/passport/", 4]] as const) {
  test(`${path} shows ${n} product cards`, async ({ page }) => {
    await page.goto(path);
    const cards = page.locator("main .product-card");
    await expect(cards).toHaveCount(n);
    for (let i = 0; i < n; i++) await expect(cards.nth(i).locator("h3")).toHaveCount(1);
    if (path.includes("maver")) await expect(page.locator('main a[href="https://www.invmaver.com"]')).toHaveCount(1);
  });
}
