import { expect, test } from "./fixtures";

// Two layouts exist (wide / narrow); only the visible one is in the a11y tree.
const SVG = 'svg[role="img"][data-agent-diagram]:visible';
const labels = {
  en: ["Planner", "Tool agent A", "Tool agent B", "Data & memory", "Output"],
  es: ["Planificador", "Agente de herramientas A", "Agente de herramientas B", "Datos y memoria", "Resultado"],
} as const;

test.describe("agent diagram: reduced motion", () => {
  test.use({ reducedMotion: "reduce" });
  test("has no animations", async ({ page }) => {
    await page.goto("/en/");
    await expect(page.locator(SVG)).toBeVisible();
    const count = await page.locator(SVG).evaluate((el) => el.getAnimations({ subtree: true }).length);
    expect(count).toBe(0);
  });
});

test.describe("agent diagram: motion allowed", () => {
  test.use({ reducedMotion: "no-preference" });
  test("runs at least one animation", async ({ page }) => {
    await page.goto("/en/");
    await expect(page.locator(SVG)).toBeVisible();
    const running = await page.locator(SVG).evaluate(
      (el) => el.getAnimations({ subtree: true }).filter((a) => a.playState === "running").length,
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

// Requirement 8: readable at phone widths and in the two-column hero.
const layoutAt: Record<number, string> = { 320: "agent-diagram-stack", 390: "agent-diagram-stack", 768: "agent-diagram-wide", 1280: "agent-diagram-stack" };
for (const locale of ["en", "es"] as const) {
  for (const width of [320, 390, 768, 1280]) {
    test(`agent diagram readable at ${width}px (${locale})`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(`/${locale}/`);
      const svgs = page.locator(SVG);
      await expect(svgs).toHaveCount(1);
      const m = await svgs.evaluate((svg: SVGSVGElement) => {
        const r = svg.getBoundingClientRect();
        const scale = r.width / svg.viewBox.baseVal.width;
        const labels = [...svg.querySelectorAll<SVGTextElement>(".node-label")].map((t) => {
          const box = t.getBoundingClientRect();
          const rect = t.parentElement!.querySelector("rect")!.getBoundingClientRect();
          return {
            text: t.textContent,
            px: parseFloat(getComputedStyle(t).fontSize) * scale,
            inside: box.left >= rect.left - 0.5 && box.right <= rect.right + 0.5 && box.top >= rect.top - 0.5 && box.bottom <= rect.bottom + 0.5,
          };
        });
        return { cls: svg.getAttribute("class"), height: r.height, labels, overflow: document.documentElement.scrollWidth - window.innerWidth };
      });
      expect(m.cls).toContain(layoutAt[width]);
      for (const l of m.labels) {
        expect(l.px, `${l.text} font size`).toBeGreaterThanOrEqual(12);
        expect(l.inside, `${l.text} inside its box`).toBe(true);
      }
      if (width === 390) expect(m.height).toBeLessThanOrEqual(400);
      expect(m.overflow).toBeLessThanOrEqual(0);
    });
  }
}
