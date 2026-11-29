# "Where to start" offer and ROI-led Home (design)

Status: DRAFT, awaiting owner approval. Option B chosen by the owner (own page + Home rewrite).
Research input: web research on AI-consultancy sites (2026-11-29), summarised in the Intent section.

## Intent and why
The site describes capabilities but does not meet a visitor where they are stuck: many companies need
support with AI innovation and do not know how to start or how to justify the spend. Research on
traction-winning AI consultancy sites shows the strongest ones (a) sell a small, time-boxed, fixed-scope
first step with named deliverables, (b) show ROI with its method, assumptions and ranges, (c) phrase
entry points as buyer problems, and (d) use honest trust signals. We add (a), (b), (c) now; case-study
cards and an ROI calculator are a second round.

## Goals
- A dedicated **AI Value Assessment** page (ES "Diagnóstico de valor en IA"), 2-3 weeks, fixed scope.
- Home rewritten around the buyer's problem and measurable return; the assessment is the way in.
- ROI framed first in classic terms (payback, ROI %, cost per task, total cost, time to value), with a
  secondary lens, "Return on Intelligence", for value beyond direct savings (decision speed/quality, capacity).
- Methods shown with ranges and stated assumptions, never single promises.

## Non-goals / anti-goals
- No hard client numbers or invented proof (public-claims rule stays). Any worked example is labelled
  "Illustrative" and uses invented round figures. No price shown; no fee credit promised.
- No ROI calculator, no case-study cards, no new tracking in this round.
- Not a rewrite of Services, ConversaIQ, About or case studies. The five services stay.

## Constraints
- ES and EN dictionaries with identical keys; forbidden-content tests (no "wound/herida", no confidential figures) still pass.
- WCAG 2.2 AA both themes, 320px, Lighthouse gates, one h1 per page. Built site committed at repo root; PR flow; Pages serves `main`.
- Global primary CTA label stays "Book a call" / "Agenda una llamada" (header, bands).

## Approaches considered
| Option | Trade-off | Outcome |
|---|---|---|
| A. Home section + Services card only | Smallest; tone stays generic | Rejected |
| **B. Own page + Home rewrite** | Medium; fixes the generic feel, gives the offer a shareable URL | **Chosen by owner** |
| C. B + calculator + case cards | Largest, riskiest in one pass | Deferred to round 2 |

## Design
**Route:** new key `assessment`: `es: "diagnostico-ia"`, `en: "ai-assessment"` (single segment, registered in `registry.ts`); added to the nav as "Start here" / "Cómo empezar" and linked from Home, Services and the footer. Meta + `Service` JSON-LD.

**Assessment page sections:** (1) hero: who it is for + "fixed scope, quote on request" + Book a call; (2) What you get: market of candidate processes and data; use cases scored on value, feasibility, risk; ROI case for the top 2-3 with payback range, cost per task and assumptions; recommended first project and roadmap; quick governance check; leadership readout; (3) Timeline: week 1 discover, week 2 score and build the ROI case, week 3 readout (2-3 weeks total); (4) How we calculate ROI: formulas in plain words (payback = investment / annual net benefit; ROI = (benefit - cost) / cost; cost per task = volume x time x loaded rate; always conservative / base / optimistic), pitfalls we avoid (idle saved hours, assuming full automation, ignoring running costs), and the "Return on Intelligence" lens; one **Illustrative** worked example with invented round numbers; (5) Good fit / Think twice table; (6) FAQ (4); (7) CtaBand.

**Home changes:** hero headline/sub rewritten for the stuck buyer (EN draft: "Not sure where to start with AI? We find the use cases that pay back, then build them." ES equivalent); secondary hero CTA becomes "See the AI Value Assessment" (primary stays Book a call); proof bar becomes "How we measure value" (payback, cost per task, time to value, return on intelligence) instead of outcome slogans; new "Start here" band describing the assessment in three steps (Assess, Prove, Scale) before Pillars; How-we-work step 1 renamed to point at the assessment; FAQ gains "How do we start?" and "How do you justify the ROI?".

## My calls (please check)
1. Offer named "AI Value Assessment", 2-3 weeks, no price, no fee credit (owner to decide later).
2. "Return on Intelligence" used as a *secondary* lens next to classic ROI, defined in one sentence. A 2025 book by a bank's chief AI officer uses the same title; owner to confirm comfort before launch (nobody owns the phrase, but it may read as derivative).
3. Nav gets one more item ("Start here"); verify the desktop header still fits at common widths.
4. Hero keeps "Book a call" as primary to respect the global CTA rule.

## Left to the builder
Exact ES/EN copy polish (confident, plain, no jargon), layout of the table/timeline, test names, worked-example numbers (round, invented, labelled).

## Open items for the owner (non-blocking)
Price and fee credit; real deliverable names; whether to publish the formulas as a downloadable checklist later; preferred nav label.
