# BixAI Studio — Corporate Website Design

## Purpose

A corporate website for BixAI Studio, an AI/agentic consultancy for pymes (small/medium
businesses), published via GitHub Pages under the `bixaistudio` account. The site
establishes credibility, explains the service offering, shows industry use cases, and
drives visitors to book a consultation.

## References

- `docs/logo_bixaistudio.jpg` — logo: dark background, purple→cyan gradient "BK" mark,
  "BIX AI STUDIO" wordmark, "powered by AWS" lockup.
- `docs/mimic-Profile ASA.pdf` — mood reference only (not copied literally): navy/blue
  corporate-tech palette, glowing network/globe motif, bold clean sans-serif, alternating
  dark/light sections. The PowerPoint-specific elements (stock photography, clip-art
  icons, diagonal cut shapes) are **not** carried over — only the dark-tech mood and
  network motif.

## Visual identity — "Deep Space Gradient" (validated in browser mockup)

- **Background:** near-black (`#07060d` / `#0b0a15` for alternating section tone).
- **Accent gradient:** purple → cyan, sampled from the logo (`#b3a6f7` → `#7fe0d6`),
  used on headlines, buttons, card icon chips, and decorative network-node graphics.
- **Text:** off-white body copy (`#e8e8f2`), muted gray-violet secondary text (`#9a9db5`
  / `#a9b0c9`), cyan-tinted eyebrow labels (`#9be8de`).
- **Motif:** faint SVG network/node graphic (dots + connecting lines) echoing the PDF's
  globe visual, used behind the hero and sparingly elsewhere — never busy or literal.
- **Typography:** a distinctive geometric/grotesk sans for headings (e.g. Sora or Space
  Grotesk from Google Fonts) paired with a clean readable sans for body text (e.g.
  Inter). Not the browser default system-font look.
- **Components:** pill-shaped gradient buttons for primary CTAs, outline pill buttons for
  secondary actions, dark cards with 1px subtle borders (`#211f36`) on slightly lighter
  panels (`#100e1c`), rounded corners throughout (10–12px).
- Logo is used as-is (it already has the correct dark background baked in); a cropped
  square version of just the "BK" mark is generated for the favicon.

Mockups validated with the user in this session are archived at
`.superpowers/brainstorm/1941-1784999394/content/visual-style.html` and
`homepage-layout.html` for reference during implementation.

## Site architecture

Plain HTML/CSS/JS — **no Jekyll, no build step, no framework** — deployed as a GitHub
Pages **user site** from the repo `bixaistudio.github.io` (root of the default branch).

Bilingual via **duplicated pages** under `/es/` and `/en/` (chosen over a JS text-swap
for better per-language SEO):

```
/
  index.html              → redirects to /es/ or /en/ based on navigator.language
                             (default: /es/, since the target market is Spanish-speaking)
  /es/
    index.html             Inicio
    servicios.html         Servicios / Soluciones IA
    casos-de-uso.html      Casos de uso por industria
    nosotros.html          Nosotros
    contacto.html          Contacto
  /en/
    index.html              Home
    services.html           Services / AI Solutions
    use-cases.html          Industry use cases
    about.html               About
    contact.html             Contact
  /assets/
    css/style.css          shared stylesheet
    js/main.js              nav toggle, small interactions
    img/logo.jpg            copied from docs/
    img/favicon.png          cropped "BK" mark
  docs/                     existing reference material (logo, PDF, this spec) — left
                             in place, not linked from the published site
```

Every page includes a language switch (`ES / EN`) in the nav that links to the
equivalent page in the other language (e.g. `/es/servicios.html` ↔ `/en/services.html`).

Each language folder shares one `assets/` (no duplication of CSS/JS/images).

## Pages & content outline

All copy is placeholder/draft (per user's request) — professional but clearly meant to
be edited later with real company specifics.

### Home / Inicio
1. Nav — logo, links (Servicios, Casos de uso, Nosotros, Contacto), ES/EN switch
2. Hero — eyebrow label, gradient headline, subhead, primary CTA ("Agenda una llamada")
   + secondary CTA ("Ver servicios"), faint network-node background graphic
3. Trust strip — "Respaldado por tecnología" + AWS mention (from logo's "powered by AWS")
4. Services summary — 3 cards (Agentes de IA, Automatización de procesos, Datos &
   Analítica), each linking to the Services page
5. Use cases teaser — 3 client tiles (Maver, Conatec Colombia, Passport Technology),
   linking to the Use Cases page
6. Final CTA band — headline + "Hablemos" button
7. Footer — copyright, nav links, LinkedIn placeholder

### Servicios / Services
Expanded detail on each service (Agentes de IA / conversational agents, Automatización
de procesos, Integración & Migración de sistemas, Datos & Analítica) — one section per
service with a short description of what's delivered and the problem it solves for a
pyme, mirroring the "Core Expertise" structure from the PDF but rewritten for an AI/pyme
audience instead of ASA's fintech/ATM focus.

### Casos de uso / Use Cases
Card grid of **real client work** (not generic placeholders) — three case studies, each
with client name/link, sector, the problem, and what BixAI Studio built:

1. **Maver** ([www.maver.com](https://www.maver.com)) — conversational AI agent for
   call/contact centers, handling customer interactions for the contact center operation.
2. **Conatec Colombia** — **ASIST**, an AI agent built for the wood industry
   (madera/forestal sector).
3. **Passport Technology** ([passporttechnology.com](https://passporttechnology.com)) —
   machine learning models for anomaly detection and cash forecasting in ATMs (ATM money
   forecasting), a fintech/ATM use case.

Each case study card: client name (linked to their site where given), one-line sector
tag, a short "problem → solution" description written from the public info available
(no confidential details), and a subtle logo-mark placeholder if no client logo asset is
provided. Exact wording to be drafted as professional placeholder copy the user can
verify/tighten with each client before publishing (case studies naming real clients
should be confirmed reusable before launch).

### Nosotros / About
Mission statement, a short "why BixAI Studio" section, AWS partnership mention, and a
placeholder team section (structure ready for real names/photos later).

### Contacto / Contact
Short pitch + a contact form (Name, Company, Email, Message) that submits via a
`mailto:` link (no backend — pure static site, per user's choice) opening the visitor's
email client pre-filled, plus a visible placeholder contact email
(e.g. `eduardo.toledo@bixaistudio.com`, clearly marked as a placeholder to replace).

## Not in scope for this version

- Blog / news section
- CMS or backend of any kind
- Real team photos, case studies, or contact details (placeholders only, called out in
  code comments where the user should replace them)
- Analytics/tracking scripts

## Verification approach

Since this is a static site with no build step: open each of the 10 HTML pages directly
in a browser (via a local static server, e.g. `python -m http.server`, since GitHub
Pages-style root-relative asset paths don't resolve correctly from `file://`), check
responsive behavior at mobile/tablet/desktop widths, verify the language switch links
resolve correctly on every page, and verify the `mailto:` contact form opens with
pre-filled fields.
