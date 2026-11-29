# BixAI Studio website

Bilingual (ES/EN) corporate site for BixAI Studio, an AI and agentic consultancy.
Static output, deployed to GitHub Pages at https://bixaistudio.github.io.

## Stack

Astro (static, `build.format: "directory"`, trailing slashes), TypeScript, plain CSS tokens with
light/dark themes, self-hosted fonts via `@fontsource`, Lucide icons, `@astrojs/sitemap`.
Tests: Vitest (unit + built-site checks), Playwright + axe (e2e/accessibility), Lighthouse CI.

## Local development

```bash
npm ci
npm run dev          # http://localhost:4321/
npm run build        # static site into dist/
```

## Tests

| Command | What it runs |
| --- | --- |
| `npm run check` | `astro check` (types and template diagnostics) |
| `npm test` | unit tests (Vitest, node + jsdom); the built-site suites run via `test:dist` / `test:http` |
| `npm run test:dist` | builds, then checks `dist/`: page set, SEO tags, hreflang, sitemap, redirects, internal links, forbidden claims |
| `npm run test:e2e` | builds, then runs Playwright e2e and the axe sweep with pages fulfilled straight from `dist/` (`tests/e2e/fixtures.ts`) (every page, both themes, 320px, keyboard, reduced motion). Needs `npx playwright install chromium` once |
| `npm run test:http` | builds, starts `tools/serve-dist.mjs` and checks real HTTP behaviour (status, content types, redirect, 404) |
| `npm run lhci` | builds, then Lighthouse CI (mobile) on `/es/`, `/en/`, `/es/productos/conversaiq/`; accessibility, best-practices and SEO must score >= 0.95 (error); performance is a warning until validated on CI (see Lighthouse gate) |

`tools/serve-dist.mjs [port]` is a tiny static server over `dist/` (used by Lighthouse CI and handy
for manual checks). The e2e suite does not use loopback TCP: on the original Windows dev machine
loopback connects stalled intermittently (reproducible without a browser), so tests fulfil requests
from `dist/` via `context.route`. Lighthouse performance scores measured on that same machine were
unreliable for the same reason; CI (Linux) is the reference.

### Lighthouse gate

Accessibility, best-practices and SEO are `error` at >= 0.95. Performance is `warn` (>= 0.95, median of 3 runs)
until validated on CI: the score was unreliable on the original Windows dev machine. Once the first CI run
(use "Run workflow" on the Actions tab; the `lighthouse-results` artifact has the reports) is green, flip
`categories:performance` to `error` in `lighthouserc.json`.

## Content and pages

- All copy lives in `src/i18n/es.ts` and `src/i18n/en.ts`; a parity test fails if keys differ.
- URLs: `src/i18n/routes.ts` is the single route map (`localePath(key, locale)`).
- To add a page: add its key and ES/EN segments to `routes`, create the component in
  `src/page-components/`, register it with one entry in `src/page-components/registry.ts`
  (single-segment keys render through `src/pages/[locale]/[page].astro`, two-segment keys through
  `[locale]/[section]/[item].astro`), add copy to both dictionaries, and add the new URL to
  `tests/unit/dist.test.ts` and `tests/e2e/a11y.spec.ts`.
- Legacy flat URLs (`/es/servicios.html`, ...) are redirect stubs generated into `public/` by
  `python tools/generate_redirects.py`. `tools/generate_favicon.py` and `tools/generate_og.py`
  regenerate icons and the Open Graph image from `docs/logo_bixaistudio.jpg` (need Pillow).

## Public-claims rule

No hard client numbers anywhere (copy, JSON-LD, mockups). Results are described qualitatively
("higher revenue", "audits at pennies per call"). The built-site test scans visible text and
structured data for the known forbidden figures. Convatec is described only as an assistant
inside Convatec's e-learning platform that answers learners' questions about the courses offered;
no "wound care" wording and no product name. ConversaIQ mockups are labelled illustrative.

## Contact form

`PUBLIC_FORM_ENDPOINT` is a build-time variable: a Formspree-style endpoint that accepts a JSON
`POST`. Without it the form degrades to a `mailto:` link. For deployment, add it in GitHub:
Settings > Secrets and variables > Actions > Variables > `PUBLIC_FORM_ENDPOINT`. For local runs:
`PUBLIC_FORM_ENDPOINT=https://formspree.io/f/xxxx npm run build`. It is public by design; never
put a secret in it.

## Deployment

`.github/workflows/deploy.yml` runs on push to `main` (and manually): type check, unit tests,
build, built-site checks, Playwright e2e, Lighthouse, and only then deploys `dist/` to GitHub
Pages. A failing test job (type check, unit, dist, http, e2e, or a Lighthouse error-level category) blocks
the deploy; the Lighthouse performance warning does not.

Owner action, once: repository Settings > Pages > Source = "GitHub Actions".
**Do this BEFORE merging to main (Settings → Pages → Source = GitHub Actions), or the live site goes down.**

## Owner checklist

- [ ] Set the form endpoint: create the Formspree (or similar) form and add `PUBLIC_FORM_ENDPOINT`.
- [ ] Optional booking link (the "Book a call" CTA currently goes to the contact page).
- [ ] Confirm the technologies shown in the home stack strip: the `CONFIRMED_STACK` constant in
      `src/components/home/StackStrip.astro` (only tools used on real projects).
- [ ] Confirm the "ConversaIQ launching" wording and release timing.
- [ ] Client logo files, if available (otherwise neutral wordmark placeholders stay).

Third-party notices: `THIRD_PARTY_NOTICES.md`.
