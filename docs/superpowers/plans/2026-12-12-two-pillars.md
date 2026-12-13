# Two Pillars Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Present BixAI Studio as two equal pillars: **AI Solutions** (now including AEO) and **AI Governance & Maturity**. Add one new page for the second pillar, in ES and EN.

**Architecture:** All copy lives in `src/i18n/{es,en}.ts`, and the page structure follows the dictionaries. A new route key, `governance`, gets a page component registered in `src/page-components/registry.ts` and rendered by `src/pages/[locale]/[page].astro`. The homepage and the Services page group items by pillar.

**Tech Stack:** Astro 7 static, TypeScript dictionaries, Vitest (node/dom/built), Playwright with axe, Lighthouse CI.

**Spec:** `docs/superpowers/specs/2026-12-12-two-pillars-design.md`

## Global Constraints

- Pillar names: ES "Soluciones de IA" and "Gobernanza y madurez de IA"; EN "AI Solutions" and "AI Governance & Maturity".
- AEO means "Agentic Engine Optimization", never "answer engine".
- No prices, and no new statistics. The banned strings in `tests/unit/dist.test.ts` stay banned.
- No client JS on the new page.
- The new route is `governance`: ES `gobernanza-ia`, EN `ai-governance`. It is not added to the top menu; it is linked from the homepage, the Services page and the footer.
- Every copy change is made in both languages.

## Review Focus

1. The Services page anchors that the homepage cards link to must exist on the Services page (`#aeo` and the renamed governance anchor). A broken anchor sends the visitor to the top of the page.
2. Spanish strings must not be left in English. The `Dictionary` type (`typeof es`) only checks keys, not language.
3. At 320 px, the new page and the grouped homepage section must not overflow sideways (covered by the existing a11y/layout e2e at mobile width).
4. The `llms.txt` file and the Markdown copies must list the new page in both languages; the `agentCatalog` test counts every route.
5. The Organization `knowsAbout` list must now include AEO and the governance names (`schema.test` derives it from `solutions.pillars`).

---

### Task 1: Copy and route for two pillars

**Files:**
- Modify: `src/i18n/routes.ts` (add RouteKey `governance` and its route)
- Modify: `src/i18n/es.ts`, `src/i18n/en.ts`
- Test: `tests/unit/i18n.test.ts`

**Interfaces:**
- Produces:
  - `home.pillars` = `{ title, subtitle, learnMore, groups: [{ name, items: {title, body, anchor, href?}[] }] }`. `groups[0]` is AI Solutions with 5 items, ending with AEO; `groups[1]` is AI Governance & Maturity with 3 items.
  - `solutions.groups` = `[{ name, ids: string[] }]`. `solutions.pillars` gains an `aeo` entry, and `ai-strategy-governance` is renamed to id `ai-governance-maturity`, titled "AI Governance & Maturity consulting" (ES "Consultoría en gobernanza y madurez de IA"), with a `pageLink` string.
  - A new `governance` dictionary for the page: hero, what (3 items), deliverables (reused list), why, start, and `meta.governance`.
  - `footer`: a governance link label.

- [ ] **Step 1: Write the failing tests** in `tests/unit/i18n.test.ts`:
  - `home.pillars.groups.map(g => g.name)` equals the pillar names, in each language.
  - Group item counts are `[5, 3]`; the last Solutions item title contains "AEO".
  - `solutions.pillars.map(p => p.id)` equals `["ai-agents","multi-agent","machine-learning","data-mlops","aeo","ai-governance-maturity"]`.
  - `localePath("governance","es") === "/es/gobernanza-ia/"` and `localePath("governance","en") === "/en/ai-governance/"`.
  - Hero titles: EN "AI that pays back, governed from day one."; ES "IA que se paga, gobernada desde el primer día."
  - `meta.home.title` is "BixAI Studio | AI solutions and AI governance & maturity" (ES "BixAI Studio | Soluciones de IA y gobernanza y madurez de IA").
  - No copy mentions "answer engine" or "motor de respuesta".
  - Replace the old length checks (`toHaveLength(5)` at lines 72–73) with the counts above.
- [ ] **Step 2:** Run `npx vitest run --project node tests/unit/i18n.test.ts`. Expected: FAIL (no `groups`, no route).
- [ ] **Step 3:** Implement the copy exactly as in the spec's Copy section. The About intro adds "We build AI and machine learning solutions and help companies govern their AI and grow their AI maturity." (ES "Construimos soluciones de IA y aprendizaje automático, y ayudamos a las empresas a gobernar su IA y a crecer en madurez."). The AEO Services entry has:
  - outcome from the spec;
  - how: clear facts in text, structured data, `llms.txt`, Markdown copies, agent skills and browser tools; then measuring with assistants;
  - deliverables: "Agent-readiness audit of your site", "Structured data, llms.txt and Markdown copies", "Monthly visibility scorecard";
  - `postsLink`: "How we do it on our own site: read our AEO articles".

  The assessment item says it can include an agent-visibility review.
- [ ] **Step 4:** Run `npm test`. Expected: i18n passes. Fix the other unit tests that hardcode the old structure (`schema.test` knowsAbout still derives from `solutions.pillars`).
- [ ] **Step 5:** Commit: "copy: two pillars, AEO service, governance route".

### Task 2: Homepage and Services page grouped by pillar

**Files:**
- Modify: `src/components/home/Pillars.astro` (render `groups`, with an `<h3>` per group and cards per item, linking to `href ?? solutions#anchor`)
- Modify: `src/page-components/SolutionsPage.astro` (an `<h2>` per group with that group's pillars beneath; AEO links to both posts via `postPath`; the governance pillar links to `localePath("governance")`; icons by id map)
- Modify: `src/components/Footer.astro` (add a governance link)
- Test: `tests/e2e/home.spec.ts`, `tests/e2e/solutions.spec.ts`, `tests/unit/blog-dist.test.ts` or `dist.test.ts`

**Interfaces:**
- Consumes: Task 1 dictionaries.

- [ ] **Step 1: Failing tests**
  - In e2e `home.spec.ts`, replace the pillar list: group headings equal the pillar names, and there are 8 cards.
  - Every card href that contains `#` resolves to an existing id on the Services page.
  - In `solutions.spec.ts`, update `ids` to the new 6 ids and check that two group headings exist.
  - Add a dist test: the Services page links to both AEO post URLs, and to `/es/gobernanza-ia/` or `/en/ai-governance/`.
  - Every page's footer links to the governance page.
- [ ] **Step 2:** Run `npm run test:dist` and `npx playwright test tests/e2e/home.spec.ts tests/e2e/solutions.spec.ts`. Expected: FAIL.
- [ ] **Step 3:** Implement. Card styles stay as they are; groups stack, each with its own grid.
- [ ] **Step 4:** Run the same commands. Expected: PASS.
- [ ] **Step 5:** Commit: "feat: homepage and services grouped into two pillars".

### Task 3: AI Governance & Maturity page

**Files:**
- Create: `src/page-components/GovernancePage.astro`
- Modify: `src/page-components/registry.ts`, `src/pages/[locale]/[page].astro` (add `"governance"` to the single-segment list)
- Modify: `tests/unit/dist.test.ts:96-102` (page set: add `gobernanza-ia/` and `ai-governance/`, count `26 + posts`), `tests/unit/agent-dist.test.ts:54` (comment and count), `lighthouserc.json` (add `/en/ai-governance/`)
- Test: `tests/unit/dist.test.ts`, `tests/e2e/a11y.spec.ts` (covers it via the sitemap)

**Interfaces:**
- Consumes: the `governance` dictionary and `meta.governance` from Task 1.
- Produces: the route `governance` rendered at both URLs.

- [ ] **Step 1: Failing tests** in `dist.test.ts`:
  - The page set includes both URLs.
  - The new page has one `<h1>` equal to the pillar name.
  - It has Service JSON-LD with `name` equal to the pillar name and no `offers` or `price`.
  - It links to the assessment page.
  - It has no `<script` tags apart from JSON-LD.
- [ ] **Step 2:** Run `npm run test:dist`. Expected: FAIL (page missing).
- [ ] **Step 3:** Implement `GovernancePage.astro` from the spec sections, using `BaseLayout`, `Card` and `CtaBand` like `SolutionsPage`.
- [ ] **Step 4:** Run `npm test`, `npm run test:dist`, `npx playwright test` and `npx astro check`. Expected: all pass with 0 errors.
- [ ] **Step 5:** Commit: "feat: AI Governance & Maturity page (ES, EN)".

### Task 4: Verify and publish

- [ ] Screenshots of `/es/`, `/es/servicios/` and `/es/gobernanza-ia/` at 390 px and 1280 px, in light and dark, for the owner.
- [ ] Run `npm run lhci`. Expected: passes.
- [ ] Publish step (`cp -r dist/. .`, git add the build), commit "build: ...", push, `gh pr create`.
