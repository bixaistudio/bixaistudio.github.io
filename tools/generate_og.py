#!/usr/bin/env python3
# filename: tools/generate_og.py
"""Generate the default Open Graph image (1200x630) from the logo.

    python tools/generate_og.py
"""
from pathlib import Path
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "docs" / "logo_bixaistudio.jpg"
OUT = ROOT / "public" / "img" / "og-default.png"

W, H = 1200, 630
A = (179, 166, 247)  # --accent-a #b3a6f7
B = (127, 224, 214)  # --accent-b #7fe0d6


def main():
    logo = Image.open(SRC).convert("RGB")
    # Use the logo's own background colour (4,4,14, visually equal to --bg #07060d) so no square edge shows, and drop the
    # "powered by aws" line at the bottom of the source.
    bg = logo.getpixel((4, 4))
    img = Image.new("RGB", (W, H), bg)
    lw, lh = logo.size
    logo = logo.crop((0, int(lh * 0.1), lw, int(lh * 0.75)))
    size = 700
    logo = logo.resize((size, round(size * logo.height / logo.width)), Image.LANCZOS)
    img.paste(logo, ((W - logo.width) // 2, (H - 10 - logo.height) // 2))
    # Gradient bar along the bottom (purple -> cyan).
    d = ImageDraw.Draw(img)
    for x in range(W):
        t = x / (W - 1)
        d.line([(x, H - 10), (x, H)], fill=tuple(round(A[i] + (B[i] - A[i]) * t) for i in range(3)))
    OUT.parent.mkdir(parents=True, exist_ok=True)
    img.save(OUT, optimize=True)
    print(f"wrote {OUT} {img.size}")


if __name__ == "__main__":
    main()
