import { expect, test } from "@playwright/test";

const SVG = 'svg[role="img"][data-agent-diagram]';
const labels = {
  en: ["Planner", "Tool agent A", "Tool agent B", "Data & memory", "Output"],
  es: ["Planificador", "Agente de herramientas A", "Agente de herramientas B", "Datos y memoria", "Resultado"],
} as const;

test.describe("agent diagram: reduced motion", () => {
  test.use({ reducedMotion: "reduce" });
  test("has no animations", async ({ page }) => {
    await page.goto("/en/");
    await expect(page.locator(SVG)).toBeVisible();
    const count = await page.evaluate(
      (sel) => document.querySelector(sel)!.getAnimations({ subtree: true }).length,
      SVG,
    );
    expect(count).toBe(0);
  });
});

test.describe("agent diagram: motion allowed", () => {
  test.use({ reducedMotion: "no-preference" });
  test("runs at least one animation", async ({ page }) => {
    await page.goto("/en/");
    await expect(page.locator(SVG)).toBeVisible();
    const running = await page.evaluate(
      (sel) =>
        document.querySelector(sel)!.getAnimations({ subtree: true }).filter((a) => a.playState === "running").length,
      SVG,
    );
    expect(running).toBeGreaterThan(0);
  });
});

for (const locale of ["en", "es"] as const) {
  test.describe(`agent diagram no-JS ${locale}`, () => {
    test.use({ javaScriptEnabled: false });
    test("node labels visible", async ({ page }) => {
      await page.goto(`/${locale}/`);
      const svg = page.locator(SVG);
      await expect(svg).toBeVisible();
      await expect(svg).toHaveAttribute("aria-label", /.{20,}/);
      for (const l of labels[locale]) {
        await expect(svg.locator("text", { hasText: new RegExp(`^${l}$`) })).toBeVisible();
      }
    });
  });
}

test("no horizontal overflow at 320px", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 });
  await page.goto("/en/");
  const box = await page.locator(SVG).boundingBox();
  expect(box).not.toBeNull();
  expect(box!.x + box!.width).toBeLessThanOrEqual(320);
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(overflow).toBeLessThanOrEqual(0);
});
