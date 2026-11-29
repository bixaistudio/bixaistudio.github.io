import { expect, test } from "@playwright/test";

const L = {
  es: { url: "/es/productos/conversaiq/", other: "/en/products/conversaiq/", badge: "Nuevo", ill: "Ilustrativo", contact: "/es/contacto/", maver: "/es/casos-de-uso/maver/" },
  en: { url: "/en/products/conversaiq/", other: "/es/productos/conversaiq/", badge: "New", ill: "Illustrative", contact: "/en/contact/", maver: "/en/use-cases/maver/" },
} as const;
const FORBIDDEN = ["10–12", "10-12", "15%", "30%", "80%", "$0.09", "0.09"];

for (const loc of ["es", "en"] as const) {
  const c = L[loc];
  test.describe(`conversaiq ${loc}`, () => {
    test("structure: h1, badge, steps, features, demo CTA", async ({ page }) => {
      await page.goto(c.url);
      await expect(page.locator("h1")).toHaveCount(1);
      await expect(page.locator("main .badge", { hasText: c.badge }).first()).toBeVisible();
      await expect(page.locator("main .steps > li")).toHaveCount(4);
      await expect(page.locator("main .steps h3")).toHaveCount(0);
      await expect(page.locator("main .axes > .card")).toHaveCount(2);
      await expect(page.locator("main .features > li")).toHaveCount(6);
      const demo = page.locator("main .hero a.btn, main .hero a[href]").filter({ hasText: /demo/i }).first();
      await expect(demo).toHaveAttribute("href", c.contact);
    });

    test("three illustrative mockups, no images, no forbidden numbers", async ({ page }) => {
      await page.goto(c.url);
      const figs = page.locator("main figure.mockup-fig");
      await expect(figs).toHaveCount(3);
      for (let i = 0; i < 3; i++) {
        await expect(figs.nth(i).locator("figcaption")).toContainText(c.ill);
        await expect(figs.nth(i).locator('[aria-hidden="true"]').first()).toBeAttached();
      }
      await expect(page.locator("main img")).toHaveCount(0);
      const mockText = (await page.locator("main .frame").allInnerTexts()).join(" ");
      const bad = loc === "es" ? ["Clause", "Campaign", "Agent ", "Call "] : ["Cláusula", "Campaña", "Asesor", "Llamada"];
      for (const w of bad) expect(mockText).not.toContain(w);
      expect(mockText.length).toBeGreaterThan(20);
      const text = await page.locator("body").innerText();
      for (const f of FORBIDDEN) expect(text).not.toContain(f);
    });

    test("JSON-LD SoftwareApplication without offers or ratings", async ({ page }) => {
      await page.goto(c.url);
      const blocks = await page.locator('script[type="application/ld+json"]').allTextContents();
      const docs = blocks.map((b) => JSON.parse(b));
      const app = docs.find((d) => d["@type"] === "SoftwareApplication");
      expect(app).toBeTruthy();
      expect(app.name).toBe("ConversaIQ");
      expect(app.applicationCategory).toBe("BusinessApplication");
      expect(app.offers).toBeUndefined();
      expect(app.aggregateRating).toBeUndefined();
    });

    test("nav current, language switcher, no overflow at 320", async ({ page }) => {
      await page.goto(c.url);
      const cur = page.locator('header nav a[aria-current="page"]');
      await expect(cur).toHaveCount(1);
      await expect(cur).toHaveAttribute("href", c.url);
      await expect(page.locator("header .lang-switch")).toHaveAttribute("href", c.other);
      await page.setViewportSize({ width: 320, height: 800 });
      expect(await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth)).toBe(false);
    });

    test("Maver case cross-link resolves", async ({ page }) => {
      await page.goto(c.maver);
      await page.locator("main a.card", { hasText: "ConversaIQ" }).click();
      await expect(page).toHaveURL(new RegExp(`${c.url}$`));
      await expect(page.locator("h1")).toHaveText("ConversaIQ");
    });
  });
}
