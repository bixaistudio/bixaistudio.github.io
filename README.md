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
| `npm run lhci` | builds, then Lighthouse CI (mobile) on `/es/`, `/en/`, `/es/productos/conversaiq/`; accessibility, best-practices and SEO must score >= 0.95 (error); performance must score >= 0.9 (error) and warns below 0.95 (see Lighthouse gate) |

`tools/serve-dist.mjs [port]` is a tiny static server over `dist/` (used by Lighthouse CI and handy
for manual checks). The e2e suite does not use loopback TCP: on the original Windows dev machine
loopback connects stalled intermittently (reproducible without a browser), so tests fulfil requests
from `dist/` via `context.route`. Lighthouse performance scores measured on that same machine were
unreliable for the same reason; a Linux run or the deployed site is the reference.

### Lighthouse gate

Accessibility, best-practices and SEO are `error` at >= 0.95. Performance is `error` below 0.9 and `warn`
below 0.95 (median of 3 runs); the 0.9 floor leaves margin for run-to-run noise, since `lighthouserc.json`
needs `assertMatrix` to hold both thresholds.
The home pages used to score about 0.70 because the hero diagram's packets were animated with
`offset-path`/`offset-distance`, which kept the main thread busy (Total Blocking Time of seconds). They now
use `stroke-dashoffset` and score 0.99-1.00 locally with Total Blocking Time under ~125 ms. If it also holds on a Linux machine or the
deployed site, the error floor can be raised to 0.95.

## Content and pages

- All copy lives in `src/i18n/es.ts` and `src/i18n/en.ts`; a parity test fails if keys differ.
- URLs: `src/i18n/routes.ts` is the single route map (`localePath(key, locale)`).
- To add a page: add its key and ES/EN segments to `routes`, create the component in
  `src/page-components/`, register it with one entry in `src/page-components/registry.ts`
  (single-segment keys render through `src/pages/[locale]/[page].astro`, two-segment keys through
  `[locale]/[section]/[item].astro`), add copy to both dictionaries, and add the new URL to
  `tests/unit/dist.test.ts` and `tests/e2e/a11y.spec.ts`.
- Legacy flat URLs (`/es/servicios.html`, ...) are redirect stubs generated into `public/` by
  `python tools/generate_redirects.py`.

## Logo and brand assets

The logo is a B drawn as one stroke: an arrow enters at the waist node, the path splits into two loops
(purple above, cyan below) and meets again, the same idea as the hero diagram. It is defined once in
`tools/generate_brand.py`, which writes the SVG lockups (`public/img/logo-{stacked,horizontal,compact,mark}-{dark,light}.svg`,
lettering outlined so no font is needed), `public/img/favicon.svg` and the geometry used by
`src/components/brand/Logo.astro` (the inline header logo, which follows the theme tokens).
`node tools/render_brand.mjs` then renders the PNG favicons, touch icon, `logo.png` (Organization JSON-LD) and
the Open Graph image.

    pip install fonttools          # once
    python tools/generate_brand.py && node tools/render_brand.mjs

The previous logo (`docs/logo_bixaistudio.jpg`) is kept only as a reference.

## Public-claims rule

No hard client numbers anywhere (copy, JSON-LD, mockups). Results are described qualitatively
("higher revenue", "audits at pennies per call"). The built-site test scans visible text and
structured data for the known forbidden figures. Convatec is described only as an assistant
inside Convatec's e-learning platform that answers learners' questions about the courses offered;
no "wound care" wording and no product name. ConversaIQ mockups are labelled illustrative.

## Contact form

`PUBLIC_FORM_ENDPOINT` is a build-time variable: a Formspree-style endpoint that accepts a JSON
`POST`. Without it the form degrades to a `mailto:` link. Set it when building the site you publish:
`PUBLIC_FORM_ENDPOINT=https://formspree.io/f/xxxx npm run build`. (If you use the optional CI workflow,
add it as a repository variable under Settings > Secrets and variables > Actions > Variables.) It is
public by design; never put a secret in it.

## Deployment

The live site is hosted on GitHub Pages under a separate account from this working repository, and
it is **not** published through GitHub Actions or AWS. Do not change the Pages source of the live
repository to "GitHub Actions": it would stop serving the current files.

To publish: run `npm ci && npm run build`, then copy the contents of `dist/` (including
`.nojekyll`) into the branch or folder that the live Pages site serves, and push it there.

Before publishing, run the checks locally: `npm run check`, `npm test`, `npm run test:e2e` and
`npm run lhci` (see Tests).

`.github/workflows/ci.yml` is a check-only pipeline (type check, unit tests, build, built-site
checks, Playwright e2e, Lighthouse). It never deploys and needs no Pages or AWS configuration.

## Owner checklist

- [ ] Set the form endpoint: create the Formspree (or similar) form and add `PUBLIC_FORM_ENDPOINT`.
- [ ] Optional booking link (the "Book a call" CTA currently goes to the contact page).
- [ ] Confirm the technologies shown in the home stack strip: the `CONFIRMED_STACK` constant in
      `src/components/home/StackStrip.astro` (only tools used on real projects).
- [ ] Confirm the "ConversaIQ launching" wording and release timing.
- [ ] Client logo files, if available (otherwise neutral wordmark placeholders stay).

Third-party notices: `THIRD_PARTY_NOTICES.md`.
