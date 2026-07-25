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
