import { expect, test } from "./fixtures";

const cases = [
  { locale: "es", path: "/es/diagnostico-ia/", landing: "/es/asistente-whatsapp/", other: "/en/ai-assessment/", contact: "/es/contacto/", cta: "Agenda una llamada", illustrative: "Ilustrativo", basePayback: "11,8", mediumPayback: "9,8", na: "No aplica", ladder: ["Evaluar", "Piloto", "Construir y operar"], at: "En la línea", projectLabel: "Costo del proyecto (COP)", caseSlugs: ["/es/casos-de-uso/maver/", "/es/casos-de-uso/passport/", "/es/casos-de-uso/convatec/"] },
  { locale: "en", path: "/en/ai-assessment/", landing: "/en/whatsapp-assistant/", other: "/es/diagnostico-ia/", contact: "/en/contact/", cta: "Book a call", illustrative: "Illustrative", basePayback: "11.6", mediumPayback: "9.8", na: "n/a", ladder: ["Assess", "Pilot", "Build & run"], at: "At the line", projectLabel: "Project cost (USD)", caseSlugs: ["/en/use-cases/maver/", "/en/use-cases/passport/", "/en/use-cases/convatec/"] },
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

    test("offer ladder follows the timeline, three steps with credits", async ({ page }) => {
      const sec = page.locator("#offers");
      await expect(sec.locator("ol > li")).toHaveCount(3);
      for (const name of c.ladder) await expect(sec.locator("h3", { hasText: name })).toHaveCount(1);
      await expect(sec.locator(".credit")).toHaveCount(2);
      const order = await page.evaluate(() => {
        const t = document.querySelector("#timeline")!, o = document.querySelector("#offers")!;
        return t.compareDocumentPosition(o) & Node.DOCUMENT_POSITION_FOLLOWING;
      });
      expect(order).toBeTruthy();
    });

    test("case cards: three qualitative cards linking to their cases", async ({ page }) => {
      const sec = page.locator("#cases");
      await expect(sec.locator("h2")).toHaveCount(1);
      await expect(sec.locator("article")).toHaveCount(3);
      for (const [i, slug] of c.caseSlugs.entries()) {
        const link = sec.locator("article").nth(i).locator("a");
        await expect(link).toHaveCount(1);
        await expect(link).toHaveAttribute("href", slug);
      }
      expect(await sec.innerText()).not.toMatch(/we measure|medimos/i); // do not claim we measured what the cases do not state
      expect(await sec.innerText()).not.toMatch(/\d/); // metric names and directions only, no figures
    });

    test("primary CTA goes to contact", async ({ page }) => {
      const cta = page.locator("main").getByRole("link", { name: c.cta }).first();
      await expect(cta).toHaveAttribute("href", c.contact);
    });

    test("language switcher lands on the translated page", async ({ page }) => {
      await expect(page.locator("header").locator(`a[hreflang][href="${c.other}"]`)).toHaveCount(1);
    });

    test("this page is not in the 5-link menu, so no menu link is current", async ({ page }) => {
      await expect(page.locator('header nav a[aria-current="page"]')).toHaveCount(0);
    });

    test("calculator lives on the WhatsApp landing page; this page links to it", async ({ page }) => {
      await expect(page.locator("#calculator")).toHaveCount(0);
      await expect(page.locator(`main a[href="${c.landing}#calculator"]`)).toHaveCount(1);
      await expect(page.locator("#example table")).toBeVisible();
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
