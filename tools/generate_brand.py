#!/usr/bin/env python3
# filename: tools/generate_brand.py
"""Generate the BixAI Studio logo assets from one description.

    python tools/generate_brand.py

Needs fontTools (pip install fonttools). Reads the self-hosted font files from node_modules
(`npm ci` first). Writes:
  - public/img/logo-{stacked,horizontal,compact,mark}-{dark,light}.svg   (lettering outlined: no font needed)
  - public/img/favicon.svg
  - src/components/brand/logo-data.ts   (geometry for the inline <Logo /> component)

Then run `node tools/render_brand.mjs` for the PNG favicons, touch icon, org logo and Open Graph image.

The mark (brand identity sheet, 2026-12): a navy rounded tile with a white bracket, a cyan-to-mint B and two mint
AI stars (a main star plus a tiny star; replaced the mint dot on 2026-12-20, backup in docs/brand/logo-v1-dot). Wordmark "BixAIStudio" in Inter (Bix and AI bold, Studio regular). The tile keeps its colours in both themes.
"""
import json
from pathlib import Path

from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.ttLib import TTFont

ROOT = Path(__file__).resolve().parent.parent
FONTS = ROOT / "node_modules" / "@fontsource"
IMG = ROOT / "public" / "img"
DATA_TS = ROOT / "src" / "components" / "brand" / "logo-data.ts"


def load(family, weight):
    return TTFont(str(FONTS / family / "files" / f"{family}-latin-{weight}-normal.woff"))


BOLD = load("inter", 700)  # "Bix", "AI"
REG = load("inter", 400)  # "Studio"


def text_path(font, s, size, tracking_em):
    """Outlined text at baseline y=0 starting at x=0. Returns (path d, width)."""
    scale = size / font["head"].unitsPerEm
    cmap, hmtx, gs = font.getBestCmap(), font["hmtx"], font.getGlyphSet()
    x, parts = 0.0, []
    for i, ch in enumerate(s):
        name = cmap[ord(ch)]
        pen = SVGPathPen(gs)
        gs[name].draw(TransformPen(pen, (scale, 0, 0, -scale, x, 0)))
        if pen.getCommands():
            parts.append(pen.getCommands())
        x += hmtx[name][0] * scale + (tracking_em * size if i < len(s) - 1 else 0)
    return " ".join(parts), x


# Brand identity sheet (2026-12): navy tile, white bracket, cyan-to-mint B, mint AI stars. Icon colours are fixed;
# the wordmark follows the theme. Dark adds a cyan ring so the navy tile reads on the navy page.
NAVY, CYAN_A, CYAN_B, MINT = "#0B132B", "#00B4D8", "#00D2FF", "#00F5A0"
THEMES = {
    "dark": dict(bix="#FFFFFF", ai="#00D2FF", studio="#CBD5E1", ring="#00D2FF", bg=NAVY),
    "light": dict(bix=NAVY, ai="#00A8E8", studio="#334E68", ring=None, bg="#F4F6F9"),
}

ICON = 140  # tile size in viewBox units
# Traced from the JPG sheet: rounded bracket; the B is one stroke whose ">" points into the node and meets both bowls.
BRACKET = "M47 29H37Q31 29 31 35V104Q31 110 37 110H47"
B_PATH = ("M61 29L96 70L61 93V110H88C102 110 112 101 112 90C112 79 105 73 96 70"
          "C103 65 107 58 107 49C107 37 97 29 84 29Z")


def star(cx, cy, r, k):
    """Four-point AI star centred at (cx, cy) with tip radius r; k sets how full the sides are (0 = needle-thin)."""
    c = round(r * k, 2)
    return (f"M{cx} {cy - r}Q{cx + c} {cy - c} {cx + r} {cy}Q{cx + c} {cy + c} {cx} {cy + r}"
            f"Q{cx - c} {cy + c} {cx - r} {cy}Q{cx - c} {cy - c} {cx} {cy - r}Z")


# Owner's pick (version B, 2026-12-20): a fuller main star where the ">" points, and a tiny star up and to the left.
STARS = (star(64, 74, 12.5, 0.32), star(49, 51, 7.5, 0.3))
SW = 9.5
BRACKET_SW = 9
SIZE, TRACK, GAP = 64, -1.2 / 64, 32  # wordmark size, tracking (em), gap between tile and text


def icon(uid, tx, ty, s, ring=None):
    r = f'<rect x="1.25" y="1.25" width="137.5" height="137.5" rx="31" fill="none" stroke="{ring}" stroke-width="2.5"/>' if ring else ""
    return (
        f'<g transform="translate({tx:.2f} {ty:.2f}) scale({s:.4f})">'
        f'<defs><linearGradient id="{uid}-g" x1="0" y1="0" x2="1" y2="1">'
        f'<stop offset="0" stop-color="{CYAN_A}"/><stop offset="0.5" stop-color="{CYAN_B}"/><stop offset="1" stop-color="{MINT}"/>'
        f'</linearGradient></defs>'
        f'<rect width="{ICON}" height="{ICON}" rx="32" fill="{NAVY}"/>{r}'
        f'<path d="{BRACKET}" fill="none" stroke="#FFFFFF" stroke-width="{BRACKET_SW}"/>'
        f'<path d="{B_PATH}" fill="none" stroke="url(#{uid}-g)" stroke-width="{SW}" stroke-linejoin="round"/>'
        + "".join(f'<path d="{d}" fill="{MINT}"/>' for d in STARS) + '</g>'
    )


def words():
    d_bix, w_bix = text_path(BOLD, "Bix", SIZE, TRACK)
    d_ai, w_ai = text_path(BOLD, "AI", SIZE, TRACK)
    d_st, w_st = text_path(REG, "Studio", SIZE, TRACK)
    k = TRACK * SIZE
    return dict(d_bix=d_bix, d_ai=d_ai, d_st=d_st, x_ai=w_bix + k, x_st=w_bix + k + w_ai + k, w=w_bix + k + w_ai + k + w_st)


def wordmark(t, x, base):
    c, W = THEMES[t], words()
    return (
        f'<path transform="translate({x:.2f} {base:.2f})" d="{W["d_bix"]}" fill="{c["bix"]}"/>'
        f'<path transform="translate({x + W["x_ai"]:.2f} {base:.2f})" d="{W["d_ai"]}" fill="{c["ai"]}"/>'
        f'<path transform="translate({x + W["x_st"]:.2f} {base:.2f})" d="{W["d_st"]}" fill="{c["studio"]}"/>'
    ), W["w"]


def wrap(w, h, body):
    return (
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w:.0f} {h:.0f}" role="img" '
        f'aria-label="BixAI Studio">{body}</svg>'
    )


def cap(font, size):
    return font["OS/2"].sCapHeight * size / font["head"].unitsPerEm


def compact_layout():
    pad = 4
    base = pad + ICON / 2 + cap(BOLD, SIZE) / 2
    W = words()
    return dict(pad=pad, tx=pad + ICON + GAP, base=base, W=pad + ICON + GAP + W["w"] + pad, H=ICON + pad * 2)


def compact(t):
    L = compact_layout()
    wm, _ = wordmark(t, L["tx"], L["base"])
    return wrap(L["W"], L["H"], icon(f"c{t}", L["pad"], L["pad"], 1, THEMES[t]["ring"]) + wm)


horizontal = compact


def stacked(t):
    w = words()["w"]
    W, pad = max(w, ICON) + 80, 40
    base = pad + ICON + 48 + cap(BOLD, SIZE)
    wm, _ = wordmark(t, (W - w) / 2, base)
    return wrap(W, base + pad, icon(f"s{t}", (W - ICON) / 2, pad, 1, THEMES[t]["ring"]) + wm)


def mark_only(t):
    return wrap(ICON + 8, ICON + 8, icon(f"m{t}", 4, 4, 1, THEMES[t]["ring"]))


def favicon():
    return wrap(ICON, ICON, icon("fav", 0, 0, 1))


def main():
    IMG.mkdir(parents=True, exist_ok=True)
    for t in THEMES:
        for name, fn in (("stacked", stacked), ("horizontal", horizontal), ("compact", compact), ("mark", mark_only)):
            (IMG / f"logo-{name}-{t}.svg").write_text(fn(t), encoding="utf-8")
    (IMG / "favicon.svg").write_text(favicon(), encoding="utf-8")

    L, W = compact_layout(), words()
    data = {
        "icon": {"size": ICON, "bracket": BRACKET, "b": B_PATH, "stars": list(STARS), "stroke": SW, "bracketStroke": BRACKET_SW,
                 "colors": {"navy": NAVY, "a": CYAN_A, "b": CYAN_B, "mint": MINT}},
        "compact": {
            "viewBox": f"0 0 {L['W']:.0f} {L['H']:.0f}", "pad": L["pad"],
            "bix": {"x": round(L["tx"], 2), "y": round(L["base"], 2), "d": W["d_bix"]},
            "ai": {"x": round(L["tx"] + W["x_ai"], 2), "y": round(L["base"], 2), "d": W["d_ai"]},
            "studio": {"x": round(L["tx"] + W["x_st"], 2), "y": round(L["base"], 2), "d": W["d_st"]},
        },
        "mark": {"viewBox": f"0 0 {ICON + 8} {ICON + 8}", "pad": 4},
    }
    DATA_TS.parent.mkdir(parents=True, exist_ok=True)
    DATA_TS.write_text(
        "// GENERATED by tools/generate_brand.py. Do not edit by hand.\n"
        f"export const logoData = {json.dumps(data, indent=2)} as const;\n",
        encoding="utf-8",
    )
    print("wrote logo SVGs, favicon.svg and", DATA_TS.relative_to(ROOT))


if __name__ == "__main__":
    main()
