import { expect, test } from "./fixtures";

const data = {
  en: {
    groups: ["AI Solutions", "AI Strategy, Governance & Maturity"],
    pillarHrefs: ["/en/services/#ai-agents", "/en/services/#multi-agent", "/en/services/#machine-learning", "/en/services/#data-mlops", "/en/services/#aeo", "/en/ai-governance/", "/en/ai-governance/", "/en/ai-governance/", "/en/ai-assessment/"],
    cta: "Book a call",
    contact: "/en/contact/",
    assessment: "/en/ai-assessment/",
    assessmentCta: "See the AI Value Assessment",
    proofWord: /payback/i,
    startSteps: ["Assess", "Pilot", "Build & run"],
    faqNew: ["How do we start?", "How do you justify the ROI?"],
    cases: ["/en/use-cases/maver/", "/en/use-cases/passport/", "/en/use-cases/convatec/"],
  },
  es: {
    groups: ["Soluciones de IA", "Estrategia, gobernanza y madurez de IA"],
    pillarHrefs: ["/es/servicios/#ai-agents", "/es/servicios/#multi-agent", "/es/servicios/#machine-learning", "/es/servicios/#data-mlops", "/es/servicios/#aeo", "/es/gobernanza-ia/", "/es/gobernanza-ia/", "/es/gobernanza-ia/", "/es/diagnostico-ia/"],
    cta: "Agenda una llamada",
    contact: "/es/contacto/",
    assessment: "/es/diagnostico-ia/",
    assessmentCta: "Ver el diagnóstico de valor en IA",
    proofWord: /recuperación/i,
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

    test("two pillar groups with nine cards", async ({ page }) => {
      await expect(page.locator("#pillars h3")).toHaveText([...d.groups]);
      await expect(page.locator("#pillars h4")).toHaveCount(9);
    });

    test("pillar cards link to services anchors, the governance page and the assessment", async ({ page }) => {
      const hrefs = await page.locator("#pillars a").evaluateAll((as) => as.map((a) => a.getAttribute("href")));
      expect(hrefs).toEqual([...d.pillarHrefs]);
    });

    test("primary CTA links to contact", async ({ page }) => {
      const cta = page.locator("main").getByRole("link", { name: d.cta }).first();
      await expect(cta).toHaveAttribute("href", d.contact);
    });

    test("proof bar has no digits", async ({ page }) => {
      const text = await page.locator("#proof").innerText();
      expect(text.trim().length).toBeGreaterThan(0);
      expect(text).not.toMatch(/\d/);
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

    test("proof bar names how value is measured", async ({ page }) => {
      await expect(page.locator("#proof")).toContainText(d.proofWord);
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

test("four-card governance group shows as two rows of two on desktop", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("/en/");
  const cards = page.locator("#pillars .group").nth(1).locator(".grid > *");
  await expect(cards).toHaveCount(4);
  const tops = await cards.evaluateAll((els) => els.map((e) => Math.round(e.getBoundingClientRect().top)));
  expect(tops[0]).toBe(tops[1]);
  expect(tops[2]).toBe(tops[3]);
  expect(tops[2]).toBeGreaterThan(tops[0]);
});
