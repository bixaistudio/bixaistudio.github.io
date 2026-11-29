import { expect, test } from "./fixtures";

const cases = [
  { locale: "es", path: "/es/diagnostico-ia/", other: "/en/ai-assessment/", contact: "/es/contacto/", cta: "Agenda una llamada", illustrative: "Ilustrativo", basePayback: "10,3" },
  { locale: "en", path: "/en/ai-assessment/", other: "/es/diagnostico-ia/", contact: "/en/contact/", cta: "Book a call", illustrative: "Illustrative", basePayback: "10.2" },
] as const;

for (const c of cases) {
  test.describe(`assessment ${c.locale}`, () => {
    test.beforeEach(async ({ page }) => {
      await page.goto(c.path);
    });

    test("one h1 and the expected structure", async ({ page }) => {
      await expect(page.locator("h1")).toHaveCount(1);
      await expect(page.locator("#get li")).toHaveCount(6);
      await expect(page.locator("#timeline ol > li")).toHaveCount(3);
      await expect(page.locator("#fit .good li")).toHaveCount(4);
      await expect(page.locator("#fit .think li")).toHaveCount(4);
      await expect(page.locator("#method details")).toHaveCount(0); // method is always visible
    });

    test("worked example is labelled illustrative with three scenarios", async ({ page }) => {
      const ex = page.locator("#example");
      await expect(ex).toContainText(c.illustrative);
      await expect(ex.locator("thead th")).toHaveCount(4); // label column + 3 scenarios
      await expect(ex.locator("tbody tr")).toHaveCount(4);
    });

    test("worked example uses the small WhatsApp scenario", async ({ page }) => {
      const ex = page.locator("#example");
      await expect(ex).toContainText("WhatsApp");
      const paybackRow = ex.locator("tbody tr").nth(2);
      await expect(paybackRow.locator("td").nth(1)).toHaveText(c.basePayback); // base column
    });

    test("primary CTA goes to contact", async ({ page }) => {
      const cta = page.locator("main").getByRole("link", { name: c.cta }).first();
      await expect(cta).toHaveAttribute("href", c.contact);
    });

    test("language switcher lands on the translated page", async ({ page }) => {
      await expect(page.locator("header").locator(`a[hreflang][href="${c.other}"]`)).toHaveCount(1);
    });

    test("nav marks this page as current", async ({ page }) => {
      await expect(page.locator('header nav a[aria-current="page"]')).toHaveAttribute("href", c.path);
    });

    for (const width of [1024, 1280]) {
      test(`header fits at ${width}px`, async ({ page }) => {
        await page.setViewportSize({ width, height: 800 });
        await page.goto(c.path);
        const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
        expect(overflow).toBeLessThanOrEqual(0);
        await expect(page.locator("header a.cta")).toBeVisible();
        const box = await page.locator("header .bar").boundingBox();
        expect(box!.height).toBeLessThan(90); // one row, not wrapped
      });
    }
  });
}
