import { expect, test } from "./fixtures";

// Stubs of the WebMCP API, installed before any page script runs: the older document.modelContext, and the
// December 2026 draft's window.toolManager.
const STUB = () => {
  const tools: Record<string, { execute: (i: object) => Promise<unknown> }> = {};
  (window as any).__tools = tools;
  (document as any).modelContext = {
    registerTool(t: { name: string; execute: (i: object) => Promise<unknown> }) {
      tools[t.name] = t;
    },
  };
};

const STUB_NEW = () => {
  const tools: Record<string, unknown> = {};
  (window as any).__tools = tools;
  (window as any).toolManager = {
    registerTool(t: { name: string; naturalLanguageProperties: { outputSchema: object } }) {
      if (t.naturalLanguageProperties.outputSchema) tools[t.name] = t;
      return Promise.resolve();
    },
  };
};

const toolNames = (page: import("@playwright/test").Page) => page.evaluate(() => Object.keys((window as any).__tools ?? {}).sort());

for (const path of ["/en/", "/es/asistente-whatsapp/", "/en/contact/"]) {
  test(`registers the three agent tools on ${path}`, async ({ page }) => {
    await page.addInitScript(STUB);
    await page.goto(path);
    await expect.poll(() => toolNames(page)).toEqual(["calculate_whatsapp_break_even", "get_bixai_contact", "get_bixai_services"]);
  });
}

test("registers the three agent tools on window.toolManager, and they answer", async ({ page }) => {
  await page.addInitScript(STUB_NEW);
  await page.goto("/en/");
  await expect.poll(() => toolNames(page)).toEqual(["calculate_whatsapp_break_even", "get_bixai_contact", "get_bixai_services"]);
  const out: any = await page.evaluate(() => (window as any).__tools.get_bixai_services.execute({}, { signal: new AbortController().signal }));
  expect(out.steps.length).toBeGreaterThan(0);
  const contact: any = await page.evaluate(() => (window as any).__tools.get_bixai_contact.execute({}));
  expect(contact.contactPage).toBe("https://bixaistudio.com/en/contact/");
});

test("root page registers the tools on the page the visitor lands on", async ({ browser }) => {
  const ctx = await browser.newContext({ locale: "es-CO" });
  const page = await ctx.newPage();
  await page.addInitScript(STUB);
  await page.goto("/");
  await expect(page).toHaveURL(/\/es\/$/);
  await expect.poll(() => toolNames(page)).toEqual(["calculate_whatsapp_break_even", "get_bixai_contact", "get_bixai_services"]);
  await ctx.close();
});

test("break-even tool agrees with the on-page calculator (Small COP preset)", async ({ page }) => {
  await page.addInitScript(STUB);
  await page.goto("/es/asistente-whatsapp/");
  await expect.poll(() => toolNames(page)).toContain("calculate_whatsapp_break_even");
  const headline = await page.locator('[data-out="be-headline"]').first().textContent();
  const out: any = await page.evaluate(() =>
    (window as any).__tools.calculate_whatsapp_break_even.execute({
      tasksPerMonth: 5000, minutesPerTask: 8, ratePerHour: 22000, projectCost: 40000000,
      runningCostPerYear: 12000000, whatsappCostPerYear: 3000000, reviewCostPerYear: 6000000,
    }),
  );
  expect(headline).toContain(`${out.breakEven.year1Percent}`);
  expect(out.breakEven.year1Percent).toBe(35);
});

test("without WebMCP the page logs no errors", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  await page.goto("/en/whatsapp-assistant/");
  await page.waitForLoadState("networkidle");
  expect(errors).toEqual([]);
});
