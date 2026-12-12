# Requirements: blog on Answer Engine Optimization, plus SEO/AEO fixes

## Introduction

BixAI Studio sells AI services to companies in Colombia and Latin America. More and more buyers ask an AI assistant, or let an agent act for them, instead of searching and clicking. A business that answer engines and agents cannot read, quote or act on is losing customers it never sees.

This feature adds two things:

1. **A blog.** It opens with one launch article that explains, as a story told by a person, what Answer Engine Optimization (AEO) is and why it matters now. Its diagrams show agents taking over tasks people used to do on the web: researching, shopping, booking. Every figure in a diagram cites a real source. The article ends by inviting the reader to have BixAI make their business visible to agents.
2. **SEO and AEO fixes** to the existing site, from an audit of the built pages on 2026-12-12.

### Audit of the current site (2026-12-12)

Working: one H1 per page; correct `lang`; canonical and hreflang on every page; Open Graph and Twitter tags; JSON-LD on most pages; sitemap; robots.txt with Content Signals; Markdown copies, `llms.txt`, ARD and skills from round 5; no images without `alt`.

Gaps, in order of value:

| # | Gap | Where |
|---|---|---|
| G1 | FAQ sections have no `FAQPage` JSON-LD | home, WhatsApp assistant, AI assessment (ES and EN) |
| G2 | Organization JSON-LD has only name, logo and LinkedIn; no `WebSite` entity; no `Person` entity for an author | home |
| G3 | No `BreadcrumbList` on nested pages; the use-case index has no JSON-LD | use cases, ConversaIQ |
| G4 | Sitemap has no `lastmod` | sitemap |
| G5 | No custom 404 page; visitors and bots get the GitHub default | site |
| G6 | Meta descriptions outside 110–160 characters (65 to 174 today) | 12 pages |
| G7 | Root `/` redirects by script and is canonical to itself, but every page's `x-default` points to `/es/` | root, home |

Owner decisions (2026-12-12): build with approach A (Markdown posts in Astro, diagrams drawn as SVG/HTML components); every statistic in a diagram cites a real source; stay on GitHub Pages.

Calls made by Claude, open to correction: every post in Spanish and English, Spanish the default; every post is by Eduardo Toledo (owner decision, 2026-12-12), with his title as listed on the About page; the call to action links to the existing contact and AI-assessment pages (no new priced service).

## Out of scope

- More than one article at launch. The blog is built for more, but this feature ships one.
- A per-post social image; posts use the default Open Graph image.
- Comments, newsletter sign-up, analytics, search, tags or categories pages.
- Any change to hosting or domain.
- Rewriting the copy of existing pages beyond what G6 needs.

## Requirements

### Requirement 1: Blog section

**User story:** As a business owner, I want a blog in my language with articles I can find, so that I can learn how AI changes the way customers find and buy from me.

Acceptance criteria:
1. THE SYSTEM SHALL serve a blog index at `/es/blog/` and `/en/blog/`, listing every published post in that language, newest first, with title, date, summary and reading time.
2. THE SYSTEM SHALL serve each post at `/es/blog/<slug-es>/` and `/en/blog/<slug-en>/`. The two versions of a post SHALL link to each other through hreflang tags and the language switcher.
3. Posts SHALL be written as Markdown files, one per language, with front matter for title, description, slug, publication date, update date, author and summary.
4. THE SYSTEM SHALL add a "Blog" link to the main navigation and the footer, in both languages.
5. Blog pages SHALL use the site's layout, theme (light and dark) and typography, and add no client-side JavaScript.
6. THE SYSTEM SHALL serve an RSS feed per language at `/es/blog/rss.xml` and `/en/blog/rss.xml`, linked from the blog pages' head.
7. At the end of each post, THE SYSTEM SHALL show an author line with the name and job title at BixAI Studio, taken from the About page team list so the two never disagree. For Eduardo Toledo:
   - English: "Author: Eduardo Toledo, Chief AI Officer (CAIO) · AI Strategy & Governance, BixAI Studio"
   - Spanish: "Autor: Eduardo Toledo, Chief AI Officer (CAIO) · Estrategia y Gobierno de IA, BixAI Studio"

### Requirement 2: Launch article

**User story:** As a business owner, I want an article that tells me, in plain words and with a story, why answer engines and agents matter to my business, so that I understand the change and what to do about it.

Acceptance criteria:
1. THE SYSTEM SHALL publish one article on AEO in Spanish and English. The two versions say the same thing; each reads as if written in that language, not translated word by word.
2. The article SHALL be written in a human, story-telling voice: it opens with a concrete scene, uses short paragraphs and plain words, and explains any term the first time it appears.
3. The article SHALL cover: how people's search habits are moving to AI answers and agents; what AEO is and how it differs from SEO; what an agent needs from a business to recommend, buy or book (readable content, structured data, clear facts, a way to act); and first steps a business can take.
4. The article SHALL answer its main questions near the top of each section in one or two sentences, so an answer engine can quote them.
5. The article SHALL end with a call to action that links to the contact page and the AI-assessment page in the same language.
6. The article SHALL be 1,200 to 2,000 words per language.

### Requirement 3: Diagrams

**User story:** As a reader, I want diagrams that show how agents are taking over tasks on the web, so that I see the change at a glance.

Acceptance criteria:
1. The launch article SHALL include at least three diagrams:
   - the share of web traffic made by people versus automated clients, and how it is growing;
   - the same customer journey (research, compare, buy or book) done by a person and by an agent on their behalf;
   - what an agent reads on a business's site before it recommends or acts (the signals from Requirement 2.3).
2. Each diagram SHALL be an SVG or HTML component whose labels are real text, readable in light and dark themes and at 320 px width.
3. Every figure in a diagram SHALL cite a real, publicly accessible source (publisher, title, year, URL), shown next to the diagram and repeated in the article's source list. A figure SHALL be described as what the source measured: "automated traffic" is not the same as "AI agents".
4. WHEN a diagram has no measured figure (a flow or a concept), it SHALL show no numbers.
5. Each diagram SHALL have a text equivalent (caption, plus the figures and their sources as text) that appears in the HTML, in the page's Markdown copy and to screen readers.
6. Every source URL SHALL be checked as reachable when the article is written, and the check date recorded with the source.

### Requirement 4: Blog is visible to search engines and agents

**User story:** As an answer engine or an agent, I want each article fully described in standard formats, so that I can find, trust and quote it.

Acceptance criteria:
1. Each post page SHALL carry `BlogPosting` JSON-LD with headline, description, `inLanguage`, `datePublished`, `dateModified`, author (`Person` with name and job title), publisher (the Organization), image, URL, and `citation` entries for its sources.
2. The blog index SHALL carry `Blog` JSON-LD listing its posts.
3. Each post and blog index SHALL carry a `BreadcrumbList`.
4. Posts and blog indexes SHALL appear in the sitemap, with `lastmod` equal to the post's update date.
5. Posts SHALL appear in `llms.txt` and SHALL get a Markdown copy like every other page.
6. Each post SHALL have one H1, a canonical URL, hreflang alternates, and Open Graph type `article` with published and modified times.

### Requirement 5: SEO and AEO fixes to the existing site

**User story:** As the site owner, I want the existing pages to give search engines and answer engines complete, consistent facts, so that they describe BixAI correctly.

Acceptance criteria:
1. (G1) Each page with an FAQ section SHALL carry `FAQPage` JSON-LD whose questions and answers match the visible FAQ text exactly.
2. (G2) The home page SHALL carry a `WebSite` entity and an Organization with description, email, LinkedIn, logo, service area (Colombia and Latin America, as the site states) and a `knowsAbout` list taken from the services page. The `Person` for Eduardo Toledo SHALL use only facts shown on the About page.
3. (G3) Nested pages (use-case details, ConversaIQ) SHALL carry a `BreadcrumbList`; the use-case index SHALL carry `CollectionPage` JSON-LD listing the cases.
4. (G4) THE SYSTEM SHALL add `lastmod` only where a real date exists (blog posts and indexes). Pages without a known change date SHALL get no `lastmod`, rather than a misleading build date.
5. (G5) THE SYSTEM SHALL serve a custom `/404.html` in both languages with links to home, services, blog and contact, marked `noindex`.
6. (G6) Every page's meta description SHALL be 110 to 160 characters, in both languages.
7. (G7) The home page's `x-default` alternate SHALL point to `/`, the root language chooser, matching the root's own canonical. Other pages keep `x-default` on the Spanish version.

### Requirement 6: Honesty rules apply to the blog

**User story:** As the site owner, I want the blog to make no claim I could not defend, so that it builds trust with readers and with the AI systems that quote it.

Acceptance criteria:
1. The blog SHALL contain no prices or price ranges, no guarantees and no client results beyond what the use-case pages already state.
2. Any example or figure without a source SHALL be labelled illustrative.
3. The banned-figures test SHALL cover blog pages, their Markdown copies and RSS feeds.
4. Claims about the future SHALL be attributed to their source (for example, "Gartner predicts…"), not stated as fact.

### Requirement 7: No regression

**User story:** As a visitor, I want the rest of the site to keep working and loading fast.

Acceptance criteria:
1. Accessibility checks (axe) SHALL pass on the blog index, the post and the 404 page, as on every other page.
2. Lighthouse budgets SHALL stay green and SHALL cover the blog index and the post.
3. All existing unit, built-site and end-to-end tests SHALL pass, and the internal-links test SHALL cover the new pages.

### Requirement 8: Home agent diagram readable on phones

**User story:** As a visitor on a phone, I want the home page diagram (Planner, Tool agent A and B, Data & memory, Output) to read clearly, so that I understand at a glance how an agent system works.

Findings (screenshots of https://bixaistudio.github.io/en/ at 320–1024 px, 2026-12-12):
- 320–640 px (narrow layout): the connecting lines run in a gutter of a few pixels beside the boxes. On the left they bunch together and the moving dots are clipped at the diagram's edge; on the right three lines overlap into Output. The flow Planner → three parallel steps → Output is hard to follow. The diagram is about 460 px tall at 390 px width.
- 1024 px and wider (two-column hero): the wide layout shrinks to about 480 px, so labels render at about 10 px.

Acceptance criteria:
1. WHEN the screen is 320 to 640 px wide, THE SYSTEM SHALL show a layout where the flow Planner → the three parallel steps → Output is clear: lines do not overlap or bunch, nothing is clipped at the diagram's edge, and the parallel steps read as one group.
2. At every width from 320 px up, diagram labels SHALL render at 12 px or larger, and no label SHALL be cut off or overflow its box, in Spanish and English.
3. At 390 px width, the diagram SHALL be no taller than 400 px, so the hero's call to action is not pushed far down.
4. The diagram SHALL cause no horizontal scrolling at any width.
5. The diagram SHALL keep its current behaviour otherwise: one accessible name (its caption), light and dark themes, animation only when the visitor allows motion, and no client-side JavaScript.
6. The desktop layout between 641 and 1023 px SHALL look as it does today.
7. An end-to-end test SHALL check criteria 2 to 4 at 320, 390, 768 and 1280 px.

## Success measure

The launch article is live in both languages. Google's Rich Results Test and the Schema.org validator report no errors on the post, the FAQ pages and the home page. The article and its sources show up in `llms.txt` and its Markdown copy. The isitagentready.com score does not drop. The home diagram reads clearly on a phone.
