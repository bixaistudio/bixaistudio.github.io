# Design: AEO blog, SEO/AEO fixes, mobile agent diagram

Implements `requirements.md` (approved 2026-12-12). Approach A, chosen by the owner: posts as Markdown files in Astro, diagrams as SVG/HTML components, no client JavaScript.

## Architecture

```
src/content/blog/{es,en}/<slug>.mdx      posts (MDX = Markdown + components, for diagrams)
src/content.config.ts                    collection "blog" with a zod schema
src/lib/blog/                            pure helpers: posts list, pairing, reading time, sources
src/lib/schema.ts                        JSON-LD builders (all pages)
src/components/blog/                     PostLayout parts, Figure, 3 diagrams, AuthorLine, SourceList
src/pages/[locale]/blog/index.astro      blog index
src/pages/[locale]/blog/[slug].astro     post page
src/pages/[locale]/blog/rss.xml.ts       RSS per language
src/pages/404.astro                      bilingual 404
src/components/AgentDiagram.astro        redesigned stacked layout (Requirement 8)
```

The round 5 integration (`src/integrations/agentReady.ts`) already writes a Markdown copy of every built `index.html`, so posts get one with no change. `llms.txt` gets a Blog section (§6).

Why MDX: plain Markdown cannot place a diagram component between paragraphs. MDX keeps the text as Markdown and lets a post write `<TrafficShare />`. `@astrojs/mdx` is a build-time dependency only; nothing ships to the browser. This meets Requirement 1.3: posts stay Markdown text with front matter.

New dependencies (build time only): `@astrojs/mdx`, `@astrojs/rss`.

## 1. Routes and i18n

- Add route key `blog` (`{ es: "blog", en: "blog" }`) so `localePath("blog", locale)` and the nav and footer work like the other pages. The blog index has its own page file (`src/pages/[locale]/blog/index.astro`), not a registry entry: it needs the collection. Astro gives the static `blog` segment priority over `[page]`, and `[locale]/[page].astro` only generates registered keys, so the two never collide.
- Posts are not route keys. Each post's front matter has `translationKey` (the same in ES and EN) and `slug`. `src/lib/blog/posts.ts` exports:
  - `postPath(post): string`, returning `/<locale>/blog/<slug>/`;
  - `alternatesFor(post, all): { locale, href }[]`, the post in each language that has a version;
  - `sortedPosts(all, locale)`, newest `pubDate` first.
- `SeoHead` and `LanguageSwitcher` get an optional `alternates` prop. When it is given (posts), it replaces the route-key alternates and the switcher's target. When a post has no version in the other language, the switcher points to that language's blog index.
- Nav and Footer: add "Blog" after "Use cases", in both languages.

## 2. Content collection

`src/content.config.ts`, collection `blog`, `glob` loader over `src/content/blog/**/*.mdx`. Schema:

| Field | Type | Rule |
|---|---|---|
| `title` | string | 20–70 chars |
| `description` | string | 110–160 chars (meta description, R5.6) |
| `summary` | string | shown on the index |
| `locale` | `"es" \| "en"` | must match the folder |
| `slug` | string | kebab-case, unique per locale |
| `translationKey` | string | pairs ES and EN |
| `pubDate`, `updatedDate` | date | `updatedDate >= pubDate` |
| `author` | string | must be a name in `about.team` (checked by a unit test) |
| `sources` | array of `{ id, publisher, title, year, url, checked }` | `checked` is the date the URL answered |

Reading time is the word count of the body divided by 200, rounded up (`readingMinutes(text)`).

## 3. Post page

Order: breadcrumb, H1, date line ("Published … · Updated … · N min read"), body, call-to-action box, author line, sources list.

- **Call to action** (R2.5): a box with a heading and two links, to the contact page and the AI-assessment page in the post's language. The text lives in `i18n` (`blog.cta`), not in the post, so every post ends the same way.
- **Author line** (R1.7): `AuthorLine.astro` looks up the author by name in `t(locale).about.team` and renders `Author: <name>, <role>, BixAI Studio` (`Autor: …` in Spanish). The same lookup feeds the JSON-LD `Person`, so the page, the JSON-LD and the About page cannot disagree.
- **Sources** (R3.3): `SourceList.astro` renders front matter `sources` as an ordered list with `id` anchors (`#source-imperva-2026`): publisher, title, year, a link and "checked <date>". The body cites with ordinary Markdown links to `#source-…`.
- Styles: a readable column (`max-width: 68ch`) and the site's type scale. Scoped CSS, no JavaScript.

## 4. Diagrams (Requirement 3)

All three use one wrapper, `Figure.astro`:

```
<figure>
  <svg aria-hidden="true">…</svg>     visual, labels are <text>
  <figcaption>caption</figcaption>
  <dl class="figure-data">…</dl>      text equivalent: each figure, what it measures, source link
</figure>
```

The SVG is hidden from assistive technology, and the visible caption plus the `<dl>` are its text equivalent. The round 5 Markdown converter drops `svg` but keeps `figcaption` and `dl`, so the Markdown copy carries the figures and sources (R3.5). Each diagram has a wide and a stacked layout, swapped with CSS at 40rem, the same technique as the home diagram, with labels at 12 px or more at 320 px.

Figures live in `src/lib/blog/stats.ts` as typed records `{ value, label, measures, sourceId }`. A unit test checks that every `sourceId` exists in the post's `sources`. Components read from there; no number is typed into an SVG by hand.

### 4.1 `TrafficShare`: people versus automated clients

A stacked bar per year, human and automated, from the Imperva/Thales Bad Bot Report:

| Year measured | Automated | Human | Source |
|---|---|---|---|
| 2023 | 49.6% | 50.4% | Imperva 2024 Bad Bot Report |
| 2024 | 51% | 49% | Imperva 2025 Bad Bot Report |
| 2025 | 53% | 47% | Thales/Imperva 2026 Bad Bot Report |

The caption says "automated traffic (bots of all kinds)", not "AI agents". The text notes two things: legitimate AI bots are a small share of that traffic (about 2% of sessions, per the 2026 report), and Cloudflare Radar measures a lower bot share, because its definitions differ. Stating the gap is part of the honesty rule, and it makes the story more credible.

### 4.2 `JourneyCompare`: the same purchase, two ways

Two lanes, no numbers (R3.4): a person (search, open ten tabs, compare, fill in a form, book) and an agent acting for that person (ask once, the agent reads sites and data, compares, books through a form or tool, reports back). The example is a hotel booking, matching the article's opening scene.

### 4.3 `AgentSignals`: what an agent reads before it recommends or acts

A hub diagram, no numbers. A business site in the middle, with five signals around it, each with a one-line meaning: clear facts in text; structured data (JSON-LD); a summary for machines (`llms.txt`, Markdown copies); permission (robots.txt, Content Signals); a way to act (forms, booking, WebMCP tools).

### 4.4 Supporting figures in the article text (not diagrams, still cited)

| Figure | Source |
|---|---|
| About half of US consumers use AI-powered search; 44% of them call it their primary source | McKinsey, "New front door to the internet", Oct 2025 (AI Discovery Survey, Aug 2025, n = 1,927) |
| Traffic to US retail sites from generative AI tools up 693% year on year in the 2025 holiday season; travel up 539% | Adobe Digital Insights, 2025 Holiday Shopping Recap, Jan 2026 |
| AI "user action" crawling (an assistant visiting a page for a person) grew more than 15 times during 2025 | Cloudflare Radar 2025 Year in Review |
| Gartner predicted traditional search volume would drop 25% by 2026 (stated as a prediction) | Gartner press release, 19 Feb 2024 |
| Agentic commerce could orchestrate up to $1 trillion of US retail revenue by 2030 (a projection) | McKinsey, "The agentic commerce opportunity", Oct 2025 |

Rules for the writer: describe each figure as its source does; write growth rates from a small base as such ("from a small base"); attribute predictions (R6.4). Bain's widely quoted zero-click figure is not used: its number collides with the banned-figures list, and the other sources make the point.

URLs are re-checked when the post is written (Task 6), and each `checked` date is recorded in front matter (R3.6). A source that no longer answers is replaced, or its figure is dropped.

## 5. Launch article

- **EN title:** "Your next customer may not be human: why Answer Engine Optimization matters now"
- **ES title:** "Tu próximo cliente quizá no sea humano: por qué importa la optimización para motores de respuesta (AEO)"
- **Slugs:** `en/blog/answer-engine-optimization/`, `es/blog/optimizacion-motores-de-respuesta/`; `translationKey: aeo-launch`.

Voice: first person plural for BixAI, second person to the reader, short paragraphs, one idea each, terms explained on first use. Each section opens with a one- or two-sentence direct answer (R2.4), then the story.

Outline (1,200–2,000 words per language):

1. **Opening scene.** "Imagine…": Laura asks her phone's assistant to find and book a quiet hotel for a weekend. It is framed as an illustration, not a real customer. The assistant reads three hotel sites and books the one whose facts it could read and trust. The other two never knew they lost a guest.
2. **The web has new visitors.** `TrafficShare`, plus the Cloudflare caveat.
3. **From searching to asking.** McKinsey, Adobe, Gartner (attributed), Cloudflare user-action growth.
4. **What AEO is, and how it differs from SEO.** A short definition first, then a two-column comparison: ranking a link versus being the answer or the chosen provider.
5. **The same trip, two ways.** `JourneyCompare`.
6. **What an agent needs from your business.** `AgentSignals`; each signal explained in plain words.
7. **Five first steps.** State the facts clearly in text; add structured data; publish a summary for machines; say what AI may do with your content; give agents a way to act.
8. **We did it on our own site.** What bixaistudio.github.io publishes for agents (round 5), described plainly, with no score claims.
9. **Call to action** (from i18n), author line, sources.

Spanish is written as Spanish, for Colombian and Latin American readers, not translated line by line (R2.1).

## 6. Search and agent visibility (Requirement 4)

`src/lib/schema.ts` builders, each returning a plain object for `SeoHead`'s `jsonLd`:

| Builder | Used on |
|---|---|
| `organization()` | home: name, url, logo, description (`meta.home.description`), email, `sameAs` LinkedIn, `areaServed` Colombia and Latin America, `knowsAbout` from services titles |
| `website(locale)` | home |
| `person(name, locale)` | post author: name, `jobTitle` (About page role), `worksFor` the Organization; no other claims |
| `faqPage(items)` | home, WhatsApp, assessment: from the same `faq.items` the Accordion renders |
| `breadcrumbs(trail)` | case details, ConversaIQ, blog index, posts |
| `collectionPage(cases)` | use-case index |
| `blogPosting(post, …)` | post: headline, description, `inLanguage`, dates, author `Person`, publisher Organization, image (default OG), url, `citation` (`CreativeWork` per source) |
| `blog(posts, locale)` | blog index |

- **Sitemap `lastmod` (R4.4, R5.4):** `@astrojs/sitemap`'s `serialize` sets `lastmod` only for URLs found in a date map built from post front matter by `tools/blog-dates.mjs`. That helper reads the `.mdx` files with a small front-matter parser, because the config cannot call `getCollection`. Blog index `lastmod` is the newest post's `updatedDate`. A unit test checks the helper against the collection data.
- **Open Graph (R4.6):** `SeoHead` gets `ogType` (`"article"` on posts) and `article` times (`article:published_time`, `article:modified_time`).
- **`llms.txt` (R4.5):** `buildLlmsTxt(posts)` adds a "Blog" list per language: title, link to the post's `index.md`, description. The integration reads posts with the same helper as the sitemap.
- **RSS (R1.6):** `@astrojs/rss`, one feed per language, items with title, description, link and `pubDate`. `<link rel="alternate" type="application/rss+xml">` on the blog index and posts.

## 7. SEO/AEO fixes to existing pages (Requirement 5)

- **G1:** `faqPage()` on the three FAQ pages; a built test compares JSON-LD questions and answers to the visible accordion text.
- **G2:** home JSON-LD becomes `[organization(), website(locale)]`.
- **G3:** breadcrumbs on case details and ConversaIQ; `collectionPage()` on the use-case index.
- **G4:** see §6. No build-date `lastmod` anywhere.
- **G5:** `src/pages/404.astro`: one page, both languages (GitHub Pages serves a single `/404.html`), Spanish first, then English, each with `lang`; links to home, services, blog and contact; `<meta name="robots" content="noindex">`; not in the sitemap, not in `llms.txt`, no Markdown copy.
- **G6:** rewrite the 12 out-of-range descriptions in `es.ts` and `en.ts`. A unit test checks every `meta.*.description` and post description is 110–160 characters.
- **G7:** `alternates()` and `SeoHead` compute `x-default` as `${site.url}/` for `home`, and the Spanish URL for every other key.

## 8. Home agent diagram (Requirement 8)

Screenshots (2026-12-12) show the narrow layout's wires squeezed into a few pixels beside the boxes, and the wide layout at about 10 px labels in the two-column hero (1024 px and up).

New **stacked layout**, viewBox 300 × 308:

```
        ┌──────── Planner ────────┐
                     │  (packet runs down a straight line)
   ┌ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ┐
   │  ┌──── Tool agent A ────┐       │   dashed group box: "runs in parallel"
   │  ┌──── Tool agent B ────┐       │   (shape only; the caption says it)
   │  ┌─── Data & memory ────┐       │
   └ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ┘
                     │
        ┌──────── Output ─────────┐
```

- Two straight vertical connectors on the centre line, each with one moving packet. No curves in a gutter, so nothing bunches or clips.
- Size: 12 + 40 + 24 + 156 + 24 + 40 + 12 = 308 units. At 390 px the SVG is 352 px wide (max-width 22rem), so it renders about 361 px tall (R8.3 ≤ 400) with labels at about 17.6 px. At 320 px it is 288 px wide, with labels at about 14.4 px (R8.2 ≥ 12).
- Breakpoints: the stacked layout shows below 40rem **and** from 64rem up (the hero's right column, about 480 px). The wide layout shows only from 40rem to 63.99rem, unchanged (R8.6). This removes the 10 px labels without redrawing the wide layout.
- Unchanged: one `role="img"` and `aria-label` per visible SVG; the hidden one is `display: none`; light and dark tokens; packets and pulse only under `prefers-reduced-motion: no-preference`; no JavaScript (R8.5).
- Spanish's longest label, "Agente de herramientas A", fits the 220-unit box at 15 units bold; the e2e test checks for overflow in both languages.

## 9. Honesty (Requirement 6)

- Banned-figures scan extended to `blog/**/index.html`, `index.md` and `rss.xml`.
- Price wording check (from round 5) applied to blog output.
- Writer rules in §4.4 and §5; the opening story is framed as imagined.

## Tests

| Test | Project | Checks |
|---|---|---|
| `tests/unit/blogPosts.test.ts` | node | sort order, pairing, `alternatesFor`, `postPath`, `readingMinutes`, author exists in team, stats `sourceId`s exist |
| `tests/unit/schema.test.ts` | node | each builder's shape; `faqPage` from items; `organization` facts only from i18n |
| `tests/unit/metaDescriptions.test.ts` | node | every description 110–160, both languages and posts |
| `tests/unit/blogDates.test.ts` | node | front-matter helper matches collection dates |
| `tests/unit/blog-dist.test.ts` | built | blog pages exist; JSON-LD types; sources list and anchors; author line text; CTA links; sitemap `lastmod` only on blog URLs; RSS valid with items; `llms.txt` lists posts; Markdown copy holds captions and figures; 404 noindex; FAQ JSON-LD equals visible text; home `x-default` is `/` |
| `tests/unit/dist.test.ts` | built | banned figures and internal links cover blog, RSS and 404 |
| `tests/e2e/blog.spec.ts` | e2e | axe on blog index, post and 404; language switcher pairs the post; no horizontal scroll at 320 px |
| `tests/e2e/agentDiagram.spec.ts` | e2e | at 320, 390, 768, 1280: one visible SVG, labels ≥ 12 px, no label overflow (ES and EN), height ≤ 400 at 390, no horizontal scroll |
| Lighthouse CI | lhci | add `/es/blog/`, `/en/blog/` and the EN post to the URL list |

## Left to the builder

Exact CSS, the diagrams' visual details within the rules above, and the article's wording within §5. The Spanish copy should read naturally for Latin American readers.
