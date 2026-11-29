# ROI Calculator and Case-Study Cards Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add an interactive ROI calculator and three qualitative case cards to the AI Value Assessment page, with a Colombian contact-center (chat and WhatsApp) worked example.

**Architecture:** One tested pure-math module (`roiExample.ts`, generalised to take inputs) feeds both the static worked-example table and a small progressive-enhancement script island. Case cards are a static Astro component fed by dictionary copy.

**Tech Stack:** Astro (static), TypeScript, Vitest (node, dom, built projects), Playwright + axe.

**Spec:** `docs/superpowers/specs/2026-11-29-roi-calculator-and-cases-design.md`

## Global Constraints

- Public-claims rule: no client numbers; everything is labelled "Illustrative" / "Ilustrativo". No sources cited on the public site.
- `tests/unit/dist.test.ts` bans these strings in visible text and JSON-LD: `10–12`, `10-12`, `15%`, `30%`, `80%`, `$0.09`, `0.09`.
- Primary CTA label stays "Book a call" / "Agenda una llamada"; no price anywhere.
- ES/EN dictionaries stay in parity (`tests/unit/i18n.test.ts`); copy in plain language.
- No tracking, nothing sent anywhere; the calculator works offline in the browser.
- Without JavaScript the page still shows the worked-example table; the calculator form is hidden until the script runs.
- Illustrative exchange rate: 3,300 COP per USD (stated on the page). ES shows COP, EN shows USD.

## Review Focus

- Zero or negative net benefit: payback shows "n/a" (never Infinity/negative months); ROI still shown.
- Blank, zero, negative or non-numeric input: no `NaN`/`Infinity` in the output; empty input is treated as 0.
- Very large numbers format without overflow of the results area at 375px.
- ES locale uses `es-CO` number formatting (dot thousands) and EN `en-US`; COP has no decimals.
- Switching size repopulates every field and the results.
- Keyboard only: all fields reachable, results update on `input`, results region is `aria-live="polite"`.

---

### Task 1: Generalise the math and set the Colombian scenario

**Files:**
- Modify: `src/content/roiExample.ts`, `tests/unit/roiExample.test.ts`, `src/page-components/AssessmentPage.astro`, `src/i18n/en.ts`, `src/i18n/es.ts`, `tests/e2e/assessment.spec.ts`

**Interfaces:**
- Produces: `interface RoiInputs { tasksPerMonth: number; minutesPerTask: number; ratePerHour: number; projectCost: number; runningCostPerYear: number; whatsappCostPerYear: number }`; `ROI_PRESETS: { small: { cop: RoiInputs; usd: RoiInputs }; medium: { cop: RoiInputs; usd: RoiInputs } }` (default preset is `small`); `ROI_YIELDS = { conservative: 0.2, base: 0.35, optimistic: 0.5 }`; `ROI_FX = 3300`; `roiScenario(inputs: RoiInputs, yieldRate: number): { annualGross: number; netBenefit: number; paybackMonths: number | null; firstYearRoi: number }` (`paybackMonths` is `null` when `netBenefit <= 0`; all outputs finite for any finite input, empty/negative inputs clamped to 0).
- Consumes: nothing from other tasks.

- [ ] **Step 1: Rewrite the failing unit tests** in `tests/unit/roiExample.test.ts` (replace the file). Assertions use `r1`/`r2` rounding helpers:
  - `ROI_PRESETS.medium.cop` equals `{ tasksPerMonth: 20000, minutesPerTask: 8, ratePerHour: 22000, projectCost: 132000000, runningCostPerYear: 54000000, whatsappCostPerYear: 12000000 }`; `.medium.usd` equals `{ 20000, 8, 6.67, 40000, 16400, 3600 }`; `.small.cop` equals `{ tasksPerMonth: 5000, minutesPerTask: 8, ratePerHour: 22000, projectCost: 40000000, runningCostPerYear: 12000000, whatsappCostPerYear: 3000000 }`; `.small.usd` equals `{ 5000, 8, 6.67, 12000, 3600, 900 }`; `ROI_YIELDS` equals `{ conservative: 0.2, base: 0.35, optimistic: 0.5 }`. Use `toBeCloseTo` for values on a rounding boundary.
  - Small COP (the default preset): base `netBenefit 46600000`, `r1(payback) 10.3`, ROI `toBeCloseTo(0.165, 3)`; conservative `netBenefit 20200000`, `r1 23.8`, ROI `toBeCloseTo(-0.495, 3)`; optimistic `netBenefit 73000000`, `r1 6.6`, ROI `toBeCloseTo(0.825, 3)`; Small USD base payback within 0.3 months of Small COP.
  - Honesty check: Small COP with `tasksPerMonth: 2000` has base `paybackMonths > 24`.
  - Medium COP base: `netBenefit 180400000`, `r1(paybackMonths) 8.8`, `r2(firstYearRoi) 0.37`.
  - COP conservative: `netBenefit 74800000`, `r1 21.2`, `r2 -0.43`.
  - COP optimistic: `netBenefit 286000000`, `r1 5.5`, `r2 1.17`.
  - USD base: `paybackMonths` within 0.3 of the COP base and `firstYearRoi` within 0.03.
  - Edge: `roiScenario({ ...cop, tasksPerMonth: 0 }, 0.35)` gives `paybackMonths === null` and finite `firstYearRoi`; negative `tasksPerMonth` behaves as 0; `NaN` input does not produce `NaN` outputs.

- [ ] **Step 2: Run** `npx vitest run --project node tests/unit/roiExample.test.ts`. Expected: FAIL.

- [ ] **Step 3: Implement** the interface above in `src/content/roiExample.ts`. Formula: `annualGross = round(tasksPerMonth*12*minutesPerTask/60 * ratePerHour * yield)`; `running = runningCostPerYear + whatsappCostPerYear`; `netBenefit = annualGross - running`; `paybackMonths = netBenefit > 0 ? projectCost / (netBenefit/12) : null`; `firstYearRoi = projectCost > 0 ? (netBenefit - projectCost)/projectCost : 0`. Add a private `clean(n)` that maps non-finite or negative values to 0. Update the file header comment to describe the Colombian contact-center scenario.

- [ ] **Step 4: Update `AssessmentPage.astro`** to pick `ROI_PRESETS.small[locale === "es" ? "cop" : "usd"]` (the worked example uses the Small preset), call `roiScenario(inputs, yield)`, format with `Intl.NumberFormat` (`es-CO`/`en-US`, `maximumFractionDigits: 0`; currency decimals none) and show `n/a` when payback is `null`. Replace the `inputsTemplate` placeholders: `{tasks}`, `{minutes}`, `{rate}`, `{project}`, `{running}`, `{whatsapp}`, `{currency}`, `{fx}`. In both dictionaries, replace `assessment.method.inputsTemplate` with a contact-center sentence (ES: "Cifras inventadas para un centro de contacto pequeño de chat y WhatsApp, con un equipo reducido: {tasks} contactos al mes, {minutes} minutos cada uno, {currency} {rate} por hora, {currency} {project} de costo del proyecto y {currency} {running} al año de operación, de los cuales {currency} {whatsapp} corresponden a WhatsApp. Tasa ilustrativa: {fx} COP por USD." and the EN equivalent); update `rows.yield` text only if it no longer reads correctly. Keep the "Illustrative" badge and disclaimer.

- [ ] **Step 5: Update `tests/e2e/assessment.spec.ts`**: the `#example` table still has 4 body rows and 4 header cells; add an assertion that the base-column payback cell equals `10.3` (ES `10,3`) in both locales and that `#example` text contains `WhatsApp`.

- [ ] **Step 6: Run** `npm run check && npm test && npm run test:dist && npx playwright test tests/e2e/assessment.spec.ts`. Expected: all pass (no banned strings).

- [ ] **Step 7: Commit** `feat: Colombian contact-center worked example with WhatsApp cost`.

---

### Task 2: Interactive calculator

**Files:**
- Create: `src/scripts/roiCalculator.ts`, `src/components/RoiCalculator.astro`, `tests/unit/dom/roiCalculator.test.ts`
- Modify: `src/page-components/AssessmentPage.astro` (render the component inside `#example` after the table), `src/i18n/en.ts`, `src/i18n/es.ts`, `tests/e2e/assessment.spec.ts`, `tests/unit/i18n.test.ts`

**Interfaces:**
- Consumes: `RoiInputs`, `ROI_PRESETS`, `ROI_YIELDS`, `roiScenario` from Task 1.
- Produces: `readInputs(form: HTMLFormElement): RoiInputs` (named fields `tasksPerMonth, minutesPerTask, ratePerHour, projectCost, runningCostPerYear, whatsappCostPerYear`; empty/invalid becomes 0); `render(root: HTMLElement, locale: "es" | "en"): void` writes the three scenarios into elements `[data-out="net|payback|roi"][data-case="conservative|base|optimistic"]`; `initRoiCalculator(root: HTMLElement): void` removes the `hidden` attribute from the form, binds `input` events and a size selector (radio group `name="size"`, values `small` | `medium`, default `small`) that refills the fields from `data-preset-small` / `data-preset-medium` JSON attributes rendered by the component. Dictionary: `Dictionary.assessment.calculator { title; intro; hint; fields: { tasks; minutes; rate; project; running; whatsapp }; currencyNote; results: { net; payback; roi; na }; cashNote; channelNote; sizes: { small; medium; smallHint; mediumHint }; leanNote; minVolumeNote }`.

- [ ] **Step 1: Write failing DOM tests** in `tests/unit/dom/roiCalculator.test.ts` using jsdom: build the form markup with the component's field names; `readInputs` returns numbers and maps `""`, `"abc"`, `"-5"` to 0; after `initRoiCalculator`, the form is no longer `hidden`; setting `tasksPerMonth` to `0` and dispatching `input` shows the payback cell text `n/a` in all three cases and no cell contains `NaN` or `Infinity`; with Small COP defaults the base payback cell contains `10,3` for `es` and `10.3` for `en`; selecting the `medium` radio replaces the fields with the Medium preset and base payback becomes `8,8` / `8.8`.

- [ ] **Step 2: Run** `npx vitest run --project dom tests/unit/dom/roiCalculator.test.ts`. Expected: FAIL.

- [ ] **Step 3: Implement** `src/scripts/roiCalculator.ts` per the interface (pure DOM + `roiScenario`; no globals; locale from `root.dataset.locale`; defaults from `data-*` attributes rendered by the component so the script holds no copy). Implement `RoiCalculator.astro`: `<section id="calculator" data-locale>` with a heading, intro, the labelled number inputs (`inputmode="decimal"`, `min="0"`, `step="any"`, defaults from `ROI_DEFAULTS`, an `id`/`label` pair each), the `hidden` form, a results table with the same three columns as the worked example, `aria-live="polite"` on the results container, the size selector (Small default, Medium), the lean-team note (the Small project cost assumes a freelancer plus a part-time lead, or two developers for about 8 weeks; a larger agency team costs more), the minimum-volume note ("below roughly 2,000 to 3,000 contacts a month a project like this usually takes more than two years to pay back", always visible), the cash note ("savings are only cash if headcount, overtime or outsourcing falls; otherwise they are redeployed capacity"), the channel note (contacts are chat and WhatsApp), the currency/FX note, and a "Book a call" `Button` to the contact route. Use `<script>` with `import { initRoiCalculator } from "../scripts/roiCalculator"`, same pattern as `ContactPage.astro`.

- [ ] **Step 4: Add copy** for `assessment.calculator` in both dictionaries (plain language, labelled "Illustrative"/"Ilustrativo", no banned strings) and extend `tests/unit/i18n.test.ts` to check `calculator.fields` has the same keys in both locales.

- [ ] **Step 5: E2E in `tests/e2e/assessment.spec.ts`** (both locales): with JS disabled `#calculator form` is not visible while the worked-example table is; with JS enabled the form is visible, the base payback output equals the table's base payback; filling `tasksPerMonth` with `0` shows `n/a`; filling `99999999999` leaves the page without horizontal scroll at 375px; Tab order reaches every field; `[aria-live]` exists on the results container.

- [ ] **Step 6: Run** `npm run check && npm test && npm run test:dist && npx playwright test tests/e2e/assessment.spec.ts tests/e2e/a11y.spec.ts`. Expected: all pass (axe clean on both assessment pages).

- [ ] **Step 7: Commit** `feat: interactive ROI calculator on the assessment page`.

---

### Task 3: Case-study cards, rebuild and PR

**Files:**
- Create: `src/components/home/CaseProofCards.astro` (used by the assessment page)
- Modify: `src/page-components/AssessmentPage.astro` (section `#cases` between `#method` and `#fit`), `src/i18n/en.ts`, `src/i18n/es.ts`, `tests/e2e/assessment.spec.ts`, `tests/unit/i18n.test.ts`; then rebuilt root files (`es/`, `en/`, `_astro/`, `index.html`, sitemaps) via the same copy step used for PR #5.

**Interfaces:**
- Consumes: case routes `case-maver`, `case-passport`, `case-convatec` via `localePath`, and existing `dict.cases.<key>.client|sector|summary`.
- Produces: `Dictionary.assessment.cases { title; intro; measuredLabel; directionLabel; cta; items: { maver | passport | convatec: { measured: string[3]; direction: string } } }`.

- [ ] **Step 1: Write failing tests**: `i18n.test.ts` expects `assessment.cases.items.*.measured` length 3 in both locales; `assessment.spec.ts` expects `#cases article` count 3, each with exactly one link whose href equals the matching case route, `#cases` text containing no digits, and an h2 for the section.

- [ ] **Step 2: Run** them; expected FAIL.

- [ ] **Step 3: Implement** `CaseProofCards.astro` (card = client, sector, summary from existing case copy, "What we measured" list of metric names, "Direction of the result" sentence, link "Read the case"; grid 1 column mobile, 3 at 64rem; same tokens as other cards). Copy rules: metric names only, no values, directions are qualitative and must not claim more than the existing case `outcome` text. Draft from existing case copy: Maver (average wait, share resolved without a person, share of calls audited); Passport (revenue per transaction, cash-out events, time to detect defects); Convatec (questions answered, learner support load, course completion). The owner reviews these names before merge.

- [ ] **Step 4: Rebuild and verify**: `npm run build`, then `rm -rf _astro es en && cp -r dist/. .`, run `npm run check && npm test && npm run test:dist && npx playwright test` (all pass). View the assessment page in ES at 375 and EN at 1280 to check layout.

- [ ] **Step 5: Commit** `feat: qualitative case cards` and `build: rebuild site with ROI calculator and case cards`; push `round2-calculator-cases`; open a PR to `main` listing the owner items (example scenario, case-card metric names, verify the 1.40 employer multiplier with an accountant, weak inputs are intentionally illustrative). Wait for CI (all three jobs); do not merge until the owner asks.

---

## Self-Review

- Spec coverage: calculator (Task 2), Colombian scenario and WhatsApp line (Task 1), no-JS fallback and a11y (Task 2 steps 3 and 5), case cards (Task 3), owner items in PR (Task 3 step 5). Currency per locale and FX note are in Tasks 1 and 2.
- Types are consistent: `RoiInputs` and `roiScenario(inputs, yield)` are defined in Task 1 and consumed unchanged in Task 2; `paybackMonths: number | null` is handled in both the page and the script.
- Banned strings: displayed shares are 20%, 35%, 50% and results do not contain a banned value; the dist test in each task's verification step enforces it.
