# Requirements: agent readiness (Agentic Engine Optimization)

## Introduction

The owner scanned https://bixaistudio.github.io with Cloudflare's isitagentready.com on 2026-12-10 (report: `docs/audit.pdf`). Score: **25/100, Level 1 "Basic Web Presence"**.

| Category | Score | Pass | Fail |
|---|---|---|---|
| Discoverability | 2/4 | robots.txt, Sitemap | Link response headers, DNS-AID |
| Content | 0/1 | | Markdown negotiation |
| Bot Access Control | 1/2 | AI bot rules | Content Signals, Web Bot Auth |
| API, Auth, MCP & Skill Discovery | 0/5 | | API Catalog, MCP Server Card, Agent Skills, WebMCP, ARD |

BixAI Studio sells AI services to SMBs. Buyers increasingly ask AI assistants and agents to research providers. This feature makes the site discoverable, readable and usable by agents: what BixAI sells, the break-even calculation, and how to get in touch — with the same honesty rules as the human pages.

Owner decisions (2026-12-10): stay on GitHub Pages (static hosting, no hosting or domain change); allow AI training on the content.

## Out of scope

- Link response headers, Markdown content negotiation, DNS-AID and Web Bot Auth: they need server or DNS control that GitHub Pages does not give. Accepted as permanent fails.
- MCP Server Card and API Catalog: the site has no MCP server and no API; publishing either would be a false claim.
- OAuth, Auth.md, Personal Agent Protocol, Commerce protocols: not applicable; they do not affect the score.
- Any visual change to the human site; any backend, analytics or new runtime dependency.

## Requirements

### Requirement 1: Content Signals

**User story:** As the site owner, I want robots.txt to state how AI systems may use my content, so that search, AI answers and AI training can use it with my explicit permission.

Acceptance criteria:
1. THE SYSTEM SHALL serve `/robots.txt` with `Content-Signal: search=yes, ai-input=yes, ai-train=yes` inside the `User-agent: *` group.
2. THE SYSTEM SHALL keep `Allow: /` and the `Sitemap:` line, so the two checks that pass today still pass.
3. THE SYSTEM SHALL include the Content Signals Policy explanation as comments above the group.

### Requirement 2: Agentic Resource Discovery (ARD)

**User story:** As an AI agent, I want a manifest of the site's agent resources at a known location, so that I can find them without crawling every page.

Acceptance criteria:
1. THE SYSTEM SHALL serve `/.well-known/ard.json` as valid JSON listing the site's agent resources: the skills index, each skill, and `llms.txt`.
2. THE SYSTEM SHALL serve `/.well-known/ai-catalog.json` with the same entries, for agents and scanners that still use the predecessor name.
3. THE SYSTEM SHALL announce the manifest on every HTML page with `<link rel="ard">` and `<link rel="ai-catalog">`. (An `Agentmap:` line in robots.txt was dropped during build: Lighthouse's SEO audit rejects it as an unknown directive, which conflicts with Requirement 7.2.)
4. Each entry SHALL carry an identifier, a display name, a media type, a URL, and two to five example queries an agent might ask.

### Requirement 3: Agent Skills

**User story:** As an AI agent helping a buyer, I want ready-made skills that explain how to evaluate, choose and contact BixAI Studio, so that I can give accurate answers and next steps.

Acceptance criteria:
1. THE SYSTEM SHALL serve `/.well-known/agent-skills/index.json` per the Agent Skills Discovery RFC v0.2.0, listing three skills:
   - `bixai-whatsapp-break-even`: the minimum share of contacts a WhatsApp/chat assistant must resolve to pay off a quote.
   - `bixai-offers`: what BixAI sells and in what order (Assess, Pilot, Build & run), durations and fee credits.
   - `bixai-contact`: how to reach BixAI (WhatsApp, contact form, public email) and what to include.
2. Each skill SHALL be a `SKILL.md` file whose `name` and `description` match its index entry.
3. Each index entry SHALL carry a SHA-256 digest that matches the exact bytes served.
4. WHEN an agent follows the break-even skill with the same inputs as the on-site calculator, THE SYSTEM SHALL lead it to the same result.

### Requirement 4: WebMCP tools

**User story:** As an AI agent running in the visitor's browser, I want to call the site's calculations directly, so that I can answer "would an assistant pay off for me?" without scraping the page.

Acceptance criteria:
1. WHEN any page loads in a browser that supports WebMCP, THE SYSTEM SHALL register three read-only tools: `calculate_whatsapp_break_even`, `get_bixai_services` and `get_bixai_contact`. This includes the root language chooser.
2. WHEN `calculate_whatsapp_break_even` is called with the calculator's seven inputs, THE SYSTEM SHALL return the same break-even, cost-per-contact and payback figures the on-page calculator shows, labelled illustrative.
3. WHEN `get_bixai_services` is called, THE SYSTEM SHALL return the offer ladder and how BixAI quotes in the page's language, with no prices. WHEN `get_bixai_contact` is called, it SHALL return the site's contact details and send nothing.
4. WHEN the browser does not support WebMCP, THE SYSTEM SHALL do nothing: no errors, no visible change.

### Requirement 5: Readable content for agents

**User story:** As an AI agent, I want each page's content as clean Markdown and a site summary, so that I can read the site accurately and cheaply.

Acceptance criteria:
1. THE SYSTEM SHALL serve `/llms.txt`: a short summary of BixAI Studio and links to the Markdown copy of each page, in Spanish and English.
2. THE SYSTEM SHALL serve a Markdown copy of every Spanish and English page, holding the page's main content without navigation, footer or scripts.
3. Every HTML page SHALL link to its Markdown copy with `<link rel="alternate" type="text/markdown">`.
4. WHEN the page text changes, THE SYSTEM SHALL produce updated agent files on the next build, with no hand editing.

### Requirement 6: Same honesty rules as the human site

**User story:** As the site owner, I want agents to quote only what my pages say, so that no machine-readable file makes a claim I would not make.

Acceptance criteria:
1. Agent files (Markdown copies, `llms.txt`, skills, manifests, tool outputs) SHALL contain no prices or price ranges, no guarantees and no client results.
2. Figures in agent files SHALL be labelled illustrative.
3. The banned-figures test SHALL cover all new `.md`, `.txt` and `.json` files, not only HTML.

### Requirement 7: No regression for people

**User story:** As a visitor, I want the site to look and work exactly as before.

Acceptance criteria:
1. The human pages SHALL look unchanged.
2. Accessibility checks (axe) and Lighthouse budgets SHALL stay green.
3. All existing unit, built-site and end-to-end tests SHALL pass.

## Success measure

After deploy, a re-scan on isitagentready.com passes Content Signals, ARD and Agent Skills. WebMCP passes if the scanner's browser supports it. The fails listed in "Out of scope" remain, by decision.
