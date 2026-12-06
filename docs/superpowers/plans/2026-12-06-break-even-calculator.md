# Break-even-led ROI calculator Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Lead the AI Value Assessment calculator with one break-even number (the minimum share of contacts the assistant must resolve for a quote to pay off in year 1), reframe costs as the reader's quote, add a review-and-upkeep cost line, a 3-year net row and a "share automated" row.

**Architecture:** All math stays in `src/content/roiExample.ts` (shared by the static worked-example table and the browser calculator). `src/scripts/roiCalculator.ts` renders into `data-out` cells declared in `RoiCalculator.astro`; all words reach the script through `data-*` attributes. Copy lives in typed ES/EN dictionaries.

**Tech Stack:** Astro static, TypeScript, Vitest (node, dom, built projects), Playwright + axe.

**Spec:** `docs/superpowers/specs/2026-12-06-break-even-calculator-design.md`

## Global Constraints

- Everything labelled Illustrative; no sourced-benchmark claims and no published price ranges; wording is "must resolve" / "bet" / "measure in a pilot", never "will save".
- Banned strings in visible text and JSON-LD (`tests/unit/dist.test.ts`): `10–12, 10-12, 15%, 30%, 80%, $0.09, 0.09`. Run `npm run test:dist` before the PR.
- ES/EN dictionary parity (`Dictionary = typeof es`); ES es-CO formatting, EN en-US.
- Calculator stays hidden without JS (`hidden` until `initRoiCalculator`); the static worked-example table stays.
- Build output is committed to the repo root (`rm -rf _astro es en && cp -r dist/. .`, then `git add -A _astro es en img index.html sitemap-0.xml sitemap-index.xml robots.txt`).
- Branch `break-even-calculator` from `origin/main` (local checkout is on the merged `round2-calculator-cases`). Do not stage the uncommitted `README.md` change.

## Review Focus

- Zero or negative volume: every break-even output shows the `na` text, never NaN/Infinity.
- Project cost 0: year-1 break-even equals the running-cost break-even.
- Costs above what the contacts cost today: break-even shows "over 100%" and every scenario reads "below".
- Knife-edge: a scenario within 1 point of the year-1 line reads "at the line", never "above" with a matching displayed number.
- Switching Small/Medium refills the review field and recalculates break-even; ES and EN agree within 1 point.

## Computed reference values (use in tests)

Small COP (5000 contacts, 8 min, 22000/h, project 40,000,000, running 12,000,000, WhatsApp 3,000,000, review 6,000,000): annual human cost 176,000,000; run cost 21,000,000; cost per contact 2,933.33.
- base (35%): net 40,600,000; payback 11.8; ROI 0.015; 3-year net 81,800,000; position "at the line"
- conservative (20%): net 14,200,000; payback 33.8; ROI -0.645; 3-year net 2,600,000; "below"
- optimistic (50%): net 67,000,000; payback 7.2; ROI 0.675; 3-year net 161,000,000; "above"
- break-even (unrounded / shown rounded up): run 0.1193 / 12%, year 1 0.3466 / 35%, year 3 0.1951 / 20%
Medium COP (20000 contacts, review 18,000,000): human cost 704,000,000; run 84,000,000; base net 162,400,000, payback 9.8, ROI 0.23; break-even run 12%, year 1 0.3068 / 31%, year 3 0.1818 / 19%.
Small USD (review 1800): base payback 11.6. Medium USD (review 5500): base payback 9.8.

---

### Task 1: Model — review cost, break-even, position, 3-year net

**Files:**
- Modify: `src/content/roiExample.ts`, `src/scripts/roiCalculator.ts` (`FIELDS`, `readInputs` only)
- Test: `tests/unit/roiExample.test.ts`, `tests/unit/dom/roiCalculator.test.ts`

**Interfaces:**
- Produces:
  - `RoiInputs.reviewCostPerYear: number`; `ROI_PRESETS` gain it (Small COP 6000000, Small USD 1800, Medium COP 18000000, Medium USD 5500).
  - `RoiScenario.threeYearNet: number` (= 3 × netBenefit − project).
  - `interface BreakEven { runCostShare: number; year1Share: number; year3Share: number }`; `breakEven(inputs: RoiInputs): BreakEven | null` (null when annual human cost is 0).
  - `costPerContact(inputs: RoiInputs): number` (= minutes/60 × rate, cleaned).
  - `type LinePosition = "above" | "at" | "below"`; `linePosition(share: number, threshold: number | null): LinePosition` — `"below"` when threshold is null or > 1; `"at"` when |share − threshold| ≤ 0.01; else above/below.
  - `minShareLabel(share: number): number` — whole percent rounded **up** (`Math.ceil(share*100 - 1e-9)`), used by both script and tests.
- Consumes: existing `roiScenario`, `clean`.

- [ ] **Step 1: Write failing tests** in `tests/unit/roiExample.test.ts`: preset `toEqual`s include `reviewCostPerYear`; every scenario expectation uses the reference values (net exact, payback `r1`, ROI `toBeCloseTo(…, 3)`, `threeYearNet` exact); `breakEven(small.cop)` shares `toBeCloseTo(0.1193/0.3466/0.1951, 3)`; `breakEven(medium.cop).year1Share ≈ 0.3068`; `breakEven({...small.cop, tasksPerMonth: 0})` is `null`; with `projectCost: 0`, `year1Share === runCostShare`; `costPerContact(small.cop) ≈ 2933.33`; `minShareLabel(0.3466) === 35`, `minShareLabel(0.35) === 35`, `minShareLabel(0.1193) === 12`; `linePosition(0.35, 0.3466) === "at"`, `(0.2, 0.3466) === "below"`, `(0.5, 0.3466) === "above"`, `(0.5, 1.2) === "below"`, `(0.5, null) === "below"`; USD base within 0.3 months of COP base; 2000-contact case still pays back after > 24 months. In the dom test add `reviewCostPerYear` to `FIELDS`; expected base payback `"11,8"` (es), `"11.6"` (en), medium `"9,8"`.
- [ ] **Step 2: Run** `npx vitest run --project node --project dom tests/unit/roiExample.test.ts tests/unit/dom/roiCalculator.test.ts`. Expected: FAIL (missing field/exports).
- [ ] **Step 3: Implement** the interfaces above in `roiExample.ts` (all inputs through `clean()`; update the module doc comment to mention the review line). In `roiCalculator.ts` add `reviewCostPerYear` to `FIELDS` and `readInputs`.
- [ ] **Step 4: Run** the same command. Expected: PASS.
- [ ] **Step 5: Commit** `feat: break-even and review cost in the ROI model` (stage only touched files).

### Task 2: Calculator UI and copy

**Files:**
- Modify: `src/i18n/en.ts`, `src/i18n/es.ts`, `src/components/RoiCalculator.astro`, `src/scripts/roiCalculator.ts`, `src/page-components/AssessmentPage.astro`
- Test: `tests/unit/dom/roiCalculator.test.ts`, `tests/unit/i18n.test.ts` (parity runs automatically)

**Interfaces:**
- Consumes: Task 1 exports.
- Produces, dictionary under `assessment.calculator` (both locales):
  - `intro` rewritten: enter a quote (ours or another provider's) and see what share of contacts the assistant must resolve for it to pay off; nothing typed leaves the browser.
  - `fields.review` label; `fieldHints: { project, running, whatsapp, review }` one line each ("what this covers"; running hint says it is a yearly amount, not per conversation).
  - `breakEven: { title, headline, run, year3, resolvedDef, ramp, over }` — `headline` is a template with `{share}` ("To pay off in year 1, the assistant must resolve at least {share} of contacts"); `run`/`year3` are templates with `{share}`; `resolvedDef` defines resolved (answered without a person, did not come back about the same thing); `ramp` says year 1 assumes the share from month one, real projects ramp up, a pilot measures the real share; `over` = "over 100%".
  - `costPerContact` template with `{amount}` ("Today a contact costs about {amount} in people time").
  - `results.share`, `results.position`, `results.threeYear`, `positions: { above, at, below }` ("Above the line" / "At the line" / "Below the line").
  - `method.inputsTemplate` gains `{review}`; `{running}` becomes the total including review.
- DOM contract: root attributes `data-na`, `data-over`, `data-pos-above|at|below`; break-even `<p data-out="be-headline" data-template>`, `<p data-out="be-run" data-template>`, `<p data-out="be-year3" data-template>`; `<p data-out="costPerContact" data-template>`; table cells `data-out="share|position|net|threeYear|payback|roi"` × `data-case`.

- [ ] **Step 1: Write failing dom tests** (extend `mount()` with the new attributes, review input and outputs). Assert, es Small after init: headline contains `"35 %"` or `"35%"` (match `/35\s?%/`), run line `/12\s?%/`, year-3 line `/20\s?%/`; position conservative = below text, base = at text, optimistic = above text; `threeYear` base `"81.800.000"`; `share` base `/35\s?%/`; cost-per-contact line contains `"2.933"`. Zero volume → be-* lines show the `na` text and `root.textContent` has no `NaN|Infinity`. Medium switch → headline `/31\s?%/`. `tasksPerMonth` = 100 → headline contains the `over` text and all positions are below. The existing payback `"n/a"` test reads the text from `data-na` instead of a literal.
- [ ] **Step 2: Run** `npx vitest run --project dom`. Expected: FAIL.
- [ ] **Step 3: Implement**: dictionary additions (parity; avoid banned strings; plain, non-promissory wording). `RoiCalculator.astro`: new intro, review field with hints under every cost field (`aria-describedby`), break-even block between the form and the table (headline visually prominent, then run/year-3 lines, `resolvedDef`, `ramp`), cost-per-contact line, table rows in order share, position, net, threeYear, payback, roi. `roiCalculator.ts` `render()`: fills templates via `minShareLabel` + locale `%` format, `null` → `data-na`, share > 1 → `data-over`; position from `linePosition(yield, year1Share)`; payback n/a from `data-na`. `AssessmentPage.astro`: `{review}` and total `{running}` in `inputsText`; payback n/a from the dictionary; table structure unchanged.
- [ ] **Step 4: Run** `npx vitest run --project dom --project node`. Expected: PASS (includes i18n parity).
- [ ] **Step 5: Commit** `feat: break-even block and quote framing in the ROI calculator`.

### Task 3: E2E, build, verification

**Files:**
- Modify: `tests/e2e/assessment.spec.ts`, committed build output at the repo root.
- Test: `tests/e2e/assessment.spec.ts`, `tests/e2e/a11y.spec.ts`, `tests/e2e/layout.spec.ts`, `tests/unit/dist.test.ts`

- [ ] **Step 1: Update e2e**: `basePayback` es `"11,8"` / en `"11.6"`, `mediumPayback` `"9,8"` / `"9.8"`; field list gains `reviewCostPerYear`; with JS, the break-even headline is visible and matches `/35\s?%/` (es and en); worked-example table assertions match the new Small values (base 11.8 / 2%, conservative 33.8 / −65%, optimistic 7.2 / 68%) — fix any stale numbers. The no-JS test keeps asserting the whole calculator section is hidden.
- [ ] **Step 2: Build and run**: `npm run build`, `npm run test:dist`, `npx playwright test tests/e2e/assessment.spec.ts tests/e2e/a11y.spec.ts tests/e2e/layout.spec.ts`. Expected: all PASS, including overflow at 320/375px and axe on the new block. Fix real failures via systematic-debugging, never by weakening assertions.
- [ ] **Step 3: Publish build to root** with the documented commands; commit `build: rebuild site with break-even calculator`.
- [ ] **Step 4: Full suite** (`npm test`) and record the result; then the whole-branch review and PR. Do not merge until the owner asks.
