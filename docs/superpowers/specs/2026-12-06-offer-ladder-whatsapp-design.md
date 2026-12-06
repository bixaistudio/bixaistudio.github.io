# Round 4: offer ladder, pilot, send-your-numbers, WhatsApp, calculator landing page — design

Date: 2026-12-06. Size: project (several components, a new page, copy, tests). Approved by the owner in conversation.

## Intent and why

A sales critique of the site found that the break-even calculator ends with "a short pilot measures the real share", yet there is no pilot to buy; the only next step is a generic call for a 2-3 week assessment. Offers overlap (Assessment vs. Strategy & Governance consulting), there is no visible order to buy in, the visitor's typed numbers are lost when they click "Book a call", buyers cannot reach the studio on WhatsApp (the channel it sells assistants for), and the calculator is buried mid-page on a general-strategy page. Round 4 fixes these so services, solutions and consulting sell.

## Goals

1. **Offer ladder** (Assess → Pilot → Build & run), shown on the Assessment page, the home page ("Start here") and the new landing page, from one shared dictionary block and one component:
   - Assess: 2 to 3 weeks; scored use cases, business case, roadmap. "Fee credited to the pilot if you continue within 3 months."
   - Pilot (new offer): 4 to 6 weeks; one channel, most frequent questions, real customers; measures the share resolved against the visitor's break-even; ends in a go / no-go. "Fee credited to the build if you continue within 3 months."
   - Build & run: production, integrations, monthly operation and measurement.
   - No prices (owner decision B); the credits are the reassurance.
2. **Send your numbers** from the calculator result: (a) "Send by WhatsApp" opens `wa.me` with a short summary (contacts a month, minutes, cost per contact, quote, yearly costs, year-1 break-even); (b) "Send through the form" opens the contact page with the same summary pre-filled in the message. The summary stays in the browser (sessionStorage) until the visitor presses Send. Calculator intro becomes "…Nothing leaves your browser until you choose to send it."
3. **WhatsApp contact +57 316 6182161** (`wa.me/573166182161`) with a short pre-filled greeting per language: in the footer of every page, on the contact page, and as a second button next to "Book a call" in every closing CTA band. No floating bubble.
4. **Calculator landing page** `/es/asistente-whatsapp/`, `/en/whatsapp-assistant/`: problem → calculator (moved here) → Pilot / ladder → how it works → FAQ (Meta fees, handover to a person, data) → CTA (WhatsApp + call). Linked from home, the Services "AI Agents" entry and the Assessment page; not in the main nav. The Assessment page keeps the static worked example and gets a link card "Try it with your numbers" in place of the calculator.
5. Services page: Strategy & Governance consulting is described as a separate, larger engagement; the AI Value Assessment is step 1.

## Non-goals / anti-goals

- No prices or price ranges published.
- No backend, no analytics or tracking of sends; nothing leaves the browser without a click.
- No floating chat widget; no change to the main nav.
- Anti-goal: the Pilot reading as a promise of results; it measures, it does not guarantee.
- Public-claims rule and banned figures (`tests/unit/dist.test.ts`) stay; all figures illustrative.

## Approaches considered

- Ladder placement: (chosen) a section on existing pages + shared component; alternative: a new "Offers" page in the nav (crowds a 6-link nav, splits attention).
- Send numbers: (chosen) client-side `wa.me` link and sessionStorage hand-off to the existing contact form; alternative: URL query parameters (numbers end up in URLs and logs); alternative: a backend (none exists).
- Calculator location: (chosen) moved to the landing page with a link card on the Assessment page; alternative: on both pages (duplicate content, two places to maintain).

## Calls made (owner approved)

Pilot 4-6 weeks; credit condition "within 3 months"; calculator moves to the landing page; no floating bubble; WhatsApp in footer, contact page and CTA bands.

## Left to the builder

Exact copy within the rules above (plain, non-promissory, ES natural Colombian Spanish), visual layout of the ladder and landing page within the existing design system, JSON-LD for the new page following the existing Service pattern.
