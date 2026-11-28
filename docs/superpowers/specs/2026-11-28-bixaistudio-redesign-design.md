# BixAI Studio — Website Redesign (Astro) — Design

Status: DRAFT, awaiting approval. Supersedes the visual/architecture parts of
`2026-07-25-bixaistudio-website-design.md`; content that is not mentioned here carries over
unchanged (team members on About, real contact email, LinkedIn link, logo).

## Intent and why

The current site is correct but generic: a template-looking dark page that sells "AI agents for
SMBs." BixAI Studio actually delivers **AI agents, multi-agent systems, machine learning, and
data/MLOps**, for clients ranging from contact centers to fintech to enterprise health. The
redesign should (1) say that clearly, (2) show real client work and a new product, and (3) meet
modern UX, accessibility and performance practice.

Audience is **both** business buyers (outcome-focused, plain language) and technical leaders
(architecture, stack, depth). Pattern used everywhere: lead with the outcome in plain words,
then offer an expandable / secondary "How it works" for technical readers.

## Goals

- Clear positioning around four pillars: AI Agents, Multi-Agent Systems, Machine Learning, Data & MLOps.
- A distinctive visual identity (not a template): animated multi-agent diagram as the brand signature.
- Case studies with problem / solution / stack / outcome for Maver, Passport Technology, Convatec.
- A dedicated product page for **ConversaIQ** (speech analytics, new release for Maver).
- Accessible (WCAG 2.2 AA), fast (Lighthouse 95+ on mobile), SEO-correct bilingual (ES default, EN).
- One consistent primary CTA ("Book a call" / "Agenda una llamada").
- Maintainable: shared components, copy kept in one place per language.

## Non-goals / anti-goals

- No CMS, backend, blog, analytics/tracking in this version.
- No invented metrics, logos, testimonials or screenshots. A polished page with fabricated proof is a failure.
- No real client data from ConversaIQ sample reports/recordings anywhere on the site.
- Not a heavy JS app: JavaScript only for the hero diagram, theme toggle, mobile menu and form.
- Do not break the existing URL `https://bixaistudio.github.io/` or the ES/EN split.

## Constraints

- Hosting: GitHub Pages user site, static output only. Deploy via GitHub Actions (Astro build), Pages source set to "GitHub Actions".
- Existing URLs (`/es/servicios.html`, `/en/services.html`, etc.) should keep working or redirect; see Routing.
- **Public-claims rule (decided):** no hard client numbers. Passport and ConversaIQ figures are qualitative only (table below).
- **Convatec (decided):** assistant on Convatec's e-learning platform that answers learners' questions about the courses offered. No "wound care" wording anywhere (ES or EN), including `Wounds ASSIST` naming unless the user confirms the product name is public — builder: use "Convatec Colombia — learning assistant" for now (my call).
- Client names are published; client confirmation of reuse remains the owner's responsibility (carried over from original spec).
- **Security:** the ConversaIQ folder contains a plaintext AWS key in its readme. Nothing from that folder is copied except what is listed under ConversaIQ content. Never read or reproduce secrets.

## Approaches considered

| Option | Trade-off | Outcome |
|---|---|---|
| A. Refactor in place (plain HTML) | No tooling, but ~28 copy-pasted pages; drift guaranteed | Rejected |
| **B. Astro static site** | Adds Node build + Actions workflow; gives components, i18n routing, image/font optimization, near-zero JS | **Chosen by user** |
| C. Eleventy | Similar, weaker component/animation story | Rejected |

## Design

### Tech
- Astro (latest stable), TypeScript strict, no UI framework by default. Vanilla `<script>` islands for interactions. (Builder's call to add a tiny lib only if the hero diagram genuinely needs one.)
- Fonts: Space Grotesk (headings) + Inter (body), **self-hosted** via `@fontsource`, `font-display: swap`, subset to Latin.
- Icons: inline SVG (Lucide set) — no icon font, no empty gradient chips.
- Images: Astro `<Image>`, AVIF/WebP. Logo shipped as SVG/WebP.
- Sitemap: `@astrojs/sitemap` with i18n; `hreflang` + canonical on every page; JSON-LD `Organization` (home) and `Service`/`CreativeWork` (solutions/cases); `robots.txt`; OG images per page.

### Routing / i18n
- Astro i18n routing, default locale `es`, `/es/…` and `/en/…` (prefix both so structure matches today).
- Root `/` serves a small page that redirects by `navigator.language` (as today) **and** contains visible links to both languages and `hreflang` alternates (no JS-only dead end).
- Old `.html` URLs: emit redirect stubs (Astro `redirects`) so existing links/shares keep working.
- Copy lives in `src/i18n/es.ts` / `en.ts` (typed, same keys). Pages use shared components with a `lang` prop; page-level slugs are translated (`servicios`/`services`, etc.) via a single route map used by the language switcher.

### Page map (each in ES and EN)
1. **Home** — see Home flow.
2. **Solutions** — four pillar sections with outcome first, "How it works" expander, typical deliverables.
3. **Products → ConversaIQ** — see ConversaIQ.
4. **Case studies** — index + three detail pages (Maver, Passport Technology, Convatec).
5. **About** — mission, why BixAI, AWS partnership, real team (carry over existing content), "How we work".
6. **Contact** — form + direct email + (optional) booking link.

Nav: Solutions · Products · Case studies · About · Contact · [ES|EN] · [theme toggle] · **Book a call** (sticky header CTA).

### Home flow
1. **Hero** — headline on the four pillars; sub-head one sentence; primary CTA + secondary "See case studies". Right/behind: animated **multi-agent orchestration diagram** (planner → tool agents → memory/data → output, packets flowing along edges). Static fallback under `prefers-reduced-motion` and no-JS.
2. **Proof bar (qualitative)** — "Higher revenue · Fewer cash-outs · Earlier defect detection · Audits at pennies per call". No numbers.
3. **Four pillars** — bento-style cards, real icons, link to Solutions anchor.
4. **Featured product: ConversaIQ** — "New" badge, one-line value, mockup, CTA to product page.
5. **Client work** — three cards (logo-mark placeholder if no client logo), outcome one-liner, link to detail.
6. **How we work** — Discover → Prototype → Deploy → Operate.
7. **Stack strip** — only technologies actually used (AWS, MLflow, DVC, XGBoost, BERT, LangGraph, Whisper, …). Builder: remove any the owner doesn't confirm.
8. **FAQ** (4–6 Qs, `<details>`) → **CTA band** → footer.

### Case study content (published wording)

**Passport Technology — Analytics & agentic portfolio** (fintech / ATM operations)
| Capability | Published wording (soft) | Stack (shown in "How it works") |
|---|---|---|
| AML detection | Hybrid ML + LLM detection of suspicious transaction patterns, built on MLOps practices for continuous improvement and scale | feature engineering, anomaly detection, LLM, MLflow, DVC |
| Dynamic pricing | Customer segmentation and demand modeling that raised transaction-fee revenue while holding volume | KMeans, XGBoost |
| Cash forecasting | Per-cassette cash demand forecasting and safety-stock estimates by denomination that meaningfully reduced cash-out events and improved uptime | XGBoost, N-BEATS |
| Defect detection | Early detection of software/hardware defects with LLM-assisted root-cause analysis, sharply improving detection rates | BERT, LangGraph |

**Maver — Contact centers**
- Conversational AI agent for customer interactions (shorter waits, humans freed for complex cases — carried over from existing copy).
- **ConversaIQ** built for Maver's operation (see below).

**Convatec Colombia — E-learning assistant**
- Assistant embedded in Convatec's e-learning platform that answers learners' questions about the courses offered. Outcome framing: faster answers for learners, less load on support/course staff. No metrics.

### ConversaIQ (product page)
- **What it is:** speech-analytics platform that audits every call automatically on two axes — **compliance** (against a configurable clause matrix) and **quality** (against a rubric covering sentiment, emotion, empathy, objection handling).
- **How it works (high level only):** upload call batches → transcription → LLM evaluation with automatic escalation of uncertain verdicts to a stronger model → batch audit report, per-call improvement recommendation, human QA review queue.
- **Differentiators to feature:** campaigns with their own matrices; QA review queue (human-in-the-loop); PII redaction; role-based access; cost dashboard / cost-per-call visibility ("pennies per call" — no number); runs serverless on AWS.
- **Visuals:** illustrative mockups drawn as HTML/SVG components with **invented** data (dashboard KPIs, compliance matrix, QA queue). Labeled "Illustrative". No real screenshots, call data or report files.
- **Status badge:** "New / Launching" (owner to confirm release wording).
- CTA: "Request a demo".

### Design system
- Tokens as CSS custom properties: color (semantic: `--bg`, `--surface`, `--surface-2`, `--border`, `--text`, `--text-muted`, `--accent-a`, `--accent-b`, `--focus`), 4-pt spacing scale, modular type scale (fluid `clamp()`), radius, elevation, motion durations.
- **Dark default + light theme**, `prefers-color-scheme` respected, toggle persisted in `localStorage` (try/catch), no flash of wrong theme (inline head script).
- Keep brand: purple→cyan gradient from the logo, used sparingly (hero accent, primary button, diagram edges) — not on every element. Subtle grain/glow, bento grid, monospace accent font for technical labels (e.g. JetBrains Mono, self-hosted) to signal engineering.
- Components: Nav, MobileMenu (disclosure pattern), Button (primary/secondary), Card, Bento, Badge, CaseCard, Stat/ProofBar, Steps, Accordion, CTA band, Form, Footer, Mockup frames.
- Motion: scroll reveals + diagram only; everything off under `prefers-reduced-motion`.

### Accessibility, performance, SEO acceptance
- WCAG 2.2 AA contrast in both themes (muted text must pass 4.5:1; current `#6e7290` on near-black fails/borderline — fix).
- Visible focus rings, skip link, semantic landmarks, one `h1` per page, keyboard-operable menu/accordion/theme toggle, form labels + inline errors with `aria-live`.
- Lighthouse mobile ≥95 (Performance, Accessibility, Best Practices, SEO) on Home and ConversaIQ; CLS ≈ 0; no layout shift from fonts.
- Valid `hreflang` pairs on every page; sitemap lists both languages; JSON-LD validates.

### Contact form
- Replace `mailto:` with a hosted form endpoint (Formspree or Web3Forms — **builder's call**, free tier, endpoint ID supplied by owner), with honeypot spam field, success/error states, and `mailto:` fallback link to the existing real address. Optional Cal.com/Calendly link if owner provides one.

### Repo / deploy
- Astro project at repo root; old static pages removed once ported; `public/` for static assets; `.nojekyll` retained.
- `.github/workflows/deploy.yml`: build on push to `main`, deploy with `actions/deploy-pages`.
- `tools/check_links.py` kept or replaced by a link-check step in CI.
- `docs/` (logo, PDF, specs) stays; not published.

## Decided by the user
- Audience: both business and technical.
- Add ConversaIQ (new Maver product) and Passport/Convatec content as given.
- Passport and product numbers softened to qualitative claims.
- Convatec = e-learning course Q&A assistant.
- Build approach: Astro.

## My calls (please check)
1. ConversaIQ visuals are illustrative mockups, not screenshots.
2. Convatec product name "Wounds ASSIST" is not used publicly for now.
3. Hero concept = animated multi-agent orchestration diagram.
4. Light + dark themes; dark is default.
5. Self-hosted fonts incl. a monospace accent; Lucide icons.
6. Form via Formspree/Web3Forms; old `.html` URLs redirect.
7. Stack strip lists only confirmed technologies (builder removes unconfirmed).

## Left to the builder
Component API details, exact copy polish in ES/EN (keep tone: confident, plain), diagram implementation (SVG + CSS/WAAPI), OG image generation, FAQ wording, test setup (e.g. Playwright smoke + axe checks, link checker), file/folder layout inside `src/`.

## Open items needing the owner (non-blocking for the plan)
- Form endpoint ID and optional booking link.
- Which technologies may appear in the stack strip.
- Confirm "ConversaIQ launching" wording and release timing.
- Client logo files if available (otherwise neutral wordmark placeholders).
