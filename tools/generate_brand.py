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

The mark: a B drawn as one stroke. An arrow enters at the waist node, the path splits into two loops (purple
above, cyan below) and meets again. Colours follow the site's tokens (dark: --accent-a/b; light: darker tones).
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


HEAD = load("space-grotesk", 300)  # "BIX AI"
SUB = load("inter", 300)  # "STUDIO"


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


def cap_height(font, size):
    return font["OS/2"].sCapHeight * size / font["head"].unitsPerEm


THEMES = {
    "dark": dict(up="#b3a6f7", lo="#7fe0d6", ink="#ece9ff", sub="#9d9bbd", bg="#07060d", ga="#b3a6f7", gb="#7fe0d6"),
    "light": dict(up="#5b45d6", lo="#0b7a73", ink="#14122a", sub="#5d5b78", bg="#fbfaff", ga="#5b45d6", gb="#0b7a73"),
}

# Mark geometry (viewBox units): bbox x -2..164, y 20..220.
MX0, MY0, MW, MH, SW = -2, 20, 166, 200, 16
MARK_B = "M58 212 V28 H102 A46 46 0 0 1 102 120 H58 M58 120 H110 A46 46 0 0 1 110 212 H58"
MARK_ARROW = "M6 94 L34 120 L6 146"
NODE = (58, 120, SW * 0.62)

BIX_TRACK, GAP, STUDIO_TRACK = 0.16, 0.34, 0.62


def mark_group(t, uid, tx, ty, s):
    c = THEMES[t]
    return (
        f'<g transform="translate({tx:.2f} {ty:.2f}) scale({s:.4f})" fill="none" stroke-width="{SW}" '
        f'stroke-linecap="round" stroke-linejoin="round">'
        f'<defs><linearGradient id="{uid}-m" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="240">'
        f'<stop offset="0.5" stop-color="{c["up"]}"/><stop offset="0.5" stop-color="{c["lo"]}"/></linearGradient></defs>'
        f'<path d="{MARK_B}" stroke="url(#{uid}-m)"/><path d="{MARK_ARROW}" stroke="{c["ink"]}"/>'
        f'<circle cx="{NODE[0]}" cy="{NODE[1]}" r="{NODE[2]:.2f}" fill="{c["ink"]}" stroke="{c["bg"]}" stroke-width="4"/></g>'
    )


def wordmark(t, uid, x, base, size, center=False):
    c = THEMES[t]
    d_bix, w_bix = text_path(HEAD, "BIX", size, BIX_TRACK)
    d_ai, w_ai = text_path(HEAD, "AI", size, BIX_TRACK)
    gap = size * GAP
    total = w_bix + gap + w_ai
    x0 = x - total / 2 if center else x
    svg = (
        f'<defs><linearGradient id="{uid}-t" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="{w_ai:.1f}" y2="0">'
        f'<stop offset="0" stop-color="{c["ga"]}"/><stop offset="1" stop-color="{c["gb"]}"/></linearGradient></defs>'
        f'<path transform="translate({x0:.2f} {base:.2f})" d="{d_bix}" fill="{c["ink"]}"/>'
        f'<path transform="translate({x0 + w_bix + gap:.2f} {base:.2f})" d="{d_ai}" fill="url(#{uid}-t)"/>'
    )
    return svg, total


def studio(t, x, base, size, center=False, rules=False, rule_len=0):
    c = THEMES[t]
    d, w = text_path(SUB, "STUDIO", size, STUDIO_TRACK)
    x0 = x - w / 2 if center else x
    out = f'<path transform="translate({x0:.2f} {base:.2f})" d="{d}" fill="{c["sub"]}"/>'
    if rules:
        mid, pad = base - size * 0.36, size
        out += (
            f'<path d="M{x0 - pad - rule_len:.1f} {mid:.1f} H{x0 - pad:.1f} M{x0 + w + pad:.1f} {mid:.1f} '
            f'H{x0 + w + pad + rule_len:.1f}" stroke="{c["sub"]}" stroke-width="2" stroke-linecap="round" opacity="0.7"/>'
        )
    return out


def wrap(w, h, body):
    return (
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w:.0f} {h:.0f}" role="img" '
        f'aria-label="BIX AI Studio">{body}</svg>'
    )


def stacked(t):
    W, H, uid, ms = 760, 545, f"s{t}", 1.15
    mx, my = W / 2 - (MX0 + MW / 2) * ms, 40 - MY0 * ms
    base = 40 + MH * ms + 70 + 112 * 0.7
    wm, _ = wordmark(t, uid, W / 2, base, 112, center=True)
    return wrap(W, H, mark_group(t, uid, mx, my, ms) + wm + studio(t, W / 2, base + 82, 34, True, True, 70))


def horizontal(t):
    uid, ms, pad, size = f"h{t}", 0.85, 8, 96
    mw, mh = MW * ms, MH * ms
    tx = pad + mw + 44
    base = pad + mh / 2 - 6
    wm, w = wordmark(t, uid, tx, base, size)
    body = mark_group(t, uid, pad - MX0 * ms, pad - MY0 * ms, ms) + wm + studio(t, tx + 4, base + 64, 30)
    return wrap(tx + w + pad, pad * 2 + mh, body)


def compact_layout():
    ms, pad, size = 0.62, 6, 70
    mw, mh = MW * ms, MH * ms
    tx = pad + mw + 30
    base = pad + mh / 2 + cap_height(HEAD, size) / 2
    d_bix, w_bix = text_path(HEAD, "BIX", size, BIX_TRACK)
    d_ai, w_ai = text_path(HEAD, "AI", size, BIX_TRACK)
    gap = size * GAP
    total = w_bix + gap + w_ai
    return dict(
        ms=ms, pad=pad, size=size, tx=tx, base=base, d_bix=d_bix, w_bix=w_bix, d_ai=d_ai, w_ai=w_ai, gap=gap,
        W=tx + total + pad, H=pad * 2 + mh, mx=pad - MX0 * ms, my=pad - MY0 * ms,
    )


def compact(t):
    L, uid = compact_layout(), f"c{t}"
    wm, _ = wordmark(t, uid, L["tx"], L["base"], L["size"])
    return wrap(L["W"], L["H"], mark_group(t, uid, L["mx"], L["my"], L["ms"]) + wm)


def mark_only(t):
    pad, uid = 12, f"m{t}"
    return wrap(MW + pad * 2, MH + pad * 2, mark_group(t, uid, pad - MX0, pad - MY0, 1.0))


def favicon():
    """Dark rounded tile with the dark-theme mark: readable on light and dark browser tabs alike."""
    t, s = "dark", 0.72
    mx, my = (200 - MW * s) / 2 - MX0 * s, (200 - MH * s) / 2 - MY0 * s
    body = f'<rect width="200" height="200" rx="44" fill="{THEMES[t]["bg"]}"/>' + mark_group(t, "fav", mx, my, s)
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" role="img" aria-label="BIX AI Studio">{body}</svg>'


def main():
    IMG.mkdir(parents=True, exist_ok=True)
    for t in THEMES:
        for name, fn in (("stacked", stacked), ("horizontal", horizontal), ("compact", compact), ("mark", mark_only)):
            (IMG / f"logo-{name}-{t}.svg").write_text(fn(t), encoding="utf-8")
    (IMG / "favicon.svg").write_text(favicon(), encoding="utf-8")

    L = compact_layout()
    data = {
        "markB": MARK_B, "markArrow": MARK_ARROW, "node": {"x": NODE[0], "y": NODE[1], "r": round(NODE[2], 2)},
        "strokeWidth": SW,
        "compact": {
            "viewBox": f"0 0 {L['W']:.0f} {L['H']:.0f}", "mark": {"x": round(L["mx"], 2), "y": round(L["my"], 2), "scale": L["ms"]},
            "bix": {"x": round(L["tx"], 2), "y": round(L["base"], 2), "d": L["d_bix"]},
            "ai": {"x": round(L["tx"] + L["w_bix"] + L["gap"], 2), "y": round(L["base"], 2), "d": L["d_ai"], "w": round(L["w_ai"], 1)},
        },
        "mark": {"viewBox": f"0 0 {MW + 24} {MH + 24}", "x": 12 - MX0, "y": 12 - MY0, "scale": 1},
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
