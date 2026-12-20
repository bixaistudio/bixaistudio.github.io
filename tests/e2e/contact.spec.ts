import { expect, test } from "./fixtures";

const EMAIL = "eduardo.toledo@bixaistudio.com";
const cases = [
  { locale: "es", path: "/es/contacto/", other: "/en/contact/", labels: ["Nombre", "Empresa", "Email", "Mensaje"], send: "Enviar", legend: "* obligatorio", error: "No pudimos enviar el mensaje", success: "Gracias", mailOpened: "Abriendo tu aplicación de correo" },
  { locale: "en", path: "/en/contact/", other: "/es/contacto/", labels: ["Name", "Company", "Email", "Message"], send: "Send", legend: "* required", error: "We couldn't send your message", success: "Thank you", mailOpened: "Opening your email app" },
] as const;
// Labels carry a visible aria-hidden "*"; match the label text prefix.
const lab = (l: string) => new RegExp(`^${l}`);
const forbidden = ["10–12", "10-12", "15%", "30%", "80%", "$0.09", "0.09"];

for (const c of cases) {
  test.describe(`contact ${c.locale}`, () => {
    test("one h1; labels are associated with inputs", async ({ page }) => {
      await page.goto(c.path);
      await expect(page.locator("h1")).toHaveCount(1);
      for (const l of c.labels) await expect(page.getByLabel(lab(l))).toBeVisible();
      await expect(page.getByLabel(lab(c.labels[0]))).toHaveAttribute("autocomplete", "name");
      await expect(page.getByLabel(lab(c.labels[1]))).toHaveAttribute("autocomplete", "organization");
      await expect(page.getByLabel(lab(c.labels[2]))).toHaveAttribute("autocomplete", "email");
    });

    test("required fields have a visible aria-hidden marker and a legend", async ({ page }) => {
      await page.goto(c.path);
      await expect(page.getByText(c.legend, { exact: true })).toBeVisible();
      await expect(page.locator("label .req[aria-hidden='true']")).toHaveCount(3);
      for (const id of ["contact-name", "contact-email", "contact-message"]) await expect(page.locator("#" + id)).toHaveAttribute("required", "");
      await expect(page.locator("label[for='contact-company'] .req")).toHaveCount(0);
    });

    test("required validation shows inline errors and focuses the first", async ({ page }) => {
      await page.goto(c.path);
      await page.getByRole("button", { name: c.send }).click();
      const name = page.getByLabel(lab(c.labels[0]));
      await expect(name).toHaveAttribute("aria-invalid", "true");
      await expect(name).toBeFocused();
      await expect(page.locator(".field-error")).toHaveCount(3);
      await expect(page.getByLabel(lab(c.labels[1]))).not.toHaveAttribute("aria-invalid", "true");
    });

    test("with no endpoint, a valid submit opens the mail app with a neutral status and keeps values", async ({ page }) => {
      await page.goto(c.path);
      await page.getByLabel(lab(c.labels[0])).fill("Ana Pérez");
      await page.getByLabel(lab(c.labels[2])).fill("ana@acme.co");
      await page.getByLabel(lab(c.labels[3])).fill("Hola");
      await page.getByRole("button", { name: c.send }).click();
      const status = page.locator("[data-status]");
      await expect(status).toHaveAttribute("aria-live", "polite");
      const link = status.locator('a[href^="mailto:"]');
      await expect(status).toContainText(c.mailOpened);
      await expect(status).not.toContainText(c.error);
      await expect(status).not.toContainText(c.success);
      await expect(link).toHaveAttribute("href", new RegExp(`^mailto:${EMAIL.replace(".", "\\.")}\\?`));
      await expect(page.getByLabel(lab(c.labels[0]))).toHaveValue("Ana Pérez");
      await expect(page.getByRole("button", { name: c.send })).toBeEnabled();
    });

    test("no-JS submit targets mailto, not a POST to the static host", async ({ page }) => {
      await page.goto(c.path);
      const form = page.locator("form[data-contact-form]");
      await expect(form).toHaveAttribute("action", `mailto:${EMAIL}`);
      await expect(form).toHaveAttribute("enctype", "text/plain");
    });

    test("honeypot is off-screen, not tabbable, aria-hidden", async ({ page }) => {
      await page.goto(c.path);
      const hp = page.locator('input[name="website"]');
      await expect(hp).toHaveAttribute("tabindex", "-1");
      await expect(hp).toHaveAttribute("autocomplete", "off");
      await expect(hp).toHaveAttribute("aria-hidden", "true");
      const box = await hp.boundingBox();
      expect(box === null || box.x + box.width <= 0).toBe(true);
      await page.getByLabel(lab(c.labels[3])).focus();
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

    test("WhatsApp number is shown and links to wa.me", async ({ page }) => {
      await page.goto(c.path);
      const wa = page.locator('main a[href^="https://wa.me/573166182161"]').filter({ hasText: "+57 316 6182161" });
      await expect(wa).toBeVisible();
      await expect(wa).toHaveAttribute("rel", /noopener/);
    });

    test("switcher lands on the other contact URL; contact is reached by the header button, not a menu link", async ({ page }) => {
      await page.goto(c.path);
      await expect(page.locator(".lang-switch")).toHaveAttribute("href", c.other);
      await expect(page.locator('header nav a[aria-current="page"]')).toHaveCount(0);
      await expect(page.locator(".site-header a.cta")).toHaveAttribute("href", c.path);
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
