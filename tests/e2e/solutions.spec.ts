import { expect, test } from "./fixtures";

const ids = ["ai-agents", "multi-agent", "machine-learning", "data-mlops", "aeo", "ai-governance-maturity"];
const cases = [
  { locale: "es", home: "/es/", path: "/es/servicios/", assessment: "/es/diagnostico-ia/", how: "Cómo funciona" },
  { locale: "en", home: "/en/", path: "/en/services/", assessment: "/en/ai-assessment/", how: "How it works" },
] as const;

for (const c of cases) {
  test.describe(`solutions ${c.locale}`, () => {
    test("six sections under two pillar headings, single h1", async ({ page }) => {
      await page.goto(c.path);
      for (const id of ids) await expect(page.locator(`main section#${id}`)).toHaveCount(1);
      await expect(page.locator("h1")).toHaveCount(1);
      await expect(page.locator("main h2.group")).toHaveCount(2);
      await expect(page.locator("main section.pillar h3")).toHaveCount(6);
    });

    test("services page points to the assessment", async ({ page }) => {
      await page.goto(c.path);
      await expect(page.locator("main").locator(`a[href="${c.assessment}"]`).first()).toBeVisible();
    });

    test("each How it works opens with keyboard Enter", async ({ page }) => {
      await page.goto(c.path);
      for (const id of ids) {
        const d = page.locator(`#${id} details`);
        await expect(d).toHaveCount(1);
        await d.locator("summary").focus();
        await expect(d.locator("summary")).toContainText(c.how);
        await page.keyboard.press("Enter");
        await expect(d).toHaveAttribute("open", "");
      }
    });

    test("home pillar links reach existing anchors", async ({ page }) => {
      await page.goto(c.home);
      expect(await page.locator("#pillars a").count()).toBe(10);
      for (let i = 0; i < 5; i++) {
        await page.goto(c.home);
        await page.locator("#pillars a").nth(i).click();
        await expect(page).toHaveURL(new RegExp(`${c.path}#${ids[i]}$`));
        await expect(page.locator(`#${ids[i]}`)).toBeVisible();
      }
    });

    test("home line for data and architecture lands on its section", async ({ page }) => {
      await page.goto(c.home);
      await page.locator('#pillars a[href$="#foundations"]').click();
      await expect(page).toHaveURL(/\/(gobernanza-ia|ai-governance)\/#foundations$/);
      await expect(page.locator("#foundations h2")).toBeInViewport();
      await expect(page.locator("#foundations h3")).toHaveCount(2);
    });

    test("nav marks only the current page with aria-current", async ({ page }) => {
      await page.goto(c.path);
      const current = page.locator('header nav a[aria-current="page"]');
      await expect(current).toHaveCount(1);
      await expect(current).toHaveAttribute("href", c.path);
    });

    test("no horizontal overflow at 320px", async ({ page }) => {
      await page.setViewportSize({ width: 320, height: 800 });
      await page.goto(c.path);
      const over = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
      expect(over).toBe(false);
    });
  });
}

for (const path of ["/es/servicios/", "/en/services/"]) {
  test(`${path} opens with two compact pillar cards that jump to each group`, async ({ page }) => {
    await page.goto(path);
    const cards = page.locator("main .overview a.overview-card");
    await expect(cards).toHaveCount(2);
    await expect(cards.nth(0)).toHaveAttribute("href", "#ai-solutions");
    await expect(cards.nth(1)).toHaveAttribute("href", "#governance-maturity");
    await expect(page.locator("main h2.group#ai-solutions")).toHaveCount(1);
    await expect(page.locator("main h2.group#governance-maturity")).toHaveCount(1);
    await cards.nth(1).click();
    await expect(page).toHaveURL(/#governance-maturity$/);
    await expect(page.locator("#governance-maturity")).toBeInViewport();
  });
}
