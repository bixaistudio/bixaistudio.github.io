import { expect, test } from "@playwright/test";

const cases = [
  { locale: "es", home: "/es/", otherHome: "/en/", cta: "Agenda una llamada" },
  { locale: "en", home: "/en/", otherHome: "/es/", cta: "Book a call" },
] as const;

for (const c of cases) {
  test.describe(`layout ${c.locale}`, () => {
    test("seo head", async ({ page }) => {
      await page.goto(c.home);
      await expect(page.locator("html")).toHaveAttribute("lang", c.locale);
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", `https://bixaistudio.github.io${c.home}`);
      await expect(page.locator('link[rel="alternate"][hreflang]')).toHaveCount(3);
      await expect(page.locator('link[hreflang="es"]')).toHaveAttribute("href", "https://bixaistudio.github.io/es/");
      await expect(page.locator('link[hreflang="en"]')).toHaveAttribute("href", "https://bixaistudio.github.io/en/");
      await expect(page.locator('link[hreflang="x-default"]')).toHaveAttribute("href", "https://bixaistudio.github.io/es/");
      await expect(page.locator('meta[property="og:image"]')).toHaveAttribute("content", /^https:\/\/bixaistudio\.github\.io\//);
    });

    test("one h1, skip link first focusable, switcher, CTA", async ({ page }) => {
      await page.goto(c.home);
      await expect(page.locator("h1")).toHaveCount(1);
      await page.keyboard.press("Tab");
      await expect(page.locator(":focus")).toHaveAttribute("href", "#main");
      await expect(page.locator("main#main")).toHaveCount(1);
      await expect(page.locator(".lang-switch")).toHaveAttribute("href", c.otherHome);
      await expect(page.locator("header a.cta")).toHaveText(c.cta);
    });

    test("footer shows the current year and no raw placeholder", async ({ page }) => {
      await page.goto(c.home);
      const text = await page.locator("footer").innerText();
      expect(text).toContain(String(new Date().getFullYear()));
      expect(text).not.toContain("{year}");
    });

    test("mobile menu hidden until toggled", async ({ page }) => {
      await page.setViewportSize({ width: 375, height: 800 });
      await page.goto(c.home);
      const toggle = page.locator("[data-menu-toggle]");
      const list = page.locator("[data-menu-list]");
      await expect(list).toBeHidden();
      await expect(toggle).toHaveAttribute("aria-expanded", "false");
      await toggle.click();
      await expect(list).toBeVisible();
      await expect(toggle).toHaveAttribute("aria-expanded", "true");
      await page.keyboard.press("Escape");
      await expect(list).toBeHidden();
      await expect(toggle).toBeFocused();
    });

    test("mobile CTA visible without opening the menu, no overflow", async ({ page }) => {
      for (const width of [375, 320]) {
        await page.setViewportSize({ width, height: 800 });
        await page.goto(c.home);
        const cta = page.locator("header a.cta");
        await expect(cta).toBeVisible();
        await expect(cta).toHaveAttribute("href", c.locale === "es" ? "/es/contacto/" : "/en/contact/");
        await expect(page.locator("[data-menu-list]")).toBeHidden();
        const fits = await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);
        expect(fits).toBe(true);
      }
    });

    test("mobile menu closes on link click", async ({ page }) => {
      await page.setViewportSize({ width: 375, height: 800 });
      await page.goto(c.home);
      await page.evaluate(() => document.addEventListener("click", (e) => e.preventDefault()));
      const toggle = page.locator("[data-menu-toggle]");
      await toggle.click();
      await page.locator("[data-menu-list] a").first().click();
      await expect(toggle).toHaveAttribute("aria-expanded", "false");
      await expect(page.locator("[data-menu-list]")).toBeHidden();
    });

    // aria-current="page" on the active nav link cannot be asserted e2e yet: the only
    // page (home) is not in the nav. Cover it once Task 8+ pages exist.

    test("nav links visible without JavaScript", async ({ browser }) => {
      const ctx = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 375, height: 800 } });
      const page = await ctx.newPage();
      await page.goto(c.home);
      const links = page.locator("[data-menu-list] a:not(.lang-switch)");
      await expect(links).toHaveCount(5);
      for (let i = 0; i < 5; i++) await expect(links.nth(i)).toBeVisible();
      await ctx.close();
    });
  });
}
