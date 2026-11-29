#!/usr/bin/env python3
# filename: tools/generate_logo_sizes.py
"""Small WebP copies of the logo for the header (32px, 2x = 64) and root page (96px, 2x = 192).

    python tools/generate_logo_sizes.py
"""
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "public" / "img" / "logo.jpg"


def main():
    img = Image.open(SRC).convert("RGB")
    for size in (64, 192):
        out = ROOT / "public" / "img" / f"logo-{size}.webp"
        img.resize((size, size), Image.LANCZOS).save(out, "WEBP", quality=85, method=6)
        print("wrote", out.relative_to(ROOT), out.stat().st_size, "bytes")


if __name__ == "__main__":
    main()
