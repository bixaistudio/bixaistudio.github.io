# AI Value Assessment and ROI-led Home Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a dedicated "AI Value Assessment" page (ES/EN), link it from nav/footer/Home/Services, and rewrite Home around the stuck buyer and measurable ROI.

**Architecture:** One new route key `assessment` (single segment) rendered by a new page component registered in `registry.ts`; all copy lives in new `assessment` dictionary keys plus edits to `home`; a small pure module computes the labelled-illustrative ROI example so the numbers are tested, not typed. The built site is committed at the repo root and must be rebuilt before merge.

**Tech Stack:** Astro, TypeScript, Vitest, Playwright + axe.

**Spec:** `docs/superpowers/specs/2026-11-29-assessment-offer-design.md`

## Global Constraints

- ES and EN dictionaries have identical keys; forbidden-content tests still pass (no "wound/herida", no confidential figures). No price, no fee-credit promise anywhere.
- Every number in the worked example is invented, round, and labelled "Illustrative" / "Ilustrativo". The Home "How we measure value" bar has no digits.
- Primary CTA label stays "Book a call" / "Agenda una llamada" (header, bands, hero primary).
- One `h1` per page; WCAG 2.2 AA both themes; no horizontal scroll at 320px; header must still fit at 1024px and 1280px with the extra nav item.
- Routes: `es: "diagnostico-ia"`, `en: "ai-assessment"`; page title ES "Diagnóstico de valor en IA", EN "AI Value Assessment"; nav label ES "Cómo empezar", EN "Start here".
- Work on branch `assessment-offer`; rebuild and `cp -r dist/. .` (after `rm -rf _astro`) before the PR; never push to `main` directly.

## Review Focus

1. Nav at 1024px: six links plus switcher, theme toggle and CTA must not wrap badly or overflow (Task 1, checked in e2e at 1024 and 1280).
2. Language switcher on the new page lands on the translated counterpart; old pages unaffected (Task 1).
3. Worked example must not drift from the formulas shown: numbers come from `roiScenario` and a unit test pins them (Task 1).
4. Home proof bar stays digit-free and Home still has exactly one `h1`, with all five pillars intact (Task 2).
5. Missing dictionary key fails tests, never renders `undefined` (parity test, Tasks 1-2).

---

### Task 1: Assessment page, route, nav and worked example

**Files:**
- Create: `src/content/roiExample.ts`, `src/page-components/AssessmentPage.astro`, `tests/unit/roiExample.test.ts`, `tests/e2e/assessment.spec.ts`
- Modify: `src/i18n/routes.ts` (RouteKey + routes), `src/i18n/es.ts`, `src/i18n/en.ts` (`nav.start`, `assessment`, `meta.assessment`), `src/page-components/registry.ts`, `src/pages/[locale]/[page].astro` (add `"assessment"`), `src/components/Nav.astro`, `src/components/Footer.astro`, `tests/e2e/a11y.spec.ts` (add both URLs), `tests/unit/dist.test.ts` (page set), `tests/unit/i18n.test.ts` (list lengths for new arrays)

**Interfaces:**
- Produces: `roiScenario(yieldRate: number): { annualGross: number; netBenefit: number; paybackMonths: number; firstYearRoi: number }` and `ROI_INPUTS = { tasksPerMonth: 8000, minutesPerTask: 6, loadedRatePerHour: 8, projectCost: 30000, runningCostPerYear: 12000 }`, `ROI_YIELDS = { conservative: 0.6, base: 0.8, optimistic: 0.9 }` in `src/content/roiExample.ts`. `Dictionary.assessment = { hero: { eyebrow, title, lead, note }, getTitle, get: {title, body}[6], timeline: { title, steps: {when, title, body}[3] }, method: { title, intro, formulas: {label, text}[4], pitfallsTitle, pitfalls: string[3], lensTitle, lens, exampleTitle, illustrative, inputsLabel, columns: {conservative, base, optimistic}, rows: {payback, roi, net}, disclaimer }, fit: { title, goodTitle, good: string[4], thinkTitle, think: string[4] }, faq: { title, items: {q, a}[4] }, cta: { title, body } }`; `nav.start`; `meta.assessment`; `RouteKey` includes `"assessment"`.

- [ ] **Step 1: Failing tests.** `roiExample.test.ts`: `roiScenario(0.8)` returns `netBenefit` 49440, `paybackMonths` rounds to 7.3, `firstYearRoi` rounds to 0.65; `0.6` gives net 34080, payback 10.6, ROI 0.14; `0.9` gives net 57120, payback 6.3, ROI 0.90. `assessment.spec.ts` (both locales, paths `/es/diagnostico-ia/` and `/en/ai-assessment/`): one `h1`; six deliverable items; three timeline steps; method shows an "Illustrative"/"Ilustrativo" label and the three scenario columns; good-fit and think-twice lists each have four items; primary CTA text links to the contact route; language switcher href equals the other locale's page; nav has an `aria-current="page"` link for it; at viewport 1024 and 1280 the header has no horizontal overflow (`scrollWidth <= innerWidth`) and the CTA stays visible. Add both URLs to `a11y.spec.ts` list; update `i18n.test.ts` for the new route and meta key.
- [ ] **Step 2:** Run `npx vitest run tests/unit/roiExample.test.ts` and `npx playwright test tests/e2e/assessment.spec.ts` -> FAIL.
- [ ] **Step 3: Implement** `roiScenario` (annualGross = tasksPerMonth*12*minutesPerTask/60*loadedRatePerHour*yield; netBenefit = annualGross - runningCostPerYear; paybackMonths = projectCost / (netBenefit/12); firstYearRoi = (netBenefit - projectCost)/projectCost). Add the route, `nav.start`, copy in both dictionaries per the spec (calm, plain, outcome-first; formulas in words; the "Return on Intelligence" lens defined in one sentence as value beyond direct savings and always placed after the classic metrics; "Fixed scope, quote on request" as `hero.note`), `AssessmentPage.astro` (sections in spec order, `Service` JSON-LD, uses `Button`, `Steps`, `Accordion`, `CtaBand`, a semantic `<table>` for the scenarios and for good-fit/think-twice), register it, add it to `[page].astro` keys, to Nav links (after `solutions`) and Footer links.
- [ ] **Step 4:** Run `npm run check`, `npm test`, and the new e2e -> PASS.
- [ ] **Step 5: Commit** `feat: AI Value Assessment page, route and nav entry`.

### Task 2: ROI-led Home

**Files:**
- Modify: `src/i18n/es.ts`, `src/i18n/en.ts` (`home.hero`, `cta.assessment`, `home.proof`, new `home.start`, `home.how.steps[0]`, `home.faq.items`), `src/components/home/Hero.astro`, `src/pages/[locale]/index.astro`, `src/components/ui/ProofBar.astro` only if a title is needed
- Create: `src/components/home/StartHere.astro`
- Test: `tests/e2e/home.spec.ts`, `tests/unit/i18n.test.ts`, `tests/e2e/solutions.spec.ts`

**Interfaces:**
- Consumes: `localePath("assessment", locale)`, `dict.cta.assessment` (ES "Ver el diagnóstico de valor en IA", EN "See the AI Value Assessment").
- Produces: `home.start = { title, body, steps: {title, body}[3], cta }` rendered by `StartHere.astro` between Pillars and FeaturedProduct (steps: Assess, Prove, Scale); `home.proof.items` = four digit-free items naming payback, cost per task, time to value and return on intelligence; hero secondary CTA links to the assessment (primary still the contact route).

- [ ] **Step 1: Failing tests.** `home.spec.ts` (both locales): hero secondary link text is the new label and its href is the assessment route; primary CTA unchanged; `#start` section has three steps and a link to the assessment; proof bar still has no digit characters and now contains the word for payback in the locale; FAQ includes the two new questions; one `h1` and the five pillar headings still present. `solutions.spec.ts`: Services page links to the assessment (one link in the page head area or CTA band). Update `i18n.test.ts` for `home.start.steps` length 3 and the new FAQ count.
- [ ] **Step 2:** Run the three specs -> FAIL.
- [ ] **Step 3: Implement** copy and components. EN hero title draft: "Not sure where to start with AI? We find the use cases that pay back, then build them." with an ROI-first subtitle; ES equivalent. How-we-work step 1 ("Discover"/"Descubrir") body points at the assessment. Add FAQ items "How do we start?" and "How do you justify the ROI?" (answers link to the assessment page by text only, no numbers). Add a "How we measure value" heading to the proof bar via `home.proof.title`. Link the assessment from the Services page (`solutions` subtitle area or the CTA band) through an added `solutions.assessmentLink`.
- [ ] **Step 4:** `npm run check`, `npm test`, targeted e2e -> PASS.
- [ ] **Step 5: Commit** `feat: ROI-led Home with a where-to-start path`.

### Task 3: Rebuild, verify and open the PR

**Files:**
- Modify: built output at the repo root via `rm -rf _astro && npm run build && cp -r dist/. .`

- [ ] **Step 1:** Full gates: `npm run check`, `npm test`, `npx vitest run --project built tests/unit/dist.test.ts`, `npm run test:e2e` (axe both themes, 320px, 1024/1280 header) -> all pass; screenshot the new page and Home at 1280 and 375 and check them.
- [ ] **Step 2:** Rebuild and copy to root, commit `build: rebuild site with the assessment offer`, push, open a PR, wait for CI (Lighthouse is the reference on Linux), and stop for owner review before merging.
