import { expect, test } from "@playwright/test";

const EMAIL = "eduardo.toledo@bixaistudio.com";
const cases = [
  { locale: "es", path: "/es/contacto/", other: "/en/contact/", labels: ["Nombre", "Empresa", "Email", "Mensaje"], send: "Enviar" },
  { locale: "en", path: "/en/contact/", other: "/es/contacto/", labels: ["Name", "Company", "Email", "Message"], send: "Send" },
] as const;
const forbidden = ["10–12", "10-12", "15%", "30%", "80%", "$0.09", "0.09"];

for (const c of cases) {
  test.describe(`contact ${c.locale}`, () => {
    test("one h1; labels are associated with inputs", async ({ page }) => {
      await page.goto(c.path);
      await expect(page.locator("h1")).toHaveCount(1);
      for (const l of c.labels) await expect(page.getByLabel(l, { exact: true })).toBeVisible();
      await expect(page.getByLabel(c.labels[0], { exact: true })).toHaveAttribute("autocomplete", "name");
      await expect(page.getByLabel(c.labels[1], { exact: true })).toHaveAttribute("autocomplete", "organization");
      await expect(page.getByLabel(c.labels[2], { exact: true })).toHaveAttribute("autocomplete", "email");
    });

    test("required validation shows inline errors and focuses the first", async ({ page }) => {
      await page.goto(c.path);
      await page.getByRole("button", { name: c.send }).click();
      const name = page.getByLabel(c.labels[0], { exact: true });
      await expect(name).toHaveAttribute("aria-invalid", "true");
      await expect(name).toBeFocused();
      await expect(page.locator(".field-error")).toHaveCount(3);
      await expect(page.getByLabel(c.labels[1], { exact: true })).not.toHaveAttribute("aria-invalid", "true");
    });

    test("with no endpoint, a valid submit shows the mailto fallback and keeps values", async ({ page }) => {
      await page.goto(c.path);
      await page.getByLabel(c.labels[0], { exact: true }).fill("Ana Pérez");
      await page.getByLabel(c.labels[2], { exact: true }).fill("ana@acme.co");
      await page.getByLabel(c.labels[3], { exact: true }).fill("Hola");
      await page.getByRole("button", { name: c.send }).click();
      const status = page.locator("[data-status]");
      await expect(status).toHaveAttribute("aria-live", "polite");
      const link = status.locator('a[href^="mailto:"]');
      await expect(link).toHaveAttribute("href", new RegExp(`^mailto:${EMAIL.replace(".", "\\.")}\\?`));
      await expect(page.getByLabel(c.labels[0], { exact: true })).toHaveValue("Ana Pérez");
      await expect(page.getByRole("button", { name: c.send })).toBeEnabled();
    });

    test("honeypot is off-screen, not tabbable, aria-hidden", async ({ page }) => {
      await page.goto(c.path);
      const hp = page.locator('input[name="website"]');
      await expect(hp).toHaveAttribute("tabindex", "-1");
      await expect(hp).toHaveAttribute("autocomplete", "off");
      await expect(hp).toHaveAttribute("aria-hidden", "true");
      const box = await hp.boundingBox();
      expect(box === null || box.x + box.width <= 0).toBe(true);
      await page.getByLabel(c.labels[3], { exact: true }).focus();
      await page.keyboard.press("Tab");
      await expect(hp).not.toBeFocused();
    });

    test("direct contact links", async ({ page }) => {
      await page.goto(c.path);
      await expect(page.locator(`main a[href="mailto:${EMAIL}"]`)).toBeVisible();
      const li = page.locator('main a[href*="linkedin.com"]');
      await expect(li).toHaveAttribute("rel", /noopener/);
      await expect(li).toHaveAttribute("target", "_blank");
    });

    test("switcher lands on the other contact URL; nav aria-current", async ({ page }) => {
      await page.goto(c.path);
      await expect(page.locator(".lang-switch")).toHaveAttribute("href", c.other);
      const current = page.locator('header nav a[aria-current="page"]');
      await expect(current).toHaveCount(1);
      await expect(current).toHaveAttribute("href", c.path);
    });

    test("JSON-LD ContactPage parses", async ({ page }) => {
      await page.goto(c.path);
      const blocks = await page.locator('script[type="application/ld+json"]').allTextContents();
      const parsed = blocks.map((b) => JSON.parse(b)).flat();
      expect(parsed.some((j) => j["@type"] === "ContactPage" && j.url.endsWith(c.path))).toBe(true);
    });

    test("no horizontal overflow at 320px and no forbidden strings", async ({ page }) => {
      await page.setViewportSize({ width: 320, height: 800 });
      await page.goto(c.path);
      expect(await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth)).toBe(false);
      const text = await page.locator("main").innerText();
      for (const f of forbidden) expect(text).not.toContain(f);
    });
  });
}
