import { expect, test } from "./fixtures";

const team = {
  es: [
    ["Eduardo Toledo", "Chief AI Officer (CAIO) · Estrategia, gobernanza y madurez de IA"],
    ["Eliana Pinto", "Gerente de Operaciones"],
    ["Andrés Guataquirá", "Líder de Desarrollo de Software"],
    ["Paula Sánchez", "Directora de Big Data"],
  ],
  en: [
    ["Eduardo Toledo", "Chief AI Officer (CAIO) · AI Strategy, Governance & Maturity"],
    ["Eliana Pinto", "Operations Manager"],
    ["Andrés Guataquirá", "Head of Software Development"],
    ["Paula Sánchez", "Head of Big Data"],
  ],
} as const;

const cases = [
  { locale: "es", path: "/es/nosotros/", other: "/en/about/", contact: "/es/contacto/" },
  { locale: "en", path: "/en/about/", other: "/es/nosotros/", contact: "/en/contact/" },
] as const;

const forbidden = ["10–12", "10-12", "15%", "30%", "80%", "$0.09", "0.09"];

for (const c of cases) {
  test.describe(`about ${c.locale}`, () => {
    test("one h1 and sane outline", async ({ page }) => {
      await page.goto(c.path);
      await expect(page.locator("h1")).toHaveCount(1);
      await expect(page.locator("main h2")).toHaveCount(4);
    });

    test("exactly four team cards with names and roles", async ({ page }) => {
      await page.goto(c.path);
      const cards = page.locator("main .team-card");
      await expect(cards).toHaveCount(4);
      for (let i = 0; i < team[c.locale].length; i++) {
        await expect(cards.nth(i).locator("h3")).toHaveText(team[c.locale][i][0]);
        await expect(cards.nth(i)).toContainText(team[c.locale][i][1]);
      }
    });

    test("three why-cards and the same three steps as the homepage", async ({ page }) => {
      await page.goto(c.path);
      await expect(page.locator("main .why-card")).toHaveCount(3);
      await expect(page.locator("main ol li")).toHaveCount(3);
      await expect(page.locator("main ol li h3")).toHaveText(c.locale === "es" ? ["Evaluar", "Piloto", "Construir y operar"] : ["Assess", "Pilot", "Build & run"]);
    });

    test("CTA links to contact", async ({ page }) => {
      await page.goto(c.path);
      await expect(page.locator(`main a[href="${c.contact}"]`).first()).toBeVisible();
    });

    test("language switcher lands on the other About URL", async ({ page }) => {
      await page.goto(c.path);
      await expect(page.locator(".lang-switch")).toHaveAttribute("href", c.other);
    });

    test("nav marks About with aria-current", async ({ page }) => {
      await page.goto(c.path);
      const current = page.locator('header nav a[aria-current="page"]');
      await expect(current).toHaveCount(1);
      await expect(current).toHaveAttribute("href", c.path);
    });

    test("JSON-LD parses and contains no person names", async ({ page }) => {
      await page.goto(c.path);
      const blocks = await page.locator('script[type="application/ld+json"]').allTextContents();
      expect(blocks.length).toBeGreaterThan(0);
      for (const b of blocks) {
        expect(() => JSON.parse(b)).not.toThrow();
        for (const [name] of team.en) {
          expect(b).not.toContain(name);
          expect(b).not.toContain(name.split(" ")[0]);
        }
      }
    });

    test("no horizontal overflow at 320px", async ({ page }) => {
      await page.setViewportSize({ width: 320, height: 800 });
      await page.goto(c.path);
      const over = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
      expect(over).toBe(false);
    });

    test("no forbidden numeric strings", async ({ page }) => {
      await page.goto(c.path);
      const text = await page.locator("main").innerText();
      for (const f of forbidden) expect(text).not.toContain(f);
    });
  });
}
