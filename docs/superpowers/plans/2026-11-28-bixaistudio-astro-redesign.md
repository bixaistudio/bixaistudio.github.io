# BixAI Studio Astro Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the static 10-page bilingual site with an Astro static site (ES/EN) that positions BixAI Studio around AI agents, multi-agent systems, ML and data/MLOps, adds a ConversaIQ product page and three client case studies, and meets WCAG 2.2 AA / Lighthouse 95+.

**Architecture:** Astro static output at repo root, i18n routing with default locale `es` (prefixed `/es/`, `/en/`). All copy lives in typed per-language dictionaries; a single route map drives navigation, the language switcher, `hreflang`, canonicals and the sitemap. Styling is plain CSS driven by design tokens with dark default and a light theme. JavaScript is limited to the theme toggle, mobile menu, hero diagram and contact form.

**Tech Stack:** Astro (latest stable), TypeScript strict, `@astrojs/sitemap`, `@fontsource` (Space Grotesk, Inter, JetBrains Mono), Lucide SVG icons, Vitest (+ jsdom), Playwright + `@axe-core/playwright`, `@lhci/cli`, GitHub Actions (`actions/deploy-pages`). Node 24 and npm 12 are installed locally.

**Spec:** `docs/superpowers/specs/2026-11-28-bixaistudio-redesign-design.md` (read it first; the original `2026-07-25-bixaistudio-website-design.md` is superseded for architecture/visuals).

## Global Constraints

- Site URL `https://bixaistudio.github.io`; no `base` path; GitHub Pages deploys via Actions; keep `.nojekyll`.
- Locales: `es` (default) and `en`; both prefixed. Every page exists in both languages with identical dictionary keys.
- **Public-claims rule:** no hard client or product numbers anywhere on the site. The confidential client/product figures must not appear in built HTML (the forbidden-strings list lives only in `tests/unit/dist.test.ts`).
- **Convatec rule:** no "wound"/"herida"/"Wounds ASSIST" anywhere. Case is "Convatec Colombia — learning assistant" (ES: "asistente de aprendizaje"): an assistant on Convatec's e-learning platform that answers learner questions about the courses offered.
- ConversaIQ visuals are illustrative HTML/SVG mockups with invented data, labeled "Illustrative"/"Ilustrativo". No real screenshots, call data or report files. Never copy anything from the ConversaIQ source folder except what is listed under ConversaIQ content; never read or reproduce secrets.
- Fonts self-hosted, `font-display: swap`. Icons are inline SVG. No analytics/tracking, no CMS/backend.
- WCAG 2.2 AA in both themes; muted text >= 4.5:1; visible focus rings; skip link; one `h1` per page; `prefers-reduced-motion` disables all motion.
- Primary CTA label everywhere: EN "Book a call", ES "Agenda una llamada".
- Carry over unchanged: real team (Eduardo Toledo – CAIO; Eliana Pinto – Operations Manager; Andrés Guataquirá – CTO; Helberth Espíndola – Senior Architect; Paula Sánchez – Head of Big Data), contact email `eduardo.toledo@bixaistudio.com`, LinkedIn `https://www.linkedin.com/company/bixaistudio`, logo `assets/img/logo.jpg`, favicons, Convatec/Maver/Passport links (`https://www.maver.com`, `https://passporttechnology.com`).
- Route slugs (preserve existing URLs): see Task 2 route map.
- Work on branch `redesign-astro`; commit after each task; do not push or merge without the owner.

## Review Focus

Failure modes the spec implies; each has a pinning test in the named task.

1. JavaScript disabled or `localStorage` throwing: page must render dark theme, hero shows the static diagram, nav links still usable (Tasks 3, 6).
2. Contact submission fails (network error / non-2xx / endpoint env unset): visitor sees an error with a working `mailto:` fallback, never a silent failure; honeypot filled = silent no-send (Task 12).
3. Language switcher on every page, including case-study details, lands on the exact translated counterpart (Tasks 2, 4).
4. 320px viewport: no horizontal scroll on any page; 200% text zoom still usable (Task 14).
5. Old `.html` URLs (e.g. `/en/use-cases.html`) and `/` still resolve; a missing dictionary key fails the build/tests rather than rendering `undefined` (Tasks 2, 13).

---

### Task 1: Scaffold Astro, tooling and branch

**Files:**
- Create: `package.json`, `astro.config.mjs`, `tsconfig.json`, `vitest.config.ts`, `playwright.config.ts`, `src/pages/.gitkeep`, `tests/unit/smoke.test.ts`
- Modify: `.gitignore` (add `node_modules/`, `dist/`, `.astro/`, `.lighthouseci/`, `playwright-report/`, `test-results/`)
- Move: `assets/img/*` → `public/img/` (keep originals until Task 14 removes the old site); copy `.nojekyll` → `public/.nojekyll`

**Interfaces:**
- Produces: npm scripts `dev`, `build`, `preview`, `test` (vitest run), `test:e2e` (playwright test), `check` (`astro check`). `astro.config.mjs` exports config with `site: "https://bixaistudio.github.io"`, `trailingSlash: "always"`, `build.format: "directory"`, `i18n: { defaultLocale: "es", locales: ["es","en"], routing: { prefixDefaultLocale: true } }`, sitemap integration.

- [ ] **Step 1:** `git switch -c redesign-astro`. Initialise with `npm init -y`, install `astro @astrojs/sitemap typescript` and dev deps `vitest jsdom @playwright/test @axe-core/playwright @lhci/cli`; `npx playwright install chromium`.
- [ ] **Step 2: Failing test** `tests/unit/smoke.test.ts`: `it("loads the site config", ...)` imports `astro.config.mjs` default and asserts `config.site === "https://bixaistudio.github.io"` and `config.i18n.defaultLocale === "es"`.
- [ ] **Step 3:** Run `npx vitest run` → FAIL (config missing). Write `astro.config.mjs` and `vitest.config.ts` (jsdom env for `tests/unit/dom/**`, node otherwise).
- [ ] **Step 4:** Run `npx vitest run` → PASS. Run `npm run build` with a temporary `src/pages/index.astro` placeholder → exits 0.
- [ ] **Step 5:** Commit `chore: scaffold Astro project and test tooling`.

### Task 2: i18n core (route map, dictionaries, helpers)

**Files:**
- Create: `src/i18n/routes.ts`, `src/i18n/index.ts`, `src/i18n/es.ts`, `src/i18n/en.ts`, `tests/unit/i18n.test.ts`

**Interfaces:**
- Produces:
  - `type Locale = "es" | "en"`; `type RouteKey = "home" | "solutions" | "conversaiq" | "cases" | "case-maver" | "case-passport" | "case-convatec" | "about" | "contact"`.
  - `routes: Record<RouteKey, Record<Locale, string>>` path segments without slashes, e.g. `solutions: {es:"servicios", en:"services"}`, `conversaiq: {es:"productos/conversaiq", en:"products/conversaiq"}`, `cases: {es:"casos-de-uso", en:"use-cases"}`, `case-maver: {es:"casos-de-uso/maver", en:"use-cases/maver"}` (same pattern for `passport`, `convatec`), `about: {es:"nosotros", en:"about"}`, `contact: {es:"contacto", en:"contact"}`, `home: {es:"", en:""}`.
  - `localePath(key: RouteKey, locale: Locale): string` → `/es/servicios/` form (leading and trailing slash; home is `/es/`).
  - `alternates(key: RouteKey): { locale: Locale; href: string }[]` (absolute URLs using site) used for `hreflang`.
  - `t(locale: Locale): Dictionary` returning the typed dictionary; `Dictionary` is `typeof es`, and `en` must satisfy `Dictionary` (compile-time parity).

- [ ] **Step 1: Failing tests** in `tests/unit/i18n.test.ts`:
  - `localePath("cases","en") === "/en/use-cases/"`; `localePath("home","es") === "/es/"`; `localePath("case-maver","es") === "/es/casos-de-uso/maver/"`.
  - `alternates("about")` returns hrefs `https://bixaistudio.github.io/es/nosotros/` and `.../en/about/`.
  - Dictionary parity: flatten keys of `es` and `en` and assert identical sets; assert no string value is empty.
  - Forbidden content: recursively scan both dictionaries; none contain `/wound|herida/i` nor the public-claims strings from Global Constraints.
- [ ] **Step 2:** Run → FAIL. **Step 3:** Implement. Dictionary shape (builder fills copy from spec and old pages): `nav`, `cta` (`primary`, `secondary`), `home` (`hero`, `proof`, `pillars`, `product`, `clients`, `how`, `stack`, `faq`, `ctaBand`), `solutions`, `conversaiq`, `cases` (`index`, `maver`, `passport`, `convatec`), `about` (incl. `team` array of `{initials,name,role}` with the five carried-over people), `contact`, `footer`, `a11y` (skip link, theme toggle, menu labels), `meta` (title/description per route key). Case copy and Passport wording must follow the spec's soft-wording table verbatim in meaning; ES and EN both written.
- [ ] **Step 4:** Run → PASS. **Step 5:** Commit `feat: typed i18n dictionaries and route map`.

### Task 3: Design tokens, global CSS, fonts, theme

**Files:**
- Create: `src/styles/tokens.css`, `src/styles/global.css`, `src/scripts/theme.ts`, `src/components/ThemeToggle.astro`, `tests/unit/contrast.test.ts`, `tests/unit/dom/theme.test.ts`

**Interfaces:**
- Produces: CSS custom properties on `:root` (dark default) and `:root[data-theme="light"]`: `--bg --surface --surface-2 --border --text --text-muted --accent-a --accent-b --focus --gradient`, spacing `--space-1..--space-9` (4px scale), fluid type `--step--1..--step-5` via `clamp()`, `--radius-sm/md/lg/pill`, `--shadow-1/2`, `--dur-1/2/3`. `theme.ts` exports `getStoredTheme(): "light"|"dark"|null`, `applyTheme(theme: "light"|"dark"): void`, `toggleTheme(): "light"|"dark"`, `INLINE_THEME_SNIPPET: string` (head script that sets `data-theme` before paint from storage, else `prefers-color-scheme`, else dark).
- Brand: gradient `#b3a6f7 → #7fe0d6` from the logo, used sparingly.

- [ ] **Step 1: Failing tests.**
  - `contrast.test.ts`: parse `tokens.css`, for each theme assert contrast ratio >= 4.5 for `--text`/`--bg`, `--text-muted`/`--bg`, `--text-muted`/`--surface`, and >= 3 for `--accent-a`/`--bg`, `--accent-b`/`--bg` and `--focus`/`--bg`.
  - `theme.test.ts` (jsdom): `toggleTheme()` flips `document.documentElement.dataset.theme` and persists; when `localStorage.getItem` throws, `getStoredTheme()` returns `null` and `applyTheme` does not throw (Review Focus 1).
- [ ] **Step 2:** Run → FAIL. **Step 3:** Implement tokens (muted text must be lightened versus the old `#6e7290`), global CSS (reset, focus ring `outline: 2px solid var(--focus)`, `.skip-link`, `.container`, reduced-motion block disabling animation/transition), self-hosted font imports (`@fontsource/space-grotesk`, `/inter`, `/jetbrains-mono`, Latin 400–700 only), theme script, ThemeToggle button (`aria-pressed`, labelled from dictionary `a11y`).
- [ ] **Step 4:** Run → PASS. **Step 5:** Commit `feat: design tokens, themes, fonts`.

### Task 4: Base layout, SEO head, nav, footer, language switcher

**Files:**
- Create: `src/layouts/BaseLayout.astro`, `src/components/SeoHead.astro`, `src/components/Nav.astro`, `src/components/MobileMenu.astro` (or inline in Nav), `src/components/LanguageSwitcher.astro`, `src/components/Footer.astro`, `src/scripts/menu.ts`, `tests/unit/dom/menu.test.ts`, `tests/e2e/layout.spec.ts`

**Interfaces:**
- Consumes: `localePath`, `alternates`, `t`, `Locale`, `RouteKey`, `INLINE_THEME_SNIPPET`.
- Produces: `BaseLayout` props `{ locale: Locale; routeKey: RouteKey; title: string; description: string; ogImage?: string; jsonLd?: object[] }`. It renders `<html lang>`, skip link to `#main`, `<SeoHead>` (title, description, canonical, `hreflang` for both locales plus `x-default` → es, OG/Twitter tags with absolute `og:image`, JSON-LD script), Nav (links: solutions, conversaiq, cases, about, contact; active link has `aria-current="page"`; sticky header CTA button), `<main id="main">`, Footer. `menu.ts` exports `initMenu(root: ParentNode): void` implementing the disclosure pattern (button `aria-expanded`, Escape closes and returns focus, closes on link click).

- [ ] **Step 1: Failing tests.** `menu.test.ts`: click toggles `aria-expanded` true/false and the list's `hidden`; Escape closes and focuses the button. `layout.spec.ts` (Playwright, runs against `npm run preview`): on `/es/` and `/en/` assert `<link rel="canonical">`, two `hreflang` alternates + `x-default`, exactly one `h1`, skip link is the first focusable element, language switcher href equals the other locale's home; at 375px width the menu is hidden until the toggle is pressed.
- [ ] **Step 2:** Run unit → FAIL. **Step 3:** Implement. Languages switcher takes `routeKey` + `locale` and links `localePath(routeKey, otherLocale)` (Review Focus 3). Footer carries over links and LinkedIn.
- [ ] **Step 4:** Unit PASS; e2e passes after Task 7 produces real pages (run it then; for now use a minimal `src/pages/[locale]/index.astro` stub if needed). **Step 5:** Commit `feat: base layout, SEO head, nav and footer`.

### Task 5: UI primitives and icons

**Files:**
- Create: `src/components/ui/Button.astro`, `Card.astro`, `Badge.astro`, `Accordion.astro`, `Steps.astro`, `CtaBand.astro`, `Icon.astro`, `ProofBar.astro`, `src/components/ui/icons.ts`, `tests/unit/icons.test.ts`

**Interfaces:**
- Produces: `Button` props `{ href: string; variant?: "primary"|"secondary"; external?: boolean }` (external adds `target="_blank" rel="noopener"`); `Card` props `{ as?: "div"|"a"; href?: string }` with slot; `Badge` props `{ tone?: "new"|"neutral" }`; `Accordion` props `{ items: {q: string; a: string}[] }` rendered with native `<details>`; `Steps` props `{ items: {title: string; body: string}[] }` as an `<ol>`; `CtaBand` props `{ heading: string; body: string; href: string; label: string }`; `Icon` props `{ name: IconName; size?: number }` rendering an inline SVG with `aria-hidden="true"`. `IconName` is a union exported from `icons.ts` covering at least: `bot, network, brain, database, phone, graduation-cap, shield-check, chart, workflow, mail, linkedin-free fallback "link"`.

- [ ] **Step 1: Failing test** `icons.test.ts`: every `IconName` resolves to a non-empty SVG string and unknown names throw.
- [ ] **Step 2–4:** Run FAIL → implement (SVG paths sourced from `lucide-static`, imported as raw strings) → PASS. Buttons and cards use tokens only (no hard-coded colors).
- [ ] **Step 5:** Commit `feat: UI primitives and icon set`.

### Task 6: Hero multi-agent diagram

**Files:**
- Create: `src/components/AgentDiagram.astro`, `src/styles/agent-diagram.css`, `tests/e2e/diagram.spec.ts`

**Interfaces:**
- Produces: `<AgentDiagram labels={{ planner, tools, memory, output, caption }} />`. Pure inline SVG: nodes Planner → (Tool agent A, Tool agent B, Data/Memory) → Output; edges drawn as paths; "packets" are small circles animated with CSS (`offset-path` or SMIL-free `stroke-dashoffset`) — no JS required. SVG has `role="img"` and an `aria-label` from `labels.caption`. Static fully-drawn state is the default markup; animation is applied only inside `@media (prefers-reduced-motion: no-preference)`.

- [ ] **Step 1: Failing test** `diagram.spec.ts`: (a) with `reducedMotion: "reduce"` emulation, `getAnimations()` on the diagram returns `[]`; (b) with JS disabled (`javaScriptEnabled: false`) the diagram's 5 node labels are present and visible; (c) with motion allowed, at least one animation is running.
- [ ] **Step 2:** FAIL (component missing; test uses the Home page from Task 7, so write the test now and run it after Task 7). **Step 3:** Implement. **Step 4:** PASS after Task 7. **Step 5:** Commit `feat: animated multi-agent hero diagram`.

### Task 7: Home page (ES + EN)

**Files:**
- Create: `src/pages/[locale]/index.astro` (with `getStaticPaths` returning both locales), `src/components/home/{Hero,Pillars,FeaturedProduct,ClientWork,HowWeWork,StackStrip,Faq}.astro`, `src/components/ProductMockup.astro` (small preview reused from Task 10), `tests/e2e/home.spec.ts`
- Note: for all pages use a shared dynamic route `src/pages/[locale]/<segment>` per page, where the URL segment comes from `routes[key][locale]` via `getStaticPaths`.

**Interfaces:**
- Consumes: `BaseLayout`, `AgentDiagram`, all UI primitives, dictionary `home.*`.
- Produces: Home with the section order in the spec: Hero → ProofBar (qualitative claims) → four Pillars (AI Agents, Multi-Agent Systems, Machine Learning, Data & MLOps) → featured ConversaIQ ("New"/"Nuevo" badge) → three client cards → How we work (Discover, Prototype, Deploy, Operate) → StackStrip → FAQ (4–6 Q&A) → CtaBand. JSON-LD `Organization` (name, url, logo, `sameAs` LinkedIn). StackStrip renders only the names in a constant `CONFIRMED_STACK` (initial value: `["AWS","MLflow","DVC","XGBoost","BERT","LangGraph","Whisper"]`, comment noting owner must confirm).

- [ ] **Step 1: Failing test** `home.spec.ts`: for each locale the page shows four pillar headings, the primary CTA text (EN "Book a call" / ES "Agenda una llamada") linking to the contact route, the proof bar contains no digit characters, the FAQ `<details>` toggle opens on click, and the page has exactly one `h1`.
- [ ] **Step 2–4:** Run FAIL → implement (copy from dictionary) → PASS (also run Task 4 and Task 6 e2e specs). **Step 5:** Commit `feat: home page`.

### Task 8: Solutions page and dynamic page routing

**Files:**
- Create: `src/i18n/pagePaths.ts`, `src/pages/[locale]/[page].astro` (single-segment routes: `solutions`, `cases`, `about`, `contact`), `src/pages/[locale]/[section]/[item].astro` (two-segment routes: `conversaiq`, `case-*`), `src/page-components/SolutionsPage.astro`, `tests/unit/pagepaths.test.ts`, `tests/e2e/solutions.spec.ts`
- Modify: Task 7's `src/pages/[locale]/index.astro` stays as the home route.
- Each dynamic route passes `routeKey` and `locale` as props and renders the matching component from `src/page-components/`. Task 7 may keep its own `index.astro`.

**Interfaces:**
- Produces: `pagePaths` as above; this task wires the dynamic routing used by Tasks 9–11 and 12. Solutions content: four pillar sections (id anchors `ai-agents`, `multi-agent`, `machine-learning`, `data-mlops`), each with outcome-first paragraph, deliverables list, and a "How it works" `<details>` for technical readers; CtaBand at the end.

- [ ] **Step 1: Failing tests.** `pagepaths.test.ts`: `pagePaths("cases")` yields exactly `{locale:"es",slug:"casos-de-uso"}` and `{locale:"en",slug:"use-cases"}`; two-segment keys return section + item. `solutions.spec.ts`: both locales render four sections with those anchor ids; each "How it works" opens by keyboard (Enter).
- [ ] **Step 2–4:** FAIL → implement → PASS. **Step 5:** Commit `feat: solutions page and dynamic page routing`.

### Task 9: Case studies (index + Maver, Passport, Convatec)

**Files:**
- Create: `src/page-components/CasesIndexPage.astro`, `CaseDetailPage.astro`, `src/content/cases.ts`, `tests/unit/cases.test.ts`, `tests/e2e/cases.spec.ts`

**Interfaces:**
- Produces: `cases: Record<"maver"|"passport"|"convatec", Record<Locale, CaseStudy>>` where `CaseStudy = { client: string; sector: string; title: string; summary: string; problem: string; solution: string; outcome: string; stack: string[]; link?: string; sections?: { title: string; body: string; stack: string[] }[] }`. Passport has four `sections` (AML, dynamic pricing, cash forecasting, defect detection) using the spec's soft wording table; Maver lists the conversational agent plus a cross-link card to ConversaIQ; Convatec is the e-learning course Q&A assistant. Detail pages show outcome first, then a "How it works" expander with stack. JSON-LD `CreativeWork` on detail pages.

- [ ] **Step 1: Failing tests.** `cases.test.ts`: all three cases exist in both locales; none match `/wound|herida/i` or the forbidden numeric strings; Passport has exactly 4 sections; Convatec summary mentions course questions (`/curso|course/i`). `cases.spec.ts`: index shows 3 cards linking to detail routes; detail language switcher goes to the translated detail route (Review Focus 3).
- [ ] **Step 2–4:** FAIL → implement → PASS. **Step 5:** Commit `feat: case studies`.

### Task 10: ConversaIQ product page

**Files:**
- Create: `src/page-components/ConversaiqPage.astro`, `src/components/mockups/{DashboardMockup,ComplianceMatrixMockup,QaQueueMockup}.astro`, `tests/e2e/conversaiq.spec.ts`

**Interfaces:**
- Produces: sections — hero with "New"/"Nuevo" badge and value line; "What it does" (compliance + quality audit); "How it works" 4-step `Steps` (upload batches → transcribe → evaluate with automatic escalation of uncertain verdicts → report + human QA review); feature grid (campaigns with their own matrices, QA review queue, PII redaction, role-based access, cost visibility "pennies per call"/"centavos por llamada", serverless on AWS); three mockups each inside a frame captioned "Illustrative"/"Ilustrativo" using obviously invented data (e.g. "Campaign A", "Agent 01"); CTA "Request a demo"/"Solicita una demo" linking to contact. JSON-LD `SoftwareApplication` (name ConversaIQ, applicationCategory `BusinessApplication`; no price).

- [ ] **Step 1: Failing test** `conversaiq.spec.ts`: both locales show the badge, three mockups each with an "Illustrative"/"Ilustrativo" caption, no `<img>` elements other than the logo (guard against real screenshots), and no forbidden numeric strings in page text.
- [ ] **Step 2–4:** FAIL → implement → PASS. **Step 5:** Commit `feat: ConversaIQ product page`.

### Task 11: About page

**Files:**
- Create: `src/page-components/AboutPage.astro`, `tests/e2e/about.spec.ts`

**Interfaces:**
- Produces: mission section (reframed: practical AI/ML/data for real businesses — not "SMB only"; the Convatec case shows enterprise clients), "why BixAI" three cards (real experience, AWS backing, practical approach — carried over), the five team members from `dictionary.about.team` (initials avatar, name, role), CtaBand.

- [ ] **Step 1: Failing test:** both locales list exactly five team cards with the carried-over names and roles. **Step 2–4:** FAIL → implement → PASS. **Step 5:** Commit `feat: about page`.

### Task 12: Contact page and form

**Files:**
- Create: `src/page-components/ContactPage.astro`, `src/scripts/contact.ts`, `.env.example`, `tests/unit/dom/contact.test.ts`, `tests/e2e/contact.spec.ts`

**Interfaces:**
- Produces: `submitContact(data: { name: string; company: string; email: string; message: string; website: string }, opts: { endpoint?: string; fetchFn?: typeof fetch; email: string }): Promise<{ ok: true } | { ok: false; mailto: string }>` — if `data.website` (honeypot) is non-empty return `{ok:true}` without calling fetch; if `endpoint` is undefined or the request rejects / returns non-2xx, return `{ok:false, mailto}` where `mailto` is a pre-filled `mailto:eduardo.toledo@bixaistudio.com?subject=...&body=...` URL. `initContactForm(form: HTMLFormElement): void` wires submit, disables the button while sending, shows success or error in an `aria-live="polite"` region (error text includes the mailto fallback link), and keeps field values on error. Endpoint comes from `import.meta.env.PUBLIC_FORM_ENDPOINT` (documented in `.env.example`; unset in repo).

- [ ] **Step 1: Failing tests** `contact.test.ts`: 200 response → `{ok:true}`; fetch rejects → `{ok:false}` with mailto containing the email and encoded name; 500 → `{ok:false}`; endpoint undefined → `{ok:false}` and fetch never called; honeypot filled → `{ok:true}` and fetch never called. `contact.spec.ts`: labels associated with inputs, required fields show inline errors, and with no endpoint the error region shows the mailto link (Review Focus 2).
- [ ] **Step 2–4:** FAIL → implement → PASS. **Step 5:** Commit `feat: contact page with hosted-form fallback`.

### Task 13: Root page, redirects, sitemap, robots, OG image

**Files:**
- Create: `src/pages/index.astro`, `public/robots.txt`, `public/img/og-default.png` (1200×630, generated from logo with a script `tools/generate_og.py` or Node equivalent), `tests/unit/dist.test.ts` (runs against `dist/`, executed after `npm run build`)
- Modify: `astro.config.mjs` (`redirects`)

**Interfaces:**
- Produces: `/` page with `<meta http-equiv="refresh">`-free JS redirect by `navigator.language` (en → `/en/`, else `/es/`) **plus** visible links to both languages and `hreflang` alternates; `redirects` map each old URL to its new path: `/es/index.html→/es/`, `/es/servicios.html→/es/servicios/`, `/es/casos-de-uso.html→/es/casos-de-uso/`, `/es/nosotros.html→/es/nosotros/`, `/es/contacto.html→/es/contacto/`, and `/en/index.html→/en/`, `/en/services.html→/en/services/`, `/en/use-cases.html→/en/use-cases/`, `/en/about.html→/en/about/`, `/en/contact.html→/en/contact/`. `robots.txt` allows all and points at `https://bixaistudio.github.io/sitemap-index.xml`.

- [ ] **Step 1: Failing tests** in `dist.test.ts` (after build): every redirect source exists as an HTML stub containing its target; `dist/sitemap-index.xml` exists and its pages include both locales' home; every built page under `dist/es` and `dist/en` has `rel="canonical"`, `hreflang` for es, en and x-default, an `og:image` starting `https://`, exactly one `<h1>`; no built HTML matches the forbidden strings or `/wound|herida|Wounds ASSIST/i` (public-claims rule); the root page contains links to `/es/` and `/en/`.
- [ ] **Step 2–4:** `npm run build && npx vitest run tests/unit/dist.test.ts` FAIL → implement → PASS. **Step 5:** Commit `feat: root page, legacy redirects, sitemap, robots`.

### Task 14: CI deploy, a11y/perf gates, remove the old site

**Files:**
- Create: `.github/workflows/deploy.yml`, `tests/e2e/a11y.spec.ts`, `lighthouserc.json`
- Modify: `README.md` (build/deploy instructions, how to set `PUBLIC_FORM_ENDPOINT`, Pages source = GitHub Actions)
- Delete: old static pages (`index.html`, `es/*.html`, `en/*.html`), `assets/css`, `assets/js`, `tools/check_links.py` (replaced by Playwright/dist checks), `assets/img` after confirming `public/img` is complete

**Interfaces:**
- Produces: workflow on push to `main`: `npm ci` → `npm run check` → `npm test` → `npm run build` → `npm run test:e2e` → `lhci autorun` → `actions/upload-pages-artifact` → `actions/deploy-pages`. `lighthouserc.json` asserts category scores >= 0.95 (performance, accessibility, best-practices, seo) on `/es/`, `/en/`, `/es/productos/conversaiq/`, mobile preset.

- [ ] **Step 1: Failing test** `a11y.spec.ts`: for every URL in the sitemap, in both `dark` and `light` themes, run axe (tags wcag2a, wcag2aa, wcag22aa) → zero violations; at 320px viewport `document.documentElement.scrollWidth <= innerWidth` (Review Focus 4); keyboard: Tab from page load focuses the skip link first; theme persists across reload.
- [ ] **Step 2:** `npm run build && npx playwright test tests/e2e/a11y.spec.ts` → fix whatever fails in components/tokens until clean. **Step 3:** Run `npx lhci autorun` and tune until thresholds pass. **Step 4:** Remove old static files, run the full suite (`npm test`, `npm run test:e2e`) → all PASS. **Step 5:** Commit `chore: CI deploy workflow, quality gates, remove legacy static site`.
- [ ] **Step 6 (owner action, report don't do):** In repo Settings → Pages set Source to "GitHub Actions"; add `PUBLIC_FORM_ENDPOINT` as a repository variable once a Formspree/Web3Forms ID exists. Do not push to `main` without the owner's go-ahead.

---

## Self-Review

- **Spec coverage:** tech/i18n (T1–2), tokens/themes/fonts/a11y fixes (T3), SEO/hreflang/JSON-LD/nav (T4, T13), primitives/icons (T5), hero diagram + reduced motion (T6), home flow incl. qualitative proof bar, stack strip, FAQ (T7), solutions with "How it works" (T8), three cases with soft wording and Convatec framing (T9), ConversaIQ with illustrative mockups only (T10), About with real team (T11), form replacement with fallback (T12), root/redirects/sitemap/robots (T13), CI + Lighthouse + a11y + cleanup (T14). Light/dark toggle covered in T3/T14.
- **Open owner items** (form endpoint, booking link, stack confirmation, ConversaIQ launch wording, client logos) are non-blocking: the form degrades to `mailto`, the stack list is a single constant, badges use "New".
- **Routing:** Task 8 fixes the approach (`[locale]/[page].astro` + `[locale]/[section]/[item].astro` driven by `pagePaths`). The builder may switch to per-page files if that is cleaner, provided `localePath` stays the single source of URLs.
