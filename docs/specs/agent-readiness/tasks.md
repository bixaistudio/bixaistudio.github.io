# Tasks: agent readiness (Agentic Engine Optimization)

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this task list. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make bixaistudio.github.io discoverable, readable and usable by AI agents (Content Signals, ARD, Agent Skills, WebMCP, llms.txt, Markdown copies) without changing the human site.

**Architecture:** Pure generator functions in `src/lib/agent/*.ts` (unit-tested), wired by one Astro integration (`src/integrations/agentReady.ts`, hook `astro:build:done`) that writes into `dist/`. A small browser module `src/scripts/webmcp.ts` registers two read-only tools on every page. `robots.txt` is hand-edited.

**Tech stack:** Astro 7 static, TypeScript, Vitest (projects `node`, `dom`, `built`), Playwright + axe, Lighthouse CI. New dev dependency: `turndown` (+ `@types/turndown`).

**Spec:** `docs/specs/agent-readiness/requirements.md` (R1-R7) and `docs/specs/agent-readiness/design.md`.

## Global constraints

- No prices or price ranges; figures labelled illustrative; banned strings `10–12, 10-12, 15%, 30%, 80%, $0.09, 0.09` stay banned everywhere, including new files.
- Agent files are generated from `src/i18n/*`, `src/i18n/routes.ts` and `src/content/roiExample.ts` only; never hand-copied text or numbers.
- No visual change; no runtime dependency; no WebMCP polyfill.
- Site URL `https://bixaistudio.github.io`; WhatsApp `573166182161` / `+57 316 6182161`.
- Content-Signal line exactly `Content-Signal: search=yes, ai-input=yes, ai-train=yes`.
- Skill names exactly `bixai-whatsapp-break-even`, `bixai-offers`, `bixai-contact`; tool names exactly `bixai_break_even`, `bixai_offers`.
- Generated text files use LF line endings and UTF-8.
- Never stage `README.md` (owner's uncommitted change) or `docs/audit.pdf`. Never merge; open a PR. Run `npm run test:dist` before the PR.

## Review focus

1. **Digest drift after publish:** files copied to the repo root and committed with `core.autocrlf=true` must keep LF so served bytes match `index.json` digests. Task 7 verifies against the committed root copies, not only `dist/`.
2. **Markdown noise:** copies must not contain theme-toggle labels, menu text, skip links, `aria-hidden` icons, or the calculator's empty result cells. Task 2 tests a page with each of these.
3. **Bad tool inputs:** `bixai_break_even` called with 0 contacts, negative numbers, strings or missing fields must return `null` shares and a message, never `NaN`, `Infinity` or a thrown error. Task 5 tests each.
4. **Root page redirect:** the root chooser redirects at once; the tool module must not delay or block that redirect, and must register on the page the visitor lands on. Task 5 e2e covers root and `/es/`.
5. **Performance budget:** the module loads on every page; Lighthouse budgets must stay green (Task 7), and the module must not import whole dictionaries (Task 5 checks the built bundle size of the webmcp chunk stays under 8 KB).

---

### Task 1: robots.txt, head links, local tooling (R1, R2.3, R5.3)

**Files:**
- Modify: `public/robots.txt`, `src/components/SeoHead.astro`, `src/pages/index.astro`, `tools/dist-files.mjs`, `package.json` (`test:dist` script), `vitest.config.ts` (`built` include)
- Create: `.gitattributes`, `tests/unit/agent-dist.test.ts`

**Interfaces:**
- Produces: `tests/unit/agent-dist.test.ts` (built project) with helpers `htmlPages()` (all `dist/**/*.html` except redirect stubs) and `contentPages()` (ES/EN pages, no root, no stubs), reused by later tasks.

- [ ] **Step 1: Write failing built tests** in `tests/unit/agent-dist.test.ts`:
  - `robots: content signals inside User-agent * group` — the line after `User-agent: *` block contains exactly the Content-Signal line; `Allow: /` present; `Sitemap: https://bixaistudio.github.io/sitemap-index.xml`; `Agentmap: https://bixaistudio.github.io/.well-known/ard.json`; at least one `#` comment line before `User-agent`.
  - `every page links the ARD catalogs` — each of `htmlPages()` contains `<link rel="ard" href="/.well-known/ard.json"` and `<link rel="ai-catalog" href="/.well-known/ai-catalog.json"`.
  - `every content page links its markdown copy` — each of `contentPages()` contains `<link rel="alternate" type="text/markdown" href="{its path}index.md"`; the root `index.html` has no `text/markdown` link.
  Add the file to the `built` include and to `test:dist` (`vitest run --project built tests/unit/dist.test.ts tests/unit/agent-dist.test.ts`).
- [ ] **Step 2: Run** `npm run test:dist`. Expected: the three new tests FAIL (missing lines/links); existing dist tests pass.
- [ ] **Step 3: Implement.** robots.txt per design §1 (copy the Content Signals Policy comment block verbatim from https://blog.cloudflare.com/content-signals-policy/). Links per design §2. `.gitattributes`: `*.md text eol=lf`, `*.json text eol=lf`, `*.txt text eol=lf`. `tools/dist-files.mjs`: add `".md": "text/markdown; charset=utf-8"`.
- [ ] **Step 4: Run** `npm run test:dist`. Expected: all PASS.
- [ ] **Step 5: Commit** `feat: content signals, agent catalog and markdown links in head`.

### Task 2: Markdown copies of every page (R5.2, R5.3, R5.4)

**Files:**
- Create: `src/lib/agent/markdown.ts`, `src/integrations/agentReady.ts`, `tests/unit/agentMarkdown.test.ts`
- Modify: `astro.config.mjs` (add integration), `package.json` (dev deps `turndown`, `@types/turndown`), `tests/unit/agent-dist.test.ts`

**Interfaces:**
- Produces: `pageToMarkdown(html: string, pageUrl: string): string` — throws if no `<main>`; `isRedirectStub(html: string): boolean`.
- Produces: integration `agentReady(): AstroIntegration`, with internal steps the later tasks extend: `writeMarkdownCopies(distDir)`, then (Task 3) `writeSkills`, then (Task 4) `writeLlmsAndArd`.

- [ ] **Step 1: Write failing unit tests** in `tests/unit/agentMarkdown.test.ts` (node project, `jsdom` available):
  - `starts with title, canonical url and authority note` — output starts with `# {<title> text}`, contains the page URL and "the HTML page is authoritative".
  - `keeps main content only` — given HTML with `<header>` nav, `<main><h1>Hi</h1><p>Body <a href="/en/contact/">contact</a></p></main>`, `<footer>`: output contains `Hi`, `Body`, `[contact](https://bixaistudio.github.io/en/contact/)`; no nav or footer text.
  - `drops noise` — `script`, `style`, `noscript`, `svg`, `[aria-hidden="true"]`, `.skip-link`, `[data-calculator]` contents absent.
  - `detects redirect stubs` — `isRedirectStub('<meta http-equiv="refresh" content="0; url=/es/">')` is true; a normal page is false.
- [ ] **Step 2: Run** `npx vitest run --project node tests/unit/agentMarkdown.test.ts`. Expected: FAIL (module not found).
- [ ] **Step 3: Implement** `pageToMarkdown` with jsdom + turndown (ATX headings, `-` bullets, absolute links/images against `site.url`), and the integration's `writeMarkdownCopies`: for each `dist/{es,en}/**/index.html` that is not a stub, write sibling `index.md` (LF). For the WhatsApp landing page, append a "Break-even calculator" section listing the 7 inputs (from the calculator field labels in the dictionary) and pointing to `/.well-known/agent-skills/bixai-whatsapp-break-even/SKILL.md`.
- [ ] **Step 4: Run** the unit test. Expected: PASS.
- [ ] **Step 5: Add failing built tests** to `agent-dist.test.ts`: `every content page has a markdown copy` (file exists, starts with `# `, contains the page `<h1>` text, contains no `<script`, no `menu`/`Menú` toggle label, no theme-toggle label); `whatsapp copy explains the calculator` (EN and ES copies contain each of the 7 input labels). Run `npm run test:dist` → FAIL before wiring, PASS after.
- [ ] **Step 6: Commit** `feat: markdown copy of every page for agents`.

### Task 3: Agent skills with digests (R3)

**Files:**
- Create: `src/lib/agent/skills.ts`, `tests/unit/agentSkills.test.ts`
- Modify: `src/integrations/agentReady.ts`, `tests/unit/agent-dist.test.ts`

**Interfaces:**
- Consumes: `breakEven`, `costPerContact`, `minShareLabel`, `ROI_PRESETS` from `roiExample.ts`; `en.offers`, `es.offers`, `site` from `src/i18n`.
- Produces: `interface Skill { name: string; description: string; body: string }`; `buildSkills(): Skill[]` (3, in the order above); `skillMd(s: Skill): string` (frontmatter + body, LF); `sha256Digest(bytes: Uint8Array): string` (`sha256:` + 64 lowercase hex); `skillsIndex(entries: {skill: Skill; digest: string}[]): object`.

- [ ] **Step 1: Write failing unit tests** in `tests/unit/agentSkills.test.ts`:
  - `three skills with valid names` — names exactly the three; each matches `/^[a-z0-9]+(-[a-z0-9]+)*$/`, ≤64; descriptions 1-1024 chars.
  - `skillMd frontmatter matches` — `skillMd(s)` starts with `---\nname: {name}\ndescription: {description}\n---\n`.
  - `break-even worked examples equal the calculator` — for each of small/medium × cop/usd, the body contains `minShareLabel(breakEven(preset).year1Share)` + `%`, `runCostShare` and `year3Share` likewise (formatted the same way the body does).
  - `preset amounts are framed as illustrative example quotes` — every paragraph/list item containing a preset `projectCost` value also contains "illustrative".
  - `offers skill has 3 steps, durations, credits, no prices` — contains each `en.offers.steps[].name` and `duration`; contains "no published prices"; no banned strings.
  - `contact skill` — contains `+57 316 6182161`, `https://wa.me/573166182161`, both contact page URLs, the public email from `site`.
  - `sha256Digest` — known vector: `sha256Digest(new TextEncoder().encode("abc"))` = `sha256:ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad`.
  - `skillsIndex shape` — `$schema` = `https://schemas.agentskills.io/discovery/0.2.0/schema.json`; each entry has `name`, `type: "skill-md"`, `description`, `url: /.well-known/agent-skills/{name}/SKILL.md`, `digest`.
- [ ] **Step 2: Run** `npx vitest run --project node tests/unit/agentSkills.test.ts`. Expected: FAIL.
- [ ] **Step 3: Implement** per design §5; integration `writeSkills` writes each `SKILL.md`, then reads the written bytes, digests them, writes `index.json` (2-space JSON, LF).
- [ ] **Step 4: Run** unit tests. Expected: PASS.
- [ ] **Step 5: Add failing built tests** `skills index digests match served files` (for each entry, sha256 of `dist{url}` equals `digest`) and `skill names match folders and frontmatter`. Run `npm run test:dist`: PASS after wiring.
- [ ] **Step 6: Commit** `feat: agent skills for break-even, offers and contact`.

### Task 4: llms.txt and ARD manifests (R5.1, R2)

**Files:**
- Create: `src/lib/agent/llms.ts`, `src/lib/agent/ard.ts`, `tests/unit/agentCatalog.test.ts`, `tests/fixtures/ard-entry.schema.json` (copied from `github.com/ards-project/ard-spec` `spec/schemas/ard-entry.schema.json`, with source URL and date in a sibling `README` line)
- Modify: `src/integrations/agentReady.ts`, `tests/unit/agent-dist.test.ts`

**Interfaces:**
- Consumes: `buildSkills()` (Task 3); routes and `meta` from `src/i18n`.
- Produces: `buildLlmsTxt(): string`; `buildArd(skills: Skill[]): { entries: ArdEntry[] }`.

- [ ] **Step 1: Write failing unit tests** in `tests/unit/agentCatalog.test.ts`:
  - `llms.txt structure` — first line `# BixAI Studio`; a `> ` summary line; `## English` and `## Español` sections; one `- [title](https://bixaistudio.github.io{path}index.md): description` line per route per locale (count equals the number of route keys × 2); a `## For agents` section linking `index.json` and `ard.json`.
  - `ard entries` — entries for the skills index, each skill, and llms.txt; each has `identifier` starting `urn:air:bixaistudio.github.io:`, `displayName`, `type`, `url` (absolute, on the site), 2-5 `representativeQueries`; identifiers unique.
  - `ard validates against schema fixture` — each entry validates against `ArdEntry` in the fixture (hand-rolled required-field and type check if the schema needs a validator we do not have; no new dependency).
- [ ] **Step 2: Run** `npx vitest run --project node tests/unit/agentCatalog.test.ts`. Expected: FAIL.
- [ ] **Step 3: Implement** per design §4 and §6; integration `writeLlmsAndArd` writes `dist/llms.txt`, `dist/.well-known/ard.json` and identical `ai-catalog.json`.
- [ ] **Step 4: Run** unit tests. Expected: PASS.
- [ ] **Step 5: Add failing built tests** `catalog files parse and are identical`, `every catalog url exists in dist`, `every llms.txt link exists in dist`. Run `npm run test:dist`: PASS after wiring.
- [ ] **Step 6: Commit** `feat: llms.txt and ARD resource catalog`.

### Task 5: WebMCP tools (R4)

**Files:**
- Create: `src/scripts/webmcp.ts`, `tests/unit/dom/webmcp.test.ts`, `tests/e2e/webmcp.spec.ts`
- Modify: `src/layouts/BaseLayout.astro`, `src/pages/index.astro` (module script), `tests/unit/agent-dist.test.ts`

**Interfaces:**
- Consumes: `breakEven`, `costPerContact`, `roiScenario`, `minShareLabel`, `ROI_YIELDS` (roiExample.ts); `offers` blocks only.
- Produces: `findModelContext(doc, nav): ModelContextLike | null`; `breakEvenTool(locale): ToolDefinition`; `offersTool(locale): ToolDefinition`; `registerAgentTools(doc, nav, locale): void` (design §7).

- [ ] **Step 1: Write failing dom tests** in `tests/unit/dom/webmcp.test.ts`:
  - `break-even tool matches the calculator` — for each preset, `await breakEvenTool("en").execute(preset)` has `breakEven.year1Share === minShareLabel(breakEven(preset).year1Share)` (and run/3-year), `costPerContact === costPerContact(preset)`, 3 scenarios, a note containing "Illustrative"; ES note contains "Ilustrativo" or "ilustrativ".
  - `bad inputs return nulls, never NaN or throw` — inputs `{tasksPerMonth: 0, ...}`, negative values, a string, a missing field: shares are `null`, result JSON has no `NaN`/`Infinity`, and a message explains the input problem.
  - `input schema` — `type: "object"`, the 7 fields `type: "number"`, `minimum: 0`, all required; `annotations.readOnlyHint === true`.
  - `offers tool` — 3 steps with names and durations in the given locale; no banned strings.
  - `registers both tools on document.modelContext` — stub `{ registerTool: vi.fn() }` on `document.modelContext`: called twice with names `bixai_break_even`, `bixai_offers`.
  - `falls back to navigator.modelContext`; `prefers document when both exist`; `no context: no throw, no calls`; `registerTool that throws: no throw`.
- [ ] **Step 2: Run** `npx vitest run --project dom tests/unit/dom/webmcp.test.ts`. Expected: FAIL.
- [ ] **Step 3: Implement** `src/scripts/webmcp.ts` per design §7; load with `<script>import { registerAgentTools } from "../scripts/webmcp"; registerAgentTools(document, navigator, document.documentElement.lang === "en" ? "en" : "es");</script>` in `BaseLayout.astro` and the root page (after the redirect snippet, not before it).
- [ ] **Step 4: Run** dom tests. Expected: PASS.
- [ ] **Step 5: Write e2e** `tests/e2e/webmcp.spec.ts`: with `page.addInitScript` defining `document.modelContext = { registerTool(t){ (window.__tools ||= []).push(t.name) } }`, visit `/en/`, `/es/asistente-whatsapp/` and `/` (follow the redirect to `/es/` or `/en/`); `window.__tools` contains both names on the landing page; calling the registered break-even tool's `execute` with the Small COP preset returns `year1Share` equal to the calculator's on-page break-even headline value. Without the stub, the console has no errors. Run `npx playwright test tests/e2e/webmcp.spec.ts`: PASS.
- [ ] **Step 6: Add built test** `webmcp chunk stays small` — the built JS file containing `bixai_break_even` is under 8 KB. Run `npm run test:dist`: PASS.
- [ ] **Step 7: Commit** `feat: WebMCP break-even and offers tools on every page`.

### Task 6: Honesty scans over agent files (R6)

**Files:**
- Modify: `tests/unit/dist.test.ts`, `tests/unit/agent-dist.test.ts`

- [ ] **Step 1: Write failing built tests:**
  - `banned figures absent from all text outputs` — extend the existing scan from `.html` to `.html`, `.md`, `.txt`, `.json` under `dist/` (excluding `_astro/`).
  - `no BixAI price wording in agent files` — new `.md`, `.txt`, `.json` agent files contain none of: "our price", "nuestro precio", "starting at", "desde $", "fee of", "tarifa de" (case-insensitive).
  Verify the test is real: temporarily add "15%" to one generated skill, run, see FAIL, revert.
- [ ] **Step 2: Run** `npm run test:dist`. Expected: PASS (generators already obey the rules); the temporary injection FAILED as expected.
- [ ] **Step 3: Commit** `test: banned figures and price wording across agent files`.

### Task 7: Full verification and publish build (R7)

**Files:**
- Modify: published root (`_astro es en img index.html sitemap-0.xml sitemap-index.xml robots.txt .well-known llms.txt`)

- [ ] **Step 1: Run the whole suite**, output to the workspace, read the tails:
  `npm test`, `npm run check`, `npm run test:dist`, `npx playwright test` (includes axe), `npm run lhci`.
  Expected: all green; same counts as before plus the new tests; Lighthouse budgets met.
- [ ] **Step 2: Publish build:** `rm -rf _astro es en .well-known llms.txt && cp -r dist/. .` then `git add -A _astro es en img index.html sitemap-0.xml sitemap-index.xml robots.txt .well-known llms.txt` (not README.md, not docs/audit.pdf).
- [ ] **Step 3: Verify committed bytes:** after `git commit`, for each `index.json` entry recompute sha256 of the root file (`git show HEAD:{path}` piped to `sha256sum`) and compare to its digest. Expected: all equal (LF kept).
- [ ] **Step 4: Commit** `build: rebuild site with agent-ready files`.
- [ ] **Step 5:** Final whole-branch review, fixes, then PR. After the owner merges and Pages deploys, the owner re-scans on isitagentready.com.
