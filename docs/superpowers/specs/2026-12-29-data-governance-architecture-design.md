# Data Governance and Enterprise Architecture as the foundations of the AI pillar

## Context
The owner wants Data Governance and Enterprise Architecture on the site. The reason is **"AI needs them first"**: clients want AI, but their data and systems aren't ready. Today data governance is half of one deliverable line, and enterprise architecture isn't mentioned as a service.

**Decided by the owner**
- **Approach A:** both go inside the current pillar, in their own row, "What your AI stands on".
- **Enterprise architecture covers four things:** map what exists, design the target, set the rules, and formal framework work (TOGAF named).

**Rejected:** five equal cards (reads as a list; "AI governance" and "Data governance" look alike), and a third pillar (sells them apart from AI, and breaks "Two pillars, one team").

**Doesn't change:** the pillar name, page addresses, menu, "Two pillars, one team", the founder's title, blog topics and the new social media texts. No prices, no client claims, no certification claims.

## What visitors will see

### 1. Pillar page (`/es/gobernanza-ia/`, `/en/ai-governance/`)
New section after "What we do", with id `foundations` in both languages and two cards.

| | Spanish | English |
|---|---|---|
| Heading | Sobre qué se apoya tu IA | What your AI stands on |
| Intro | Un proyecto de IA se frena cuando nadie responde por los datos o cuando los sistemas no se comunican entre sí. Por eso trabajamos también en esa base. | An AI project stalls when nobody owns the data or when the systems don't talk to each other. So we work on that base too. |
| Card 1 | **Gobernanza de datos.** Quién responde por cada dato, qué calidad debe tener, quién puede usarlo y cómo se protege, para que tu IA trabaje con información confiable. | **Data governance.** Who owns each piece of data, how good it must be, who can use it and how it is protected, so your AI works with information you can trust. |
| Card 2 | **Arquitectura empresarial.** Un mapa de tus procesos, sistemas y datos, la arquitectura a la que quieres llegar y las reglas para decidir sobre tecnología. Si lo necesitas, con un marco formal como TOGAF. | **Enterprise architecture.** A map of your processes, systems and data, the architecture you want to reach, and the rules for technology decisions. If you need it, with a formal framework such as TOGAF. |

**No repetition:** "calidad de datos / data quality" leaves the AI governance card, because the new card covers it.

### 2. Deliverables (one list, shared by the Services and pillar pages)
Replace the combined "Data and AI governance framework" line and add two:
- **AI governance**
  - ES: Marco de gobernanza de IA: políticas, responsables, gestión de riesgos y uso responsable
  - EN: AI governance framework: policies, owners, risk management and responsible use
- **Data governance**
  - ES: Marco de gobernanza de datos: responsables, calidad, acceso, privacidad y catálogo de datos
  - EN: Data governance framework: owners, quality, access, privacy and a data catalog
- **Enterprise architecture**
  - ES: Arquitectura empresarial: mapa actual, arquitectura objetivo, principios y hoja de ruta
  - EN: Enterprise architecture: current map, target architecture, principles and roadmap

### 3. Home page
A fifth line in the second pillar, before "AI assessment". Both pillars then have five lines. It links to the new section.
- ES: **Datos y arquitectura para la IA.** Gobernanza de datos y arquitectura empresarial: la base que tu IA necesita para funcionar.
- EN: **Data and architecture for AI.** Data governance and enterprise architecture: the base your AI needs to work.

### 4. Services overview card (second pillar's summary)
- ES: Estrategia, gobernanza, madurez y diagnóstico, más la gobernanza de datos y la arquitectura empresarial que la IA necesita.
- EN: Strategy, governance, maturity and assessment, plus the data governance and enterprise architecture that AI needs.

### 5. Search description of the pillar page (110 to 160 characters)
- ES: Consultoría en estrategia, gobernanza y madurez de IA en Colombia, con gobernanza de datos y arquitectura empresarial para que la IA funcione.
- EN: AI strategy, governance and maturity consulting in Colombia, plus the data governance and enterprise architecture that AI needs to work.

## How to build it
Branch `data-governance-architecture`. First commit: this design as `docs/superpowers/specs/2026-12-29-data-governance-architecture-design.md`.

**Tests first, watched failing**
- `tests/unit/i18n.test.ts`: home items `[5, 5]` and 10 in total; `governance.foundations` has two cards with the exact titles in each language; `what` still has 3; "data quality" is gone from the AI governance card; deliverables name both subjects; Spanish never says "gobierno de datos".
- `tests/unit/dist.test.ts`: both built pages contain `id="foundations"` and both card titles; the Markdown copies keep them too.
- `tests/e2e/home.spec.ts`, `design-phase1.spec.ts`, `solutions.spec.ts`: 9 becomes 10, and the new link goes to `/es/gobernanza-ia/#foundations` and `/en/ai-governance/#foundations` and lands on the visible section.

**Code**
- `src/i18n/es.ts`, `src/i18n/en.ts`: the copy above; new keys `governance.foundationsTitle`, `foundationsLead`, `foundations[]`.
- `src/page-components/GovernancePage.astro`: the new section, reusing `Card`, `Icon` and the `.grid` style, with two columns on desktop. Icons: `database` and `network`.
- `src/components/home/Pillars.astro`: `href()` also accepts `"governance#foundations"` (route plus anchor); `govIcons` gets a fifth icon in fourth position.
- `src/components/ui/icons.ts`: add Lucide `layers` for the home line, since `database` and `network` are already used there.

## Verification
1. `npx playwright test --reporter=line` (it builds the site, and includes accessibility checks in both themes).
2. Then in parallel: `npx astro check`, the unit tests, and `npx vitest run --project built dist.test`.
3. Screenshots of the pillar page and home at 1280 and 390 px, light and dark. Check for overflow, and reread the copy for repeated ideas.
4. One independent reviewer. Fix Critical and Important findings test-first; list minors in the PR.
5. Publish the build to the repo root and open the PR. **The owner merges.** Then check the live pages and update the memory note on the consulting vision.

Leave `docs/brand/social/`, `docs/audit.pdf` and the brand JPG out of the commits.
