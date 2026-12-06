# Break-even-led ROI calculator — design

Date: 2026-12-06. Size: small change (one component, one math module, copy, tests). Follows `2026-11-29-roi-calculator-and-cases-design.md`.

## Intent and why

The owner's feedback: the calculator on the AI Value Assessment page "feels very illustrative" because the project cost and AI running cost are our assumptions, and a business decision maker cannot see where they come from or what they would be betting on. It answers "what is the payback?" but not "should I do this, and what am I betting on?".

The key reframe: **costs are the part a buyer can know before starting** (they come from a quote, ours or any provider's). **What nobody knows in advance is the share of contacts the assistant will really resolve.** So the calculator should take costs as the reader's input ("bring a quote") and answer the unknowable part with a threshold: "for this quote to pay off, the assistant must resolve at least X% of contacts; a pilot measures whether it does."

Research (vendor and consultancy sources, directional only): finance audiences trust models that (1) split cost into visible line items including the usually-missed ones (integration, review time, retraining), (2) are led by a break-even check rather than a single guessed outcome, (3) separate "resolved" from "deflected" (customer gave up or came back by another channel), and (4) show more than year one. Vendor ROI headline claims (e.g. "340%") are marketing, not benchmarks.

Decision (owner): go with the **break-even-led** version.

## Goals

- Reframe the intro: "Enter a quote (ours or another provider's) and see what share of contacts the assistant must resolve for it to pay off." The preset figures are a starting point, labelled illustrative.
- Lead the results with **one headline number**: the minimum share of contacts the assistant must resolve to recover the project and running costs within year 1. Two secondary lines, smaller: the share that only covers running costs, and the share that recovers everything within 3 years.
- Define "resolved" in one sentence: the customer got the answer without a person and did not come back about the same thing. Containment by abandonment does not count.
- State plainly that year 1 assumes the share from the first month; real projects ramp up, which is what a pilot measures.
- Show where each scenario sits against the year-1 line, so the reader sees what they would be betting on, not a promised outcome.
- Make costs legible: an anchor line "today a contact costs about X in people time", and a short "what this covers" hint under each cost input, including a new review-and-upkeep input (the client's own team time, usually missed).
- Add "share automated" and "3-year net" rows. Keep payback and first-year ROI.
- Keep everything labelled Illustrative; no sourced-benchmark claims; public-claims rule and banned figures in `tests/unit/dist.test.ts` stay in force.

## Non-goals / anti-goals

- No adoption ramp model: it adds another guessed number; the copy names the ramp and the pilot instead. (Deferred.)
- No volume-dependent AI cost model: running costs stay a yearly amount. (Simplification, stated in the running-cost hint.)
- No data leaves the browser; no download/PDF, no form submission. The Book-a-call button stays the next step.
- No claim that any figure is a market benchmark; no price ranges published as facts.
- Anti-goal: an output that looks engineered (e.g. the base case and the threshold showing the same number with a green "yes"). Honest framing beats a flattering one.

## Approaches considered

1. **Break-even-led (chosen):** add break-even and 3-year net on top of the existing model; costs as the reader's inputs with visible line items. Smallest change; answers "what am I betting on".
2. Intake-form style (inputs carried into the contact form): more build, needs contact-form changes; deferred.
3. Finance-pack style (one-page downloadable summary): more build, no server; deferred.

## Design

Math in `src/content/roiExample.ts` (single source for table, worked example, calculator):

- `RoiInputs` gains `reviewCostPerYear` (client team time reviewing answers and keeping content current).
- `annualHumanCost = tasks*12*minutes/60*rate` (what the contacts cost in people time today). `annualRunCost = running + whatsapp + review`.
- `breakEven(inputs)` returns `{ runCostShare, year1Share, year3Share }` or `null` when `annualHumanCost` is 0: `runCostShare = annualRunCost/annualHumanCost`, `year1Share = (annualRunCost+project)/annualHumanCost`, `year3Share = (3*annualRunCost+project)/(3*annualHumanCost)`.
- `roiScenario` subtracts review cost in the net benefit and adds `threeYearNet = 3*net - project`.
- `costPerContact = minutes/60*rate`.

Display rules: a break-even share is a minimum, so it is shown **rounded up** to a whole percent ("at least 35%"); above 100% it reads "over 100%" (the quote cannot pay off on these contacts); `null` reads "n/a". A scenario is "above the line" when its share ≥ the unrounded `year1Share`; "at the line" when within 1 percentage point either way; otherwise "below". The row shows these three words, never a bare yes/no.

Presets (illustrative): `reviewCostPerYear` Small COP 6,000,000 / USD 1,800; Medium COP 18,000,000 / USD 5,500. Resulting Small COP break-even: running costs only 12%, year 1 35% (34.7% unrounded), 3 years 20%. Base (35%) is **at the line**, conservative (20%) below, optimistic (50%) above. Message: worth a pilot to measure the real share. Small base payback ≈ 11.8 months (was 10.3).

UI (`RoiCalculator.astro`, `roiCalculator.ts`), top to bottom: intro (bring a quote) → size choice and inputs (cost inputs with "what this covers" hints) → **break-even block**: headline "To pay off in year 1, the assistant must resolve at least **35%** of contacts", the two secondary lines, the "resolved" definition and the ramp/pilot sentence → cost-per-contact anchor → table (share automated, position vs year-1 line, net per year, 3-year net, payback, first-year ROI) → existing notes and CTA. aria-live stays on the results container (debounce deferred). Literal "n/a" moves to dictionaries (`data-na`).

Worked-example (static) table: structure unchanged; numbers come from the updated model; its inputs sentence includes the review cost.

Copy: ES/EN dictionaries with parity; wording "must resolve", "bet", "measure in a pilot", never "will save".

Tests: unit tests for `breakEven` (zero volume, zero project, over 100%), rounding up, position words, updated `roiExample`/dom/e2e expectations, `npm run test:dist` before PR.

## Calls I made (flag if you disagree)

- Review-and-upkeep cost line with the values above (estimates, labelled illustrative); makes the example more conservative.
- Break-even rounded up; base case shown honestly as "at the line".
- Ramp and volume-dependent AI cost left out, but named in the copy.

## Left to the builder

Exact copy wording within the rules above, visual layout of the break-even block, number formatting within the existing style.
