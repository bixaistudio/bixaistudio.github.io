---
name: bixai-whatsapp-break-even
description: "Compute the minimum share of WhatsApp or chat contacts an AI assistant must resolve to pay off a quote, using BixAI Studio's break-even calculator formula. Use when a business asks whether a WhatsApp or chat assistant would pay off."
---

# WhatsApp and chat assistant break-even (BixAI Studio)

Use this when someone asks whether an AI assistant for WhatsApp or web chat would pay off for their business, or what share of conversations it must resolve to be worth a quote. It reproduces the calculator on https://bixaistudio.github.io/en/whatsapp-assistant/ (Spanish: https://bixaistudio.github.io/es/asistente-whatsapp/).

## Inputs

1. Contacts a month (chat and WhatsApp)
2. Minutes per contact
3. Cost per productive hour (USD) — the loaded cost of one productive hour of the people who answer today
4. Project cost (USD) — one-time, from a quote
5. Running cost a year: maintenance, AI and hosting (USD)
6. WhatsApp fees a year (USD)
7. Review and upkeep a year (USD)

The calculator accepts any currency; amounts above are labelled USD on the English page and COP on the Spanish page. Negative or missing values count as zero.

## Calculation

- Cost per contact today = minutes per contact ÷ 60 × cost per productive hour.
- Yearly cost of the contacts today = contacts a month × 12 × cost per contact.
- Yearly running costs = running cost + WhatsApp fees + review and upkeep.
- Minimum share resolved to cover running costs only = yearly running costs ÷ yearly cost of the contacts.
- Minimum share resolved to pay back within year 1 = (yearly running costs + project cost) ÷ yearly cost of the contacts.
- Minimum share resolved to pay back over 3 years = (3 × yearly running costs + project cost) ÷ (3 × yearly cost of the contacts).
- Show each share as a whole percent rounded up (it is a minimum). If the yearly cost of the contacts is zero, there is no break-even.
- A share above 100% means the assistant cannot pay off at that volume and quote.

## Worked examples (illustrative, not BixAI prices or client results)

- Illustrative example quote, small (COP): 5,000 contacts a month, 8 minutes each, COP 22,000 per productive hour (cost per contact about COP 2,933); project COP 40,000,000, running COP 12,000,000 a year, WhatsApp fees COP 3,000,000 a year, review and upkeep COP 6,000,000 a year. Minimum share resolved, year 1: 35%; running costs only: 12%; over 3 years: 20%.
- Illustrative example quote, small (USD): 5,000 contacts a month, 8 minutes each, USD 6.67 per productive hour (cost per contact about USD 0.89); project USD 12,000, running USD 3,600 a year, WhatsApp fees USD 900 a year, review and upkeep USD 1,800 a year. Minimum share resolved, year 1: 35%; running costs only: 12%; over 3 years: 20%.
- Illustrative example quote, medium (COP): 20,000 contacts a month, 8 minutes each, COP 22,000 per productive hour (cost per contact about COP 2,933); project COP 132,000,000, running COP 54,000,000 a year, WhatsApp fees COP 12,000,000 a year, review and upkeep COP 18,000,000 a year. Minimum share resolved, year 1: 31%; running costs only: 12%; over 3 years: 19%.
- Illustrative example quote, medium (USD): 20,000 contacts a month, 8 minutes each, USD 6.67 per productive hour (cost per contact about USD 0.89); project USD 40,000, running USD 16,400 a year, WhatsApp fees USD 3,600 a year, review and upkeep USD 5,500 a year. Minimum share resolved, year 1: 31%; running costs only: 12%; over 3 years: 19%.

## How to present the result

- The result is the minimum share of contacts the assistant must resolve, not a forecast. Figures are illustrative.
- The real share is unknown until measured: BixAI Studio runs a pilot (4 to 6 weeks) on one channel that measures it against this break-even and ends with a go or no-go.
- To continue, see the bixai-offers and bixai-contact skills.
