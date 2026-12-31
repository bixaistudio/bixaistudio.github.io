# Four-step flow: design

**Why.** The owner found Enterprise Architecture took too many clicks to reach, and the two pillars described how BixAI is organized, not how a client moves forward.

**Decided by the owner**
- The offer is a path: enterprise architecture → data strategy and governance → AI strategy, governance & maturity → AI solutions and products. It replaces "Two pillars, one team".
- Open Finance Data Aggregator stays out until its offer can be described.
- The text of the flow and of the two new Services sections was approved in full; it lives in `src/i18n/{es,en}.ts` (`flow`, `solutions.pillars`).

**Rules**
- The flow is never presented as mandatory: any step can be the first one, and the AI Value Assessment helps visitors who don't know theirs.
- Home and Services share one component (`src/components/FlowSteps.astro`), so the order and wording can't differ.
- Unchanged: menu, page addresses, the AI pillar page, the founder's title, old Services anchors for each solution.

**Approaches.** One path with four cards (chosen); a third pillar (rejected: sells data and architecture apart from AI); keeping two pillars with extra links (rejected: doesn't fix the structure).

**PR 2: own pages for steps 1 and 2.** `/es/arquitectura-empresarial/`, `/en/enterprise-architecture/`, `/es/gobernanza-datos/`, `/en/data-governance/`, all from `src/page-components/StepPage.astro`.
- Home cards 1 to 3 open the step's page; card 4 opens the Services section. On Services every card still jumps to its section, and sections 1 to 3 link to their page.
- Each page has an invented example, approved by the owner on condition that it is labelled "Ejemplo ilustrativo" / "Illustrative example" and never presented as a client.
- Public facts link to the source that was read: FCA press release (TSB, 2022), Unity's earnings call (May 2022), SIC Circular Externa 002 of 2024. Gartner's "60% of AI projects" was left out because its page could not be read.

**Fifth step: adoption and operations (2026-12-31).** Approved by the owner, who confirmed that BixAI Studio offers training.
- Why: Microsoft's AI guidance starts from business results and use cases, and other consultancies close with "Scale & Operate" (HCLTech) or change management and training (NTT DATA). Our path stopped at building.
- The title becomes "Cinco pasos, un solo equipo" / "Five steps, one team", and the intro starts from a business goal. The order of steps 1 to 4 stays, and any step can still be the first.
- Step 5 has two services: adoption and training (new; sessions in person or online, and the team stays after launch, as the owner confirmed) and data & MLOps (moved from step 4).
- Services uses two columns on wide screens; phones keep one column in reading order.
