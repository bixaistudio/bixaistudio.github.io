import { expect, test } from "./fixtures";

const homes = [
  { path: "/es/", measure: /recuperación/i },
  { path: "/en/", measure: /payback/i },
] as const;

for (const h of homes) {
  test.describe(`home ${h.path} structure`, () => {
    test.beforeEach(async ({ page }) => {
      await page.setViewportSize({ width: 1440, height: 900 });
      await page.goto(h.path);
    });

    test("one process only: no separate how-we-work section, no proof strip", async ({ page }) => {
      await expect(page.locator("#how")).toHaveCount(0);
      await expect(page.locator("#proof")).toHaveCount(0);
      await expect(page.locator("main section#start ol > li")).toHaveCount(3);
    });

    test("hero: no eyebrow, headline in at most two lines, actions side by side", async ({ page }) => {
      await expect(page.locator(".hero .eyebrow")).toHaveCount(0);
      const h1 = page.locator(".hero h1");
      const lines = await h1.evaluate((el) => Math.round(el.getBoundingClientRect().height / parseFloat(getComputedStyle(el).lineHeight)));
      expect(lines).toBeLessThanOrEqual(2);
      const tops = await page.locator(".hero .actions a").evaluateAll((as) => as.map((a) => Math.round(a.getBoundingClientRect().top)));
      expect(tops).toHaveLength(2);
      expect(tops[0]).toBe(tops[1]);
    });

    test("hero names how value is measured, without numbers", async ({ page }) => {
      const m = page.locator(".hero .measures");
      await expect(m).toContainText(h.measure);
      expect(await m.innerText()).not.toMatch(/\d/);
    });

    test("flow cards have no repeated 'see detail' labels", async ({ page }) => {
      await expect(page.locator("#flow .more")).toHaveCount(0);
      await expect(page.locator("#flow ol a")).toHaveCount(4);
    });
  });
}

const capsPages = ["/es/", "/en/", "/es/diagnostico-ia/", "/en/whatsapp-assistant/", "/es/servicios/", "/en/use-cases/"];
for (const path of capsPages) {
  test(`${path}: no all-caps labels`, async ({ page }) => {
    await page.goto(path);
    const caps = await page.locator("main *").evaluateAll((els) =>
      els.filter((e) => getComputedStyle(e).textTransform === "uppercase" && (e as HTMLElement).innerText.trim()).map((e) => (e as HTMLElement).innerText.trim().slice(0, 30)),
    );
    expect(caps).toEqual([]);
  });
}

const aligned = [
  { path: "/es/nosotros/", content: "main .block .grid > *" },
  { path: "/en/use-cases/", content: "main ul.grid > li" },
  { path: "/es/gobernanza-ia/", content: "main .grid > *" },
  { path: "/es/servicios/", content: "main #flow ol > li" },
  { path: "/es/arquitectura-empresarial/", content: "main #step-deliverables" },
  { path: "/en/services/", content: "main section.pillar" },
] as const;
for (const a of aligned) {
  test(`${a.path}: title and content share one left edge`, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(a.path);
    const h1x = await page.locator("main h1").evaluate((e) => Math.round(e.getBoundingClientRect().left));
    const cx = await page.locator(a.content).first().evaluate((e) => Math.round(e.getBoundingClientRect().left));
    expect(Math.abs(h1x - cx)).toBeLessThanOrEqual(2);
  });
}

for (const [path, title] of [["/es/nosotros/", "Un solo equipo construye tu IA y te ayuda a gobernarla"], ["/en/about/", "One team builds your AI and helps you govern it"], ["/es/contacto/", "Hablemos"], ["/en/contact/", "Let's talk"]] as const) {
  test(`${path}: a single, specific page title`, async ({ page }) => {
    await page.goto(path);
    await expect(page.locator("main h1")).toHaveText(title);
    await expect(page.locator("main .page-head .lead")).toHaveCount(0);
  });
}

for (const h of homes) {
  test(`${h.path}: flow cards show a visible link cue and use valid block markup`, async ({ page }) => {
    await page.goto(h.path);
    await expect(page.locator("#flow ol a .go")).toHaveCount(4);
    await expect(page.locator("#flow ol a span h3")).toHaveCount(0);
  });
}

test("contact page title starts on the same left edge as other inner pages", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  const x = async (path: string) => {
    await page.goto(path);
    return page.locator("main h1").evaluate((e) => Math.round(e.getBoundingClientRect().left));
  };
  const about = await x("/es/nosotros/");
  const contact = await x("/es/contacto/");
  expect(Math.abs(about - contact)).toBeLessThanOrEqual(2);
});
