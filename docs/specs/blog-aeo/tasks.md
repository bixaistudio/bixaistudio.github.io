# Tasks: AEO blog, SEO/AEO fixes, mobile agent diagram

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this task list. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a bilingual blog with one storytelling launch article on AEO (three sourced, accessible diagrams), fix the seven SEO/AEO gaps from the audit, and make the home agent diagram readable on phones.

**Architecture:** An Astro content collection of MDX posts rendered by `src/pages/[locale]/blog/*`. Pure helpers in `src/lib/blog/*` and JSON-LD builders in `src/lib/schema.ts` are unit-tested. Diagrams are SVG components inside a `Figure` wrapper with a text equivalent. Build-time integrations (sitemap `serialize`, `agentReady`) read post dates through `tools/blog-dates.mjs`.

**Tech stack:** Astro 7 static, TypeScript, Vitest (projects `node`, `dom`, `built`), Playwright + axe, Lighthouse CI. New build-time dependencies: `@astrojs/mdx`, `@astrojs/rss`.

**Spec:** `docs/specs/blog-aeo/requirements.md` (R1–R8) and `docs/specs/blog-aeo/design.md`.

## Global constraints

- No prices or price ranges, no guarantees, no client results beyond the use-case pages. Banned strings `10–12, 10-12, 15%, 30%, 80%, $0.09, 0.09` stay banned in every output file, including blog HTML, Markdown copies and RSS.
- Every figure in a diagram comes from `src/lib/blog/stats.ts` and cites a source in the post's front matter; predictions are attributed; unsourced examples are labelled illustrative.
- Author line exactly `Author: Eduardo Toledo, Chief AI Officer (CAIO) · AI Strategy & Governance, BixAI Studio` (EN) and `Autor: Eduardo Toledo, Chief AI Officer (CAIO) · Estrategia y Gobierno de IA, BixAI Studio` (ES), built from `about.team`.
- Meta descriptions 110–160 characters, everywhere.
- No client-side JavaScript added. Light and dark themes. Labels ≥ 12 px at 320 px.
- Site URL `https://bixaistudio.github.io`; stay on GitHub Pages.
- Never stage `README.md` or `docs/audit.pdf`. Never merge; open a PR. Run `npm run test:dist` before the PR.

## Review focus

1. **ES/EN drift:** a post exists in one language only, or its `translationKey` is mistyped. The switcher must fall back to the other language's blog index and hreflang must list only versions that exist. Task 5 tests a fixture with a missing translation.
2. **FAQ JSON-LD drifting from the visible text:** JSON-LD built from different strings than the accordion. Task 2 builds both from the same `faq.items`; the built test compares them after HTML entity decoding.
3. **Long Spanish labels:** "Agente de herramientas A" and diagram labels in the blog overflowing boxes at 320 px. Tasks 1 and 7 e2e tests check overflow in both languages.
4. **Sitemap `lastmod` leaking build dates:** a fallback that stamps `new Date()` on every URL. Task 6 asserts non-blog URLs have no `lastmod`.
5. **Markdown copy losing the figures:** the converter drops `svg`; if the figures sit only inside the SVG, agents get nothing. Task 7 asserts the post's `index.md` contains every stat value and its source link.

---

### Task 1: Home agent diagram, stacked layout (R8)

**Files:**
- Modify: `src/components/AgentDiagram.astro`, `src/styles/agent-diagram.css`, `tests/e2e/diagram.spec.ts` (the existing diagram spec; design called it `agentDiagram.spec.ts`)

- [ ] **Step 1: Write failing e2e tests** in `tests/e2e/diagram.spec.ts`, for `/en/` and `/es/` at widths 320, 390, 768, 1280:
  - exactly one visible `[data-agent-diagram]`;
  - every visible `.node-label` has rendered font size ≥ 12 px (`getBoundingClientRect().height` of the text, or computed size × SVG scale);
  - every label's bounding box lies inside its `rect`'s bounding box;
  - at 390: diagram height ≤ 400 px;
  - `document.documentElement.scrollWidth <= innerWidth`;
  - at 320 and 1280 the visible SVG has class `agent-diagram-stack`; at 768 it has `agent-diagram-wide`.
- [ ] **Step 2: Run** `npx playwright test tests/e2e/diagram.spec.ts`. Expected: FAIL at 390 (height ~458), 1280 (wide shown, labels ~10 px) and on the class checks.
- [ ] **Step 3: Implement** the stacked layout per design §8: viewBox 300 × 308; planner, dashed group box with three nodes, output; two straight centre connectors with one packet each; rename the class `agent-diagram-narrow` to `agent-diagram-stack`; CSS shows the stack below 40rem and from 64rem, the wide layout only from 40rem to 63.99rem. Keep `role="img"`, `aria-label`, reduced-motion rules and ids prefixed by `idPrefix`.
- [ ] **Step 4: Run** the diagram spec plus `tests/e2e/a11y.spec.ts` and `tests/e2e/home.spec.ts`. Expected: PASS.
- [ ] **Step 5: Commit** `fix: home agent diagram readable on phones and in the two-column hero`.

### Task 2: JSON-LD builders and fixes G1, G2, G3, G7 (R5.1–5.3, R5.7)

**Files:**
- Create: `src/lib/schema.ts`, `tests/unit/schema.test.ts`
- Modify: `src/pages/[locale]/index.astro`, `src/page-components/{WhatsappPage,AssessmentPage,CaseDetailPage,ConversaiqPage,CasesIndexPage}.astro`, `src/components/SeoHead.astro`, `src/i18n/routes.ts` (`alternates`), `tests/unit/dist.test.ts` or a new `tests/unit/seo-dist.test.ts` (built)

**Interfaces:**
- Produces, in `src/lib/schema.ts`:
  - `organization(locale): object`, `website(locale): object`, `person(name: string, locale): object`
  - `faqPage(items: { q: string; a: string }[]): object`
  - `breadcrumbs(trail: { name: string; url: string }[]): object`
  - `collectionPage(locale, items: { name: string; url: string }[]): object`
  - Later tasks add `blogPosting` and `blog` to this file.
  - `person` throws if `name` is not in `t(locale).about.team`.

- [ ] **Step 1: Write failing unit tests** in `tests/unit/schema.test.ts`:
  - `organization`: `@type` Organization; `email` is `site.email`; `areaServed` contains "Colombia" and Latin America; `knowsAbout` equals the services titles from i18n; `description` equals `meta.home.description`.
  - `faqPage`: one `Question` per item, `acceptedAnswer.text` equals `a`.
  - `breadcrumbs`: `ListItem` positions 1..n with `item` URLs.
  - `person("Eduardo Toledo","en")`: `jobTitle` equals the About role; `person("Nobody","en")` throws.
- [ ] **Step 2: Write failing built tests** (`seo-dist.test.ts`, add to the `built` include and `test:dist`):
  - home ES/EN JSON-LD types include `Organization` and `WebSite`, plus `FAQPage`;
  - WhatsApp and assessment pages carry `FAQPage` whose questions and answers equal the visible accordion text (decode entities, trim);
  - case details and ConversaIQ carry `BreadcrumbList`; the use-case index carries `CollectionPage` listing 3 cases;
  - home `x-default` href is `https://bixaistudio.github.io/`; services `x-default` is the `/es/servicios/` URL.
- [ ] **Step 3: Run** `npx vitest run --project node tests/unit/schema.test.ts` and `npm run test:dist`. Expected: new tests FAIL; old ones pass.
- [ ] **Step 4: Implement** per design §6–7. `x-default`: `alternates()` keeps its shape; `SeoHead` uses `${site.url}/` when `routeKey === "home"`.
- [ ] **Step 5: Run** both commands again plus `npx astro check`. Expected: PASS, 0 errors.
- [ ] **Step 6: Commit** `feat: FAQ, organization, website and breadcrumb structured data; home x-default`.

### Task 3: Meta descriptions 110–160 (G6, R5.6)

**Files:**
- Create: `tests/unit/metaDescriptions.test.ts`
- Modify: `src/i18n/es.ts`, `src/i18n/en.ts`

- [ ] **Step 1: Write the failing test:** for each locale, every `meta.<key>.description` has length 110–160 (report the key and length on failure). The post-description half of this test is added in Task 5.
- [ ] **Step 2: Run** `npx vitest run --project node tests/unit/metaDescriptions.test.ts`. Expected: FAIL listing the 12 out-of-range keys (cases index, case details, contact, about in ES/EN as applicable; WhatsApp ES at 174).
- [ ] **Step 3: Rewrite** each failing description in plain words, using only facts already on that page; no banned strings.
- [ ] **Step 4: Run** the test plus `npm run test:dist`. Expected: PASS.
- [ ] **Step 5: Commit** `fix: meta descriptions within 110-160 characters`.

### Task 4: Bilingual 404 page (G5, R5.5)

**Files:**
- Create: `src/pages/404.astro`
- Modify: `src/i18n/{es,en}.ts` (`notFound` copy), `src/integrations/agentReady.ts` (skip 404), `astro.config.mjs` (sitemap `filter` excludes `/404`), `tests/unit/seo-dist.test.ts`, `tests/e2e/a11y.spec.ts`

- [ ] **Step 1: Write failing tests.** Built: `dist/404.html` exists, has `noindex`, has a Spanish section (`lang="es"`) then an English one (`lang="en"`), each linking to home, services, blog and contact in its language; it is absent from the sitemap, `llms.txt` and has no `404.md`. Blog links are allowed to fail the internal-links check until Task 5, so mark that assertion `todo` until Task 5 lands. e2e: axe on `/404.html`.
- [ ] **Step 2: Run** `npm run test:dist`. Expected: FAIL (no 404).
- [ ] **Step 3: Implement** with the site layout styles, one H1 (Spanish) and an H2 for the English part, theme snippet, no nav JavaScript added.
- [ ] **Step 4: Run** `npm run test:dist` and the a11y spec. Expected: PASS.
- [ ] **Step 5: Commit** `feat: bilingual 404 page`.

### Task 5: Blog foundation (R1, R2.5, R4.6)

**Files:**
- Create: `src/content.config.ts`, `src/lib/blog/posts.ts`, `src/pages/[locale]/blog/index.astro`, `src/pages/[locale]/blog/[slug].astro`, `src/pages/[locale]/blog/rss.xml.ts`, `src/components/blog/{PostHeader,AuthorLine,SourceList,BlogCta}.astro`, `src/content/blog/en/answer-engine-optimization.mdx`, `src/content/blog/es/optimizacion-motores-de-respuesta.mdx` (final front matter; body is a short draft replaced in Task 8), `tests/unit/blogPosts.test.ts`, `tests/unit/blog-dist.test.ts`, `tests/e2e/blog.spec.ts`, `tests/fixtures/blog/` (posts for pairing tests)
- Modify: `astro.config.mjs` (mdx), `package.json`, `src/i18n/routes.ts` (`blog` key), `src/i18n/{es,en}.ts` (`nav.blog`, `blog.*` copy, `meta.blog`), `src/components/{Nav,Footer,SeoHead,LanguageSwitcher}.astro`, `src/layouts/BaseLayout.astro` (pass `alternates`, `ogType`, `article`), `vitest.config.ts`, `tests/unit/metaDescriptions.test.ts`

**Interfaces:**
- Produces, in `src/lib/blog/posts.ts`:
  - `type PostMeta = { locale: Locale; slug: string; translationKey: string; title: string; description: string; summary: string; pubDate: Date; updatedDate: Date; author: string; sources: Source[] }`
  - `type Source = { id: string; publisher: string; title: string; year: number; url: string; checked: string }`
  - `postPath(p: PostMeta): string` → `/<locale>/blog/<slug>/`
  - `alternatesFor(p: PostMeta, all: PostMeta[]): { locale: Locale; href: string }[]`
  - `switchTarget(p: PostMeta, all: PostMeta[]): string`: the other-language post, else that language's blog index
  - `sortedPosts(all: PostMeta[], locale: Locale): PostMeta[]`
  - `readingMinutes(text: string): number` (words / 200, rounded up, minimum 1)
- `SeoHead` props added: `alternates?`, `ogType?: "website" | "article"`, `article?: { published: string; modified: string }`, `rss?: string`.

- [ ] **Step 1: Write failing unit tests** (`blogPosts.test.ts`): sort newest first; `postPath`; `alternatesFor` lists both languages for a pair and one for a lone post; `switchTarget` falls back to `/en/blog/` for an ES-only post; `readingMinutes("word ".repeat(401))` is 3; each real post's `author` is in `about.team`; post descriptions 110–160 (extend `metaDescriptions.test.ts`).
- [ ] **Step 2: Write failing built and e2e tests:**
  - built: `/es/blog/` and `/en/blog/` list the launch post with title, date, summary and reading time; post pages have one H1, canonical, hreflang to each other, `og:type` article with both times, the author line text exactly as in Global constraints, a CTA linking to the contact and assessment pages in the same language, an `<ol>` of sources with `id="source-…"` anchors; nav and footer contain a Blog link on every page; `/es/blog/rss.xml` and `/en/blog/rss.xml` parse as RSS 2.0 with the post as an item; blog pages contain no `<script>` other than JSON-LD and the theme snippet already on every page.
  - e2e: axe on blog index and post (ES and EN); the language switcher on the EN post goes to the ES post; no horizontal scroll at 320 px.
- [ ] **Step 3: Run** unit, `npm run test:dist`, and `npx playwright test tests/e2e/blog.spec.ts`. Expected: FAIL (no blog).
- [ ] **Step 4: Implement** per design §1–3, §6 (OG/RSS parts). `npm i -D @astrojs/mdx @astrojs/rss`.
- [ ] **Step 5: Run** the same commands, `npx astro check`, and the full e2e suite. Expected: PASS. Turn Task 4's `todo` blog-link assertion on.
- [ ] **Step 6: Commit** `feat: bilingual blog with posts, author line, sources, RSS`.

### Task 6: Blog structured data, sitemap dates, llms.txt (R4.1–4.5)

**Files:**
- Create: `tools/blog-dates.mjs`, `tests/unit/blogDates.test.ts`
- Modify: `src/lib/schema.ts` (`blogPosting`, `blog`), `src/pages/[locale]/blog/{index,[slug]}.astro`, `astro.config.mjs` (sitemap `serialize`), `src/lib/agent/catalog.ts` (`buildLlmsTxt(posts)`), `src/integrations/agentReady.ts`, `tests/unit/{schema,agentCatalog,blog-dist}.test.ts`

**Interfaces:**
- Consumes: `PostMeta`, `postPath` (Task 5).
- Produces: `readBlogDates(dir: string): Map<string, string>` (URL path → ISO `updatedDate`, including each blog index with its newest post); `readPostsMeta(dir: string): PostMeta[]` (front-matter parse, used by the integration); `blogPosting(p: PostMeta): object`; `blog(posts: PostMeta[], locale): object`.

- [ ] **Step 1: Write failing tests:**
  - unit: `blogPosting` has headline, description, `inLanguage`, both dates, author `Person` with `jobTitle`, publisher Organization, image, url, and one `citation` per source; `blog` lists posts; `readBlogDates` matches the collection's `updatedDate`s; `buildLlmsTxt(posts)` has a "Blog" heading per language linking each post's `index.md`.
  - built: posts carry `BlogPosting` and `BreadcrumbList`; blog indexes carry `Blog` and `BreadcrumbList`; the sitemap has `lastmod` on blog URLs only (every other `<url>` has none); `llms.txt` lists the post in both languages.
- [ ] **Step 2: Run** unit and `npm run test:dist`. Expected: FAIL.
- [ ] **Step 3: Implement** per design §6.
- [ ] **Step 4: Run** again. Expected: PASS.
- [ ] **Step 5: Commit** `feat: blog structured data, sitemap lastmod for posts, blog in llms.txt`.

### Task 7: Diagrams for the article (R3.1–3.5)

**Files:**
- Create: `src/lib/blog/stats.ts`, `src/components/blog/Figure.astro`, `src/components/blog/diagrams/{TrafficShare,JourneyCompare,AgentSignals}.astro`, `src/styles/blog-figure.css`
- Modify: both launch posts (place the three diagrams), `tests/unit/blogPosts.test.ts`, `tests/unit/blog-dist.test.ts`, `tests/e2e/blog.spec.ts`

**Interfaces:**
- Produces: `type Stat = { id: string; value: string; label: Record<Locale, string>; measures: Record<Locale, string>; sourceId: string }`; `trafficShare: { year: number; automated: Stat; human: Stat }[]` with the values in design §4.1. Diagram components take `locale` and render inside `Figure` (`caption`, `data` slot as `<dl>`).

- [ ] **Step 1: Write failing tests:**
  - unit: every `Stat.sourceId` exists in each launch post's `sources`; automated + human = 100 per year.
  - built: the post has three `<figure>`s, each with a `figcaption`; `TrafficShare`'s `<dl>` lists 49.6, 51 and 53 with links to `#source-…`; `JourneyCompare` and `AgentSignals` contain no digits in their SVG text; each SVG has `aria-hidden="true"`; the post's `index.md` contains every stat value and every source URL (Review focus 5).
  - e2e: at 320 px, figure labels ≥ 12 px and inside their boxes (ES and EN); both themes render (snapshot not required: check computed fill differs from background).
- [ ] **Step 2: Run** and confirm FAIL.
- [ ] **Step 3: Implement** per design §4.
- [ ] **Step 4: Run** unit, `npm run test:dist`, the blog e2e and the a11y spec. Expected: PASS.
- [ ] **Step 5: Commit** `feat: three sourced, accessible diagrams for the AEO article`.

### Task 8: Write the launch article, ES and EN (R2, R3.3, R3.6, R6)

**Files:**
- Modify: both launch `.mdx` files (body, `sources` with `checked` dates), `tests/unit/blog-dist.test.ts`

- [ ] **Step 1: Write failing built tests:** body word count 1,200–2,000 per language (Markdown copy, minus sources and author line); every source in front matter is linked at least once from the body; the body contains the opening scene's framing word ("Imagine" / "Imagina"); headings follow the outline in design §5 (8 H2s).
- [ ] **Step 2: Check sources.** For every source URL, `curl -sIL -o /dev/null -w "%{http_code}"` and expect 200. Re-read the figure on the source page; replace or drop any figure that does not match design §4.4 or whose URL fails. Record today's date as `checked`. If a newer edition supersedes a figure (for example a later Bad Bot Report), use it and update `stats.ts` and its tests.
- [ ] **Step 3: Write** the English article, then the Spanish one written natively for Latin American readers, following design §5 voice and §4.4 writer rules.
- [ ] **Step 4: Run** `npm run test:dist` (banned strings, prices, word counts, links) and the blog e2e. Expected: PASS. Read both Markdown copies end to end once as a reader would.
- [ ] **Step 5: Commit** `content: launch article on Answer Engine Optimization (ES, EN)`.

### Task 9: Honesty scans, full verification, publish build (R6, R7)

**Files:**
- Modify: `tests/unit/dist.test.ts` (banned strings and price wording over `blog/**`, `rss.xml`, `404.html`), `lighthouserc.json` (add `/es/blog/`, `/en/blog/`, `/en/blog/answer-engine-optimization/`)

- [ ] **Step 1: Write the failing scan extension;** confirm it runs over the new files (it should pass if Task 8 kept the rules; prove it can fail by planting a banned string in a fixture once, then removing it).
- [ ] **Step 2: Run everything:** `npm test` (node + dom), `npx astro check`, `npm run test:dist`, `npx playwright test`, `npm run lhci`. Expected: all green. If Lighthouse fails only on performance under machine load, compare with `main` as in round 5 and record the result.
- [ ] **Step 3: Publish build:** `rm -rf ./_astro ./es ./en ./.well-known ./llms.txt ./404.html && cp -r dist/. .`, then `git add -A _astro es en img index.html 404.html sitemap-0.xml sitemap-index.xml robots.txt .well-known llms.txt`. Never add `README.md` or `docs/audit.pdf`.
- [ ] **Step 4: Commit** `build: rebuild site with blog and SEO/AEO fixes`, push the branch, open a PR. Do not merge.
