# Fifth service: Data & AI strategy, management and governance consulting (design)

Status: APPROVED by the owner on 2026-11-29. Small change; supersedes nothing.

## Intent and why
The four existing services are about building and running systems. The owner wants an advisory offer
for organizations leading a data-driven transformation: planning, design and implementation of the
data/ML/AI strategy and of its management and governance, giving leadership reliable inputs for
organizational planning and supporting delivery of the organization's initiatives.

## Goals
- A fifth service on the Services page (`ai-strategy-governance`, last) and a fifth pillar card on Home, ES and EN.
- Same shape as the others: outcome, deliverables, "How it works" expander.
- Tests, JSON-LD, meta description and sitemap stay consistent.

## Non-goals / anti-goals
- No numbers, client claims or invented proof (public-claims rule). No new page or nav item.
- Not in the hero headline: the four building pillars still lead.

## Approaches
1. **Fifth section on Services + fifth Home card (chosen).** Smallest change, reuses all components and tests.
2. A separate "Consulting" page. More surface and routes for little extra content; rejected.
3. Fold into the existing pillars. Hides a distinct offer; rejected.

## Decisions
- Id `ai-strategy-governance`, last in order, icon `shield-check` (my call).
- Copy as approved in conversation (ES/EN): outcome, five deliverables, "how it works".
- Work on a branch; rebuild and recopy `dist/` to the repo root before merging (Pages serves `main` at `/`).

## Left to the builder
Exact EN wording, Home card layout with five items, test updates ("four" becomes "five").
