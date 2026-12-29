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

**Next (PR 2).** Own pages for Enterprise Architecture and for Data Strategy & Governance; home cards then open each step's page.
