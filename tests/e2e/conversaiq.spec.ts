import { expect, test } from "./fixtures";

const L = {
  es: { url: "/es/productos/conversaiq/", other: "/en/products/conversaiq/", badge: "Nuevo", ill: "Ilustrativo", contact: "/es/contacto/", maver: "/es/casos-de-uso/maver/", channels: ["Llamadas", "Chat", "Correo"] },
  en: { url: "/en/products/conversaiq/", other: "/es/productos/conversaiq/", badge: "New", ill: "Illustrative", contact: "/en/contact/", maver: "/en/use-cases/maver/", channels: ["Calls", "Chat", "Email"] },
};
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

    test("three real product screens, labelled illustrative, that open larger", async ({ page }) => {
      await page.goto(c.url);
      const figs = page.locator("main figure.shot");
      await expect(figs).toHaveCount(3);
      for (let i = 0; i < 3; i++) {
        const fig = figs.nth(i);
        await expect(fig.locator("figcaption")).toContainText(c.ill);
        const img = fig.locator("a img");
        await img.scrollIntoViewIfNeeded();
        await expect.poll(() => img.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth > 0)).toBe(true);
        expect(((await img.getAttribute("alt")) ?? "").length).toBeGreaterThan(40);
        await expect(img).toHaveAttribute("loading", "lazy");
        await expect(img).toHaveAttribute("width", /\d+/);
        const full = await fig.locator("a").getAttribute("href");
        expect(full).toMatch(new RegExp(`^/_astro/(dashboard|report|queue)-${loc}\\..+\\.webp$`));
        await expect(fig.locator("a")).toHaveAccessibleName(loc === "es" ? /Ver más grande$/ : /View larger$/);
        const width = await page.evaluate(async (src) => {
          const el = new Image();
          el.src = src;
          await el.decode();
          return el.naturalWidth;
        }, full!);
        expect(width).toBe(1920);
      }
      const text = await page.locator("body").innerText();
      for (const f of FORBIDDEN) expect(text).not.toContain(f);
    });

    test("shows no address of the ConversaIQ app", async ({ page }) => {
      await page.goto(c.url);
      const hosts = await page.locator("main a[href^='http']").evaluateAll((as) => as.map((a) => new URL((a as HTMLAnchorElement).href).hostname));
      expect(hosts.filter((h) => h !== "wa.me")).toEqual([]);
      expect(await page.content()).not.toMatch(/cloudfront\.net|amazonaws\.com|\/org\//);
    });

    test("covers calls, chat and email", async ({ page }) => {
      await page.goto(c.url);
      await expect(page.locator("main .channels > li h3")).toHaveText(c.channels);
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
