import { expect, test } from "./fixtures";

const cases = [
  { locale: "es", home: "/es/", otherHome: "/en/", cta: "Agenda una llamada", greeting: "Hola BixAI Studio, quiero hablar sobre IA para mi negocio.", pages: ["/es/", "/es/servicios/", "/es/diagnostico-ia/", "/es/asistente-whatsapp/", "/es/casos-de-uso/maver/", "/es/contacto/"], noBand: ["/es/contacto/"] },
  { locale: "en", home: "/en/", otherHome: "/es/", cta: "Book a call", greeting: "Hi BixAI Studio, I'd like to talk about AI for my business.", pages: ["/en/", "/en/services/", "/en/ai-assessment/", "/en/whatsapp-assistant/", "/en/use-cases/maver/", "/en/contact/"], noBand: ["/en/contact/"] },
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

    test("WhatsApp link in the footer and every CTA band, with the locale greeting", async ({ page }) => {
      for (const path of c.pages) {
        await page.goto(path);
        const foot = page.locator('footer a[href^="https://wa.me/573166182161"]');
        await expect(foot, path).toHaveCount(1);
        await expect(foot).toHaveAttribute("target", "_blank");
        await expect(foot).toHaveAttribute("rel", /noopener/);
        const bands = page.locator(".cta-band");
        if (!(c.noBand as readonly string[]).includes(path)) expect(await bands.count(), path).toBeGreaterThanOrEqual(1);
        for (let i = 0; i < (await bands.count()); i++) {
          const href = await bands.nth(i).locator('a[href^="https://wa.me/573166182161"]').getAttribute("href");
          expect(href, path).not.toBeNull();
          expect(new URL(href!).searchParams.get("text")).toBe(c.greeting);
        }
      }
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

    test("nav links visible without JavaScript", async ({ browser }) => {
      const ctx = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 375, height: 800 } });
      const page = await ctx.newPage();
      await page.goto(c.home);
      const links = page.locator("[data-menu-list] a:not(.lang-switch)");
      await expect(links).toHaveCount(6);
      for (let i = 0; i < 6; i++) await expect(links.nth(i)).toBeVisible();
      await ctx.close();
    });
  });
}
