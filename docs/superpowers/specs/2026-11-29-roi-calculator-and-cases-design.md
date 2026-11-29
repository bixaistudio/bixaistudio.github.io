# ROI calculator and case-study cards (round 2) - design

Status: draft for owner approval. Builds on `2026-11-29-assessment-offer-design.md`.

## Intent
A company that does not know where to start should be able to (1) try the return math with its own numbers and (2) see
that the approach has worked before, without us publishing client data. Both lead to "Book a call".

## Goals / non-goals / anti-goals
- Goals: interactive ROI calculator on the assessment page (ES/EN); qualitative case cards; example figures coherent with the Colombian market.
- Non-goals: no tracking, no data sent anywhere, no lead capture inside the calculator, no price.
- Anti-goals: no client numbers or invented proof (public-claims rule; owner cannot publish client results). Results always labelled illustrative. No "guaranteed" language.

## Approaches
- A. Calculator + cards as in-page sections of the assessment page, small script island, static fallback (chosen).
- B. Separate `/calculator` route: more surface, more nav, duplicates the method section. Rejected.
- C. Calculator as downloadable spreadsheet: no interaction, no engagement signal. Rejected.

## Calculator
- Reuses `roiScenario` (single source of math). Inputs: tasks per month, minutes per task, loaded cost per productive hour,
  project cost, running cost per year, share automated (conservative / base / optimistic). Outputs: net annual benefit, payback months, first-year ROI.
- Currency: COP for ES, USD for EN, defaults per locale (illustrative rate 3,300 COP/USD, stated on the page). Math is currency-agnostic.
- Without JavaScript the existing worked-example table stays; the calculator is progressive enhancement (`<noscript>`-safe, form is hidden until the script runs).
- Accessibility: labelled inputs, results in an `aria-live="polite"` region, keyboard only, no layout shift. Inputs validated (non-negative, payback shows "n/a" when net benefit <= 0).
- Notes shown beside results: savings are cash only if headcount, overtime or outsourcing falls, otherwise redeployed capacity.

## SMB-first presets (owner decision, 2026-11-29)
A USD 40K price could scare SMBs, so the calculator has a size selector with two presets and defaults to **Small**.
| | Small (default) | Medium |
|---|---|---|
| Contacts / month (chat and WhatsApp) | 5,000 | 20,000 |
| Scope | one channel, FAQ and order/status questions, human handover | several flows |
| Project cost | COP 40M (~USD 12K), lean team | COP 132M (~USD 40K) |
| Running / year | COP 15M (12M maintenance+API+hosting, 3M WhatsApp) | COP 66M (54M + 12M) |
Small base case: payback ~10.3 months, first-year ROI ~17%. Static note under the calculator: below roughly 2,000-3,000
contacts a month a project like this usually takes more than two years to pay back (honest, builds trust).
Copy states the Small project cost assumes a lean team (a freelancer plus a part-time lead or two developers for about 8 weeks);
a full agency would cost roughly COP 64-125M. Colombian research (Nov 2026): WhatsApp fees are plausible at COP 1-2M/yr from Meta plus a
provider margin; Meta had not published Colombia's service-message rate after 1 Oct 2026 (risk if priced like rest-of-LatAm); no Colombian
SMB volume benchmark exists, so contacts/month is an explicit assumption.

## Colombian reference scenario (Medium preset) (replaces the current worked example and seeds the defaults)
Tier-1 chat and WhatsApp contact center, Spanish-only (owner confirmed: many customers ask via WhatsApp). All values are illustrative and rounded.
| Input | Value | Basis |
|---|---|---|
| In-scope contacts / month | 20,000 | estimate, not sourced |
| Minutes per contact | 8 | MetricNet 2023 voice/chat ~8-11 min (not LatAm) |
| Loaded cost / productive hour | COP 22,000 (~USD 6.7) | est. salary COP 2.0M x 1.40 + transport, 42 h week (Ley 2101), ~77% productive; 2026 SMMLV COP 1,750,905 |
| Project cost | COP 130M (~USD 40K) | top of USD 15-40K pilot range, global vendor blogs |
| Running cost / year | COP 66M (~USD 20K) | ~20% maintenance + API/hosting, vendor blogs; WhatsApp Business per-conversation fees are a separate labelled line (illustrative, Meta Colombia pricing not verified) |
| Share automated | 20% / 35% / 50% | estimates; Gartner warns only ~1 in 4 CX AI cases return ROI |
Expected (to be asserted by tests): base payback ~8.6 months, first-year ROI ~39%; conservative ~21 months, negative first-year ROI; optimistic ~5.4 months, ~120%.
The base lands near the ~13-month average payback reported for Colombia (IDC/Microsoft, older study). The guard-banned figures
(10-12, 15%, 30%, 80%, 0.09) must not appear.

Owner decision: weaker inputs stay as labelled illustrative estimates, no sources on the site; the gap is intentional, to prompt the visitor to enter their own numbers.

## Evidence quality (be honest in the PR)
Weak or unsourced: contacts per month, Spanish-only agent salary, containment rates, all build/run costs (global vendor blogs),
the 1.40 employer multiplier (our own calculation from statutory rates; typical Colombian sources quote 36-58% overhead). No source
is cited on the public site; the page says "illustrative" and that the owner's own numbers replace these in the assessment.

## Case cards
Three cards (Maver, Passport Technology, Convatec Colombia) on the assessment page: situation, what we measured (metric names only,
no values), direction of the result (qualitative, from existing case copy), link to the full case. No logos or figures beyond what the cases already publish.

## Left to the builder
Component names, CSS, exact ES/EN copy (kept to plain language, same tone as round 1), tests (unit for the math, e2e for calculator
behaviour, keyboard, no-JS, a11y, banned-figures guard, ES/EN parity).

## Open owner items
Confirm the example scenario/currency choice; confirm the case-card metric names are accurate for each engagement; verify the
1.40 multiplier with your accountant before relying on it.
