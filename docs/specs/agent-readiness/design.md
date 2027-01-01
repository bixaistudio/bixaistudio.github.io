# Design: agent readiness (Agentic Engine Optimization)

Implements `requirements.md` (approved 2026-12-11). Requirement numbers below (R1-R7) refer to it.

## Current state (confirmed by reading the code, 2026-12-11)

- Astro 7 static build (`build.format: "directory"`, `site: https://bixaistudio.github.io`), published by copying `dist/` to the repo root of `main` (GitHub Pages). `.nojekyll` exists, so dot-folders such as `/.well-known/` are served.
- `public/robots.txt` is hand-written: `User-agent: *`, `Allow: /`, `Sitemap:`.
- Every page except the root goes through `src/layouts/BaseLayout.astro` → `src/components/SeoHead.astro` (canonical, hreflang, OG, JSON-LD). The root `src/pages/index.astro` is a standalone language chooser with its own `<head>` and a JS redirect to `/es/` or `/en/`.
- Page text lives in typed dictionaries (`src/i18n/es.ts`, `en.ts`); routes and contact data in `src/i18n/routes.ts` (`site.url`, `site.whatsapp`, `site.whatsappDisplay`, public email). The offer ladder is `offers.steps` in the dictionaries.
- The calculator math is pure TypeScript in `src/content/roiExample.ts`: `RoiInputs` (7 fields: `tasksPerMonth`, `minutesPerTask`, `ratePerHour`, `projectCost`, `runningCostPerYear`, `whatsappCostPerYear`, `reviewCostPerYear`), `ROI_PRESETS` (small/medium × cop/usd), `ROI_YIELDS`, `roiScenario`, `breakEven`, `costPerContact`, `minShareLabel`, `linePosition`.
- `tests/unit/dist.test.ts` scans built HTML for banned figures; `tools/dist-files.mjs` maps extensions to content types for the e2e fixture and `serve-dist`, and has no `.md` entry.
- `core.autocrlf` is true on the build machine.

## Architecture

One new build-time component and one new runtime module. Nothing runs on a server.

```
astro build
  ├─ pages render as today (+ three new <link> tags in <head>, + webmcp module script)
  └─ astro:build:done → integration "agentReady" (src/integrations/agentReady.ts)
        reads dist/**/index.html, dictionaries, routes, roiExample
        writes dist/**/index.md              (R5 Markdown copies)
               dist/llms.txt                 (R5)
               dist/.well-known/agent-skills/<name>/SKILL.md + index.json (R3, digests last)
               dist/.well-known/ard.json + ai-catalog.json (R2)
public/robots.txt (hand-edited)            (R1, R2 Agentmap)
src/scripts/webmcp.ts (loaded on every page) (R4)
```

### Why an Astro integration with `astro:build:done`

- It runs after every page is rendered, so Markdown copies are made from the real HTML (R5.2, R5.4: no hand editing, no drift between page and copy).
- Digests are computed from the exact bytes written (R3.3).
- `astro.config.mjs` can import TypeScript, so the integration reads the same dictionaries and `roiExample.ts` the pages use (R3.4, R6).
- Rejected: static files in `public/` (drift, banned-figure risk); Astro endpoints for each file (cannot see final HTML, digests would need a second pass).

## Components

### 1. robots.txt (R1, R2.3)

Hand-edited `public/robots.txt`:

```
# <Content Signals Policy comment block, copied verbatim from
#  https://blog.cloudflare.com/content-signals-policy/ (CC0)>
User-agent: *
Content-Signal: search=yes, ai-input=yes, ai-train=yes
Allow: /

Sitemap: https://bixaistudio.github.io/sitemap-index.xml
```

No `Agentmap:` line: Lighthouse's robots-txt audit rejects unknown directives and the SEO budget (R7.2) would fail; the manifest is announced by the head links and the well-known paths instead.

### 2. Head links (R2.3, R5.3)

`SeoHead.astro` and the root `index.astro` each add:

```html
<link rel="alternate" type="text/markdown" href="{page path}index.md">   <!-- not on the root -->
<link rel="ard" href="/.well-known/ard.json">
<link rel="ai-catalog" href="/.well-known/ai-catalog.json">
```

The root chooser gets the two catalog links but no Markdown link (it has no content of its own).

### 3. Markdown copies (R5.2, R5.3)

- Source: every `dist/{es,en}/**/index.html`. Skipped: the root chooser and the `.html` redirect stubs (pages whose only content is a meta refresh).
- Content: the page's `<main>` element. Removed before conversion: `script`, `style`, `noscript`, `svg`, `form` controls, elements with `aria-hidden="true"`, and the calculator widget (`[data-roi-calculator]`, or its actual root selector).
- Header added on top of each file: `# {page title}`, a line with the canonical URL, the language, and "Markdown copy of the page; the HTML page is authoritative."
- Converter: `turndown` (new dev dependency), with `jsdom` (already a dev dependency) as the parser. Links and images become absolute (`https://bixaistudio.github.io/...`).
- The WhatsApp landing page: since the calculator's results exist only after JavaScript runs, the integration appends a section "Break-even calculator" that lists the 7 inputs and the formula (from component 5), and points to the `bixai-whatsapp-break-even` skill.
- Output: `dist/{path}/index.md`, LF line endings, UTF-8.

### 4. llms.txt (R5.1)

Format per llmstxt.org:

```
# BixAI Studio

> {one-paragraph summary from en.meta.home.description + es equivalent}

## English
- [Home](https://bixaistudio.github.io/en/index.md): {meta description}
- ... one line per EN page, from routes + meta

## Español
- ... one line per ES page

## For agents
- [Agent skills](https://bixaistudio.github.io/.well-known/agent-skills/index.json)
- [Resource catalog](https://bixaistudio.github.io/.well-known/ard.json)
```

Page list and descriptions come from `routes.ts` and each dictionary's `meta`, so new pages appear automatically.

### 5. Agent skills (R3)

Three folders under `dist/.well-known/agent-skills/`, each with a generated `SKILL.md` (frontmatter `name`, `description`; body in English, with links to both ES and EN pages):

- `bixai-whatsapp-break-even`:
  - The 7 inputs with units and meaning (from the calculator's field labels and hints).
  - The formula, written from `roiExample.ts`: cost per contact = minutes ÷ 60 × hourly rate; yearly cost of the contacts = contacts a month × 12 × cost per contact; year-1 break-even share = (project + running + WhatsApp + review) ÷ yearly cost of the contacts; running-cost break-even share = (running + WhatsApp + review) ÷ yearly cost of the contacts; 3-year share = (project + 3 × yearly costs) ÷ (3 × yearly cost of the contacts). The exact expressions are taken from `breakEven()` at build time; the builder documents them as `roiExample.ts` computes them, not as written here, if they differ.
  - Worked examples: the Small and Medium presets in COP and USD, with the numbers computed by calling `breakEven()` and `costPerContact()` during the build.
  - Interpretation: the result is the minimum share of contacts the assistant must resolve; figures are illustrative; a 4-6 week pilot measures the real share.
- `bixai-offers`: the three steps from `en.offers.steps` (name, duration, body, credit where present) plus the intro; "no published prices; quotes on request".
- `bixai-contact`: WhatsApp `+57 316 6182161` (`https://wa.me/573166182161`), the ES/EN contact pages, the public email from `routes.ts`; what to include (contacts a month, minutes per contact, current channel, a quote if any).

`index.json`:

```json
{
  "$schema": "https://schemas.agentskills.io/discovery/0.2.0/schema.json",
  "skills": [
    { "name": "bixai-whatsapp-break-even", "type": "skill-md",
      "description": "<same as SKILL.md frontmatter>",
      "url": "/.well-known/agent-skills/bixai-whatsapp-break-even/SKILL.md",
      "digest": "sha256:<64 lowercase hex of the written bytes>" }
  ]
}
```

Digests are computed after the SKILL.md files are written, from the bytes on disk. `.gitattributes` forces LF (`*.md`, `*.json`, `*.txt` under `.well-known/`, `llms.txt`, `es/**/*.md`, `en/**/*.md`) so the bytes GitHub Pages serves equal the bytes hashed.

### 6. ARD manifest (R2)

`dist/.well-known/ard.json` and an identical `dist/.well-known/ai-catalog.json`:

```json
{
  "entries": [
    { "identifier": "urn:air:bixaistudio.github.io:skills/index",
      "displayName": "BixAI Studio agent skills",
      "type": "application/json",
      "url": "https://bixaistudio.github.io/.well-known/agent-skills/index.json",
      "representativeQueries": ["Would a WhatsApp assistant pay off for my business?", "..."] },
    { "identifier": "urn:air:bixaistudio.github.io:skill/bixai-whatsapp-break-even", "...": "one entry per skill, type text/markdown" },
    { "identifier": "urn:air:bixaistudio.github.io:docs/llms", "type": "text/plain", "url": ".../llms.txt", "...": "" }
  ]
}
```

Entry fields follow ARD v0.91 §4.2; the builder validates the file against `spec/schemas/ard-entry.schema.json` from `github.com/ards-project/ard-spec` (copied into `tests/fixtures/` so the test runs offline) and adjusts media types if the schema requires.

### 7. WebMCP tools (R4)

> Updated 2027-01-01: tools register on `window.toolManager` first, then `modelContext`; they are now `calculate_whatsapp_break_even`, `get_bixai_services` and `get_bixai_contact`, with data from `src/lib/agent/toolData.ts`. The code is the reference; what follows is the original design.

New module `src/scripts/webmcp.ts`, loaded as a module script from `BaseLayout.astro` and from the root `index.astro`.

```ts
export interface ModelContextLike { registerTool(tool: object, options?: object): Promise<unknown> | unknown }
export function findModelContext(doc: Document, nav: Navigator): ModelContextLike | null; // document.modelContext, then navigator.modelContext, else null
export function breakEvenTool(locale: Locale): ToolDefinition;   // pure, testable
export function offersTool(locale: Locale): ToolDefinition;      // pure, testable
export function registerAgentTools(doc: Document, nav: Navigator, locale: Locale): void;
```

- `bixai_break_even`: `inputSchema` = JSON Schema object with the 7 `RoiInputs` fields (numbers, minimum 0, required), plus optional `currency` (`"COP" | "USD"`, default from locale). `execute` calls `breakEven()`, `costPerContact()`, and `roiScenario()` for the three yields, and returns `{ costPerContact, breakEven: { year1Share, runCostShare, year3Share } (as % via minShareLabel, null when not reachable), scenarios: [...payback months, ROI], note: "Illustrative. A pilot measures the real share." }` in the page's language. `annotations: { readOnlyHint: true }`.
- `bixai_offers`: no inputs; returns the ladder (`offers.title`, `intro`, steps with name, duration, body, credit) in the page's language. `readOnlyHint: true`.
- Locale: `document.documentElement.lang` (`es` or `en`); the root chooser is `es`.
- If no model context exists, `registerAgentTools` returns without doing anything; it never throws (wrapped in try/catch, R4.4).
- Size: imports only `roiExample.ts` and the `offers` block; the dictionaries are not bundled whole. Lighthouse budget must stay green (R7.2).

### 8. Local tooling

- `tools/dist-files.mjs`: add `".md": "text/markdown; charset=utf-8"`.
- Publish step (README and habit): `git add -A _astro es en img index.html sitemap-0.xml sitemap-index.xml robots.txt .well-known llms.txt`.

## Honesty rules (R6)

- Agent files are generated only from dictionaries, routes and `roiExample.ts`, which already obey the public-claims rules; no new claims are written in the integration except fixed framing sentences ("illustrative", "the HTML page is authoritative", "no published prices").
- `dist.test.ts` scans `.html`, `.md`, `.txt` and `.json` under `dist/` for the banned figures, and the new agent files for BixAI price wording ("our price", "nuestro precio", "starting at", "desde $", "fee of", "tarifa de"), case-insensitive.
- The break-even skill and tool contain preset money amounts (e.g. COP 40,000,000 project cost). These are example quotes for the calculation, not BixAI prices, and are always introduced as "illustrative example quote" / "cotización de ejemplo ilustrativa"; a test checks that framing is present wherever preset amounts appear.

## Testing strategy

| Requirement | Test | Layer |
|---|---|---|
| R1 | robots.txt has the Content-Signal line inside `User-agent: *`, plus `Allow: /`, `Sitemap:`, `Agentmap:` | built (`dist.test.ts`) |
| R2 | `ard.json` and `ai-catalog.json` parse, are identical, validate against the ARD schema fixture, every `url` exists in `dist/` | built |
| R2.3, R5.3 | every HTML page has `rel="ard"`, `rel="ai-catalog"`; every ES/EN content page has a `text/markdown` alternate whose file exists | built |
| R3 | index.json has `$schema`, 3 skills; names match folders and frontmatter; descriptions match; digests equal sha256 of the files | built |
| R3.4 | worked-example numbers in the skill equal `breakEven()` for each preset | built + unit |
| R4 | `breakEvenTool().execute(preset)` equals `breakEven()`/`costPerContact()`; `offersTool` returns 3 steps, no prices; `registerAgentTools` with a stub registers 2 tools, with no context does nothing and does not throw; prefers `document` over `navigator` | unit (dom) |
| R4.1 | Playwright: with a stubbed `document.modelContext` injected before load, the root, `/en/`, `/es/asistente-whatsapp/` register both tools | e2e |
| R5 | every ES/EN page has an `index.md` with its H1 and no `<script>`/nav text; llms.txt lists every page in both languages and links resolve | built |
| R6 | banned figures and price patterns absent from all new files | built |
| R7 | existing unit, dist, e2e, axe and Lighthouse suites unchanged and green | all |

## Decisions made (by the builder, within the approved requirements)

- One integration (`agentReady`) for all generated files; `robots.txt` stays hand-edited.
- `turndown` as the single new dev dependency; no runtime dependency, no WebMCP polyfill.
- WebMCP tools on every page including the root, because the scanner only loads `https://bixaistudio.github.io/`.
- Both `document.modelContext` and `navigator.modelContext` supported; the current draft (2026-12-10) defines `document`, the audit probes both.
- Skills written in English with links to both languages; WebMCP outputs follow the page language.
- No Markdown copy for the root chooser or the `.html` redirect stubs.

## Risks

- **Emerging standards change.** ARD moved from `ai-catalog` to `ard` within months; the WebMCP object name changed. Mitigation: both names published; the formats live in one integration file.
- **WebMCP scan result depends on the scanner's browser.** If its browser lacks `modelContext`, the check fails regardless; accepted.
- **Line endings.** A CRLF checkout would change bytes and break digests; `.gitattributes` prevents it, and a built test recomputes digests from `dist/`.
