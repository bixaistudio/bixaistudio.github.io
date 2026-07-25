<!-- filename: README.md -->
# BixAI Studio — Corporate Website

Static, bilingual (ES/EN) corporate site for BixAI Studio, an AI/agentic
consultancy for SMBs. Plain HTML/CSS/JS — no build step, no framework, no
Jekyll.

## Local development

From the project root:

```bash
python -m http.server 8000
```

Then open `http://localhost:8000/`.

## Structure

- `/es/`, `/en/` — the two language versions, five pages each (Home,
  Services, Use Cases, About, Contact).
- `assets/css/style.css` — shared design system.
- `assets/js/main.js` — mobile nav toggle + mailto contact form handler.
- `assets/img/` — logo and generated favicons.
- `tools/check_links.py` — static link checker (`python tools/check_links.py`).
- `tools/generate_favicon.py` — regenerates favicons from `docs/logo_bixaistudio.jpg`
  if the logo changes.

## Deployment (GitHub Pages)

1. Push this repository to GitHub as `bixaistudio/bixaistudio.github.io`
   (the repo name must match exactly for a GitHub Pages *user site*).
2. In the repo's Settings → Pages, set Source to "Deploy from a branch",
   branch `main`, folder `/ (root)`.
3. The site will be live at `https://bixaistudio.github.io/` within a few
   minutes.

## Before going live — placeholders to replace

- Contact email `hola@bixaistudio.com` (used in both contact forms and the
  direct-contact links) — search for it across `es/` and `en/`.
- Team member names/roles/photos in `es/nosotros.html` and `en/about.html`
  (marked with an HTML comment).
- LinkedIn URL in every page's footer (`https://www.linkedin.com/company/bixaistudio`).
- Confirm you have permission to publicly name Maver, Conatec Colombia, and
  Passport Technology as clients in `es/casos-de-uso.html` / `en/use-cases.html`
  before launch.
