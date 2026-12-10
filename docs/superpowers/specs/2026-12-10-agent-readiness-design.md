# Round 5: agent readiness (Agentic Engine Optimization) — design

Date: 2026-12-10. Size: project (static discovery files, Markdown copies of every page, a WebMCP tool, build tooling, tests). Approved decisions by the owner in conversation: stay on GitHub Pages (option A); allow AI training.

## Intent and why

The owner scanned https://bixaistudio.github.io with Cloudflare's isitagentready.com (report: `docs/audit.pdf`, scanned 2026-12-10). Score **25/100, Level 1 "Basic Web Presence"**. The site sells AI services to SMBs; buyers increasingly ask an AI assistant or agent to research providers. The goal is that agents can find, read, understand and act on the site (offers, the break-even calculation, how to get in touch) as easily as people can.

### Audit results

| Category | Score | Pass | Fail |
|---|---|---|---|
| Discoverability | 2/4 | robots.txt, Sitemap | Link response headers, DNS for AI Discovery (DNS-AID) |
| Content | 0/1 | | Markdown negotiation (`Accept: text/markdown` returns HTML) |
| Bot Access Control | 1/2 | AI bot rules in robots.txt | Content Signals in robots.txt; Web Bot Auth (`/.well-known/http-message-signatures-directory` 404) |
| API, Auth, MCP & Skill Discovery | 0/5 | | API Catalog, MCP Server Card, Agent Skills index, WebMCP, ARD |
| Optional, not scored | | | Search for Agents, OAuth/OIDC, OAuth Protected Resource, Auth.md, Personal Agent Protocol, Commerce (x402, MPP, UCP, ACP) |

## Goals

1. **Content Signals** in `robots.txt`: `search=yes, ai-input=yes, ai-train=yes` (owner decision: training allowed), with the Content Signals Policy comment block above it.
2. **ARD (Agentic Resource Discovery)**: a manifest listing the site's agent resources, linked from robots.txt and every page head.
3. **Agent Skills index** at `/.well-known/agent-skills/index.json` with three skills:
   - `bixai-whatsapp-break-even`: compute the minimum share of contacts a WhatsApp/chat assistant must resolve to pay off a quote, using exactly the site calculator's formula.
   - `bixai-offers`: what BixAI Studio sells and in what order (Assess, Pilot, Build & run), durations, fee credits, no prices.
   - `bixai-contact`: how to reach BixAI Studio (WhatsApp +57 316 6182161, contact form, public email `eduardo.toledo@bixaistudio.com`), what to include.
4. **WebMCP**: every page, including the root language chooser (`src/pages/index.astro`, which does not use `BaseLayout`), registers two read-only tools an in-browser agent can call: the break-even calculation and the offer ladder. Site-wide because the scanner loads only `https://bixaistudio.github.io/` (builder-check finding; my call). The tools call `breakEven()` / `costPerContact()` and the dictionaries directly, never the calculator DOM; the module is small and loaded once per page, and Lighthouse budgets must stay green.
5. **Readability (not scored, highest real value)**: `/llms.txt` and a Markdown copy of every page (ES and EN), each page linking to its copy.

## Non-goals

- Link response headers, Markdown content negotiation, DNS-AID, Web Bot Auth: impossible on GitHub Pages (no custom headers, no per-request logic, no DNS control of `github.io`). Accepted as permanent fails under option A.
- MCP Server Card and API Catalog: the site has no MCP server and no API; publishing either would be a false claim.
- OAuth, Auth.md, Poppy, Commerce: not applicable to a marketing site; do not affect the score.
- No hosting or domain change, no backend, no analytics, no new runtime dependency (no WebMCP polyfill).

## Anti-goals

- Any machine-readable file saying something the human page does not (prices, guarantees, client results, sourced-looking figures). Agents quote these files; they must obey the same public-claims rules as the pages.
- A skill or tool whose numbers differ from the on-page calculator.
- Breaking the human site: no visual change, Lighthouse and axe stay green.

## Constraints

- Static Astro build to GitHub Pages from `main` root. `.nojekyll` exists, so `/.well-known/` is served. Files in `public/` are copied as-is; anything generated must come out of `npm run build` into `dist/`.
- The publish step (`rm -rf _astro es en && cp -r dist/. .` then `git add -A ...`) must add the new root paths: `.well-known`, `llms.txt` (and any other new root file).
- Public-claims rules: no prices; figures labelled illustrative; banned strings `10–12, 10-12, 15%, 30%, 80%, $0.09, 0.09`. `tests/unit/dist.test.ts` must scan the new `.md`, `.txt` and `.json` outputs, not only HTML.
- All content in agent files is derived from the existing dictionaries (`src/i18n/en.ts`, `es.ts`), `src/i18n/routes.ts` and `src/content/roiExample.ts` at build time, never hand-copied, so it cannot drift.
- TDD, ledger, final opus review, PR; never merge without the owner; never stage the uncommitted `README.md`.

## Formats (researched 2026-12-10)

- **Content Signals** (Cloudflare Content Signals Policy, CC0): inside the `User-agent: *` group, after `User-agent` and before `Allow`: `Content-Signal: search=yes, ai-input=yes, ai-train=yes`. Above the group, the policy's recommended comment block (copy the exact text from https://blog.cloudflare.com/content-signals-policy/; it is CC0).
- **ARD** (spec v0.91, https://agenticresourcediscovery.org/spec/): current names are `/.well-known/ard.json` (`{"entries": [...]}`), `<link rel="ard" href="...">` and robots.txt `Agentmap: <url>`. The scanner still probes the predecessor names `/.well-known/ai-catalog.json` and `<link rel="ai-catalog">`, which the spec says consumers MAY consult. Publish both: `ard.json` as canonical, `ai-catalog.json` with identical content, both link rels, and `Agentmap: https://bixaistudio.github.io/.well-known/ard.json`. Each entry: `identifier` (`urn:air:bixaistudio.github.io:<name>`), `displayName`, `type` (IANA media type), exactly one of `url`/`data`, 2-5 `representativeQueries`. Validate against `spec/schemas/ard-entry.schema.json` in `github.com/ards-project/ard-spec`. Entries: the agent-skills index, `llms.txt`, and each skill.
- **Agent Skills Discovery** (Cloudflare RFC v0.2.0): `/.well-known/agent-skills/index.json`, `application/json`: `{"$schema": "https://schemas.agentskills.io/discovery/0.2.0/schema.json", "skills": [{name, type: "skill-md", description, url, digest: "sha256:<64 hex of the SKILL.md bytes>"}]}`. Files at `/.well-known/agent-skills/<name>/SKILL.md`, YAML frontmatter `name` (matches folder, lowercase-hyphen, 1-64) and `description` (≤1024, says what and when). Digests computed at build time from the emitted bytes.
- **WebMCP** (W3C WebML CG draft): `document.modelContext.registerTool({name, title, description, inputSchema, execute, annotations: {readOnlyHint: true}})`, secure context only. The current draft (dated 2026-12-10) defines `document.modelContext`; the audit's own check probes "document.modelContext or navigator.modelContext", so feature-detect both (prefer `document`), no-op when neither exists, and stub both in tests. Names `bixai_break_even` and `bixai_offers` (ASCII, `_`).
- **llms.txt** (llmstxt.org): `# BixAI Studio`, a `>` one-paragraph summary, then `##` sections (Services, Assessment & pilot, WhatsApp assistant, Cases, Contact) with links to the Markdown copies, ES and EN.
- **Markdown copies**: one per page at `<page path>index.md` (e.g. `/en/whatsapp-assistant/index.md`), linked from that page with `<link rel="alternate" type="text/markdown" href="...">`. Content is the page's main content only (no nav, footer, scripts), with absolute links.

## Approaches considered

- Hosting: (chosen, owner) stay on GitHub Pages and do everything static; alternative: own domain behind Cloudflare (unlocks headers, Markdown negotiation, DNS-AID) — deferred, larger migration.
- Markdown copies: (recommended) convert each built page's `<main>` to Markdown in a post-build step, so the copy is exactly what the page says; alternative: hand-written Markdown templates per page from dictionaries (drifts from layout changes, double maintenance).
- Agent files: (chosen) generated at build time from the same sources as the pages (Astro endpoints or a post-build script); alternative: static hand-written files in `public/` (drift, banned-figure risk).
- MCP Server Card / API Catalog: (chosen) not published; alternative: publish placeholders to gain points (false claims, anti-goal).

## Decisions made

- Option A, GitHub Pages; ai-train=yes (owner).
- Three skills and two WebMCP tools as above, in English (agents' working language), with links to both ES and EN pages; WebMCP descriptions in the page's language.
- The break-even tool and skill use `breakEven()` / `costPerContact()` from `src/content/roiExample.ts`; tool inputs are the calculator's 7 fields; results say "illustrative" and that a pilot measures the real share.

## Left to the builder

- Builder-check notes (settled): add `.gitattributes` forcing LF for generated `.md`/`.json`/`.txt` so served bytes match digests (`core.autocrlf` is true here); add `.md` to `tools/dist-files.mjs` media types; the WhatsApp page's Markdown copy describes the calculator's inputs and formula (its results exist only after JS runs); break-even reports year-1 as the headline plus running-cost and 3-year lines, currency COP on ES and USD on EN; the root chooser and `.html` redirect stubs get no Markdown copy.
- Endpoint vs post-build script for generation; HTML-to-Markdown converter choice (a dev dependency is fine; none at runtime).
- Exact skill and llms.txt wording within the rules above.
- ARD entry media types per the schema.
- Tests: every listed file exists and parses; digests match bytes; robots.txt has the signals, Agentmap and Sitemap; every HTML page has the three new `<link>` tags and its `.md` exists; banned-strings scan covers new files; WebMCP tool, with a stubbed `document.modelContext`, returns the same break-even numbers as the on-page calculator for the presets.
- Re-scan with isitagentready.com after deploy; expected outcome: Content Signals, ARD, Agent Skills and WebMCP pass (WebMCP depends on the scanner's browser exposing `document.modelContext`), others stay as accepted fails.
