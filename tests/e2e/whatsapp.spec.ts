import { expect, test } from "./fixtures";

const cases = [
  { locale: "es", path: "/es/asistente-whatsapp/", contact: "/es/contacto/", summaryStart: "Mis cifras de la calculadora: 5.000 contactos", other: "/en/whatsapp-assistant/", illustrative: "Ilustrativo", basePayback: "11,8", mediumPayback: "9,8", na: "No aplica", at: "En la línea", projectLabel: "Costo del proyecto (COP)", ladder: ["Evaluar", "Piloto", "Construir y operar"] },
  { locale: "en", path: "/en/whatsapp-assistant/", contact: "/en/contact/", summaryStart: "My numbers from the calculator: 5,000 contacts", other: "/es/asistente-whatsapp/", illustrative: "Illustrative", basePayback: "11.6", mediumPayback: "9.8", na: "n/a", at: "At the line", projectLabel: "Project cost (USD)", ladder: ["Assess", "Pilot", "Build & run"] },
] as const;

for (const c of cases) {
  test.describe(`whatsapp landing ${c.locale}`, () => {
    test.beforeEach(async ({ page }) => {
      await page.goto(c.path);
    });

    test("one h1, WhatsApp in the hero, ladder, FAQ and a Service JSON-LD", async ({ page }) => {
      await expect(page.locator("h1")).toHaveCount(1);
      await expect(page.locator('.hero a[href^="https://wa.me/573166182161"]')).toHaveCount(1);
      await expect(page.locator("#offers ol > li")).toHaveCount(3);
      for (const name of c.ladder) await expect(page.locator("#offers h3", { hasText: name })).toHaveCount(1);
      await expect(page.locator("#faq details")).toHaveCount(4);
      const ld = await page.locator('script[type="application/ld+json"]').allTextContents();
      expect(ld.some((t) => JSON.parse(t).some?.((x: { "@type": string }) => x["@type"] === "Service") || JSON.parse(t)["@type"] === "Service")).toBe(true);
    });

    test("send your numbers: WhatsApp link and contact-form hand-off", async ({ page }) => {
      const wa = page.locator('#calculator a[data-send="whatsapp"]');
      const text = new URL((await wa.getAttribute("href"))!).searchParams.get("text")!;
      expect(text.startsWith(c.summaryStart)).toBe(true);
      await page.locator('#calculator a[data-send="form"]').click();
      await expect(page).toHaveURL(new RegExp(`${c.contact}$`));
      await expect(page.locator('textarea[name="message"]')).toHaveValue(text);
      await page.reload();
      await expect(page.locator('textarea[name="message"]')).toHaveValue(""); // used once
    });

    test("language switcher lands on the translated landing page", async ({ page }) => {
      await expect(page.locator("header").locator(`a[hreflang][href="${c.other}"]`)).toHaveCount(1);
    });

    test("calculator: hidden without JavaScript, page content still visible", async ({ browser }) => {
      const ctx = await browser.newContext({ javaScriptEnabled: false });
      const page = await ctx.newPage();
      await page.goto(c.path);
      await expect(page.locator("#calculator form")).toBeHidden();
      await expect(page.locator("#calculator table")).toBeHidden(); // no empty results table without JS
      await expect(page.locator("#calculator")).toBeHidden();
      await expect(page.locator("h1")).toBeVisible();
      await ctx.close();
    });

    test("calculator: starts on the small preset", async ({ page }) => {
      const form = page.locator("#calculator form");
      await expect(form).toBeVisible();
      await expect(form.locator('input[name="size"][value="small"]')).toBeChecked();
      const base = page.locator('#calculator [data-out="payback"][data-case="base"]');
      await expect(base).toHaveText(c.basePayback);
      await expect(page.locator("#calculator [aria-live]")).toHaveCount(1);
      await expect(page.locator("#calculator")).toContainText(c.illustrative); // results are labelled illustrative
    });

    test("calculator: editing volume recalculates; zero volume shows n/a", async ({ page }) => {
      const base = page.locator('#calculator [data-out="payback"][data-case="base"]');
      const before = await base.textContent();
      await page.locator('#calculator input[name="tasksPerMonth"]').fill("20000");
      await expect(base).not.toHaveText(before!);
      await page.locator('#calculator input[name="tasksPerMonth"]').fill("0");
      await expect(base).toHaveText(c.na);
      await expect(page.locator("#calculator")).not.toContainText(/NaN|Infinity/);
    });

    test("calculator: leads with the year-1 break-even and an honest position", async ({ page }) => {
      const headline = page.locator('#calculator [data-out="be-headline"]');
      await expect(headline).toBeVisible();
      await expect(headline).toContainText(/35\s?%/);
      await expect(page.locator('#calculator [data-out="position"][data-case="base"]')).toHaveText(c.at);
      // the cost hint is a description, not part of the field's name (read once, not twice)
      await expect(page.locator('#calculator input[name="projectCost"]')).toHaveAccessibleName(c.projectLabel);
      await expect(page.locator('#calculator input[name="reviewCostPerYear"]')).toBeVisible();
    });

    test("calculator: medium size refills the fields", async ({ page }) => {
      await page.locator('#calculator input[name="size"][value="medium"]').check();
      await expect(page.locator('#calculator input[name="tasksPerMonth"]')).toHaveValue("20000");
      await expect(page.locator('#calculator [data-out="payback"][data-case="base"]')).toHaveText(c.mediumPayback);
    });

    test("calculator: shows the minimum-volume note and every field is keyboard reachable", async ({ page }) => {
      await expect(page.locator("#calculator .min-volume")).toBeVisible();
      await page.locator('#calculator input[name="size"][value="small"]').focus();
      const seen = new Set<string>();
      for (let i = 0; i < 10; i++) {
        await page.keyboard.press("Tab");
        const name = await page.evaluate(() => (document.activeElement as HTMLInputElement | null)?.name ?? "");
        if (name) seen.add(name);
      }
      for (const n of ["tasksPerMonth", "minutesPerTask", "ratePerHour", "projectCost", "runningCostPerYear", "whatsappCostPerYear", "reviewCostPerYear"]) expect(seen.has(n), n).toBe(true);
    });

    test("calculator: huge numbers do not cause horizontal page scroll at 375px", async ({ page }) => {
      await page.setViewportSize({ width: 375, height: 800 });
      await page.locator('#calculator input[name="tasksPerMonth"]').fill("99999999999");
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(overflow).toBeLessThanOrEqual(0);
    });

  });
}
