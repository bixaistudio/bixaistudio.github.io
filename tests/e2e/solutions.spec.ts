import { expect, test } from "./fixtures";

const ids = ["ai-agents", "multi-agent", "machine-learning", "data-mlops", "ai-strategy-governance"];
const cases = [
  { locale: "es", home: "/es/", path: "/es/servicios/", assessment: "/es/diagnostico-ia/", how: "Cómo funciona" },
  { locale: "en", home: "/en/", path: "/en/services/", assessment: "/en/ai-assessment/", how: "How it works" },
] as const;

for (const c of cases) {
  test.describe(`solutions ${c.locale}`, () => {
    test("five sections with exact anchors, single h1", async ({ page }) => {
      await page.goto(c.path);
      for (const id of ids) await expect(page.locator(`main section#${id}`)).toHaveCount(1);
      await expect(page.locator("h1")).toHaveCount(1);
      await expect(page.locator("main section.pillar h2")).toHaveCount(5);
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
      const n = await page.locator("#pillars a").count();
      expect(n).toBe(5);
      for (let i = 0; i < n; i++) {
        await page.goto(c.home);
        await page.locator("#pillars a").nth(i).click();
        await expect(page).toHaveURL(new RegExp(`${c.path}#${ids[i]}$`));
        await expect(page.locator(`#${ids[i]}`)).toBeVisible();
      }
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
