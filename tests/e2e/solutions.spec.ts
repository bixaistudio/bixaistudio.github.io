import { expect, test } from "./fixtures";

const steps = ["enterprise-architecture", "data-governance", "governance-maturity", "ai-solutions", "adoption-operations"];
const ids = ["enterprise-architecture", "data-governance", "ai-governance-maturity", "ai-agents", "multi-agent", "machine-learning", "aeo", "adoption-training", "data-mlops"];
const cases = [
  { locale: "es", home: "/es/", path: "/es/servicios/", assessment: "/es/diagnostico-ia/", how: "Cómo funciona", product: "/es/productos/conversaiq/" },
  { locale: "en", home: "/en/", path: "/en/services/", assessment: "/en/ai-assessment/", how: "How it works", product: "/en/products/conversaiq/" },
] as const;

for (const c of cases) {
  test.describe(`solutions ${c.locale}`, () => {
    test("nine services under five step headings, single h1", async ({ page }) => {
      await page.goto(c.path);
      for (const id of ids) await expect(page.locator(`main #${id}`)).toHaveCount(1);
      await expect(page.locator("h1")).toHaveCount(1);
      await expect(page.locator("main h2.group")).toHaveCount(5);
      await expect(page.locator("main section.pillar .head h3")).toHaveCount(6); // single-service steps use the step heading
    });

    test("services page points to the assessment", async ({ page }) => {
      await page.goto(c.path);
      await expect(page.locator("main").locator(`a[href="${c.assessment}"]`).first()).toBeVisible();
    });

    test("each How it works opens with keyboard Enter", async ({ page }) => {
      await page.goto(c.path);
      await expect(page.locator("main details")).toHaveCount(ids.length - 1); // adoption has no "how it works" text
      for (let i = 0; i < ids.length - 1; i++) {
        const d = page.locator("main details").nth(i);
        await d.locator("summary").focus();
        await expect(d.locator("summary")).toContainText(c.how);
        await page.keyboard.press("Enter");
        await expect(d).toHaveAttribute("open", "");
      }
    });

    for (const width of [1280, 390]) {
      test(`${width}px: the step cards land on their section, clear of the sticky header`, async ({ page }) => {
        await page.setViewportSize({ width, height: 800 });
        for (const [i, id] of steps.entries()) {
          await page.goto(c.path);
          await page.locator("#flow ol a").nth(i).click();
          await expect(page).toHaveURL(new RegExp(`${c.path}#${id}$`));
          const gap = () => page.evaluate((n) => {
            const h = document.querySelectorAll("main h2.group")[n].getBoundingClientRect();
            const bar = document.querySelector(".site-header")!.getBoundingClientRect();
            return h.top >= bar.bottom && h.top < innerHeight / 2;
          }, i);
          await expect.poll(gap, { message: id }).toBe(true);
        }
      });
    }

    test("the older AI governance address still shows its heading", async ({ page }) => {
      await page.goto(`${c.path}#ai-governance-maturity`);
      const ok = () => page.evaluate(() => {
        const h = document.querySelector("#governance-maturity")!.getBoundingClientRect();
        return h.top >= document.querySelector(".site-header")!.getBoundingClientRect().bottom && h.top < innerHeight / 2;
      });
      await expect.poll(ok).toBe(true);
    });

    test("the solutions step links to ConversaIQ", async ({ page }) => {
      await page.goto(c.path);
      await expect(page.locator(`main a[href="${c.product}"]`)).toHaveCount(1);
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
  test(`${path} opens with the five steps, each one click from its section`, async ({ page }) => {
    await page.goto(path);
    const cards = page.locator("main #flow ol a");
    expect(await cards.evaluateAll((as) => as.map((a) => a.getAttribute("href")))).toEqual(steps.map((id) => `#${id}`));
    await cards.nth(0).click();
    await expect(page).toHaveURL(/#enterprise-architecture$/);
    await expect(page.locator("main h2.group").first()).toBeInViewport();
  });
}

for (const path of ["/es/servicios/", "/en/services/"]) {
  test(`${path}: wide screens use both columns, phones stack in reading order`, async ({ page }) => {
    const box = async (sel: string) => (await page.locator(sel).boundingBox())!;
    const step1 = "section[aria-labelledby=enterprise-architecture]";
    await page.setViewportSize({ width: 1024, height: 900 });
    await page.goto(path);
    const [training, mlops] = [await box("#adoption-training"), await box("#data-mlops")];
    expect(mlops.x).toBeGreaterThan(training.x + training.width);
    await page.setViewportSize({ width: 1280, height: 900 });
    const [outcome, list] = [await box(`${step1} .outcome`), await box(`${step1} .list`)];
    expect(list.x).toBeGreaterThanOrEqual(outcome.x + outcome.width);
    expect(Math.abs(list.y - outcome.y)).toBeLessThan(12);
    const [agents, multi] = [await box("#ai-agents"), await box("#multi-agent")];
    expect(multi.x).toBeGreaterThan(agents.x + agents.width);
    expect(Math.abs(multi.y - agents.y)).toBeLessThan(2);
    await page.setViewportSize({ width: 390, height: 844 });
    const [o, l, h] = [await box(`${step1} .outcome`), await box(`${step1} .list`), await box(`${step1} .how`)];
    expect(l.y).toBeGreaterThanOrEqual(o.y + o.height);
    expect(h.y).toBeGreaterThanOrEqual(l.y + l.height);
    expect((await box("#multi-agent")).y).toBeGreaterThan((await box("#ai-agents")).y);
  });
}
