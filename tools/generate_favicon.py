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

# Corrected bounding box of the mark in the 1254x1254 source image.
# Original box (227, 109, 1027, 909) captured the wordmark text below the mark.
# After visual review, re-measured to crop mark only: (390, 229, 870, 709)
CROP_BOX = (390, 229, 870, 709)  # left, top, right, bottom — mark only with small margin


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
