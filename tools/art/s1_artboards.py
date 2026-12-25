#!/usr/bin/env python3
"""Compose the S1 Chợ Tết layers and scene sprites as Claude Design artboards (WI-20261223-02 T-FE-48, A-840, A-841).

Usage:
  s1_artboards.py draw <root>            write <root>/project/*.dc.html (the artboards), <root>/truth/*.png (the same art
                                         at 1080p, for the round-trip check) and <root>/anchors.json
  s1_artboards.py render <root> <out>    render each artboard's own <svg> with rsvg-convert at the artboard's 1x size
                                         (2x of 1080p), join a layer's two 4,096 px tiles, and check that halving the
                                         render gives back the 1080p art exactly; writes <out>/<asset>.png
  s1_artboards.py --self-test

The art is composed afresh from the brief's subject (design spec 2.1, artboard guidance) as pixel art on a 1 px grid at
1080p and written as SVG rects at 2x, one path per colour. Virgo's plate is never read here (FR-265, A-751). No text is
painted: banners are blank red (FR-266). Each layer is periodic across its width so its left and right edges tile.
"""
from __future__ import annotations

import json
import random
import re
import subprocess
import sys
import tempfile
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw

sys.path.insert(0, str(Path(__file__).parent))

from s1_art import GREEN, LUM_BAND, OUT, SKY, W, compose, lum, new, paste_wrap, rgb  # noqa: E402

TILE = W // 2  # one artboard tile at 1080p; 4,096 px at 2x


# --- SVG and artboards --------------------------------------------------------------------------------------------
def to_svg(im: Image.Image, label: str, guide: str = "") -> str:
    """The image as SVG rects at 2x, one path per colour; alpha must be 0 or 255."""
    a = np.array(im.convert("RGBA"))
    assert set(np.unique(a[:, :, 3])) <= {0, 255}, "partial alpha"
    h, w = a.shape[:2]
    key = (a[:, :, 0].astype(np.int64) << 16) | (a[:, :, 1].astype(np.int64) << 8) | a[:, :, 2]
    key[a[:, :, 3] == 0] = -1
    paths: dict[int, list[str]] = {}
    open_: dict[tuple[int, int, int], int] = {}  # (x0, x1, colour) -> start row
    def runs(y):
        row, out, x = key[y], [], 0
        while x < w:
            c, x0 = row[x], x
            while x < w and row[x] == c:
                x += 1
            if c >= 0:
                out.append((x0, x, int(c)))
        return out
    for y in range(h + 1):
        cur = set(runs(y)) if y < h else set()
        for r in list(open_):
            if r not in cur:
                y0 = open_.pop(r)
                paths.setdefault(r[2], []).append(f"M{r[0]} {y0}h{r[1] - r[0]}v{y - y0}h-{r[1] - r[0]}z")
        for r in cur:
            open_.setdefault(r, y)
    body = "".join(f'<path fill="#{c:06X}" d="{"".join(v)}"/>' for c, v in sorted(paths.items()))
    return (f'<svg xmlns="http://www.w3.org/2000/svg" width="{2 * w}" height="{2 * h}" viewBox="0 0 {w} {h}" '
            f'shape-rendering="crispEdges" role="img" aria-label="{label}">{body}{guide}</svg>')


def artboard(title: str, svg: str, w2: int, h2: int, note: str) -> str:
    return f"""<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>{title}</title>
<script src="./support.js"></script>
</head>
<body>
<x-dc>
<helmet>
<style>
body{{margin:0}}
</style>
</helmet>
<div style="width: {w2}px; height: {h2}px; position: relative" data-note="{note}">
{svg}
</div>
</x-dc>
<script type="text/x-dc" data-dc-script data-props='{{"$preview":{{"width":{w2},"height":{h2}}}}}'>
class Component extends DCLogic {{
renderVals() {{
return {{}};
}}
}}
</script>
</body>
</html>
"""


def guide_svg(anchors: dict, top: int, x0: int) -> str:
    """The anchor guide (hidden on export): stage-px anchors drawn in this tile's 1080p coordinates."""
    marks = []
    for kind, items in anchors.items():
        if kind in ("tileWidth",):
            continue
        for p in items:
            y = p["y"] * 1.5 - top
            if "x" not in p:  # the lion lane: a line across the tile
                marks.append(f'<rect x="0" y="{y - 0.5:.1f}" width="{TILE}" height="1" fill="#00E0FF"><title>{kind}</title></rect>')
                continue
            for x in [p["x"] * 1.5 - x0]:
                if -4 <= x <= TILE + 4:
                    marks.append(f'<rect x="{x - 2:.1f}" y="{y - 2:.1f}" width="4" height="4" fill="#00E0FF"><title>{kind}</title></rect>')
    return f'<g id="anchor-guide" display="none">{"".join(marks)}</g>'


LAYER_TOP = {"far-sky": 72, "far-roofs": 72, "mid": 161, "fence": 261, "near": 928}  # 1080p


def boards(art: dict[str, Image.Image], anchors: dict) -> dict[str, tuple[str, int, int]]:
    """{file name: (html, w, h)} at 2x: each layer as two 4,096 px tiles, each sheet as one artboard."""
    out = {}
    for name, top in LAYER_TOP.items():
        im = art[name]
        for i, half in enumerate("ab"):
            crop = im.crop((i * TILE, 0, (i + 1) * TILE, im.height))
            svg = to_svg(crop, f"S1 {name}, tile {half.upper()}", guide_svg(anchors, top, i * TILE))
            out[f"s1-{name}-{half}.dc.html"] = (artboard(f"S1 {name} {half.upper()}", svg, 2 * TILE, 2 * im.height,
                                                         f"S1 Chợ Tết {name}, tile {half.upper()} of 2, 2x of 1080p"),
                                                2 * TILE, 2 * im.height)
    for name, im in art.items():
        if name in LAYER_TOP:
            continue
        svg = to_svg(im, f"anim {name}")
        out[f"anim-{name}.dc.html"] = (artboard(f"anim {name}", svg, 2 * im.width, 2 * im.height,
                                                f"{name} sheet, 2x of 1080p"), 2 * im.width, 2 * im.height)
    return out


def extract_svg(html: str) -> str:
    m = re.search(r"<svg .*?</svg>", html, re.S)
    if not m:
        raise ValueError("no <svg> in the artboard")
    return m.group(0)


def rsvg(svg: str, png: Path) -> None:
    with tempfile.NamedTemporaryFile("w", suffix=".svg", delete=False, encoding="utf-8") as f:
        f.write(svg)
    subprocess.run(["rsvg-convert", "-f", "png", "-o", str(png), f.name], check=True)
    Path(f.name).unlink()


def render(root: Path, out: Path) -> list[str]:
    """Render every artboard's own SVG at its 1x size, join tiles, and check the round trip to the 1080p art."""
    out.mkdir(parents=True, exist_ok=True)
    errs = []
    files = sorted((root / "project").glob("*.dc.html"))
    pngs: dict[str, list[Path]] = {}
    for f in files:
        stem = f.name[: -len(".dc.html")]
        if not stem.startswith(("s1-", "anim-")):
            continue
        png = out / "tiles" / f"{stem}.png"
        png.parent.mkdir(exist_ok=True)
        rsvg(extract_svg(f.read_text(encoding="utf-8")), png)
        asset = stem[3:-2] if stem.startswith("s1-") else stem[5:]
        pngs.setdefault(asset, []).append(png)
    for asset, parts in pngs.items():
        ims = [Image.open(p).convert("RGBA") for p in sorted(parts)]
        full = new(sum(i.width for i in ims), ims[0].height)
        x = 0
        for i in ims:
            full.paste(i, (x, 0))
            x += i.width
        full.save(out / f"{asset}.png")
        truth = Image.open(root / "truth" / f"{asset}.png").convert("RGBA")
        half = full.resize((full.width // 2, full.height // 2), Image.Resampling.NEAREST)
        a, b = np.array(half), np.array(truth)
        a[a[:, :, 3] == 0] = 0
        b[b[:, :, 3] == 0] = 0
        if a.shape != b.shape or not np.array_equal(a, b):
            errs.append(f"{asset}: the halved render differs from the 1080p art")
    return errs


def palette_check(art: dict[str, Image.Image]) -> list[str]:
    """Colours in the tag band (mid, the fence) inside the luminance band 0.157 to 0.175 (NFR-134)."""
    bad = []
    # the sprites drawn in the tag band count too: crowd, lanterns, awnings, branches, lion (design spec 2.1 anchors)
    band = [n for n in art if n.startswith(("crowd", "lion", "lantern", "awning", "branch"))]
    # far sky and roofs show in the tag band through the gaps between houses, so they count too
    for name, im in [("mid", art["mid"]), ("fence", art["fence"]), ("far-sky", art["far-sky"]),
                     ("far-roofs", art["far-roofs"])] + [(n, art[n]) for n in band]:
        cols = {c for c in im.getcolors(1 << 20) or [] for c in [c[1]] if c[3] == 255}
        for c in cols:
            h = "#%02X%02X%02X" % c[:3]
            if LUM_BAND[0] <= lum(h) <= LUM_BAND[1]:
                bad.append(f"{name} {h} luminance {lum(h):.3f}")
    return bad


def draw(root: Path) -> int:
    art, anchors, meta = compose()
    (root / "project").mkdir(parents=True, exist_ok=True)
    (root / "truth").mkdir(parents=True, exist_ok=True)
    for name, im in art.items():
        im.save(root / "truth" / f"{name}.png")
    for fname, (html, w, h) in boards(art, anchors).items():
        (root / "project" / fname).write_text(html, encoding="utf-8")
    (root / "anchors.json").write_text(json.dumps(anchors, indent=1, ensure_ascii=False) + "\n", encoding="utf-8")
    print(json.dumps(meta), "palette:", palette_check(art) or "clear of the band")
    return 0 if meta["far_roofs_clear"] >= 0.6 and not palette_check(art) else 1


def self_test() -> int:
    ok = True

    def expect(label, cond):
        nonlocal ok
        print(f"{'ok  ' if cond else 'FAIL'} {label}")
        ok &= bool(cond)

    im = new(40, 12)
    d = ImageDraw.Draw(im)
    d.rectangle((3, 2, 20, 9), fill="#C8322E")
    d.rectangle((10, 4, 30, 11), fill="#2E7D78")
    d.point((39, 0), fill=OUT)
    svg = to_svg(im, "t")
    with tempfile.TemporaryDirectory() as td:
        p = Path(td) / "t.png"
        rsvg(svg, p)
        r = Image.open(p).convert("RGBA")
        expect(f"the SVG renders at 2x ({r.size})", r.size == (80, 24))
        half = np.array(r.resize((40, 12), Image.Resampling.NEAREST))
        src = np.array(im)
        half[half[:, :, 3] == 0] = 0
        expect("halving the render gives the art back exactly", np.array_equal(half, src))
        expect("the render has no partial alpha", set(np.unique(np.array(r)[:, :, 3])) <= {0, 255})
    t = new(10, 3)
    paste_wrap(t, Image.new("RGBA", (4, 1), (255, 0, 0, 255)), 8, 1)
    a = np.array(t)[1, :, 0]
    expect("paste_wrap carries over the right edge to the left", list(a) == [255, 255, 0, 0, 0, 0, 0, 0, 255, 255])
    expect("a colour in the rim band is found", LUM_BAND[0] <= lum("#707070") <= LUM_BAND[1])
    art, anchors, meta = compose()
    expect(f"far roofs clear over 60% ({meta['far_roofs_clear']:.0%})", meta["far_roofs_clear"] >= 0.6)
    expect("tag-band colours are outside the rim band", not palette_check(art))
    expect("mid rows 144 to 163 are opaque", np.array(art["mid"])[144:, :, 3].min() == 255)
    expect("the fence's bottom row is on the track line", art["fence"].getchannel("A").getbbox()[3] == 64)
    expect("crowd anchors never overlap (56 to 72 apart, with the wrap)",
           all(56 <= g <= 72 for g in np.diff([p["x"] for p in anchors["crowd"]] + [anchors["crowd"][0]["x"] + anchors["tileWidth"]])))
    print("self-test", "PASS" if ok else "FAIL")
    return 0 if ok else 1


# --- background gate board (stage 1280 x 720, drawn at 1080p and halved to 720p by box filter) -----------------------
PARALLAX = {"far-sky": 0.25, "far-roofs": 0.25, "mid": 0.6, "fence": 1.0, "near": 1.0}
TRACK = ("#C8704F", "#C06A4A")
FEET_BANDS = (216.7, 296, 375.3, 454.7, 534, 613.3)  # stage px, design spec tokens layout.ny.feet-bands
DUSK = "#2A1A5E"


def view(stage: Path, scroll: float, t_ms: int, finish: bool) -> Image.Image:
    """One S1 frame at 1080p from the staged layers, sheets and anchors: the draw order of design spec 2.1."""
    bg, anim = stage / "bg" / "s1", stage / "anim"
    a = json.loads((bg / "anchors.json").read_text(encoding="utf-8"))
    parts = json.loads((anim / "parts.json").read_text(encoding="utf-8"))
    sheet = {p: [Image.open(anim / f).convert("RGBA") for f in fs] for p, fs in parts.items()}
    lay = {n: Image.open(bg / f"{n}.webp").convert("RGBA") for n in PARALLAX}
    c = Image.new("RGBA", (1920, 1080), (0, 0, 0, 255))
    d = ImageDraw.Draw(c)
    d.rectangle((0, 0, 1919, 71), fill="#1E1B4B")  # stage 0 to 48: the app's header bar (mockup), not scenery

    def tiled(name, y):
        im = lay[name]
        x = -((scroll * PARALLAX[name] * 1.5) % im.width)
        while x < 1920:
            c.alpha_composite(im, (round(x), y)) if x >= 0 else c.alpha_composite(im.crop((round(-x), 0, im.width, im.height)), (0, y))
            x += im.width

    def put(img, x, y, ox, oy):  # x, y in 1080p; origin as arena.ts (ox, oy of the sprite)
        x0, y0 = round(x - ox * img.width), round(y - oy * img.height)
        if x0 + img.width <= 0 or x0 >= 1920:
            return
        if x0 < 0:
            img, x0 = img.crop((-x0, 0, img.width, img.height)), 0
        c.alpha_composite(img, (x0, max(0, y0)))

    def cell(img, frames, f):
        w = img.width // frames
        return img.crop((w * f, 0, w * (f + 1), img.height))

    def each(kind, par):
        tw = a["tileWidth"]
        tile = -((scroll * par) % tw)
        while tile < 1280 + tw:
            for k, p in enumerate(a[kind]):
                yield k, (tile + p["x"]) * 1.5, p["y"] * 1.5
            tile += tw

    tiled("far-sky", LAYER_TOP["far-sky"])
    if finish:  # A-764: dusk over the far sky only, 40% at stage 48 to 15% at 175.3
        ov = Image.new("RGBA", (1920, 1080), (0, 0, 0, 0))
        od = ImageDraw.Draw(ov)
        for y in range(48, 176, 4):
            al = round(255 * (0.40 + (0.15 - 0.40) * (y - 48) / 127.3))
            od.rectangle((0, round(y * 1.5), 1919, round((y + 4) * 1.5) - 1), fill=rgb(DUSK) + (al,))
        c.alpha_composite(ov)
    for k, x, y in each("sun", 0):
        put(sheet["sun"][0], x, y, 0.5, 1)
    for k, x, y in each("cloud", 0.1):
        x -= (t_ms / 1000) * (4 + k % 5) * 1.5
        put(sheet["clouds"][k % len(sheet["clouds"])], x % (a["tileWidth"] * 1.5), y, 0.5, 1)
    tiled("far-roofs", LAYER_TOP["far-roofs"])
    tiled("mid", LAYER_TOP["mid"])
    for k, x, y in each("lantern", 0.6):
        put(sheet["lanterns"][k % len(sheet["lanterns"])], x, y, 0.5, 0)
    for k, x, y in each("branch", 0.6):
        put(sheet["branches"][k % len(sheet["branches"])], x, y, 0.5, 1)
    for k, x, y in each("awning", 0.6):
        put(cell(sheet["awnings"][k % len(sheet["awnings"])], 4, 0), x, y, 0.5, 1)
    for k, x, y in each("crowd", 0.6):
        put(cell(sheet["crowd"][k % len(sheet["crowd"])], 6, (t_ms // 125 + 2 * k) % 6), x, y, 0.5, 1)
    lion = sheet["lion"][0]
    put(cell(lion, 8, (t_ms // 100) % 8), 1920 * 0.45, a["lionLane"][0]["y"] * 1.5, 0, 1)
    tiled("fence", LAYER_TOP["fence"])
    for i in range(5):  # the code-drawn track: alternating bands and the four lane lines
        y0, y1 = round(FEET_BANDS[i] * 1.5), round(FEET_BANDS[i + 1] * 1.5) if i < 4 else 928
        d.rectangle((0, y0, 1919, y1 - 1), fill=TRACK[i % 2])
    for y in FEET_BANDS[1:5]:
        d.rectangle((0, round(y * 1.5) - 1, 1919, round(y * 1.5)), fill="#F3E3D3")
    tiled("near", LAYER_TOP["near"])
    d.rectangle((0, 984, 1919, 1079), fill="#1E1B4B")  # stage 656 to 720: the app's bottom bar (mockup), not scenery
    return c


def board(stage: Path, out: Path) -> int:
    out.mkdir(parents=True, exist_ok=True)
    shots = {"s1-race": view(stage, 1800, 2375, False), "s1-finish": view(stage, 9000, 5250, True)}
    for name, im in shots.items():
        im.save(out / f"{name}-1080p.png")
        im.convert("RGB").resize((1280, 720), Image.Resampling.BOX).save(out / f"{name}.png")
    both = Image.new("RGB", (1280, 720), "#1B1B1F")
    for i, name in enumerate(shots):
        both.paste(Image.open(out / f"{name}.png").resize((1280, 360), Image.Resampling.BOX).crop((0, 0, 1280, 356)), (0, i * 360 + 2))
    both.save(out / "s1-gate-board.png")
    print("\n".join(str(out / f"{n}.png") for n in shots), out / "s1-gate-board.png", sep="\n")
    return 0


def main(argv: list[str]) -> int:
    if argv[:1] == ["--self-test"]:
        return self_test()
    if argv[:1] == ["draw"] and len(argv) == 2:
        return draw(Path(argv[1]))
    if argv[:1] == ["board"] and len(argv) == 3:
        return board(Path(argv[1]), Path(argv[2]))
    if argv[:1] == ["render"] and len(argv) == 3:
        errs = render(Path(argv[1]), Path(argv[2]))
        print("\n".join(errs) or "round trip exact")
        return 1 if errs else 0
    print(__doc__, file=sys.stderr)
    return 2


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
