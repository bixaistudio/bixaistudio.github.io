import { expect, test } from "./fixtures";

const data = {
  en: {
    steps: ["Enterprise architecture", "Data strategy and governance", "AI Strategy, Governance & Maturity", "AI solutions and products", "Adoption and operations"],
    services: "/en/services/",
    pages: ["/en/enterprise-architecture/", "/en/data-governance/", "/en/ai-governance/"],
    cta: "Book a call",
    contact: "/en/contact/",
    assessment: "/en/ai-assessment/",
    assessmentCta: "See the AI Value Assessment",
    startSteps: ["Assess", "Pilot", "Build & run"],
    faqNew: ["How do we start?", "How do you justify the ROI?"],
    cases: ["/en/use-cases/maver/", "/en/use-cases/passport/", "/en/use-cases/convatec/"],
  },
  es: {
    steps: ["Arquitectura empresarial", "Estrategia y gobernanza de datos", "Estrategia, gobernanza y madurez de IA", "Soluciones y productos de IA", "Adopción y operación"],
    services: "/es/servicios/",
    pages: ["/es/arquitectura-empresarial/", "/es/gobernanza-datos/", "/es/gobernanza-ia/"],
    cta: "Agenda una llamada",
    contact: "/es/contacto/",
    assessment: "/es/diagnostico-ia/",
    assessmentCta: "Ver el diagnóstico de valor en IA",
    startSteps: ["Evaluar", "Piloto", "Construir y operar"],
    faqNew: ["¿Cómo empezamos?", "¿Cómo justifican el retorno de la inversión?"],
    cases: ["/es/casos-de-uso/maver/", "/es/casos-de-uso/passport/", "/es/casos-de-uso/convatec/"],
  },
} as const;
const STACK = ["AWS", "MLflow", "DVC", "XGBoost", "BERT", "LangGraph", "Whisper"];

for (const locale of ["en", "es"] as const) {
  test.describe(`home ${locale}`, () => {
    const d = data[locale];
    test.beforeEach(async ({ page }) => {
      await page.goto(`/${locale}/`);
    });

    test("exactly one h1", async ({ page }) => {
      await expect(page.locator("h1")).toHaveCount(1);
    });

    test("five numbered steps in order; each opens its page, or its Services section", async ({ page }) => {
      const cards = page.locator("#flow ol > li a");
      await expect(page.locator("#flow ol > li h3")).toHaveText([...d.steps]);
      const hrefs = await cards.evaluateAll((as) => as.map((a) => a.getAttribute("href")));
      expect(hrefs).toEqual([...d.pages, `${d.services}#ai-solutions`, `${d.services}#adoption-operations`]);
    });

    test("the flow offers the assessment to visitors who don't know their step", async ({ page }) => {
      await expect(page.locator("#flow .help a")).toHaveAttribute("href", d.assessment);
    });

    test("primary CTA links to contact", async ({ page }) => {
      const cta = page.locator("main").getByRole("link", { name: d.cta }).first();
      await expect(cta).toHaveAttribute("href", d.contact);
    });


    test("hero offers the assessment as the secondary action; primary stays Book a call", async ({ page }) => {
      const actions = page.locator(".hero .actions");
      await expect(actions.getByRole("link", { name: d.assessmentCta })).toHaveAttribute("href", d.assessment);
      await expect(actions.getByRole("link", { name: d.cta })).toHaveAttribute("href", d.contact);
    });

    test("start-here band has three steps and links to the assessment", async ({ page }) => {
      const band = page.locator("#start");
      await expect(band.locator("ol > li")).toHaveCount(3);
      for (const name of d.startSteps) await expect(band.locator("h3", { hasText: name })).toHaveCount(1);
      await expect(band.locator(`a[href="${d.assessment}"]`)).toHaveCount(1);
      await expect(band.locator(".credit")).toHaveCount(2); // assess and pilot fees are credited forward
      expect(await band.innerText()).not.toMatch(/\$|COP\s?\d|USD\s?\d/);
    });


    test("FAQ includes the where-to-start and ROI questions", async ({ page }) => {
      for (const q of d.faqNew) await expect(page.locator("#faq summary", { hasText: q })).toHaveCount(1);
    });

    test("FAQ opens on click and on Enter", async ({ page }) => {
      const items = page.locator("#faq details");
      expect(await items.count()).toBeGreaterThanOrEqual(4);
      expect(await items.count()).toBeLessThanOrEqual(7);
      await items.nth(0).locator("summary").click();
      await expect(items.nth(0)).toHaveAttribute("open", "");
      await items.nth(1).locator("summary").focus();
      await page.keyboard.press("Enter");
      await expect(items.nth(1)).toHaveAttribute("open", "");
    });

    test("client cards link to the case routes", async ({ page }) => {
      const hrefs = await page.locator("#clients a").evaluateAll((as) => as.map((a) => a.getAttribute("href")));
      expect(hrefs).toEqual([...d.cases]);
    });

    test("stack strip shows exactly the confirmed names", async ({ page }) => {
      const names = await page.locator("#stack li").allInnerTexts();
      expect(names.map((n) => n.trim())).toEqual(STACK);
    });

    test("Organization JSON-LD is parseable", async ({ page }) => {
      const raw = await page.locator('script[type="application/ld+json"]').allTextContents();
      const parsed = raw.map((r) => JSON.parse(r));
      const org = parsed.flat().find((j) => j["@type"] === "Organization");
      expect(org).toBeTruthy();
      expect(org.name).toBe("BixAI Studio");
      expect(org.logo).toMatch(/^https:\/\/.+\/img\/logo\.png$/);
      expect(org.sameAs).toContain("https://www.linkedin.com/company/bixaistudio");
    });

    test("featured product links to ConversaIQ and mockup is labeled", async ({ page }) => {
      const link = page.locator("#product a").first();
      await expect(link).toHaveAttribute("href", locale === "en" ? "/en/products/conversaiq/" : "/es/productos/conversaiq/");
      await expect(page.locator("#product")).toContainText(locale === "en" ? "Illustrative" : "Ilustrativo");
    });

    test("no horizontal overflow at 320px", async ({ page }) => {
      await page.setViewportSize({ width: 320, height: 700 });
      await page.goto(`/${locale}/`);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      expect(overflow).toBeLessThanOrEqual(0);
    });
  });
}
