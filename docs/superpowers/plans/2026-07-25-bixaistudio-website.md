# BixAI Studio Website Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build and verify the full BixAI Studio bilingual corporate website as static HTML/CSS/JS, ready to deploy on GitHub Pages.

**Architecture:** A dependency-free static site (no build step, no framework, no Jekyll). One shared stylesheet and one shared JS file power ten duplicated HTML pages (five per language, under `/es/` and `/en/`), each with the nav/footer/content written directly into the file. A root `index.html` redirects visitors to their language based on `navigator.language`.

**Tech Stack:** Plain HTML5, CSS (custom properties, flexbox/grid), vanilla JS (no dependencies). Python 3 + Pillow for a one-off favicon-generation script. Python 3 (stdlib only) for a static link-checker used as the project's automated test.

## Global Constraints

- No Jekyll, no build tooling, no JS/CSS framework — plain HTML/CSS/JS only (per user request).
- Deploys as a GitHub Pages **user site**: repo must be named exactly `bixaistudio.github.io`, site served from the root of the default branch.
- Bilingual via **duplicated pages** under `/es/` and `/en/`, not a JS text-swap (per approved spec).
- Contact form submits via `mailto:` only — no backend, no third-party form service.
- Visual identity is "Deep Space Gradient" (validated with the user): background `#07060d` / `#0b0a15`, accent gradient `#b3a6f7` → `#7fe0d6`, text `#e8e8f2` / `#9a9db5` / `#6e7290`, eyebrow/cyan accent `#9be8de`, headings in Space Grotesk, body in Inter.
- Casos de uso / Use Cases must feature the three real named clients — Maver, Conatec Colombia (ASIST), Passport Technology — not generic placeholder industries.
- All other copy (team members, exact contact email) is clearly marked placeholder text via HTML comments, per the approved spec.
- Full spec: `docs/superpowers/specs/2026-07-25-bixaistudio-website-design.md`.

---

## File Structure

```
.nojekyll                          # tells GitHub Pages to skip Jekyll processing entirely
index.html                         # root: redirects to /es/ or /en/ by browser language
tools/
  generate_favicon.py              # one-off: crops the "BK" mark from the logo into favicon sizes
  check_links.py                   # static link checker, run as the project's automated test
assets/
  css/style.css                    # shared design system (Task 3)
  js/main.js                       # shared nav toggle + contact form handler (Task 4)
  img/logo.jpg                     # copied from docs/logo_bixaistudio.jpg (Task 2)
  img/favicon-32.png               # generated (Task 2)
  img/favicon-192.png              # generated (Task 2)
  img/apple-touch-icon.png         # generated (Task 2)
es/
  index.html                       # Task 5
  servicios.html                   # Task 6
  casos-de-uso.html                # Task 7
  nosotros.html                    # Task 8
  contacto.html                    # Task 9
en/
  index.html                       # Task 5
  services.html                    # Task 6
  use-cases.html                   # Task 7
  about.html                       # Task 8
  contact.html                     # Task 9
README.md                          # Task 10
```

---

### Task 1: Project scaffolding, root language redirect, link checker

**Files:**
- Create: `.nojekyll`
- Create: `index.html`
- Create: `tools/check_links.py`

**Interfaces:**
- Produces: `index.html` root redirect (no dependencies); `tools/check_links.py`, a standalone script run via `python tools/check_links.py` that later tasks use for verification (exit code `0` and "no broken local links" on success, exit code `1` and a list of broken links on failure).

- [ ] **Step 1: Create `.nojekyll`**

Empty file — its mere presence tells GitHub Pages not to run Jekyll on the repo.

```bash
touch .nojekyll
```

- [ ] **Step 2: Write the root redirect page**

```html
<!-- filename: index.html -->
<!doctype html>
<html lang="es">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>BixAI Studio</title>
  <meta http-equiv="refresh" content="0; url=es/index.html">
  <script>
    (function () {
      var lang = (navigator.language || navigator.userLanguage || "es").toLowerCase();
      var target = lang.indexOf("en") === 0 ? "en/index.html" : "es/index.html";
      window.location.replace(target);
    })();
  </script>
</head>
<body>
  <p>Redirigiendo… / Redirecting… <a href="es/index.html">Español</a> · <a href="en/index.html">English</a></p>
</body>
</html>
```

- [ ] **Step 3: Write the static link checker**

```python
#!/usr/bin/env python3
# filename: tools/check_links.py
"""Static link checker for the BixAI Studio site.

Scans every .html file in the project (except .git/.superpowers/docs) for
local href="..." and src="..." links (skips http(s):, mailto:, and #
anchors) and verifies the target file exists on disk relative to the
linking file. Exits 1 and prints every broken link if any are found.
"""
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SKIP_DIRS = {".git", ".superpowers", "docs"}
LINK_RE = re.compile(r'(?:href|src)="([^"]+)"')


def local_links(html_path: Path):
    text = html_path.read_text(encoding="utf-8")
    for match in LINK_RE.finditer(text):
        target = match.group(1)
        if target.startswith(("http://", "https://", "mailto:", "#")):
            continue
        yield target


def main():
    broken = []
    html_files = [
        p for p in ROOT.rglob("*.html")
        if not any(part in SKIP_DIRS for part in p.parts)
    ]
    for html_file in html_files:
        for target in local_links(html_file):
            target_path = (html_file.parent / target.split("?")[0].split("#")[0]).resolve()
            if not target_path.exists():
                broken.append(f"{html_file.relative_to(ROOT)} -> {target}")
    if broken:
        print(f"Found {len(broken)} broken link(s):")
        for item in broken:
            print(f"  {item}")
        sys.exit(1)
    print(f"Checked {len(html_files)} HTML file(s) — no broken local links.")


if __name__ == "__main__":
    main()
```

- [ ] **Step 4: Verify the checker runs and correctly flags the not-yet-built pages**

Run: `python tools/check_links.py`
Expected: exit code `1`, reporting exactly two broken links — `index.html -> es/index.html` and `index.html -> en/index.html`. This is correct, expected behavior at this stage: `index.html` legitimately links forward to the ES/EN home pages, which don't exist until Task 5. The checker is meant to catch exactly this kind of gap; it will report zero broken links once Task 10 runs it against the complete site.

- [ ] **Step 5: Commit**

```bash
git add .nojekyll index.html tools/check_links.py
git commit -m "Add project scaffolding, root language redirect, and link checker"
```

---

### Task 2: Brand assets — logo copy and favicon generation

**Files:**
- Create: `assets/img/logo.jpg` (copy of `docs/logo_bixaistudio.jpg`)
- Create: `tools/generate_favicon.py`
- Create (generated by the script): `assets/img/favicon-32.png`, `assets/img/favicon-192.png`, `assets/img/apple-touch-icon.png`

**Interfaces:**
- Consumes: `docs/logo_bixaistudio.jpg` (source image, 1254×1254px; the "BK" gradient mark's bounding box was measured at approximately `(279,267)`–`(975,751)`).
- Produces: `assets/img/logo.jpg`, `assets/img/favicon-32.png`, `assets/img/favicon-192.png`, `assets/img/apple-touch-icon.png` — referenced by every page's `<head>` in Tasks 5–9.

- [ ] **Step 1: Copy the logo into assets**

```bash
mkdir -p assets/img
cp "docs/logo_bixaistudio.jpg" "assets/img/logo.jpg"
```

- [ ] **Step 2: Write the favicon generator script**

The mark's bounding box was measured directly from the source image (pixels brighter than RGB 60 in the upper 60% of the frame): `left=279, top=267, right=975, bottom=751`. The crop box below squares that region around its center with padding so the whole mark fits with a small margin.

```python
#!/usr/bin/env python3
# filename: tools/generate_favicon.py
"""Generate favicon assets by cropping the "BK" mark out of the logo.

Run once (or whenever docs/logo_bixaistudio.jpg changes):
    python tools/generate_favicon.py
"""
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "docs" / "logo_bixaistudio.jpg"
OUT_DIR = ROOT / "assets" / "img"

# Measured bounding box of the mark in the 1254x1254 source image.
CROP_BOX = (227, 109, 1027, 909)  # left, top, right, bottom — square, padded


def main():
    img = Image.open(SRC).convert("RGB")
    mark = img.crop(CROP_BOX)
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    mark.resize((32, 32), Image.LANCZOS).save(OUT_DIR / "favicon-32.png")
    mark.resize((192, 192), Image.LANCZOS).save(OUT_DIR / "favicon-192.png")
    mark.resize((180, 180), Image.LANCZOS).save(OUT_DIR / "apple-touch-icon.png")
    print(f"Favicons written to {OUT_DIR}")


if __name__ == "__main__":
    main()
```

- [ ] **Step 3: Run the generator and verify output**

Run: `python tools/generate_favicon.py`
Expected: `Favicons written to .../assets/img`, and the following files exist: `assets/img/favicon-32.png`, `assets/img/favicon-192.png`, `assets/img/apple-touch-icon.png`.

Open `assets/img/favicon-192.png` and confirm visually it shows the purple/cyan "BK" mark centered, without the wordmark or AWS lockup cut into the frame.

- [ ] **Step 4: Commit**

```bash
git add assets/img/logo.jpg assets/img/favicon-32.png assets/img/favicon-192.png assets/img/apple-touch-icon.png tools/generate_favicon.py
git commit -m "Add logo and generated favicon assets"
```

---

### Task 3: Design system stylesheet

**Files:**
- Create: `assets/css/style.css`

**Interfaces:**
- Produces (consumed by every page task, 5–9): CSS custom properties `--bg`, `--bg-alt`, `--panel`, `--border`, `--text`, `--text-muted`, `--text-dim`, `--accent-purple`, `--accent-cyan`, `--accent-cyan-soft`, `--gradient`, `--radius`, `--radius-pill`, `--max-width`, `--font-heading`, `--font-body`; classes `.container`, `.nav`, `.nav__inner`, `.nav__logo`, `.nav__menu`, `.nav__lang`, `.nav__toggle`, `.btn`, `.btn--primary`, `.btn--outline`, `.hero`, `.hero__bg`, `.eyebrow`, `.hero__subhead`, `.hero__actions`, `.trust`, `.trust__label`, `.trust__value`, `.section`, `.section--alt`, `.section__header`, `.grid`, `.card`, `.card__icon`, `.card__link`, `.case-card`, `.case-card__tag`, `.case-card__link`, `.cta-band`, `.footer`, `.footer__inner`, `.footer__links`, `.contact-layout`, `.form-field`, `.contact-direct`, `.team-card`, `.team-card__avatar`; the JS hook class `.is-open` (toggled by Task 4, styled here).

- [ ] **Step 1: Write the stylesheet**

```css
/* filename: assets/css/style.css */

:root {
  --bg: #07060d;
  --bg-alt: #0b0a15;
  --panel: #100e1c;
  --border: #211f36;
  --text: #e8e8f2;
  --text-muted: #9a9db5;
  --text-dim: #6e7290;
  --accent-purple: #b3a6f7;
  --accent-cyan: #7fe0d6;
  --accent-cyan-soft: #9be8de;
  --gradient: linear-gradient(90deg, var(--accent-purple), var(--accent-cyan));
  --radius: 12px;
  --radius-pill: 999px;
  --max-width: 1120px;
  --font-heading: "Space Grotesk", system-ui, sans-serif;
  --font-body: "Inter", system-ui, sans-serif;
}

* { box-sizing: border-box; }
html { scroll-behavior: smooth; }
body {
  margin: 0;
  background: var(--bg);
  color: var(--text);
  font-family: var(--font-body);
  line-height: 1.6;
  -webkit-font-smoothing: antialiased;
}
img { max-width: 100%; display: block; }
a { color: inherit; text-decoration: none; }
h1, h2, h3 { font-family: var(--font-heading); line-height: 1.15; margin: 0; }
p { margin: 0; }
.container { max-width: var(--max-width); margin: 0 auto; padding: 0 24px; }

/* Nav */
.nav {
  border-bottom: 1px solid var(--border);
  position: sticky;
  top: 0;
  background: rgba(7, 6, 13, 0.85);
  backdrop-filter: blur(8px);
  z-index: 50;
}
.nav__inner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 14px 24px;
  max-width: var(--max-width);
  margin: 0 auto;
  position: relative;
}
.nav__logo { display: flex; align-items: center; gap: 10px; font-weight: 700; font-size: 14px; letter-spacing: 0.02em; }
.nav__logo img { width: 32px; height: 32px; border-radius: 8px; }
.nav__menu { display: flex; align-items: center; gap: 24px; font-size: 13px; color: var(--text-muted); }
.nav__menu a:hover { color: var(--text); }
.nav__lang { color: var(--accent-cyan-soft) !important; font-weight: 600; }
.nav__toggle { display: none; flex-direction: column; gap: 4px; background: none; border: none; cursor: pointer; padding: 6px; }
.nav__toggle span { width: 20px; height: 2px; background: var(--text); display: block; }

/* Buttons */
.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 12px 24px;
  border-radius: var(--radius-pill);
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  border: 1px solid transparent;
}
.btn--primary { background: var(--gradient); color: #0a0a12; }
.btn--primary:hover { opacity: 0.9; }
.btn--outline { border-color: var(--border); color: var(--text); }
.btn--outline:hover { border-color: var(--accent-cyan); }

/* Hero */
.hero { padding: 96px 0 64px; text-align: center; position: relative; overflow: hidden; }
.hero__bg { position: absolute; inset: 0; width: 100%; height: 100%; z-index: -1; }
.eyebrow { font-size: 12px; letter-spacing: 0.12em; color: var(--accent-cyan-soft); font-weight: 600; margin-bottom: 16px; text-transform: uppercase; }
.hero h1 { font-size: 44px; max-width: 720px; margin: 0 auto; background: var(--gradient); -webkit-background-clip: text; background-clip: text; color: transparent; }
.hero__subhead { margin: 20px auto 0; max-width: 560px; color: var(--text-muted); font-size: 17px; }
.hero__actions { margin-top: 32px; display: flex; gap: 14px; justify-content: center; flex-wrap: wrap; }

/* Trust strip */
.trust { border-top: 1px solid var(--border); border-bottom: 1px solid var(--border); padding: 20px 0; text-align: center; }
.trust__label { font-size: 11px; letter-spacing: 0.1em; color: var(--text-dim); text-transform: uppercase; }
.trust__value { margin-top: 8px; font-size: 14px; color: var(--text-muted); }

/* Sections */
.section { padding: 72px 0; }
.section--alt { background: var(--bg-alt); }
.section__header { text-align: center; max-width: 640px; margin: 0 auto 40px; }
.section__header h2 { font-size: 30px; margin-top: 8px; }

/* Cards grid */
.grid { display: grid; gap: 20px; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); }
.card { background: var(--panel); border: 1px solid var(--border); border-radius: var(--radius); padding: 24px; }
.card__icon { width: 32px; height: 32px; border-radius: 8px; background: var(--gradient); margin-bottom: 16px; }
.card h3 { font-size: 17px; margin-bottom: 8px; }
.card p { color: var(--text-muted); font-size: 14px; }
.card__link { display: inline-block; margin-top: 16px; font-size: 13px; color: var(--accent-cyan-soft); font-weight: 600; }

/* Case study cards */
.case-card {
  background: var(--panel);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  padding: 28px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.case-card__tag { font-size: 11px; letter-spacing: 0.06em; text-transform: uppercase; color: var(--accent-cyan-soft); }
.case-card h3 { font-size: 19px; }
.case-card p { color: var(--text-muted); font-size: 14px; }
.case-card__link { color: var(--accent-cyan-soft); font-size: 13px; font-weight: 600; }

/* CTA band */
.cta-band { text-align: center; padding: 72px 0; }
.cta-band h2 { font-size: 28px; }
.cta-band p { color: var(--text-muted); margin-top: 10px; }
.cta-band .btn { margin-top: 24px; }

/* Footer */
.footer { border-top: 1px solid var(--border); padding: 28px 0; }
.footer__inner { display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 12px; font-size: 13px; color: var(--text-dim); }
.footer__links { display: flex; gap: 18px; flex-wrap: wrap; }
.footer__links a:hover { color: var(--text-muted); }

/* Contact */
.contact-layout { display: grid; gap: 40px; grid-template-columns: 1fr 1fr; align-items: start; }
.form-field { margin-bottom: 18px; display: flex; flex-direction: column; gap: 6px; }
.form-field label { font-size: 13px; color: var(--text-muted); }
.form-field input,
.form-field textarea {
  background: var(--panel);
  border: 1px solid var(--border);
  border-radius: 8px;
  padding: 12px 14px;
  color: var(--text);
  font-family: var(--font-body);
  font-size: 14px;
}
.form-field textarea { resize: vertical; min-height: 120px; }
.form-field input:focus,
.form-field textarea:focus { outline: none; border-color: var(--accent-cyan); }
.contact-direct { background: var(--panel); border: 1px solid var(--border); border-radius: var(--radius); padding: 24px; }
.contact-direct a { color: var(--accent-cyan-soft); font-weight: 600; }

/* Team */
.team-card { text-align: center; }
.team-card__avatar {
  width: 64px;
  height: 64px;
  border-radius: 50%;
  background: var(--gradient);
  margin: 0 auto 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 700;
  color: #0a0a12;
}

@media (max-width: 860px) {
  .contact-layout { grid-template-columns: 1fr; }
}

@media (max-width: 720px) {
  .nav__toggle { display: flex; }
  .nav__menu {
    position: absolute;
    top: 100%;
    left: 0;
    right: 0;
    background: var(--bg);
    border-bottom: 1px solid var(--border);
    flex-direction: column;
    align-items: flex-start;
    padding: 16px 24px;
    gap: 16px;
    display: none;
  }
  .nav__menu.is-open { display: flex; }
  .hero h1 { font-size: 32px; }
}
```

- [ ] **Step 2: Verify it's valid CSS with no stray braces**

Run: `python -c "s = open('assets/css/style.css', encoding='utf-8').read(); assert s.count('{') == s.count('}'); print('OK', s.count('{'), 'rule blocks')"`
Expected: `OK <N> rule blocks` (no `AssertionError`).

- [ ] **Step 3: Commit**

```bash
git add assets/css/style.css
git commit -m "Add shared design system stylesheet"
```

---

### Task 4: Shared JS — nav toggle and contact form handler

**Files:**
- Create: `assets/js/main.js`

**Interfaces:**
- Consumes: CSS class `.is-open` (Task 3, styled to show `.nav__menu` on mobile).
- Produces (consumed by every page task, 5–9): `initNavToggle()` wires click-to-toggle on `#navToggle` / `#navMenu`; `initContactForm()` wires any `form[data-contact-form]` to build and navigate to a `mailto:` link on submit, reading `data-contact-email`, `data-label-name`, `data-label-company`, `data-label-email`, `data-label-message` attributes off the form element and `name`/`company`/`email`/`message` from the form's named fields. Both are called on `DOMContentLoaded`. Every page includes this file via `<script src="../assets/js/main.js" defer></script>`.

- [ ] **Step 1: Write the shared JS**

```javascript
// filename: assets/js/main.js

function initNavToggle() {
  const toggle = document.getElementById("navToggle");
  const menu = document.getElementById("navMenu");
  if (!toggle || !menu) return;
  toggle.addEventListener("click", () => {
    const isOpen = menu.classList.toggle("is-open");
    toggle.setAttribute("aria-expanded", String(isOpen));
  });
}

function initContactForm() {
  const form = document.querySelector("[data-contact-form]");
  if (!form) return;
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const to = form.dataset.contactEmail || "hola@bixaistudio.com";
    const labelName = form.dataset.labelName || "Name";
    const labelCompany = form.dataset.labelCompany || "Company";
    const labelEmail = form.dataset.labelEmail || "Email";
    const labelMessage = form.dataset.labelMessage || "Message";
    const name = form.elements.name.value.trim();
    const company = form.elements.company.value.trim();
    const email = form.elements.email.value.trim();
    const message = form.elements.message.value.trim();
    const subject = encodeURIComponent(`BixAI Studio — ${name || labelName}`);
    const bodyLines = [
      `${labelName}: ${name}`,
      `${labelCompany}: ${company}`,
      `${labelEmail}: ${email}`,
      "",
      `${labelMessage}:`,
      message,
    ];
    const body = encodeURIComponent(bodyLines.join("\n"));
    window.location.href = `mailto:${to}?subject=${subject}&body=${body}`;
  });
}

document.addEventListener("DOMContentLoaded", () => {
  initNavToggle();
  initContactForm();
});
```

- [ ] **Step 2: Verify it's syntactically valid**

Run: `node --check assets/js/main.js` (or, if Node isn't available: `python -c "import subprocess,sys; print('no node — will verify in-browser at Task 9')"`)
Expected: no output / no error (Node's `--check` prints nothing on success).

- [ ] **Step 3: Commit**

```bash
git add assets/js/main.js
git commit -m "Add shared nav toggle and mailto contact form handler"
```

---

### Task 5: Home page (ES + EN)

**Files:**
- Create: `es/index.html`
- Create: `en/index.html`

**Interfaces:**
- Consumes: CSS classes/custom properties from `assets/css/style.css` (Task 3); JS hooks `#navToggle`, `#navMenu` from `assets/js/main.js` (Task 4); assets from Task 2 (`../assets/img/logo.jpg`, favicons).
- Produces: `es/index.html` and `en/index.html`, linked from every other page's nav logo and from the root redirect (Task 1).

- [ ] **Step 1: Write `es/index.html`**

```html
<!-- filename: es/index.html -->
<!doctype html>
<html lang="es">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>BixAI Studio — Consultoría de IA y agentes para pymes</title>
  <meta name="description" content="Diseñamos e implementamos agentes de IA y automatización para pymes. Agenda una llamada y descubre cómo la IA puede ayudar a tu negocio.">
  <link rel="icon" type="image/png" href="../assets/img/favicon-32.png">
  <link rel="apple-touch-icon" href="../assets/img/apple-touch-icon.png">
  <meta property="og:title" content="BixAI Studio — Consultoría de IA y agentes para pymes">
  <meta property="og:description" content="Diseñamos e implementamos agentes de IA y automatización para pymes.">
  <meta property="og:image" content="../assets/img/logo.jpg">
  <meta property="og:type" content="website">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Space+Grotesk:wght@600;700&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="../assets/css/style.css">
</head>
<body>
  <header class="nav">
    <div class="nav__inner">
      <a href="index.html" class="nav__logo"><img src="../assets/img/logo.jpg" alt="BixAI Studio" width="32" height="32">BixAI Studio</a>
      <button class="nav__toggle" id="navToggle" aria-label="Abrir menú" aria-expanded="false"><span></span><span></span><span></span></button>
      <nav class="nav__menu" id="navMenu">
        <a href="servicios.html">Servicios</a>
        <a href="casos-de-uso.html">Casos de uso</a>
        <a href="nosotros.html">Nosotros</a>
        <a href="contacto.html">Contacto</a>
        <a href="../en/index.html" class="nav__lang">EN</a>
      </nav>
    </div>
  </header>

  <main>
    <section class="hero">
      <svg class="hero__bg" viewBox="0 0 1200 500" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <g stroke="#8f8fd8" stroke-width="1" opacity="0.35">
          <line x1="80" y1="120" x2="320" y2="240"/>
          <line x1="320" y1="240" x2="240" y2="420"/>
          <line x1="320" y1="240" x2="560" y2="160"/>
          <line x1="560" y1="160" x2="820" y2="280"/>
          <line x1="560" y1="160" x2="480" y2="40"/>
          <line x1="240" y1="420" x2="620" y2="440"/>
          <line x1="820" y1="280" x2="1080" y2="200"/>
        </g>
        <g fill="#9be8de" opacity="0.7">
          <circle cx="80" cy="120" r="4"/><circle cx="320" cy="240" r="5"/><circle cx="240" cy="420" r="4"/>
          <circle cx="560" cy="160" r="5"/><circle cx="820" cy="280" r="4"/><circle cx="480" cy="40" r="3"/>
          <circle cx="620" cy="440" r="3"/><circle cx="1080" cy="200" r="4"/>
        </g>
      </svg>
      <div class="container">
        <div class="eyebrow">Consultoría de IA y agentes para pymes</div>
        <h1>IA aplicada, resultados reales para tu negocio.</h1>
        <p class="hero__subhead">Diseñamos e implementamos agentes de IA que automatizan procesos, atienden clientes y ayudan a tu pyme a escalar sin fricción.</p>
        <div class="hero__actions">
          <a href="contacto.html" class="btn btn--primary">Agenda una llamada</a>
          <a href="servicios.html" class="btn btn--outline">Ver servicios</a>
        </div>
      </div>
    </section>

    <section class="trust">
      <div class="container">
        <div class="trust__label">Respaldado por tecnología</div>
        <div class="trust__value">Powered by AWS</div>
      </div>
    </section>

    <section class="section">
      <div class="container">
        <div class="section__header">
          <div class="eyebrow">Servicios</div>
          <h2>Qué hacemos</h2>
        </div>
        <div class="grid">
          <div class="card">
            <div class="card__icon"></div>
            <h3>Agentes de IA</h3>
            <p>Chatbots y asistentes conversacionales que atienden y venden las 24 horas del día.</p>
            <a class="card__link" href="servicios.html">Conocer más →</a>
          </div>
          <div class="card">
            <div class="card__icon"></div>
            <h3>Automatización de procesos</h3>
            <p>Eliminamos tareas repetitivas de tu operación diaria con flujos automatizados.</p>
            <a class="card__link" href="servicios.html">Conocer más →</a>
          </div>
          <div class="card">
            <div class="card__icon"></div>
            <h3>Datos & Analítica</h3>
            <p>Dashboards y modelos que convierten tus datos en decisiones.</p>
            <a class="card__link" href="servicios.html">Conocer más →</a>
          </div>
        </div>
      </div>
    </section>

    <section class="section section--alt">
      <div class="container">
        <div class="section__header">
          <div class="eyebrow">Casos de uso</div>
          <h2>Con la confianza de</h2>
        </div>
        <div class="grid">
          <a class="case-card" href="casos-de-uso.html">
            <div class="case-card__tag">Centros de contacto</div>
            <h3>Maver</h3>
            <p>Agente conversacional de IA para atención en el centro de contacto.</p>
          </a>
          <a class="case-card" href="casos-de-uso.html">
            <div class="case-card__tag">Industria maderera</div>
            <h3>Conatec Colombia</h3>
            <p>ASIST, un agente de IA a la medida para el sector de la madera.</p>
          </a>
          <a class="case-card" href="casos-de-uso.html">
            <div class="case-card__tag">Fintech / ATM</div>
            <h3>Passport Technology</h3>
            <p>Machine learning para detección de anomalías y pronóstico de efectivo en ATMs.</p>
          </a>
        </div>
      </div>
    </section>

    <section class="cta-band">
      <div class="container">
        <h2>¿Listo para llevar IA a tu pyme?</h2>
        <p>Agenda una llamada de 30 minutos, sin costo.</p>
        <a href="contacto.html" class="btn btn--primary">Hablemos</a>
      </div>
    </section>
  </main>

  <footer class="footer">
    <div class="container footer__inner">
      <div>© 2026 BixAI Studio</div>
      <nav class="footer__links">
        <a href="servicios.html">Servicios</a>
        <a href="casos-de-uso.html">Casos de uso</a>
        <a href="nosotros.html">Nosotros</a>
        <a href="contacto.html">Contacto</a>
        <a href="https://www.linkedin.com/company/bixaistudio" target="_blank" rel="noopener">LinkedIn</a>
      </nav>
    </div>
  </footer>

  <script src="../assets/js/main.js" defer></script>
</body>
</html>
```

- [ ] **Step 2: Write `en/index.html`**

```html
<!-- filename: en/index.html -->
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>BixAI Studio — AI & Agentic Consulting for SMBs</title>
  <meta name="description" content="We design and implement AI agents and automation for small and medium businesses. Book a call and see how AI can help your business.">
  <link rel="icon" type="image/png" href="../assets/img/favicon-32.png">
  <link rel="apple-touch-icon" href="../assets/img/apple-touch-icon.png">
  <meta property="og:title" content="BixAI Studio — AI & Agentic Consulting for SMBs">
  <meta property="og:description" content="We design and implement AI agents and automation for small and medium businesses.">
  <meta property="og:image" content="../assets/img/logo.jpg">
  <meta property="og:type" content="website">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Space+Grotesk:wght@600;700&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="../assets/css/style.css">
</head>
<body>
  <header class="nav">
    <div class="nav__inner">
      <a href="index.html" class="nav__logo"><img src="../assets/img/logo.jpg" alt="BixAI Studio" width="32" height="32">BixAI Studio</a>
      <button class="nav__toggle" id="navToggle" aria-label="Open menu" aria-expanded="false"><span></span><span></span><span></span></button>
      <nav class="nav__menu" id="navMenu">
        <a href="services.html">Services</a>
        <a href="use-cases.html">Use Cases</a>
        <a href="about.html">About</a>
        <a href="contact.html">Contact</a>
        <a href="../es/index.html" class="nav__lang">ES</a>
      </nav>
    </div>
  </header>

  <main>
    <section class="hero">
      <svg class="hero__bg" viewBox="0 0 1200 500" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <g stroke="#8f8fd8" stroke-width="1" opacity="0.35">
          <line x1="80" y1="120" x2="320" y2="240"/>
          <line x1="320" y1="240" x2="240" y2="420"/>
          <line x1="320" y1="240" x2="560" y2="160"/>
          <line x1="560" y1="160" x2="820" y2="280"/>
          <line x1="560" y1="160" x2="480" y2="40"/>
          <line x1="240" y1="420" x2="620" y2="440"/>
          <line x1="820" y1="280" x2="1080" y2="200"/>
        </g>
        <g fill="#9be8de" opacity="0.7">
          <circle cx="80" cy="120" r="4"/><circle cx="320" cy="240" r="5"/><circle cx="240" cy="420" r="4"/>
          <circle cx="560" cy="160" r="5"/><circle cx="820" cy="280" r="4"/><circle cx="480" cy="40" r="3"/>
          <circle cx="620" cy="440" r="3"/><circle cx="1080" cy="200" r="4"/>
        </g>
      </svg>
      <div class="container">
        <div class="eyebrow">AI & agentic consulting for SMBs</div>
        <h1>Applied AI, real results for your business.</h1>
        <p class="hero__subhead">We design and implement AI agents that automate processes, support customers, and help your business scale without friction.</p>
        <div class="hero__actions">
          <a href="contact.html" class="btn btn--primary">Book a call</a>
          <a href="services.html" class="btn btn--outline">See services</a>
        </div>
      </div>
    </section>

    <section class="trust">
      <div class="container">
        <div class="trust__label">Backed by technology</div>
        <div class="trust__value">Powered by AWS</div>
      </div>
    </section>

    <section class="section">
      <div class="container">
        <div class="section__header">
          <div class="eyebrow">Services</div>
          <h2>What we do</h2>
        </div>
        <div class="grid">
          <div class="card">
            <div class="card__icon"></div>
            <h3>AI Agents</h3>
            <p>Chatbots and conversational assistants that support and sell around the clock.</p>
            <a class="card__link" href="services.html">Learn more →</a>
          </div>
          <div class="card">
            <div class="card__icon"></div>
            <h3>Process Automation</h3>
            <p>We remove repetitive tasks from your daily operation with automated workflows.</p>
            <a class="card__link" href="services.html">Learn more →</a>
          </div>
          <div class="card">
            <div class="card__icon"></div>
            <h3>Data & Analytics</h3>
            <p>Dashboards and models that turn your data into decisions.</p>
            <a class="card__link" href="services.html">Learn more →</a>
          </div>
        </div>
      </div>
    </section>

    <section class="section section--alt">
      <div class="container">
        <div class="section__header">
          <div class="eyebrow">Use cases</div>
          <h2>Trusted by</h2>
        </div>
        <div class="grid">
          <a class="case-card" href="use-cases.html">
            <div class="case-card__tag">Contact centers</div>
            <h3>Maver</h3>
            <p>AI conversational agent for contact center support.</p>
          </a>
          <a class="case-card" href="use-cases.html">
            <div class="case-card__tag">Wood industry</div>
            <h3>Conatec Colombia</h3>
            <p>ASIST, a purpose-built AI agent for the wood industry.</p>
          </a>
          <a class="case-card" href="use-cases.html">
            <div class="case-card__tag">Fintech / ATM</div>
            <h3>Passport Technology</h3>
            <p>Machine learning for ATM cash anomaly detection and forecasting.</p>
          </a>
        </div>
      </div>
    </section>

    <section class="cta-band">
      <div class="container">
        <h2>Ready to bring AI to your business?</h2>
        <p>Book a free 30-minute call.</p>
        <a href="contact.html" class="btn btn--primary">Let's talk</a>
      </div>
    </section>
  </main>

  <footer class="footer">
    <div class="container footer__inner">
      <div>© 2026 BixAI Studio</div>
      <nav class="footer__links">
        <a href="services.html">Services</a>
        <a href="use-cases.html">Use Cases</a>
        <a href="about.html">About</a>
        <a href="contact.html">Contact</a>
        <a href="https://www.linkedin.com/company/bixaistudio" target="_blank" rel="noopener">LinkedIn</a>
      </nav>
    </div>
  </footer>

  <script src="../assets/js/main.js" defer></script>
</body>
</html>
```

- [ ] **Step 3: Verify both pages render**

Run (from project root, in a separate terminal or backgrounded): `python -m http.server 8000`
Open `http://localhost:8000/es/index.html` and `http://localhost:8000/en/index.html` in a browser. Confirm: gradient headline renders, nav shows the right links, the language switch link is present (`EN` / `ES`), and the three case-card tiles show Maver / Conatec Colombia / Passport Technology.

Run: `grep -c "Maver" es/index.html en/index.html`
Expected: `es/index.html:1` and `en/index.html:1` (each file mentions Maver exactly once in this section).

- [ ] **Step 4: Commit**

```bash
git add es/index.html en/index.html
git commit -m "Add ES/EN home pages"
```

---

### Task 6: Services page (ES + EN)

**Files:**
- Create: `es/servicios.html`
- Create: `en/services.html`

**Interfaces:**
- Consumes: same as Task 5 (CSS from Task 3, JS hooks from Task 4, assets from Task 2).
- Produces: `es/servicios.html` and `en/services.html`, linked from every page's nav ("Servicios"/"Services") and from the home page's service cards ("Conocer más" / "Learn more").

- [ ] **Step 1: Write `es/servicios.html`**

```html
<!-- filename: es/servicios.html -->
<!doctype html>
<html lang="es">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Servicios — BixAI Studio</title>
  <meta name="description" content="Agentes de IA conversacionales, automatización de procesos, datos & analítica e integración de sistemas para pymes.">
  <link rel="icon" type="image/png" href="../assets/img/favicon-32.png">
  <link rel="apple-touch-icon" href="../assets/img/apple-touch-icon.png">
  <meta property="og:title" content="Servicios — BixAI Studio">
  <meta property="og:description" content="Agentes de IA conversacionales, automatización de procesos, datos & analítica e integración de sistemas para pymes.">
  <meta property="og:image" content="../assets/img/logo.jpg">
  <meta property="og:type" content="website">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Space+Grotesk:wght@600;700&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="../assets/css/style.css">
</head>
<body>
  <header class="nav">
    <div class="nav__inner">
      <a href="index.html" class="nav__logo"><img src="../assets/img/logo.jpg" alt="BixAI Studio" width="32" height="32">BixAI Studio</a>
      <button class="nav__toggle" id="navToggle" aria-label="Abrir menú" aria-expanded="false"><span></span><span></span><span></span></button>
      <nav class="nav__menu" id="navMenu">
        <a href="servicios.html">Servicios</a>
        <a href="casos-de-uso.html">Casos de uso</a>
        <a href="nosotros.html">Nosotros</a>
        <a href="contacto.html">Contacto</a>
        <a href="../en/services.html" class="nav__lang">EN</a>
      </nav>
    </div>
  </header>

  <main>
    <section class="section" style="padding-top:64px;">
      <div class="container">
        <div class="section__header">
          <div class="eyebrow">Qué hacemos</div>
          <h2>Servicios</h2>
          <p style="margin-top:16px;color:var(--text-muted);">Diseñamos e implementamos soluciones de IA pensadas para la realidad de una pyme: presupuesto acotado, equipos pequeños y necesidad de resultados rápidos.</p>
        </div>
        <div class="grid">
          <div class="card">
            <div class="card__icon"></div>
            <h3>Agentes de IA conversacionales</h3>
            <p>Diseño e implementación de agentes de IA (chat, voz, WhatsApp) para atención al cliente, ventas y soporte, integrados con tus sistemas actuales.</p>
          </div>
          <div class="card">
            <div class="card__icon"></div>
            <h3>Automatización de procesos</h3>
            <p>Automatizamos flujos de trabajo repetitivos — facturación, seguimiento de pedidos, generación de reportes — combinando IA y automatización ligera.</p>
          </div>
          <div class="card">
            <div class="card__icon"></div>
            <h3>Datos & Analítica</h3>
            <p>Pipelines de datos, modelos predictivos y dashboards en tiempo real para tomar decisiones basadas en información, no en intuición.</p>
          </div>
          <div class="card">
            <div class="card__icon"></div>
            <h3>Integración & Modernización de sistemas</h3>
            <p>Conectamos tus sistemas existentes (ERP, CRM, punto de venta) con nuevas capacidades de IA, incluyendo migraciones a la nube cuando se requieren.</p>
          </div>
        </div>
      </div>
    </section>

    <section class="cta-band">
      <div class="container">
        <h2>¿No sabes por dónde empezar?</h2>
        <p>Cuéntanos tu operación y te ayudamos a identificar dónde la IA genera más impacto.</p>
        <a href="contacto.html" class="btn btn--primary">Agenda una llamada</a>
      </div>
    </section>
  </main>

  <footer class="footer">
    <div class="container footer__inner">
      <div>© 2026 BixAI Studio</div>
      <nav class="footer__links">
        <a href="servicios.html">Servicios</a>
        <a href="casos-de-uso.html">Casos de uso</a>
        <a href="nosotros.html">Nosotros</a>
        <a href="contacto.html">Contacto</a>
        <a href="https://www.linkedin.com/company/bixaistudio" target="_blank" rel="noopener">LinkedIn</a>
      </nav>
    </div>
  </footer>

  <script src="../assets/js/main.js" defer></script>
</body>
</html>
```

- [ ] **Step 2: Write `en/services.html`**

```html
<!-- filename: en/services.html -->
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Services — BixAI Studio</title>
  <meta name="description" content="AI conversational agents, process automation, data & analytics, and systems integration for SMBs.">
  <link rel="icon" type="image/png" href="../assets/img/favicon-32.png">
  <link rel="apple-touch-icon" href="../assets/img/apple-touch-icon.png">
  <meta property="og:title" content="Services — BixAI Studio">
  <meta property="og:description" content="AI conversational agents, process automation, data & analytics, and systems integration for SMBs.">
  <meta property="og:image" content="../assets/img/logo.jpg">
  <meta property="og:type" content="website">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Space+Grotesk:wght@600;700&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="../assets/css/style.css">
</head>
<body>
  <header class="nav">
    <div class="nav__inner">
      <a href="index.html" class="nav__logo"><img src="../assets/img/logo.jpg" alt="BixAI Studio" width="32" height="32">BixAI Studio</a>
      <button class="nav__toggle" id="navToggle" aria-label="Open menu" aria-expanded="false"><span></span><span></span><span></span></button>
      <nav class="nav__menu" id="navMenu">
        <a href="services.html">Services</a>
        <a href="use-cases.html">Use Cases</a>
        <a href="about.html">About</a>
        <a href="contact.html">Contact</a>
        <a href="../es/servicios.html" class="nav__lang">ES</a>
      </nav>
    </div>
  </header>

  <main>
    <section class="section" style="padding-top:64px;">
      <div class="container">
        <div class="section__header">
          <div class="eyebrow">What we do</div>
          <h2>Services</h2>
          <p style="margin-top:16px;color:var(--text-muted);">We design and implement AI solutions built for the reality of an SMB: tight budgets, small teams, and the need for fast results.</p>
        </div>
        <div class="grid">
          <div class="card">
            <div class="card__icon"></div>
            <h3>AI Conversational Agents</h3>
            <p>Design and implementation of AI agents (chat, voice, WhatsApp) for customer support, sales, and service, integrated with your existing systems.</p>
          </div>
          <div class="card">
            <div class="card__icon"></div>
            <h3>Process Automation</h3>
            <p>We automate repetitive workflows — invoicing, order tracking, report generation — combining AI with lightweight automation.</p>
          </div>
          <div class="card">
            <div class="card__icon"></div>
            <h3>Data & Analytics</h3>
            <p>Data pipelines, predictive models, and real-time dashboards for decisions based on data, not guesswork.</p>
          </div>
          <div class="card">
            <div class="card__icon"></div>
            <h3>Systems Integration & Modernization</h3>
            <p>We connect your existing systems (ERP, CRM, point of sale) with new AI capabilities, including cloud migrations when needed.</p>
          </div>
        </div>
      </div>
    </section>

    <section class="cta-band">
      <div class="container">
        <h2>Not sure where to start?</h2>
        <p>Tell us about your operation and we'll help you find where AI has the most impact.</p>
        <a href="contact.html" class="btn btn--primary">Book a call</a>
      </div>
    </section>
  </main>

  <footer class="footer">
    <div class="container footer__inner">
      <div>© 2026 BixAI Studio</div>
      <nav class="footer__links">
        <a href="services.html">Services</a>
        <a href="use-cases.html">Use Cases</a>
        <a href="about.html">About</a>
        <a href="contact.html">Contact</a>
        <a href="https://www.linkedin.com/company/bixaistudio" target="_blank" rel="noopener">LinkedIn</a>
      </nav>
    </div>
  </footer>

  <script src="../assets/js/main.js" defer></script>
</body>
</html>
```

- [ ] **Step 3: Verify**

With the server from Task 5 still running, open `http://localhost:8000/es/servicios.html` and `http://localhost:8000/en/services.html`. Confirm all 4 service cards render and the `EN`/`ES` language switch links go to the correct equivalent page (not the other language's home page).

- [ ] **Step 4: Commit**

```bash
git add es/servicios.html en/services.html
git commit -m "Add ES/EN services pages"
```

---

### Task 7: Use Cases page (ES + EN)

**Files:**
- Create: `es/casos-de-uso.html`
- Create: `en/use-cases.html`

**Interfaces:**
- Consumes: same as Task 5.
- Produces: `es/casos-de-uso.html` and `en/use-cases.html`, linked from nav ("Casos de uso"/"Use Cases") and from the home page's case-card tiles.

- [ ] **Step 1: Write `es/casos-de-uso.html`**

```html
<!-- filename: es/casos-de-uso.html -->
<!doctype html>
<html lang="es">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Casos de uso — BixAI Studio</title>
  <meta name="description" content="Conoce cómo Maver, Conatec Colombia y Passport Technology usan IA implementada por BixAI Studio.">
  <link rel="icon" type="image/png" href="../assets/img/favicon-32.png">
  <link rel="apple-touch-icon" href="../assets/img/apple-touch-icon.png">
  <meta property="og:title" content="Casos de uso — BixAI Studio">
  <meta property="og:description" content="Conoce cómo Maver, Conatec Colombia y Passport Technology usan IA implementada por BixAI Studio.">
  <meta property="og:image" content="../assets/img/logo.jpg">
  <meta property="og:type" content="website">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Space+Grotesk:wght@600;700&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="../assets/css/style.css">
</head>
<body>
  <header class="nav">
    <div class="nav__inner">
      <a href="index.html" class="nav__logo"><img src="../assets/img/logo.jpg" alt="BixAI Studio" width="32" height="32">BixAI Studio</a>
      <button class="nav__toggle" id="navToggle" aria-label="Abrir menú" aria-expanded="false"><span></span><span></span><span></span></button>
      <nav class="nav__menu" id="navMenu">
        <a href="servicios.html">Servicios</a>
        <a href="casos-de-uso.html">Casos de uso</a>
        <a href="nosotros.html">Nosotros</a>
        <a href="contacto.html">Contacto</a>
        <a href="../en/use-cases.html" class="nav__lang">EN</a>
      </nav>
    </div>
  </header>

  <main>
    <section class="section" style="padding-top:64px;">
      <div class="container">
        <div class="section__header">
          <div class="eyebrow">Casos de uso</div>
          <h2>Resultados con clientes reales</h2>
        </div>
        <div class="grid">
          <div class="case-card">
            <div class="case-card__tag">Centros de contacto</div>
            <h3>Maver</h3>
            <p>Diseñamos e implementamos un agente conversacional de IA para el centro de contacto de Maver, capaz de atender interacciones de clientes de forma automática, reducir tiempos de espera y liberar a los agentes humanos para casos complejos.</p>
            <a class="case-card__link" href="https://www.maver.com" target="_blank" rel="noopener">www.maver.com →</a>
          </div>
          <div class="case-card">
            <div class="case-card__tag">Industria maderera</div>
            <h3>Conatec Colombia — ASIST</h3>
            <p>Desarrollamos ASIST, un agente de IA a la medida para el sector de la madera, diseñado para apoyar la operación de Conatec Colombia con información y respuestas más rápidas para su equipo.</p>
          </div>
          <div class="case-card">
            <div class="case-card__tag">Fintech / Cajeros automáticos</div>
            <h3>Passport Technology</h3>
            <p>Construimos modelos de machine learning para la detección de anomalías y el pronóstico de efectivo en cajeros automáticos (ATM), ayudando a optimizar la disponibilidad de dinero y anticipar comportamientos inusuales.</p>
            <a class="case-card__link" href="https://passporttechnology.com" target="_blank" rel="noopener">passporttechnology.com →</a>
          </div>
        </div>
      </div>
    </section>

    <section class="cta-band">
      <div class="container">
        <h2>¿Quieres ser el próximo caso de éxito?</h2>
        <p>Hablemos sobre cómo la IA puede ayudar a tu operación.</p>
        <a href="contacto.html" class="btn btn--primary">Agenda una llamada</a>
      </div>
    </section>
  </main>

  <footer class="footer">
    <div class="container footer__inner">
      <div>© 2026 BixAI Studio</div>
      <nav class="footer__links">
        <a href="servicios.html">Servicios</a>
        <a href="casos-de-uso.html">Casos de uso</a>
        <a href="nosotros.html">Nosotros</a>
        <a href="contacto.html">Contacto</a>
        <a href="https://www.linkedin.com/company/bixaistudio" target="_blank" rel="noopener">LinkedIn</a>
      </nav>
    </div>
  </footer>

  <script src="../assets/js/main.js" defer></script>
</body>
</html>
```

- [ ] **Step 2: Write `en/use-cases.html`**

```html
<!-- filename: en/use-cases.html -->
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Use Cases — BixAI Studio</title>
  <meta name="description" content="See how Maver, Conatec Colombia, and Passport Technology use AI built by BixAI Studio.">
  <link rel="icon" type="image/png" href="../assets/img/favicon-32.png">
  <link rel="apple-touch-icon" href="../assets/img/apple-touch-icon.png">
  <meta property="og:title" content="Use Cases — BixAI Studio">
  <meta property="og:description" content="See how Maver, Conatec Colombia, and Passport Technology use AI built by BixAI Studio.">
  <meta property="og:image" content="../assets/img/logo.jpg">
  <meta property="og:type" content="website">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Space+Grotesk:wght@600;700&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="../assets/css/style.css">
</head>
<body>
  <header class="nav">
    <div class="nav__inner">
      <a href="index.html" class="nav__logo"><img src="../assets/img/logo.jpg" alt="BixAI Studio" width="32" height="32">BixAI Studio</a>
      <button class="nav__toggle" id="navToggle" aria-label="Open menu" aria-expanded="false"><span></span><span></span><span></span></button>
      <nav class="nav__menu" id="navMenu">
        <a href="services.html">Services</a>
        <a href="use-cases.html">Use Cases</a>
        <a href="about.html">About</a>
        <a href="contact.html">Contact</a>
        <a href="../es/casos-de-uso.html" class="nav__lang">ES</a>
      </nav>
    </div>
  </header>

  <main>
    <section class="section" style="padding-top:64px;">
      <div class="container">
        <div class="section__header">
          <div class="eyebrow">Use cases</div>
          <h2>Results with real clients</h2>
        </div>
        <div class="grid">
          <div class="case-card">
            <div class="case-card__tag">Contact centers</div>
            <h3>Maver</h3>
            <p>We designed and implemented an AI conversational agent for Maver's contact center, able to handle customer interactions automatically, reduce wait times, and free up human agents for complex cases.</p>
            <a class="case-card__link" href="https://www.maver.com" target="_blank" rel="noopener">www.maver.com →</a>
          </div>
          <div class="case-card">
            <div class="case-card__tag">Wood industry</div>
            <h3>Conatec Colombia — ASIST</h3>
            <p>We built ASIST, a purpose-built AI agent for the wood industry, designed to support Conatec Colombia's operation with faster information and answers for their team.</p>
          </div>
          <div class="case-card">
            <div class="case-card__tag">Fintech / ATM</div>
            <h3>Passport Technology</h3>
            <p>We built machine learning models for anomaly detection and cash forecasting in ATMs, helping optimize cash availability and anticipate unusual behavior.</p>
            <a class="case-card__link" href="https://passporttechnology.com" target="_blank" rel="noopener">passporttechnology.com →</a>
          </div>
        </div>
      </div>
    </section>

    <section class="cta-band">
      <div class="container">
        <h2>Want to be our next success story?</h2>
        <p>Let's talk about how AI can help your operation.</p>
        <a href="contact.html" class="btn btn--primary">Book a call</a>
      </div>
    </section>
  </main>

  <footer class="footer">
    <div class="container footer__inner">
      <div>© 2026 BixAI Studio</div>
      <nav class="footer__links">
        <a href="services.html">Services</a>
        <a href="use-cases.html">Use Cases</a>
        <a href="about.html">About</a>
        <a href="contact.html">Contact</a>
        <a href="https://www.linkedin.com/company/bixaistudio" target="_blank" rel="noopener">LinkedIn</a>
      </nav>
    </div>
  </footer>

  <script src="../assets/js/main.js" defer></script>
</body>
</html>
```

- [ ] **Step 3: Verify**

Open `http://localhost:8000/es/casos-de-uso.html` and `http://localhost:8000/en/use-cases.html`. Confirm all three case studies render with correct client names, and the Maver / Passport Technology external links open in a new tab.

Run: `grep -o 'href="https://[^"]*"' es/casos-de-uso.html en/use-cases.html`
Expected: 6 matches per file — the two Google Fonts `<link>` tags (`fonts.googleapis.com` preconnect and stylesheet) and the `fonts.gstatic.com` preconnect (present in every page's `<head>`), plus `https://www.maver.com`, `https://passporttechnology.com`, and the footer's `https://www.linkedin.com/company/bixaistudio` (also present on every page).

- [ ] **Step 4: Commit**

```bash
git add es/casos-de-uso.html en/use-cases.html
git commit -m "Add ES/EN use cases pages with real client case studies"
```

---

### Task 8: About page (ES + EN)

**Files:**
- Create: `es/nosotros.html`
- Create: `en/about.html`

**Interfaces:**
- Consumes: same as Task 5.
- Produces: `es/nosotros.html` and `en/about.html`, linked from nav ("Nosotros"/"About").

- [ ] **Step 1: Write `es/nosotros.html`**

```html
<!-- filename: es/nosotros.html -->
<!doctype html>
<html lang="es">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Nosotros — BixAI Studio</title>
  <meta name="description" content="BixAI Studio ayuda a pymes en Colombia y Latinoamérica a implementar agentes de IA y automatización de forma práctica y medible.">
  <link rel="icon" type="image/png" href="../assets/img/favicon-32.png">
  <link rel="apple-touch-icon" href="../assets/img/apple-touch-icon.png">
  <meta property="og:title" content="Nosotros — BixAI Studio">
  <meta property="og:description" content="BixAI Studio ayuda a pymes en Colombia y Latinoamérica a implementar agentes de IA y automatización de forma práctica y medible.">
  <meta property="og:image" content="../assets/img/logo.jpg">
  <meta property="og:type" content="website">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Space+Grotesk:wght@600;700&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="../assets/css/style.css">
</head>
<body>
  <header class="nav">
    <div class="nav__inner">
      <a href="index.html" class="nav__logo"><img src="../assets/img/logo.jpg" alt="BixAI Studio" width="32" height="32">BixAI Studio</a>
      <button class="nav__toggle" id="navToggle" aria-label="Abrir menú" aria-expanded="false"><span></span><span></span><span></span></button>
      <nav class="nav__menu" id="navMenu">
        <a href="servicios.html">Servicios</a>
        <a href="casos-de-uso.html">Casos de uso</a>
        <a href="nosotros.html">Nosotros</a>
        <a href="contacto.html">Contacto</a>
        <a href="../en/about.html" class="nav__lang">EN</a>
      </nav>
    </div>
  </header>

  <main>
    <section class="section" style="padding-top:64px;">
      <div class="container">
        <div class="section__header">
          <div class="eyebrow">Nosotros</div>
          <h2>IA práctica, para negocios reales</h2>
          <p style="margin-top:16px;color:var(--text-muted);">En BixAI Studio creemos que la inteligencia artificial no debería ser solo para las grandes empresas. Ayudamos a pymes en Colombia y Latinoamérica a implementar agentes de IA y automatización de forma práctica, medible y adaptada a su operación real.</p>
        </div>
        <div class="grid">
          <div class="card">
            <h3>Experiencia real</h3>
            <p>Hemos implementado soluciones de IA para clientes de centros de contacto, industria y fintech — no solo casos de laboratorio.</p>
          </div>
          <div class="card">
            <h3>Respaldo tecnológico</h3>
            <p>Construimos sobre infraestructura de AWS, con las prácticas de seguridad y escalabilidad que una pyme necesita.</p>
          </div>
          <div class="card">
            <h3>Enfoque práctico</h3>
            <p>Nos enfocamos en implementación, no solo en consultoría teórica: nuestro objetivo es que la IA funcione en tu operación diaria.</p>
          </div>
        </div>
      </div>
    </section>

    <section class="section section--alt">
      <div class="container">
        <div class="section__header">
          <div class="eyebrow">Equipo</div>
          <h2>Nuestro equipo</h2>
        </div>
        <!-- Marcador de posición: reemplazar con nombres, roles y fotos reales del equipo -->
        <div class="grid">
          <div class="card team-card">
            <div class="team-card__avatar">NN</div>
            <h3>Nombre Apellido</h3>
            <p>Fundador / Rol — biografía breve pendiente.</p>
          </div>
          <div class="card team-card">
            <div class="team-card__avatar">NN</div>
            <h3>Nombre Apellido</h3>
            <p>Rol — biografía breve pendiente.</p>
          </div>
        </div>
      </div>
    </section>

    <section class="cta-band">
      <div class="container">
        <h2>Hablemos de tu proyecto</h2>
        <p>Agenda una llamada y cuéntanos qué te gustaría automatizar.</p>
        <a href="contacto.html" class="btn btn--primary">Agenda una llamada</a>
      </div>
    </section>
  </main>

  <footer class="footer">
    <div class="container footer__inner">
      <div>© 2026 BixAI Studio</div>
      <nav class="footer__links">
        <a href="servicios.html">Servicios</a>
        <a href="casos-de-uso.html">Casos de uso</a>
        <a href="nosotros.html">Nosotros</a>
        <a href="contacto.html">Contacto</a>
        <a href="https://www.linkedin.com/company/bixaistudio" target="_blank" rel="noopener">LinkedIn</a>
      </nav>
    </div>
  </footer>

  <script src="../assets/js/main.js" defer></script>
</body>
</html>
```

- [ ] **Step 2: Write `en/about.html`**

```html
<!-- filename: en/about.html -->
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>About — BixAI Studio</title>
  <meta name="description" content="BixAI Studio helps SMBs across Colombia and Latin America implement AI agents and automation in a practical, measurable way.">
  <link rel="icon" type="image/png" href="../assets/img/favicon-32.png">
  <link rel="apple-touch-icon" href="../assets/img/apple-touch-icon.png">
  <meta property="og:title" content="About — BixAI Studio">
  <meta property="og:description" content="BixAI Studio helps SMBs across Colombia and Latin America implement AI agents and automation in a practical, measurable way.">
  <meta property="og:image" content="../assets/img/logo.jpg">
  <meta property="og:type" content="website">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Space+Grotesk:wght@600;700&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="../assets/css/style.css">
</head>
<body>
  <header class="nav">
    <div class="nav__inner">
      <a href="index.html" class="nav__logo"><img src="../assets/img/logo.jpg" alt="BixAI Studio" width="32" height="32">BixAI Studio</a>
      <button class="nav__toggle" id="navToggle" aria-label="Open menu" aria-expanded="false"><span></span><span></span><span></span></button>
      <nav class="nav__menu" id="navMenu">
        <a href="services.html">Services</a>
        <a href="use-cases.html">Use Cases</a>
        <a href="about.html">About</a>
        <a href="contact.html">Contact</a>
        <a href="../es/nosotros.html" class="nav__lang">ES</a>
      </nav>
    </div>
  </header>

  <main>
    <section class="section" style="padding-top:64px;">
      <div class="container">
        <div class="section__header">
          <div class="eyebrow">About</div>
          <h2>Practical AI, for real businesses</h2>
          <p style="margin-top:16px;color:var(--text-muted);">At BixAI Studio, we believe artificial intelligence shouldn't be only for large enterprises. We help SMBs across Colombia and Latin America implement AI agents and automation in a way that's practical, measurable, and fits their real operation.</p>
        </div>
        <div class="grid">
          <div class="card">
            <h3>Real experience</h3>
            <p>We've implemented AI solutions for contact center, industrial, and fintech clients — not just lab demos.</p>
          </div>
          <div class="card">
            <h3>Technology backing</h3>
            <p>We build on AWS infrastructure, with the security and scalability practices an SMB needs.</p>
          </div>
          <div class="card">
            <h3>Practical approach</h3>
            <p>We focus on implementation, not just theoretical consulting: our goal is for AI to work in your daily operation.</p>
          </div>
        </div>
      </div>
    </section>

    <section class="section section--alt">
      <div class="container">
        <div class="section__header">
          <div class="eyebrow">Team</div>
          <h2>Our team</h2>
        </div>
        <!-- Placeholder: replace with real team names, roles, and photos -->
        <div class="grid">
          <div class="card team-card">
            <div class="team-card__avatar">NN</div>
            <h3>Full Name</h3>
            <p>Founder / Role — short bio coming soon.</p>
          </div>
          <div class="card team-card">
            <div class="team-card__avatar">NN</div>
            <h3>Full Name</h3>
            <p>Role — short bio coming soon.</p>
          </div>
        </div>
      </div>
    </section>

    <section class="cta-band">
      <div class="container">
        <h2>Let's talk about your project</h2>
        <p>Book a call and tell us what you'd like to automate.</p>
        <a href="contact.html" class="btn btn--primary">Book a call</a>
      </div>
    </section>
  </main>

  <footer class="footer">
    <div class="container footer__inner">
      <div>© 2026 BixAI Studio</div>
      <nav class="footer__links">
        <a href="services.html">Services</a>
        <a href="use-cases.html">Use Cases</a>
        <a href="about.html">About</a>
        <a href="contact.html">Contact</a>
        <a href="https://www.linkedin.com/company/bixaistudio" target="_blank" rel="noopener">LinkedIn</a>
      </nav>
    </div>
  </footer>

  <script src="../assets/js/main.js" defer></script>
</body>
</html>
```

- [ ] **Step 3: Verify**

Open `http://localhost:8000/es/nosotros.html` and `http://localhost:8000/en/about.html`. Confirm the team section renders with placeholder avatars and that it's visually clear this is placeholder content pending real data.

- [ ] **Step 4: Commit**

```bash
git add es/nosotros.html en/about.html
git commit -m "Add ES/EN about pages"
```

---

### Task 9: Contact page (ES + EN)

**Files:**
- Create: `es/contacto.html`
- Create: `en/contact.html`

**Interfaces:**
- Consumes: `initContactForm()` behavior from `assets/js/main.js` (Task 4) via `form[data-contact-form]` with `data-contact-email`, `data-label-name`, `data-label-company`, `data-label-email`, `data-label-message` attributes and named fields `name`, `company`, `email`, `message`.
- Produces: `es/contacto.html` and `en/contact.html`, linked from nav ("Contacto"/"Contact") and from every page's primary CTA buttons.

- [ ] **Step 1: Write `es/contacto.html`**

```html
<!-- filename: es/contacto.html -->
<!doctype html>
<html lang="es">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Contacto — BixAI Studio</title>
  <meta name="description" content="Agenda una llamada con BixAI Studio y descubre cómo la IA puede ayudar a tu pyme.">
  <link rel="icon" type="image/png" href="../assets/img/favicon-32.png">
  <link rel="apple-touch-icon" href="../assets/img/apple-touch-icon.png">
  <meta property="og:title" content="Contacto — BixAI Studio">
  <meta property="og:description" content="Agenda una llamada con BixAI Studio y descubre cómo la IA puede ayudar a tu pyme.">
  <meta property="og:image" content="../assets/img/logo.jpg">
  <meta property="og:type" content="website">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Space+Grotesk:wght@600;700&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="../assets/css/style.css">
</head>
<body>
  <header class="nav">
    <div class="nav__inner">
      <a href="index.html" class="nav__logo"><img src="../assets/img/logo.jpg" alt="BixAI Studio" width="32" height="32">BixAI Studio</a>
      <button class="nav__toggle" id="navToggle" aria-label="Abrir menú" aria-expanded="false"><span></span><span></span><span></span></button>
      <nav class="nav__menu" id="navMenu">
        <a href="servicios.html">Servicios</a>
        <a href="casos-de-uso.html">Casos de uso</a>
        <a href="nosotros.html">Nosotros</a>
        <a href="contacto.html">Contacto</a>
        <a href="../en/contact.html" class="nav__lang">EN</a>
      </nav>
    </div>
  </header>

  <main>
    <section class="section" style="padding-top:64px;">
      <div class="container">
        <div class="section__header" style="margin-bottom:48px;">
          <div class="eyebrow">Contacto</div>
          <h2>Hablemos</h2>
          <p style="margin-top:16px;color:var(--text-muted);">Cuéntanos sobre tu negocio y qué te gustaría automatizar. Te contactaremos para agendar una llamada.</p>
        </div>
        <div class="contact-layout">
          <!-- Este formulario abre el cliente de correo del visitante (mailto:), sin backend -->
          <form data-contact-form data-contact-email="hola@bixaistudio.com" data-label-name="Nombre" data-label-company="Empresa" data-label-email="Email" data-label-message="Mensaje">
            <div class="form-field">
              <label for="name">Nombre</label>
              <input id="name" name="name" type="text" required>
            </div>
            <div class="form-field">
              <label for="company">Empresa</label>
              <input id="company" name="company" type="text">
            </div>
            <div class="form-field">
              <label for="email">Email</label>
              <input id="email" name="email" type="email" required>
            </div>
            <div class="form-field">
              <label for="message">Mensaje</label>
              <textarea id="message" name="message" required></textarea>
            </div>
            <button type="submit" class="btn btn--primary">Enviar</button>
          </form>
          <div class="contact-direct">
            <h3>Contacto directo</h3>
            <!-- Marcador de posición: reemplazar por el correo real de la empresa -->
            <p style="margin-top:12px;color:var(--text-muted);">Escríbenos directamente a <a href="mailto:hola@bixaistudio.com">hola@bixaistudio.com</a></p>
          </div>
        </div>
      </div>
    </section>
  </main>

  <footer class="footer">
    <div class="container footer__inner">
      <div>© 2026 BixAI Studio</div>
      <nav class="footer__links">
        <a href="servicios.html">Servicios</a>
        <a href="casos-de-uso.html">Casos de uso</a>
        <a href="nosotros.html">Nosotros</a>
        <a href="contacto.html">Contacto</a>
        <a href="https://www.linkedin.com/company/bixaistudio" target="_blank" rel="noopener">LinkedIn</a>
      </nav>
    </div>
  </footer>

  <script src="../assets/js/main.js" defer></script>
</body>
</html>
```

- [ ] **Step 2: Write `en/contact.html`**

```html
<!-- filename: en/contact.html -->
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Contact — BixAI Studio</title>
  <meta name="description" content="Book a call with BixAI Studio and see how AI can help your business.">
  <link rel="icon" type="image/png" href="../assets/img/favicon-32.png">
  <link rel="apple-touch-icon" href="../assets/img/apple-touch-icon.png">
  <meta property="og:title" content="Contact — BixAI Studio">
  <meta property="og:description" content="Book a call with BixAI Studio and see how AI can help your business.">
  <meta property="og:image" content="../assets/img/logo.jpg">
  <meta property="og:type" content="website">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Space+Grotesk:wght@600;700&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="../assets/css/style.css">
</head>
<body>
  <header class="nav">
    <div class="nav__inner">
      <a href="index.html" class="nav__logo"><img src="../assets/img/logo.jpg" alt="BixAI Studio" width="32" height="32">BixAI Studio</a>
      <button class="nav__toggle" id="navToggle" aria-label="Open menu" aria-expanded="false"><span></span><span></span><span></span></button>
      <nav class="nav__menu" id="navMenu">
        <a href="services.html">Services</a>
        <a href="use-cases.html">Use Cases</a>
        <a href="about.html">About</a>
        <a href="contact.html">Contact</a>
        <a href="../es/contacto.html" class="nav__lang">ES</a>
      </nav>
    </div>
  </header>

  <main>
    <section class="section" style="padding-top:64px;">
      <div class="container">
        <div class="section__header" style="margin-bottom:48px;">
          <div class="eyebrow">Contact</div>
          <h2>Let's talk</h2>
          <p style="margin-top:16px;color:var(--text-muted);">Tell us about your business and what you'd like to automate. We'll reach out to schedule a call.</p>
        </div>
        <div class="contact-layout">
          <!-- This form opens the visitor's email client (mailto:) — no backend -->
          <form data-contact-form data-contact-email="hola@bixaistudio.com" data-label-name="Name" data-label-company="Company" data-label-email="Email" data-label-message="Message">
            <div class="form-field">
              <label for="name">Name</label>
              <input id="name" name="name" type="text" required>
            </div>
            <div class="form-field">
              <label for="company">Company</label>
              <input id="company" name="company" type="text">
            </div>
            <div class="form-field">
              <label for="email">Email</label>
              <input id="email" name="email" type="email" required>
            </div>
            <div class="form-field">
              <label for="message">Message</label>
              <textarea id="message" name="message" required></textarea>
            </div>
            <button type="submit" class="btn btn--primary">Send</button>
          </form>
          <div class="contact-direct">
            <h3>Direct contact</h3>
            <!-- Placeholder: replace with the company's real email -->
            <p style="margin-top:12px;color:var(--text-muted);">Email us directly at <a href="mailto:hola@bixaistudio.com">hola@bixaistudio.com</a></p>
          </div>
        </div>
      </div>
    </section>
  </main>

  <footer class="footer">
    <div class="container footer__inner">
      <div>© 2026 BixAI Studio</div>
      <nav class="footer__links">
        <a href="services.html">Services</a>
        <a href="use-cases.html">Use Cases</a>
        <a href="about.html">About</a>
        <a href="contact.html">Contact</a>
        <a href="https://www.linkedin.com/company/bixaistudio" target="_blank" rel="noopener">LinkedIn</a>
      </nav>
    </div>
  </footer>

  <script src="../assets/js/main.js" defer></script>
</body>
</html>
```

- [ ] **Step 3: Verify the mailto flow works end-to-end**

Open `http://localhost:8000/es/contacto.html`, fill in Nombre/Email/Mensaje, click "Enviar". Confirm the browser attempts to open a `mailto:hola@bixaistudio.com?subject=...&body=...` link (visible in the browser's mail-handler prompt or address bar) with the form values present in the body. Repeat for `http://localhost:8000/en/contact.html` with "Send".

- [ ] **Step 4: Commit**

```bash
git add es/contacto.html en/contact.html
git commit -m "Add ES/EN contact pages with mailto form"
```

---

### Task 10: Final QA pass and deployment README

**Files:**
- Create: `README.md`

**Interfaces:**
- Consumes: `tools/check_links.py` (Task 1) run against the now-complete 11-page site.

- [ ] **Step 1: Run the full link check**

Run: `python tools/check_links.py`
Expected: `Checked 11 HTML file(s) — no broken local links.` (root `index.html` + 5 ES pages + 5 EN pages). If any broken links are reported, fix the offending `href`/`src` in the listed file before continuing.

- [ ] **Step 2: Manual cross-page QA in the browser**

With `python -m http.server 8000` running from the project root:
- Visit `http://localhost:8000/` and confirm it redirects to `/es/index.html` (or `/en/index.html` if your browser's language is English).
- Click every nav link on every one of the 10 language pages and confirm it lands on the correct page.
- Click the `ES`/`EN` language switch on every page and confirm it lands on the *equivalent* page in the other language (not that language's home page).
- Resize the browser to a mobile width (~375px) on any page and confirm the hamburger toggle (`navToggle`) opens/closes the nav menu.
- Confirm the favicon (purple/cyan "BK" mark) shows in the browser tab.

- [ ] **Step 3: Write the README**

```markdown
<!-- filename: README.md -->
# BixAI Studio — Corporate Website

Static, bilingual (ES/EN) corporate site for BixAI Studio, an AI/agentic
consultancy for SMBs. Plain HTML/CSS/JS — no build step, no framework, no
Jekyll.

## Local development

From the project root:

\`\`\`bash
python -m http.server 8000
\`\`\`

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
\`\`\`

- [ ] **Step 4: Commit**

```bash
git add README.md
git commit -m "Add deployment README"
```

---

## Post-plan note

The repo is currently at `C:\dev\bixaistudio.homepage` and not yet connected to a
GitHub remote. Creating the `bixaistudio/bixaistudio.github.io` repo on GitHub and
pushing is a separate, user-confirmed step — not part of this plan's automated
tasks — since it publishes the site and touches shared/remote state.
