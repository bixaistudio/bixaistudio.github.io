# A front door that agents can read

**Problem.** `https://bixaistudio.com/` only redirected browsers to `/es/` or `/en/`. An AI agent given the bare domain got 239 characters of text, no structured data and two links. On 2027-01-01 five fresh agents answered five customer questions correctly, but all five spent a visit on that page and had to guess where to go next. Ora (48/100) and Cloudflare's scanner (level 2) test that same page.

**Change.** The page now says, in Spanish and English, what the company does, the five steps, client work and contact, with links to each page. It carries the Organization data and has a Markdown copy at `/index.md`.
- Browsers still leave at once for their language: the redirect script stays in the head.
- No new copy: every text comes from `src/i18n`.

**Not done on purpose.** Payments, login, an agent server and published prices. HTTP headers and content negotiation are not available on GitHub Pages.

**Next (PR 2).** Privacy page, a "how we quote" file without prices, agent tools that scanners can recognize, a valid `ai-catalog.json`, and notifying search engines of changes.
