#!/usr/bin/env python3
# filename: tools/generate_redirects.py
"""Write static legacy-URL redirect stubs into public/ (copied verbatim to dist/).

Astro's `redirects` with build.format "directory" would emit /es/servicios.html/index.html,
so the old flat URLs are produced as real files instead. /es/index.html and /en/index.html
are not stubbed: they are the same file as the localized home page (canonical -> /es/, /en/).
Stubs keep canonical + meta refresh (no noindex, so link equity transfers).

    python tools/generate_redirects.py
"""
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SITE = "https://bixaistudio.github.io"
REDIRECTS = {
    "es/servicios.html": "/es/servicios/",
    "es/casos-de-uso.html": "/es/casos-de-uso/",
    "es/nosotros.html": "/es/nosotros/",
    "es/contacto.html": "/es/contacto/",
    "en/services.html": "/en/services/",
    "en/use-cases.html": "/en/use-cases/",
    "en/about.html": "/en/about/",
    "en/contact.html": "/en/contact/",
}
TEMPLATE = """<!doctype html>
<html lang="{lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Redirecting&hellip;</title>
<link rel="canonical" href="{site}{to}">
<meta http-equiv="refresh" content="0; url={to}">
</head>
<body>
<p><a href="{to}">{to}</a></p>
</body>
</html>
"""

def main():
    for src, to in REDIRECTS.items():
        out = ROOT / "public" / src
        out.parent.mkdir(parents=True, exist_ok=True)
        out.write_text(TEMPLATE.format(lang=src[:2], site=SITE, to=to), encoding="utf-8", newline="\n")
        print("wrote", out.relative_to(ROOT))


if __name__ == "__main__":
    main()
