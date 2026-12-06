# Round 4: Offer Ladder, Pilot, Send-Your-Numbers, WhatsApp, Landing Page — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make the site sell: a visible Assess → Pilot → Build & run ladder with fee credits, WhatsApp contact everywhere it matters, a "send your numbers" hand-off from the calculator, and a standalone WhatsApp-assistant landing page that hosts the calculator.

**Architecture:** Shared copy in typed ES/EN dictionaries; one `OfferLadder.astro` component reused on three pages; a tiny `src/lib/whatsapp.ts` helper for `wa.me` links; a new route key `whatsapp` rendered through the existing `[locale]/[page].astro` + registry; calculator→contact hand-off via `sessionStorage` (no backend).

**Tech Stack:** Astro static, TypeScript, Vitest (node, dom, built), Playwright + axe.

**Spec:** `docs/superpowers/specs/2026-12-06-offer-ladder-whatsapp-design.md`

## Global Constraints

- No prices or price ranges anywhere. Credits wording: "Fee credited to the pilot if you continue within 3 months" / "…to the build…" (ES: "El valor se abona al piloto si continúas dentro de 3 meses" / "…a la construcción…").
- Pilot: 4 to 6 weeks, one channel, most frequent questions, measures share resolved vs break-even, ends in go / no-go; never promises results.
- WhatsApp number `573166182161`, displayed `+57 316 6182161`; links `https://wa.me/573166182161?text=<encoded>`; open with `target="_blank" rel="noopener"`.
- Nothing leaves the browser until the visitor clicks a send action; no tracking.
- Banned strings in visible text and JSON-LD (`tests/unit/dist.test.ts`): `10–12, 10-12, 15%, 30%, 80%, $0.09, 0.09`. Run `npm run test:dist` before the PR.
- ES/EN parity (`Dictionary = typeof es`); natural Colombian Spanish; all figures labelled illustrative.
- Build published to repo root (`rm -rf _astro es en && cp -r dist/. .`; `git add -A _astro es en img index.html sitemap-0.xml sitemap-index.xml robots.txt`). Branch `round4-offers-whatsapp` from `origin/main`; never stage `README.md`.

## Review Focus

- Calculator values containing special characters or huge numbers must still produce a valid, correctly encoded `wa.me` URL (no raw `&`, `#`, newlines breaking the link).
- Contact page pre-fill must not overwrite text the visitor already typed, and must clear the stored summary once used (a second visit starts empty).
- sessionStorage unavailable (private mode / blocked storage throws): "Send through the form" still navigates to the contact page without a script error.
- Every CTA band, footer and contact page shows the WhatsApp link in both locales with the locale's greeting; layout does not overflow at 320/375px.
- Moving the calculator must not leave the Assessment page with dead anchors (`#calculator`) or broken internal links; all old e2e calculator assertions now pass on the landing page.

---

### Task 1: WhatsApp contact everywhere

**Files:**
- Create: `src/lib/whatsapp.ts`, `tests/unit/whatsapp.test.ts`
- Modify: `src/i18n/routes.ts` (`site`), `src/i18n/en.ts`, `src/i18n/es.ts`, `src/components/Footer.astro`, `src/components/ui/CtaBand.astro`, all 7 `<CtaBand` callers (`AboutPage, AssessmentPage, CaseDetailPage, CasesIndexPage, ConversaiqPage, SolutionsPage, src/pages/[locale]/index.astro`), `src/page-components/ContactPage.astro`
- Test: `tests/unit/whatsapp.test.ts`, `tests/e2e/layout.spec.ts`, `tests/e2e/contact.spec.ts`

**Interfaces:**
- Produces: `site.whatsapp = "573166182161"`, `site.whatsappDisplay = "+57 316 6182161"`; `whatsappHref(text?: string): string` in `src/lib/whatsapp.ts` (no `?text=` when text is empty); dictionary `cta.whatsapp` ("Write on WhatsApp" / "Escríbenos por WhatsApp"), `cta.whatsappGreeting` (EN "Hi BixAI Studio, I'd like to talk about AI for my business." / ES "Hola BixAI Studio, quiero hablar sobre IA para mi negocio."), `contact.whatsappTitle`, `contact.whatsappBody`; `CtaBand` gains required prop `locale: Locale` and renders a secondary WhatsApp link after the primary button.

- [ ] **Step 1: Failing tests.** Unit: `whatsappHref("")` === `"https://wa.me/573166182161"`; `whatsappHref("Hola & #1\nok")` === `"https://wa.me/573166182161?text=" + encodeURIComponent("Hola & #1\nok")`. E2E (`layout.spec.ts`, both locales, a few pages incl. home and contact): footer has exactly one `a[href^="https://wa.me/573166182161"]` with `target="_blank"` and `rel` containing `noopener`; every `.cta-band` contains a WhatsApp link whose decoded `text` equals the locale greeting. `contact.spec.ts`: contact page shows `+57 316 6182161` linked to wa.me.
- [ ] **Step 2: Run** `npx vitest run --project node tests/unit/whatsapp.test.ts` → FAIL (module missing).
- [ ] **Step 3: Implement** helper, `site` fields, dictionary keys (both locales), footer `<li>` link labelled `cta.whatsapp`, CtaBand secondary link (`Button` variant `secondary` if it supports external links, otherwise a styled `<a>`; min 44px target), contact page card with title, body and display number; pass `locale` from every caller.
- [ ] **Step 4: Run** `npx vitest run --project node --project dom` → PASS; `npm run build && npx playwright test tests/e2e/layout.spec.ts tests/e2e/contact.spec.ts tests/e2e/a11y.spec.ts` → PASS.
- [ ] **Step 5: Commit** `feat: WhatsApp contact in footer, CTA bands and contact page`.

### Task 2: Offer ladder

**Files:**
- Create: `src/components/OfferLadder.astro`
- Modify: `src/i18n/en.ts`, `src/i18n/es.ts`, `src/components/home/StartHere.astro`, `src/page-components/AssessmentPage.astro`, `src/page-components/SolutionsPage.astro` (copy only), `tests/unit/i18n.test.ts`, `tests/e2e/home.spec.ts`, `tests/e2e/assessment.spec.ts`

**Interfaces:**
- Produces dictionary `offers: { title, intro, steps: [{ key: "assess" | "pilot" | "build", name, duration, body, credit }] }` (exactly 3 steps; `credit` is `""` for build). Names EN "Assess" / "Pilot" / "Build & run"; ES "Evaluar" / "Piloto" / "Construir y operar". Durations "2 to 3 weeks" / "4 to 6 weeks" / "Ongoing" (ES "2 a 3 semanas" / "4 a 6 semanas" / "Continuo"). `home.start.steps` is removed (ladder replaces it); `home.start.title/body/cta` stay.
- `OfferLadder.astro` props `{ locale: Locale; headingLevel?: "h2" | "h3"; id?: string }`; renders an ordered list of 3 items, each with name, duration, body and (if non-empty) credit; no prices.
- Services: strategy pillar `outcome` gains one sentence saying it is a larger engagement and that the AI Value Assessment is step 1.

- [ ] **Step 1: Failing tests.** i18n: both locales have `offers.steps` length 3 with keys `["assess","pilot","build"]`, non-empty credit for assess and pilot, empty for build; no `offers` string matches `/\$|COP\s?\d|USD\s?\d/` (no prices). home.spec: `#start` shows the three ladder names (update `startSteps` fixtures to the new names) and two credit lines. assessment.spec: a `#offers` section with the three names, located after `#timeline`.
- [ ] **Step 2: Run** `npx vitest run --project node tests/unit/i18n.test.ts` → FAIL.
- [ ] **Step 3: Implement** dictionaries, component, StartHere uses `<OfferLadder headingLevel="h3" />` in place of `<Steps>`, Assessment page adds `<section id="offers">` with `<OfferLadder headingLevel="h3" />` after the timeline, Services strategy sentence.
- [ ] **Step 4: Run** unit suite and `npm run build && npx playwright test tests/e2e/home.spec.ts tests/e2e/assessment.spec.ts tests/e2e/solutions.spec.ts tests/e2e/a11y.spec.ts` → PASS.
- [ ] **Step 5: Commit** `feat: Assess, Pilot, Build & run offer ladder with fee credits`.

### Task 3: WhatsApp-assistant landing page hosting the calculator

**Files:**
- Create: `src/page-components/WhatsappPage.astro`, `tests/e2e/whatsapp.spec.ts`
- Modify: `src/i18n/routes.ts` (route key `whatsapp`: es `asistente-whatsapp`, en `whatsapp-assistant`), `src/page-components/registry.ts`, `src/pages/[locale]/[page].astro` (add `"whatsapp"` to the list), `src/i18n/en.ts`, `src/i18n/es.ts`, `src/page-components/AssessmentPage.astro`, `src/page-components/SolutionsPage.astro`, `src/components/home/StartHere.astro` or Hero link, `tests/e2e/assessment.spec.ts`, `tests/unit/dist.test.ts` (22 pages), `tests/unit/jsonld.test.ts` if it enumerates pages, Lighthouse/sitemap lists if they enumerate pages (grep `diagnostico-ia` in `tests/` and `lighthouserc*`)

**Interfaces:**
- Consumes: `RoiCalculator` (unchanged API), `OfferLadder`, `CtaBand` (with `locale`), `whatsappHref`.
- Produces: dictionary `meta.whatsapp {title, description}`; `whatsappPage: { hero: {eyebrow, title, lead}, how: {title, steps: [3 × {title, body}]}, faq: {title, items: [4 × {q, a}]}, cta: {title, body} }` (FAQ covers Meta fees, handover to a person, data handling, what if the share is below break-even); `assessment.calculatorLink: { title, body, cta }`; `solutions.agentsLandingLink`; `home.start.whatsappLink` (one-line link under the ladder).
- Page order: hero (WhatsApp primary button + "Book a call") → `<RoiCalculator />` (id `calculator` stays) → `<section id="offers">` ladder → how → FAQ → CtaBand. JSON-LD: one `Service` like the Assessment page.
- Assessment page: remove `<RoiCalculator />`; add a link card after the worked example pointing to `localePath("whatsapp", locale) + "#calculator"`.

- [ ] **Step 1: Failing tests.** Move every calculator test from `assessment.spec.ts` into `whatsapp.spec.ts` with the new paths (`/es/asistente-whatsapp/`, `/en/whatsapp-assistant/`), unchanged expectations (payback 11,8 / 11.6, medium 9,8 / 9.8, n/a text, no-JS hidden, keyboard reach incl. `reviewCostPerYear`, 375px overflow). Add: landing page has one h1, a wa.me link in the hero, `#offers` ladder, FAQ with 4 items, language switcher maps to the other locale's slug. In `assessment.spec.ts`: no `#calculator` on the page; a link to the landing page `#calculator` exists; worked example still present. `dist.test.ts`: page set adds `/es/asistente-whatsapp/` and `/en/whatsapp-assistant/`, length 22.
- [ ] **Step 2: Run** `npm run build; npm run test:dist` → FAIL (page set).
- [ ] **Step 3: Implement** route, registry, page, dictionaries, assessment link card, services AI Agents link (`agentsLandingLink` under the AI Agents pillar), home link.
- [ ] **Step 4: Run** `npm run build && npm run test:dist && npx playwright test` → PASS (full e2e: a11y and overflow include the new page automatically if they enumerate pages; if they use a fixed list, add the two URLs).
- [ ] **Step 5: Commit** `feat: WhatsApp assistant landing page hosting the calculator`.

### Task 4: Send your numbers

**Files:**
- Modify: `src/scripts/roiCalculator.ts`, `src/components/RoiCalculator.astro`, `src/scripts/contact.ts`, `src/page-components/ContactPage.astro` (only if a data attribute is needed), `src/i18n/en.ts`, `src/i18n/es.ts`
- Test: `tests/unit/dom/roiCalculator.test.ts`, `tests/unit/dom/contact.test.ts` (create if absent; follow existing dom test style), `tests/e2e/whatsapp.spec.ts`

**Interfaces:**
- Produces:
  - `CALC_SUMMARY_KEY = "bixai:calc-summary"` exported from `roiCalculator.ts`.
  - `buildSummary(template: string, values: Record<string, string>): string` — replaces every `{key}`; unknown keys left as-is.
  - Dictionary `assessment.calculator.send: { title, whatsapp, form, summary }`; `summary` template placeholders `{tasks} {minutes} {costPerContact} {project} {runCost} {breakEven}` (EN e.g. "My numbers from your calculator: {tasks} contacts a month, {minutes} min each, about {costPerContact} per contact. Quote: {project} to build, {runCost} a year to run. Year-1 break-even: {breakEven}."). `calculator.intro` ends "…Nothing leaves your browser until you choose to send it." (ES equivalent).
  - DOM: `<a data-send="whatsapp" target="_blank" rel="noopener">` whose `href` is refreshed on every render to `whatsappHref(summary)`; `<a data-send="form" href={contact path}>` whose click stores the summary under `CALC_SUMMARY_KEY` (wrapped in try/catch) and lets navigation proceed.
  - `contact.ts`: `prefillFromCalculator(form: HTMLFormElement): void`, called from `initContactForm`; reads and removes `CALC_SUMMARY_KEY`; fills `message` only if empty; storage errors ignored.
- Money values in the summary use the calculator's locale formatting with currency code (COP/USD); break-even uses the same text as the headline share (`35%`, or the `na` text).

- [ ] **Step 1: Failing tests.** dom calculator: after init (es small), `a[data-send="whatsapp"]` href starts with `https://wa.me/573166182161?text=` and its decoded text contains `5.000`, `2.933` and `35%`; editing `tasksPerMonth` updates the href; clicking `a[data-send="form"]` stores a summary in sessionStorage; with `sessionStorage.setItem` throwing, the click does not throw. `buildSummary("a {x} {y}", {x: "1"})` === `"a 1 {y}"`. dom contact: stored summary fills an empty message and is removed; a non-empty message is left unchanged; throwing storage → no error. e2e (whatsapp.spec): click "send through the form" → contact page textarea contains the summary.
- [ ] **Step 2: Run** `npx vitest run --project dom` → FAIL.
- [ ] **Step 3: Implement** as in Interfaces; send block placed directly under the results table, above the notes.
- [ ] **Step 4: Run** `npx vitest run --project node --project dom` and `npm run build && npx playwright test tests/e2e/whatsapp.spec.ts tests/e2e/contact.spec.ts tests/e2e/a11y.spec.ts` → PASS.
- [ ] **Step 5: Commit** `feat: send calculator numbers by WhatsApp or the contact form`.

### Task 5: Verify, publish, review

- [ ] **Step 1:** `npm test`, `npm run build`, `npm run test:dist`, `npx playwright test`, `npx astro check` → all PASS / 0 errors.
- [ ] **Step 2:** Screenshot the landing page (ES, 900px and 375px) and the home ladder; check reading order and that no price appears.
- [ ] **Step 3:** Publish build to root and commit `build: rebuild site with offer ladder, WhatsApp and landing page`.
- [ ] **Step 4:** Whole-branch review, fix pass, PR. Do not merge until the owner asks.
