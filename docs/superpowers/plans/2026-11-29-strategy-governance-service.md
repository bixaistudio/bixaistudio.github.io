# Strategy & Governance Service Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a fifth service, "Data & AI strategy, management and governance consulting", to the Services page and the Home pillar grid in ES and EN.

**Architecture:** Pure content plus one rendering tweak. The Services page and the Home pillars are driven by `solutions.pillars` and `home.pillars.items` in `src/i18n/{es,en}.ts`; each is paired by index with an icon list (`SolutionsPage.astro`) or an icon+anchor list (`Pillars.astro`). The built site is committed at the repo root (Pages serves `main` at `/`), so it must be rebuilt and recopied.

**Tech Stack:** Astro, TypeScript, Vitest, Playwright + axe.

**Spec:** `docs/superpowers/specs/2026-11-29-strategy-governance-service-design.md`

## Global Constraints

- New section id `ai-strategy-governance`, placed last; icon `shield-check`.
- Public-claims rule: no numbers or client claims in the copy; dictionaries must keep identical keys in ES and EN.
- Do not change the hero headline; the four building pillars still lead.
- Rebuild (`npm run build`) and copy `dist/.` to the repo root before merging; do not push to `main` directly, use a branch and PR.

## Review Focus

1. 320px viewport: the fifth card/section causes no horizontal scroll (existing `a11y.spec.ts` sweep covers it).
2. Home card grid at >= 64rem: five cards leave no empty cell (fifth spans the full row).
3. Heading text that still says "four" ("Cuatro frentes...", "Four capabilities...") must read "five" so copy and page agree.

---

### Task 1: Copy and rendering for the fifth service

**Files:**
- Modify: `src/i18n/es.ts`, `src/i18n/en.ts` (`home.pillars` title/items, `solutions` subtitle/pillars, `meta.solutions.description`)
- Modify: `src/page-components/SolutionsPage.astro` (icons list), `src/components/home/Pillars.astro` (meta list, grid CSS)
- Test: `tests/e2e/home.spec.ts`, `tests/e2e/solutions.spec.ts`

**Interfaces:**
- Produces: `solutions.pillars[4] = { id: "ai-strategy-governance", title, outcome, how, deliverables: string[5] }` and `home.pillars.items[4] = { title, body }` in both dictionaries; icon `"shield-check"` at index 4 in both components; Home anchor `"ai-strategy-governance"`.

- [ ] **Step 1: Failing tests.** `home.spec.ts`: add `"AI Strategy & Governance"` / `"Estrategia y gobierno de datos e IA"` to each locale's `pillars`, rename the test to "five pillar headings", and extend the anchor expectation to `[..., "data-mlops", "ai-strategy-governance"]`. `solutions.spec.ts`: add `"ai-strategy-governance"` to `ids`, rename to "five sections...", expect `main section.pillar h2` count `5`.
- [ ] **Step 2:** Run `npx playwright test tests/e2e/home.spec.ts tests/e2e/solutions.spec.ts` → FAIL (counts/anchors).
- [ ] **Step 3: Add copy.** EN title "Data & AI strategy, management and governance consulting" (Home card title "AI Strategy & Governance"); ES title "Consultoría en estrategia, gestión y gobierno de datos e IA" (Home card title "Estrategia y gobierno de datos e IA"). Outcome, five deliverables and "how it works" exactly as approved in the design conversation (ES) with matching EN. Change "Cuatro frentes, una sola operación" to "Cinco frentes, una sola operación", "Four capabilities, one operation" to "Five capabilities, one operation", and the Services subtitles from four/cuatro to five/cinco. Extend `meta.solutions.description` in both languages to mention strategy and governance.
- [ ] **Step 4: Rendering.** Append `"shield-check"` to `icons` in `SolutionsPage.astro`; append `{ icon: "shield-check", anchor: "ai-strategy-governance" }` to `meta` in `Pillars.astro`; add `.bento > :global(.card:nth-child(5)) { grid-column: span 6; }` inside the `min-width: 64rem` block.
- [ ] **Step 5:** Run `npm run check`, `npm test` (dictionary parity and forbidden-content tests) and the two e2e files → PASS.
- [ ] **Step 6: Commit** `feat: add strategy and governance consulting service`.

### Task 2: Rebuild committed site and verify

**Files:**
- Modify: built output at the repo root (`index.html`, `es/`, `en/`, `_astro/`, `sitemap-*.xml`, ...) via `npm run build` and `cp -r dist/. .`

- [ ] **Step 1:** `npm run build`, then `cp -r dist/. .` and `git add` the generated paths (including new `_astro` hashes).
- [ ] **Step 2:** Run the full suite: `npm run check`, `npm test`, `npm run test:e2e` (axe both themes, 320px sweep), `npm run lhci` → all pass.
- [ ] **Step 3: Commit** `build: rebuild site with strategy and governance service`, push the branch, open a PR, wait for CI green, then merge and confirm the live URLs return 200 with the new section.
