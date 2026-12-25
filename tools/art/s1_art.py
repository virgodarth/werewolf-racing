"""The S1 Chợ Tết art, revision 2 (background gate 1: "Redraw richer"), as 1080p pixel art (WI-20261223-02 T-FE-48).

Composed afresh from the brief's subject (design spec 2.1, artboard guidance); Virgo's plate is never read here
(FR-265, A-751). No painted text: banners and scrolls are blank (FR-266). Every layer is periodic across its width so
its edges tile. s1_artboards.py turns these images into Claude Design artboards and renders them back.
"""
from __future__ import annotations

import math
import random

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

W = 4096  # 1080p layer width (NFR-131 cap)
OUT = "#603B32"
LUM_BAND = (0.157, 0.175)
BAYER = np.array([[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]])

SKY = ["#8A4BA6", "#D4629A", "#F78A78", "#FFB45E"]
FAR_H = 191  # far band, 1080p y 72 to 263
DROP = 53    # the street stands 53 px lower than at background gate 1 (five equal 119 px lanes); its pixels are unchanged
FAR = dict(roof="#A0605E", roofl="#B47A70", roofd="#84505A", wall="#D8A88A", walll="#E4BC9C", walld="#BC8E7C",
           win="#8A6A78", tree="#7A5A78", treel="#93708A", sky="#C77F86")
ROOF = dict(base="#C25A3A", light="#DE7A4E", dark="#7E3226", side="#A44630", cap="#6A2620", capl="#9A3E2E")
WALLS = ["#F0B43C", "#EEBB4A", "#E8A93A"]
WALL = dict(light="#FFD466", dark="#C8862E", stain="#D49A38", crack="#9A6A30")
TEAL = dict(base="#28706C", light="#3E928A", dark="#1A4E4C", frame="#5A3422")
WOOD = dict(base="#4A2C1E", light="#6E4228", dark="#2E1A12", deep="#1E110C", beam="#5C3622", beaml="#8A5634")
RED, RED_D, RED_L = "#E8423A", "#A3221F", "#FF7A5C"
GOLD, GOLD_D, GOLD_L = "#F4A93A", "#C77D22", "#FFD77A"
JADE, JADE_D = "#2FA37A", "#1E7556"
WHITE = "#FBF3E4"
SKIN, SKIN_D, HAIR, HAIR_L = "#EDBB92", "#C98D66", "#2A1A14", "#4A3024"
CORD = "#5A1A16"
GREEN = dict(d="#2F5E2A", m="#3F7A34", l="#67A443", ll="#8CC152", leaf="#3E8A38", leafd="#24532A")
MELON = dict(d="#24552A", m="#2F6B2E", s="#9BC45A", r="#E2433F", rd="#B8302C", rind="#F4E9C8", seed="#2A1A14")
BANH = dict(m="#36703A", d="#24532A", l="#6FA84A", tie="#E9D9A6")


def rgb(h: str) -> tuple[int, int, int]:
    return int(h[1:3], 16), int(h[3:5], 16), int(h[5:7], 16)


def rgba(h: str) -> np.ndarray:
    return np.array(rgb(h) + (255,), dtype=np.uint8)


def lum(h: str) -> float:
    lin = [(v / 255 / 12.92) if v / 255 <= 0.04045 else ((v / 255 + 0.055) / 1.055) ** 2.4 for v in rgb(h)]
    return 0.2126 * lin[0] + 0.7152 * lin[1] + 0.0722 * lin[2]


def new(w: int, h: int) -> Image.Image:
    return Image.new("RGBA", (w, h), (0, 0, 0, 0))


def outline(im: Image.Image, colour: str = OUT) -> Image.Image:
    """A 1 px outline around the opaque silhouette (8-neighbour), inside the image's margin."""
    a = im.getchannel("A")
    grown = a.filter(ImageFilter.MaxFilter(3))
    ring = Image.eval(Image.composite(Image.new("L", a.size, 0), grown, a), lambda v: 255 if v else 0)
    out = im.copy()
    out.paste(Image.new("RGBA", im.size, rgb(colour) + (255,)), (0, 0), ring)
    return out


def paste_wrap(dst: Image.Image, src: Image.Image, x: int, y: int) -> None:
    """Paste with wrap-around across the layer width, so the left and right edges tile."""
    for dx in (-dst.width, 0, dst.width):
        xx = x + dx
        if xx < dst.width and xx + src.width > 0:
            if xx >= 0:
                dst.alpha_composite(src, (xx, y))
            else:
                dst.alpha_composite(src.crop((-xx, 0, src.width, src.height)), (0, y))


def fix_band(im: Image.Image) -> Image.Image:
    """NFR-134: any colour at relative luminance 0.157 to 0.175 is darkened just below the band (tags keep 3:1)."""
    a = np.array(im)
    cols = {tuple(c) for c in a.reshape(-1, 4)[a.reshape(-1, 4)[:, 3] == 255][:, :3]}
    for c in cols:
        h = "#%02X%02X%02X" % c
        if LUM_BAND[0] <= lum(h) <= LUM_BAND[1]:
            k = 1.0
            while LUM_BAND[0] - 0.01 < lum("#%02X%02X%02X" % tuple(int(v * k) for v in c)):
                k -= 0.02
            m = (a[:, :, 0] == c[0]) & (a[:, :, 1] == c[1]) & (a[:, :, 2] == c[2]) & (a[:, :, 3] == 255)
            a[m, :3] = [int(v * k) for v in c]
    return Image.fromarray(a)


def mask_of(size, poly=None, box=None, ellipse=None) -> np.ndarray:
    m = Image.new("L", size, 0)
    d = ImageDraw.Draw(m)
    if poly:
        d.polygon(poly, fill=255)
    if box:
        d.rectangle(box, fill=255)
    if ellipse:
        d.ellipse(ellipse, fill=255)
    return np.array(m) > 0


def paint(t: Image.Image, m: np.ndarray, fn) -> None:
    """Colour each masked pixel by fn(xs, ys) -> an (n, 4) array."""
    a = np.array(t)
    ys, xs = np.nonzero(m)
    if len(xs):
        a[ys, xs] = fn(xs, ys)
        t.paste(Image.fromarray(a))


def pick(cond_list, colours, default):
    out = np.tile(rgba(default), (len(cond_list[0]) if cond_list else 0, 1))
    for cond, c in zip(reversed(cond_list), reversed(colours)):
        out[cond] = rgba(c)
    return out


def tile_roof(t: Image.Image, poly, row=5, col=4, pal=ROOF) -> None:
    """Barrel tiles: a shadow line under each course, a lit and a shaded rib per tile, staggered by course."""
    m = mask_of(t.size, poly=poly)
    ys_all = np.nonzero(m)[0]
    if not len(ys_all):
        return
    top, bot = ys_all.min(), ys_all.max()

    def fn(xs, ys):
        yy = (ys - top) % row
        xx = (xs + ((ys - top) // row) % 2 * (col // 2)) % col
        return pick([ys >= bot - 1, yy == 0, (yy == 1) & (xx == 0), xx == 0, xx == col - 1, yy == row - 1],
                    [pal["dark"], pal["dark"], pal["light"], pal["light"], pal["side"], pal["side"]], pal["base"])
    paint(t, m, fn)


def dither_fill(t: Image.Image, box, c1: str, c2: str, level_top: float, level_bot: float) -> None:
    """c2 over c1 with Bayer dithering, its share running from level_top to level_bot down the box."""
    x0, y0, x1, y1 = box
    m = mask_of(t.size, box=box)

    def fn(xs, ys):
        lv = level_top + (level_bot - level_top) * (ys - y0) / max(1, y1 - y0)
        return pick([BAYER[ys % 4, xs % 4] < lv * 16], [c2], c1)
    paint(t, m, fn)


def plaster(t: Image.Image, box, base: str, rng: random.Random) -> None:
    d = ImageDraw.Draw(t)
    x0, y0, x1, y1 = box
    d.rectangle(box, fill=base)
    dither_fill(t, (x0, y0, x1, y0 + 5), base, WALL["dark"], 0.9, 0.1)  # shadow under the eave
    for _ in range((x1 - x0) * (y1 - y0) // 260):  # weathered patches
        px, py = rng.randint(x0 + 2, x1 - 6), rng.randint(y0 + 6, y1 - 3)
        c = rng.choice((WALL["light"], WALL["light"], WALL["dark"], WALL["stain"]))
        d.rectangle((px, py, px + rng.randint(2, 7), py + rng.randint(0, 2)), fill=c)
    for _ in range((x1 - x0) // 60):  # hairline cracks
        px, py = rng.randint(x0 + 4, x1 - 4), rng.randint(y0 + 8, y1 - 8)
        for i in range(rng.randint(3, 7)):
            d.point((px + i // 2 * rng.choice((-1, 1)), py + i), fill=WALL["crack"])
    d.rectangle((x0, y0, x0 + 1, y1), fill=WALL["dark"])  # pilasters at the party walls
    d.rectangle((x1 - 1, y0, x1, y1), fill=WALL["dark"])
    d.rectangle((x0 + 2, y0, x0 + 2, y1), fill=WALL["light"])


def shutter_window(d: ImageDraw.ImageDraw, cx: int, top: int, h: int, w: int = 22, open_: bool = False) -> None:
    x0, x1 = cx - w // 2, cx + w // 2 - 1
    d.rectangle((x0 - 2, top - 2, x1 + 2, top + h + 1), fill=TEAL["frame"])
    if open_:  # dark room behind, leaves folded out to the sides
        d.rectangle((x0, top, x1, top + h - 1), fill=WOOD["deep"])
        d.rectangle((x0 + 2, top + 2, x1 - 2, top + 4), fill=WOOD["dark"])
        for lx in (x0 - 9, x1 + 3):
            d.rectangle((lx, top, lx + 6, top + h - 1), fill=TEAL["base"])
            for sy in range(top + 1, top + h - 1, 2):
                d.line((lx + 1, sy, lx + 5, sy), fill=TEAL["dark"])
            d.line((lx, top, lx, top + h - 1), fill=TEAL["light"])
    else:
        d.rectangle((x0, top, x1, top + h - 1), fill=TEAL["base"])
        for sy in range(top + 1, top + h - 1, 2):
            d.line((x0 + 1, sy, x1 - 1, sy), fill=TEAL["dark"])
        d.line((x0, top, x0, top + h - 1), fill=TEAL["light"])
        d.line((cx, top, cx, top + h - 1), fill=TEAL["frame"])
        d.line((cx + 1, top, cx + 1, top + h - 1), fill=TEAL["light"])
    d.rectangle((x0 - 3, top + h + 2, x1 + 3, top + h + 3), fill=WALL["light"])  # sill
    d.line((x0 - 3, top + h + 4, x1 + 3, top + h + 4), fill=WALL["dark"])


def blank_scroll(d: ImageDraw.ImageDraw, x: int, y0: int, y1: int, w: int = 6) -> None:
    """A câu đối scroll, blank: red with a gold edge (FR-266, no painted text)."""
    d.rectangle((x - 1, y0 - 2, x + w, y0), fill=WOOD["beam"])
    d.rectangle((x, y0, x + w - 1, y1), fill=RED_D)
    d.rectangle((x + 1, y0 + 1, x + w - 2, y1 - 1), fill=RED)
    d.line((x + 1, y0 + 1, x + 1, y1 - 1), fill=GOLD)


def shopfront(t: Image.Image, x0: int, x1: int, top: int, bot: int, rng: random.Random, scrolls: bool) -> None:
    """The ground floor behind the crowd: lit plaster with dark doorways and wooden pillars (clearly light or
    clearly dark for the tag band, NFR-134)."""
    d = ImageDraw.Draw(t)
    plaster(t, (x0, top, x1, bot), rng.choice(WALLS), rng)
    d.rectangle((x0, top, x1, top + 2), fill=WOOD["beam"])
    d.line((x0, top, x1, top), fill=WOOD["beaml"])
    dither_fill(t, (x0, top + 3, x1, top + 8), WALL["dark"], WALL["light"], 0.0, 0.0)
    dither_fill(t, (x0 + 2, top + 3, x1 - 2, top + 7), rng.choice(WALLS), WALL["dark"], 0.9, 0.2)
    n = max(1, (x1 - x0) // 60)
    for i in range(n):  # open shop doorways: dark rooms with dim shelves of goods, lit at the threshold
        cx = x0 + round((i + 0.5) * (x1 - x0) / n) + rng.randint(-6, 6)
        dw = rng.randint(14, 19)
        d.rectangle((cx - dw - 2, top + 8, cx + dw + 2, bot), fill=WOOD["beam"])
        d.line((cx - dw - 2, top + 8, cx - dw - 2, bot), fill=WOOD["beaml"])
        d.rectangle((cx - dw, top + 10, cx + dw, bot), fill=WOOD["deep"])
        for sy in (top + 16, top + 26):
            d.line((cx - dw + 2, sy, cx + dw - 2, sy), fill=WOOD["dark"])
            for gx in range(cx - dw + 3, cx + dw - 3, 4):
                d.rectangle((gx, sy - 3, gx + 2, sy - 1), fill=rng.choice((RED_D, GOLD_D, "#5A3A22", BANH["d"])))
        for bx in range(cx - dw, cx + dw + 1, 5):  # the folded board doors at the sides
            d.line((bx, top + 10, bx, top + 13), fill=WOOD["light"])
        if scrolls:
            blank_scroll(d, cx - dw - 10, top + 10, top + 38)
            blank_scroll(d, cx + dw + 5, top + 10, top + 38)


def ridge_cap(d: ImageDraw.ImageDraw, x0: int, x1: int, y: int) -> None:
    d.rectangle((x0, y - 3, x1, y), fill=ROOF["cap"])
    d.line((x0, y - 3, x1, y - 3), fill=ROOF["capl"])
    for x in range(x0 + 3, x1 - 2, 6):
        d.point((x, y - 2), fill=ROOF["capl"])
    for ex, s in ((x0, -1), (x1, 1)):  # curled ends
        d.rectangle((ex + min(0, 3 * s), y - 6, ex + max(0, 3 * s), y - 3), fill=ROOF["cap"])
        d.point((ex + 3 * s, y - 7), fill=ROOF["cap"])
        d.point((ex + s, y - 5), fill=ROOF["capl"])


def house(w: int, rng: random.Random, kind: str) -> tuple[Image.Image, list[int]]:
    """A two-storey shophouse front w wide plus 9 px of eave each side; rows as the mid layer's (y = 161 + row).

    Main roof to row 36 (a hipped roof, or a front gable on "gable" houses), upper storey 36 to 82 (big teal shutters,
    a balcony on some), a tiled pent roof 82 to 91, the dark shopfront 91 to 140 behind the crowd strip. Returns the
    image and the local x of its lantern points (between the windows).
    """
    ov = 9
    t = new(w + 2 * ov, 164)
    d = ImageDraw.Draw(t)
    L, R = ov, ov + w - 1
    base = rng.choice(WALLS)
    ridge, eave = rng.randint(0, 4), 40
    plaster(t, (L, eave, R, 83), base, rng)
    bays = 2 if w < 175 else 3
    xs = [L + round((b + 0.5) * (R - L) / bays) for b in range(bays)]
    if kind == "balcony":
        bx0, bx1 = L + 10, R - 10
        d.rectangle((bx0, 46, bx1, 76), fill=WOOD["deep"])
        for cx in xs:
            d.rectangle((cx - 10, 50, cx + 10, 76), fill=WOOD["dark"])
            d.rectangle((cx - 10, 50, cx + 10, 51), fill=WOOD["beam"])
            d.rectangle((cx - 8, 54, cx - 1, 62), fill="#7A5A2A")  # warm lamplight inside
        for px in (bx0, bx1 - 2, *[(xs[i] + xs[i + 1]) // 2 for i in range(len(xs) - 1)]):
            d.rectangle((px, 44, px + 2, 80), fill=WOOD["beam"])
            d.line((px, 44, px, 80), fill=WOOD["beaml"])
        d.rectangle((bx0, 64, bx1, 65), fill=WOOD["beaml"])
        for x in range(bx0 + 3, bx1 - 2, 4):
            d.rectangle((x, 66, x + 1, 76), fill=WOOD["beam"])
        d.rectangle((bx0 - 2, 77, bx1 + 2, 80), fill=WOOD["beam"])
        d.line((bx0 - 2, 77, bx1 + 2, 77), fill=WOOD["beaml"])
        for x in range(bx0 + 8, bx1 - 8, 22):  # potted mai and chrysanthemums on the rail
            d.rectangle((x, 59, x + 6, 63), fill=RED_D)
            d.line((x, 59, x + 6, 59), fill=RED)
            for fx, fy in ((x, 54), (x + 3, 52), (x + 6, 55), (x + 2, 56), (x + 5, 57)):
                d.rectangle((fx, fy, fx + 1, fy + 1), fill=GOLD_L if (fx + fy) % 2 else GOLD)
    else:
        for cx in xs:
            shutter_window(d, cx, 49, 26, 24, open_=(kind in ("open", "gable") and cx == xs[len(xs) // 2]))
    if kind == "banner":  # a blank red sign board between the storeys (no text, FR-266)
        cx = (L + R) // 2
        d.rectangle((cx - 26, 38, cx + 26, 43), fill=RED)
        d.rectangle((cx - 26, 38, cx + 26, 38), fill=GOLD)
        d.rectangle((cx - 26, 43, cx + 26, 43), fill=RED_D)
    tile_roof(t, [(L - 7, 91), (R + 7, 91), (R + 3, 83), (L - 3, 83)], row=4, col=4)
    d.rectangle((L - 7, 90, R + 7, 91), fill=ROOF["dark"])
    shopfront(t, L, R, 92, 140, rng, kind in ("banner", "open", "gable"))
    tile_roof(t, [(0, eave), (w + 2 * ov - 1, eave), (R - 18, ridge), (L + 18, ridge)])
    d.rectangle((0, eave - 1, w + 2 * ov - 1, eave), fill=ROOF["dark"])
    d.line((0, eave + 1, w + 2 * ov - 1, eave + 1), fill=WALL["dark"])
    ridge_cap(d, L + 16, R - 16, ridge)
    if kind == "gable":  # a plastered front gable with bargeboards and a round vent
        cx, gw = (L + R) // 2, min(46, w // 3)
        d.polygon([(cx - gw, eave), (cx + gw, eave), (cx, ridge + 2)], fill=base)
        dither_fill(t, (cx - gw + 8, eave - 8, cx + gw - 8, eave - 1), base, WALL["dark"], 0.0, 0.5)
        for s in (-1, 1):
            d.line((cx, ridge + 1, cx + s * (gw + 2), eave), fill=ROOF["cap"], width=3)
            d.line((cx, ridge, cx + s * (gw + 2), eave - 1), fill=ROOF["capl"])
        d.ellipse((cx - 5, ridge + 14, cx + 5, ridge + 24), fill=WOOD["dark"])
        d.ellipse((cx - 3, ridge + 16, cx + 3, ridge + 22), fill=TEAL["base"])
        d.line((cx - 3, ridge + 19, cx + 3, ridge + 19), fill=WOOD["dark"])
        d.rectangle((cx - gw, eave - 2, cx + gw, eave), fill=WALL["light"])
    lanterns = [L + 6] + [(xs[i] + xs[i + 1]) // 2 for i in range(len(xs) - 1)]
    return outline(t), lanterns


def annex(w: int, rng: random.Random) -> Image.Image:
    """A low one-storey link between houses: the far roofs show above it."""
    t = new(w + 12, 164)
    d = ImageDraw.Draw(t)
    plaster(t, (6, 62, w + 5, 92), rng.choice(WALLS), rng)
    shutter_window(d, (w + 12) // 2, 68, 18, 18)
    tile_roof(t, [(0, 62), (w + 11, 62), (w - 4, 46), (16, 46)], row=4)
    d.rectangle((0, 61, w + 11, 62), fill=ROOF["dark"])
    ridge_cap(d, 15, w - 4, 46)
    shopfront(t, 6, w + 5, 92, 140, rng, False)
    return outline(t)


def court_wall(w: int, rng: random.Random) -> Image.Image:
    t = new(w, 164)
    d = ImageDraw.Draw(t)
    plaster(t, (0, 98, w - 1, 140), rng.choice(WALLS), rng)
    tile_roof(t, [(0, 98), (w - 1, 98), (w - 1, 93), (0, 93)], row=3, col=4)
    d.rectangle((0, 112, w - 1, 140), fill=WOOD["base"])  # shaded lower wall behind the crowd
    d.line((0, 112, w - 1, 112), fill=WOOD["beam"])
    return t


def tree_trunk(forks: list[tuple[int, int]], base_x: int, rng: random.Random) -> Image.Image:
    """A trunk from the ground (row 140) to its forks, local x; limbs taper and carry bark shading."""
    t = new(200, 164)
    d = ImageDraw.Draw(t)
    split = 96
    for x in range(base_x - 6, base_x + 7):
        d.line((x, split, x + (x - base_x) // 4, 140), fill=WOOD["base"])
    d.rectangle((base_x - 6, 92, base_x + 6, 140), fill=WOOD["base"])
    for (fx, fy) in forks:
        steps = 24
        for i in range(steps + 1):
            u = i / steps
            x = base_x + (fx - base_x) * u ** 1.3
            y = split + (fy - split) * u
            r = 5 - 3 * u
            d.ellipse((x - r, y - r, x + r, y + r), fill=WOOD["base"])
    a = np.array(t)
    op = a[:, :, 3] == 255
    left = op & ~np.roll(op, 2, axis=1)
    right = op & ~np.roll(op, -2, axis=1)
    a[left] = rgba(WOOD["light"])
    a[right] = rgba(WOOD["dark"])
    for _ in range(40):  # bark marks
        y, x = rng.randint(92, 138), base_x + rng.randint(-4, 4)
        if op[y, x]:
            a[y, x] = rgba(WOOD["dark"])
    return outline(Image.fromarray(a))


def kumquat_pot() -> Image.Image:
    t = new(34, 164)
    d = ImageDraw.Draw(t)
    d.polygon([(3, 112), (30, 112), (26, 140), (7, 140)], fill=RED_D)
    d.rectangle((2, 110, 31, 114), fill=RED)
    d.rectangle((8, 120, 25, 124), fill=GOLD)
    d.line((8, 120, 25, 120), fill=GOLD_L)
    d.line((6, 115, 8, 138), fill=RED_L)
    d.rectangle((15, 96, 18, 110), fill=WOOD["base"])
    return outline(t)


def stall(w: int, rng: random.Random) -> Image.Image:
    """Stall frame and table, piled with watermelons and bánh chưng above the crowd's heads (awning: a sprite)."""
    t = new(w + 6, 164)
    d = ImageDraw.Draw(t)
    for px in (3, w):
        d.rectangle((px, 60, px + 2, 140), fill=WOOD["beam"])
        d.line((px, 60, px, 140), fill=WOOD["beaml"])
    d.rectangle((1, 88, w + 4, 92), fill=WOOD["beam"])  # table top
    d.line((1, 88, w + 4, 88), fill=WOOD["beaml"])
    d.rectangle((3, 93, w + 2, 140), fill=WOOD["dark"])
    x = 6
    while x < w - 14:
        r = rng.random()
        if r < 0.4:  # watermelons, one cut
            melon(d, x, 71, 17, 16, cut=rng.random() < 0.4)
            x += 16
        elif r < 0.75:  # a stack of bánh chưng
            banh(d, x, 76, 13)
            banh(d, x + 2, 65, 11) if rng.random() < 0.6 else None
            x += 15
        else:  # a pot of yellow chrysanthemums
            d.rectangle((x + 2, 82, x + 9, 87), fill=RED_D)
            for fx, fy in ((x, 76), (x + 4, 73), (x + 8, 76), (x + 3, 79), (x + 7, 79)):
                d.ellipse((fx, fy, fx + 3, fy + 3), fill=GOLD)
                d.point((fx + 1, fy + 1), fill=GOLD_L)
            x += 13
    return outline(t)


def melon(d: ImageDraw.ImageDraw, x: int, y: int, w: int, h: int, cut: bool = False) -> None:
    d.ellipse((x, y, x + w - 1, y + h - 1), fill=MELON["m"])
    for sx in range(x + 2, x + w - 1, 3):
        d.arc((sx - 2, y, sx + 2, y + h - 1), 250, 110, fill=MELON["d"])
    d.ellipse((x + 2, y + 2, x + 4, y + 4), fill=MELON["s"])
    if cut:
        d.pieslice((x, y - h // 2 + 1, x + w - 1, y + h // 2 + h // 2), 0, 180, fill=MELON["rind"])
        d.pieslice((x + 1, y - h // 2 + 1, x + w - 2, y + h - 2), 0, 180, fill=MELON["r"])
        d.rectangle((x, y + h // 2 - 1, x + w - 1, y + h // 2), fill=MELON["m"])
        for sx in range(x + 3, x + w - 2, 3):
            d.point((sx, y + h // 2 + 3), fill=MELON["seed"])


def banh(d: ImageDraw.ImageDraw, x: int, y: int, s: int) -> None:
    d.rectangle((x, y, x + s - 1, y + s - 1), fill=BANH["m"])
    d.rectangle((x, y, x + s - 1, y + 1), fill=BANH["l"])
    d.line((x + s - 1, y + 1, x + s - 1, y + s - 1), fill=BANH["d"])
    d.line((x + s // 2, y, x + s // 2, y + s - 1), fill=BANH["tie"])
    d.line((x, y + s // 2, x + s - 1, y + s // 2), fill=BANH["tie"])


def lantern_cord(d: ImageDraw.ImageDraw, x0: int, x1: int, y: int, sag: int, every: int) -> list[tuple[int, int]]:
    pts = []
    for x in range(x0, x1 + 1):
        u = (x - x0) / max(1, x1 - x0)
        d.point((x, y + round(sag * 4 * u * (1 - u))), fill=CORD)
    n = max(1, round((x1 - x0) / every))
    for i in range(n):
        x = x0 + round((i + 0.5) * (x1 - x0) / n)
        u = (x - x0) / max(1, x1 - x0)
        pts.append((x, y + round(sag * 4 * u * (1 - u))))
    return pts


# --- layers -------------------------------------------------------------------------------------------------------
def skip_gate1_sky(rng: random.Random) -> None:
    """Draw what the first sky drew from the shared generator, so the approved roofs, street and grass stay the same."""
    for _ in range(30):
        rng.randint(0, W - 1), rng.randint(16, 96)
        w = rng.randint(70, 180)
        for _ in range(rng.randint(3, 6)):
            rng.randint(0, max(1, w - 40)), rng.randint(24, 46), rng.randint(2, 12)


def far_sky(rng: random.Random) -> Image.Image:
    """Four sky steps, a thin violet band over pink, coral and orange, with dithered seams and long sunlit clouds."""
    im = new(W, FAR_H)
    edges = [0, 24, 56, 98, FAR_H]
    for i, c in enumerate(SKY):
        ImageDraw.Draw(im).rectangle((0, edges[i], W - 1, edges[i + 1] - 1), fill=c)
    for i in range(1, 4):  # dithered seams: still four colours, read as a gradient
        dither_fill(im, (0, edges[i] - 16, W - 1, edges[i] + 7), SKY[i - 1], SKY[i], 0.04, 0.96)
    d = ImageDraw.Draw(im)
    for _ in range(90):  # thin streaks in the colour of the next step down
        x, y, w = rng.randint(0, W - 1), rng.randint(6, 120), rng.randint(40, 190)
        c = ("#C45C9C", "#F08A92", "#FFAE7C", "#FFCC82")[max(i for i in range(4) if edges[i] <= y)]
        for dx in (-W, 0):
            d.line((x + dx, y, x + dx + w, y), fill=c)
            d.line((x + dx + w // 5, y + 1, x + dx + w * 3 // 5, y + 1), fill=c)
    for k in range(34):  # clouds: puffs on a flat base with tapering ends, lit on top, pink underneath
        w = rng.randint(70, 150) if k % 3 else rng.randint(170, 300)
        x = round(W * k / 34) + rng.randint(-40, 40)
        base = rng.randint(24, 112)
        far = base > 80  # low clouds are smaller and paler, so the sky has depth
        body, lit, under = ("#FFC98A", "#FFE6AE", "#FFA276") if far else ("#FFB486", "#FFE0A4", "#EE7C88")
        h = min(base - 4, round(w * (0.1 if far else 0.15)) + 4)
        t = new(w + 60, 56)
        td = ImageDraw.Draw(t)
        for _ in range(4 + w // 16):
            u = rng.random()
            r = 3 + round(h * (1 - abs(2 * u - 1)) * rng.uniform(0.45, 0.8))
            cx = 30 + round(u * w)
            td.ellipse((cx - round(r * 1.5), 46 - round(r * 1.5), cx + round(r * 1.5), 46 + r), fill=body)
        a = np.array(t)
        a[46:] = 0
        op = a[:, :, 3] > 0
        a[op & ~np.vstack([np.zeros((3, op.shape[1]), bool), op[:-3]])] = rgba(lit)
        yy, xx = np.nonzero(op)
        low = (yy >= 40) & (BAYER[yy % 4, xx % 4] < (yy - 39) * 2.6)
        a[yy[low], xx[low]] = rgba(under)
        t = Image.fromarray(a)
        td = ImageDraw.Draw(t)
        for n, c in ((0, body), (1, under)):
            td.line((rng.randint(2, 22) + n * 8, 46 + n, w + 60 - rng.randint(3, 22) - n * 8, 46 + n), fill=c)
        cut = max(0, 46 - base)
        paste_wrap(im, t.crop((0, cut, t.width, t.height)), (x - 30) % W, base - 46 + cut)
    return fix_band(im)


def far_house(w: int, top: int, rng: random.Random) -> Image.Image:
    """A distant house: smaller, hazier (colours pushed toward the sky), no outline weight beyond 1 px."""
    t = new(w + 8, 138)
    d = ImageDraw.Draw(t)
    eave = top + max(10, (138 - top) // 4)
    d.rectangle((4, eave, w + 3, 137), fill=FAR["wall"])
    dither_fill(t, (4, eave, w + 3, eave + 3), FAR["wall"], FAR["walld"], 0.8, 0.2)
    for wx in range(10, w - 6, 16):
        d.rectangle((wx, eave + 7, wx + 5, eave + 14), fill=FAR["win"])
        d.line((wx, eave + 15, wx + 5, eave + 15), fill=FAR["walll"])
    pal = dict(base=FAR["roof"], light=FAR["roofl"], dark=FAR["roofd"], side=FAR["roofd"])
    tile_roof(t, [(0, eave), (w + 7, eave), (w - 6, top), (14, top)], row=3, col=3, pal=pal)
    d.rectangle((12, top - 2, w - 4, top), fill=FAR["roofd"])
    return outline(t, "#7A4A5A")


def far_roofs(rng: random.Random) -> tuple[Image.Image, float]:
    h = 138
    im = new(W, h)
    x = 0
    while x < W:
        w = rng.randint(50, 110)
        tall = rng.random() < 0.3
        top = rng.randint(52, 90) if tall else rng.randint(100, 114)
        if rng.random() < 0.22:  # a distant tree crown
            t = new(w + 2, h)
            td = ImageDraw.Draw(t)
            td.ellipse((1, top - 6, w, top + 44), fill=FAR["tree"])
            td.ellipse((8, top - 2, w // 2 + 4, top + 16), fill=FAR["treel"])
            td.rectangle((w // 2 - 2, min(top + 36, h - 2), w // 2 + 2, h - 1), fill=FAR["tree"])
            paste_wrap(im, outline(t, "#6A4A64"), x - 1, 0)
        else:
            paste_wrap(im, far_house(w, top, rng), x - 4, 0)
        x += w + rng.randint(-6, 4)
    out = new(W, FAR_H)
    out.paste(im, (0, FAR_H - h))  # the roofs keep their pixels, 53 px lower
    im = out
    a = np.array(im.getchannel("A"))[:98 + DROP]
    return fix_band(im), float((a.max(axis=0) == 0).mean())  # far roofs show in the tag band through the gaps


def mid_layer(rng: random.Random) -> tuple[Image.Image, dict]:
    """The street. Plan: houses, low annexes and courts (peach, mai, kumquat) that fill exactly W."""
    h = 164
    im = new(W, h)
    anchors = {"lantern": [], "branch": {"peach": [], "mai": [], "kumquat": []}, "awning": []}
    # a fixed rhythm so each canopy kind gets the same count (arena.ts picks files[k % 3])
    rhythm = ["house", "court:peach", "house", "house", "kumquat", "house", "annex", "house", "court:mai", "house",
              "kumquat", "house", "house", "annex", "house", "kumquat"]
    widths = {"house": (140, 185), "annex": (70, 100), "court:peach": (110, 130), "court:mai": (110, 130),
              "kumquat": (0, 0)}
    plan, x = [], 0
    while True:
        for kind in rhythm:
            lo, hi = widths[kind]
            plan.append([kind, x, rng.randint(lo, hi)])
            x += plan[-1][2]
        if x > W - 900:
            break
    plan[-1][2] += 0
    scale = W / x  # stretch the plan to fill W exactly
    acc = 0.0
    for p in plan:
        p[1] = round(acc)
        acc += p[2] * scale
        p[2] = round(acc) - p[1]
    house_kinds = ["balcony", "gable", "banner", "open", "plain", "gable", "balcony", "banner", "open"]
    hk = 0
    lantern_x: dict[int, list[int]] = {}
    # back to front: court walls, trunks, houses and annexes, stalls, pots
    for kind, x0, w in plan:
        if kind.startswith("court"):
            paste_wrap(im, court_wall(w + 20, rng), x0 - 10, 0)
    for kind, x0, w in plan:
        if kind.startswith("court"):
            tree = kind.split(":")[1]
            cx = x0 + w // 2
            forks = [(-34, rng.randint(34, 44)), (0, rng.randint(18, 26)), (36, rng.randint(36, 46))]
            paste_wrap(im, tree_trunk([(100 + fx, fy) for fx, fy in forks], 100, rng), cx - 100, 0)
            for fx, fy in forks:
                anchors["branch"][tree].append(((cx + fx) % W, 108 + fy))
    for kind, x0, w in plan:
        if kind == "house":
            k = house_kinds[hk % len(house_kinds)]
            hk += 1
            img, lx = house(w, rng, k)
            paste_wrap(im, img, x0 - 9, 0)
            lantern_x[x0] = [x0 - 9 + v for v in lx]
        elif kind == "annex":
            paste_wrap(im, annex(w, rng), x0 - 6, 0)
    stalls_at = []
    for i, (kind, x0, w) in enumerate(plan):
        if kind == "house" and i % 3 == 0:
            sw = rng.randint(84, 104)
            sx = x0 + rng.randint(16, max(17, w - sw - 16))
            paste_wrap(im, stall(sw, rng), sx - 3, 0)
            stalls_at.append(sx + sw // 2)
            anchors["awning"].append(((sx + sw // 2) % W, 108 + 60))
    for kind, x0, w in plan:
        if kind == "kumquat":  # a pot at the junction of two houses
            paste_wrap(im, kumquat_pot(), x0 - 17, 0)
            anchors["branch"]["kumquat"].append((x0 % W, 108 + 98))
    # lantern cords: under each main eave, and a second string across the upper storey on wider houses
    cord = new(W, h)
    cd = ImageDraw.Draw(cord)
    for kind, x0, w in plan:
        if kind == "house":  # a cord under the eave; lanterns hang between the windows, clear of the shutters
            lantern_cord(cd, x0 - 4, x0 + w + 4, 42, 2, 64)
            anchors["lantern"] += [(px % W, 108 + 43) for px in lantern_x[x0]]
    im.alpha_composite(cord)
    d = ImageDraw.Draw(im)
    for x in range(30, W - 20, 47):  # pots of yellow chrysanthemums and mai along the foot of the walls
        x += rng.randint(-8, 8)
        t = new(22, 164)
        td = ImageDraw.Draw(t)
        td.polygon([(4, 128), (17, 128), (15, 139), (6, 139)], fill=RED_D)
        td.rectangle((3, 127, 18, 129), fill=RED)
        for _ in range(9):
            fx, fy = rng.randint(2, 17), rng.randint(117, 126)
            td.ellipse((fx, fy, fx + 3, fy + 3), fill=GOLD if rng.random() < 0.7 else GREEN["leaf"])
            td.point((fx + 1, fy + 1), fill=GOLD_L)
        paste_wrap(im, outline(t), x, 0)
    # the street edge: fully opaque from row 140 (rows 144 to 163 behind the fence, run-ledger ruling)
    d.rectangle((0, 140, W - 1, 163), fill="#3A2418")
    d.rectangle((0, 140, W - 1, 143), fill="#5A3A2A")
    d.line((0, 140, W - 1, 140), fill="#7A5038")
    for x in range(0, W, 22):
        d.line((x, 141, x, 143), fill="#3A2418")
    for x in range(5, W, 13):
        d.point((x, 148 + (x * 7) % 13), fill="#5A3A2A")
    br = anchors["branch"]
    n = min(len(br["peach"]), len(br["mai"]), len(br["kumquat"]))
    assert len(br["peach"]) == len(br["mai"]) == len(br["kumquat"]) == n, {k: len(v) for k, v in br.items()}
    return fix_band(im), anchors


def fence() -> Image.Image:
    h = 64
    t = new(W, h)
    d = ImageDraw.Draw(t)
    wd = dict(base="#7A4428", light="#B0703E", dark="#4E2A1A", grain="#663820", nail="#2E1A12")
    for y0, y1 in ((44, 49), (55, 59)):  # rails: top rail on row 44 (1080p y 252)
        d.rectangle((0, y0, W - 1, y1), fill=wd["base"])
        d.line((0, y0, W - 1, y0), fill=wd["light"])
        d.line((0, y1, W - 1, y1), fill=wd["dark"])
        for x in range(0, W, 7):
            d.line((x, y0 + 2, x + 3, y0 + 2), fill=wd["grain"])
    for x in range(10, W, 32):
        d.rectangle((x, 39, x + 6, 63), fill=wd["base"])
        d.rectangle((x, 39, x + 1, 63), fill=wd["light"])
        d.rectangle((x + 6, 39, x + 6, 63), fill=wd["dark"])
        d.rectangle((x + 1, 36, x + 5, 38), fill=wd["base"])
        d.line((x + 2, 35, x + 4, 35), fill=wd["base"])
        d.line((x + 3, 46, x + 3, 46), fill=wd["nail"])
        d.line((x + 3, 57, x + 3, 57), fill=wd["nail"])
        d.rectangle((x + 7, 50, x + 9, 54), fill=wd["dark"])  # the post's shadow on the gap below the top rail
        for y in range(42, 62, 5):
            d.point((x + 4, y), fill=wd["grain"])
    o = outline(t)
    o.paste(t.crop((0, 62, W, 64)), (0, 62))
    return fix_band(o)


def flower_clump(d: ImageDraw.ImageDraw, x: int, y: int, pink: bool, rng: random.Random) -> None:
    c1, c2, c3 = ("#F29BB5", "#FFD0DE", "#C2185B") if pink else (GOLD, GOLD_L, "#D9822B")
    for _ in range(3):
        lx = x + rng.randint(-6, 6)
        d.line((lx, y + 4, lx + rng.choice((-2, 2)), y + 9), fill=GREEN["leafd"])
    for _ in range(rng.randint(4, 7)):
        fx, fy = x + rng.randint(-7, 7), y + rng.randint(-4, 4)
        d.rectangle((fx - 1, fy, fx + 1, fy), fill=c1)
        d.rectangle((fx, fy - 1, fx, fy + 1), fill=c1)
        d.point((fx - 1, fy - 1), fill=c2)
        d.point((fx, fy), fill=c3)


def near(rng: random.Random) -> Image.Image:
    h = 56
    im = new(W, h)
    d = ImageDraw.Draw(im)
    d.rectangle((0, 0, W - 1, h - 1), fill=GREEN["m"])
    dither_fill(im, (0, 30, W - 1, h - 1), GREEN["m"], GREEN["d"], 0.1, 0.95)
    d.rectangle((0, 0, W - 1, 2), fill=GREEN["d"])
    for x in range(0, W, 2):  # blades in three tones
        y = rng.randint(3, 44)
        ln = rng.randint(2, 6)
        d.line((x, y, x + rng.choice((-1, 0, 1)), y + ln), fill=rng.choice((GREEN["l"], GREEN["ll"], GREEN["d"])))
    x = 14
    while x < W - 40:
        r = rng.random()
        if r < 0.07:  # bánh chưng, big enough to read at the race's scale
            t = new(38, 38)
            td = ImageDraw.Draw(t)
            banh(td, 2, 4, 32)
            td.rectangle((3, 6, 33, 7), fill=BANH["l"])
            paste_wrap(im, outline(t), x, 12)
            x += 46
        elif r < 0.14:
            t = new(40, 32)
            melon(ImageDraw.Draw(t), 2, 4, 36, 26, cut=rng.random() < 0.45)
            paste_wrap(im, outline(t), x, 18)
            x += 46
        else:
            for _ in range(2):
                flower_clump(d, x + 7 + rng.randint(-4, 4), rng.randint(8, 40), rng.random() < 0.5, rng)
            x += rng.randint(9, 18)
    return im


# --- sprites (1080p cells) ----------------------------------------------------------------------------------------
def person(d: ImageDraw.ImageDraw, cx: int, feet: int, look: dict, f: int) -> None:
    """A chibi villager (big head, short body) with cel shading, feet on `feet`; f is the frame, 0 to 5."""
    tall = look["tall"]
    ph = (f + look["phase"]) % 6
    bounce = (0, 2, 3, 2, 0, 0)[ph] if look.get("jump") else (0, 1, 1, 0, 0, 1)[ph]
    child = tall < 32
    hw, hh = (8, 8) if child else (10, 10)
    top = feet - tall - bounce
    leg = 6 if child else 9
    hip = feet - leg - bounce
    tt = top + hh
    top_c = look["top"]
    # legs and shoes
    d.rectangle((cx - 3, hip, cx - 1, feet - 2), fill=look["pants"])
    d.rectangle((cx + 1, hip, cx + 3, feet - 2), fill=look["pants"])
    d.rectangle((cx - 3, feet - 1, cx - 1, feet - 1), fill=HAIR)
    d.rectangle((cx + 1, feet - 1, cx + 3, feet - 1), fill=HAIR)
    # body: an áo dài runs past the knee in two flaps
    bw = 4 if child else 5
    d.rectangle((cx - bw, tt, cx + bw, hip), fill=top_c)
    d.rectangle((cx + bw - 1, tt + 1, cx + bw, hip), fill=look["dark"])
    d.line((cx - bw, tt, cx + bw, tt), fill=look["dark"])
    if look.get("aodai"):
        d.rectangle((cx - bw + 1, hip, cx + bw - 1, feet - 4), fill=top_c)
        d.rectangle((cx + bw - 2, hip, cx + bw - 1, feet - 4), fill=look["dark"])
        d.line((cx - 2, tt + 1, cx - 2, hip - 1), fill=look.get("trim", GOLD))
    else:
        d.line((cx - bw, hip - 1, cx + bw, hip - 1), fill=look["dark"])
        d.point((cx, tt + 3), fill=look["dark"])
        d.point((cx, tt + 6), fill=look["dark"])
    # head: face, eyes, blush, hair
    x0 = cx - hw // 2
    d.rounded_rectangle((x0, top, x0 + hw - 1, top + hh - 1), 2, fill=SKIN)
    d.line((x0 + hw - 1, top + 2, x0 + hw - 1, top + hh - 2), fill=SKIN_D)
    ey = top + hh // 2 + 1
    d.point((x0 + 2, ey), fill=HAIR)
    d.point((x0 + hw - 3, ey), fill=HAIR)
    d.point((x0 + 1, ey + 2), fill="#F08A8A")
    d.point((x0 + hw - 2, ey + 2), fill="#F08A8A")
    hat = look.get("hat")
    if hat == "non":
        d.polygon([(cx - 10, top + 3), (cx + 10, top + 3), (cx, top - 7)], fill="#E9CF8E")
        d.line((cx - 10, top + 3, cx + 10, top + 3), fill="#B8904E")
        d.line((cx, top - 6, cx + 7, top + 2), fill="#F6E2AE")
    elif hat == "khan":
        d.rectangle((x0 - 1, top - 3, x0 + hw, top + 1), fill=RED)
        d.line((x0 - 1, top - 3, x0 + hw, top - 3), fill=RED_L)
    else:
        d.rectangle((x0 - 1, top - 2, x0 + hw, top + 2), fill=HAIR)
        d.rectangle((x0 - 1, top + 3, x0, top + 5), fill=HAIR)
        d.line((x0 + 1, top - 2, x0 + 4, top - 2), fill=HAIR_L)
        if look.get("long"):
            d.rectangle((x0 - 2, top, x0, top + hh + 7), fill=HAIR)
        if look.get("bun"):
            d.ellipse((cx - 2, top - 6, cx + 2, top - 2), fill=HAIR)
            d.point((cx, top - 6), fill=RED)
    sh = tt + 1
    up = look["wave"][ph]
    hand = None
    if up == 2:
        d.rectangle((cx + bw + 1, sh - 10, cx + bw + 2, sh), fill=top_c)
        d.rectangle((cx + bw + 1, sh - 12, cx + bw + 2, sh - 11), fill=SKIN)
        hand = (cx + bw + 1, sh - 12)
    elif up == 1:
        d.line((cx + bw + 1, sh, cx + bw + 5, sh - 7), fill=top_c, width=2)
        d.rectangle((cx + bw + 5, sh - 9, cx + bw + 6, sh - 8), fill=SKIN)
        hand = (cx + bw + 5, sh - 9)
    else:
        d.rectangle((cx + bw + 1, sh, cx + bw + 2, sh + 7), fill=look["dark"])
        d.rectangle((cx + bw + 1, sh + 8, cx + bw + 2, sh + 9), fill=SKIN_D)
    if look.get("wave2", (0,) * 6)[ph]:
        d.line((cx - bw - 1, sh, cx - bw - 5, sh - 7), fill=top_c, width=2)
        d.rectangle((cx - bw - 6, sh - 9, cx - bw - 5, sh - 8), fill=SKIN)
    else:
        d.rectangle((cx - bw - 2, sh, cx - bw - 1, sh + 7), fill=top_c)
        d.rectangle((cx - bw - 2, sh + 8, cx - bw - 1, sh + 9), fill=SKIN)
    if hand and look["hold"] == "flag":  # a blank red flag
        hx, hy = hand
        wv = (0, 1, 0, -1, 0, 1)[ph]
        d.line((hx, hy - 11, hx, hy), fill="#7A4A30")
        d.polygon([(hx + 1, hy - 11), (hx + 11, hy - 10 + wv), (hx + 11, hy - 4 + wv), (hx + 1, hy - 5)], fill=RED)
        d.line((hx + 1, hy - 11, hx + 11, hy - 10 + wv), fill=RED_L)
        d.line((hx + 2, hy - 5, hx + 11, hy - 4 + wv), fill=RED_D)
    elif hand and look["hold"] == "lixi":
        hx, hy = hand
        d.rectangle((hx - 1, hy - 8, hx + 4, hy - 1), fill=RED)
        d.rectangle((hx - 1, hy - 5, hx + 4, hy - 4), fill=GOLD)
        d.point((hx - 1, hy - 8), fill=RED_L)


def look(tall, top, dark, pants, **kw):
    return dict(tall=tall, top=top, dark=dark, pants=pants, hold=kw.pop("hold", "none"),
                wave=kw.pop("wave", (0,) * 6), **kw)


CROWD_LOOKS = [
    [look(36, "#E8423A", "#A3221F", WHITE, long=True, aodai=True, hold="flag", wave=(2, 1, 0, 1, 2, 2)),
     look(34, "#3B5BA9", "#263E7A", "#2A2A3A", hat="non", hold="none", wave2=(0, 1, 1, 0, 0, 0)),
     look(25, "#F4A93A", "#C77D22", "#2A2A3A", hold="lixi", wave=(2, 2, 1, 0, 1, 2), jump=True),
     look(37, "#7A4A30", "#55301E", "#2A2A3A", hold="flag", wave=(1, 0, 0, 1, 2, 2)),
     look(31, "#F29BB5", "#C9708E", WHITE, long=True, aodai=True, trim=RED, hold="lixi", wave=(0, 1, 2, 2, 1, 0))],
    [look(34, "#F6C843", "#D49A2A", WHITE, long=True, aodai=True, trim=RED, hold="flag", wave=(0, 1, 2, 2, 1, 0)),
     look(37, "#2E5D8C", "#1E3E62", "#2A2A3A", hold="flag", wave=(2, 1, 0, 0, 1, 2)),
     look(27, "#2FA37A", "#1E7556", "#2A2A3A", hold="flag", wave=(2, 1, 0, 1, 2, 2), jump=True),
     look(32, "#5A3F7A", "#3E2A58", "#2A2A3A", hat="khan", hold="none", wave2=(1, 1, 0, 0, 1, 1)),
     look(35, "#E8423A", "#A3221F", WHITE, long=True, aodai=True, hold="lixi", wave=(1, 2, 2, 1, 0, 0))],
    [look(35, "#2FA37A", "#1E7556", WHITE, long=True, aodai=True, hold="flag", wave=(1, 2, 2, 1, 0, 0)),
     look(36, "#8C3A2C", "#5E2418", "#2A2A3A", hat="non", hold="lixi", wave=(2, 1, 0, 0, 1, 2)),
     look(24, "#E8423A", "#A3221F", "#2A2A3A", bun=True, hold="flag", wave=(2, 2, 1, 2, 2, 1), jump=True),
     look(32, "#F29BB5", "#C9708E", WHITE, long=True, aodai=True, trim=GOLD, hold="none", wave2=(0, 1, 1, 1, 0, 0)),
     look(37, "#3B5BA9", "#263E7A", "#2A2A3A", hold="flag", wave=(0, 0, 1, 2, 1, 0))],
]


def crowd_sheet(v: int) -> Image.Image:
    cw, ch, n = 72, 54, 6
    sheet = new(cw * n, ch)
    looks = CROWD_LOOKS[v]
    for f in range(n):
        cell = new(cw, ch)
        d = ImageDraw.Draw(cell)
        order = sorted(range(len(looks)), key=lambda i: -looks[i]["tall"])  # the tallest behind
        for i in order:
            cx = 9 + round(i * 54 / (len(looks) - 1))
            person(d, cx, ch - 1 - (1 if i % 2 else 0), dict(looks[i], phase=i), f)
        sheet.alpha_composite(outline(cell), (cw * f, 0))
    return fix_band(sheet)


def lantern() -> Image.Image:
    t = new(24, 33)
    d = ImageDraw.Draw(t)
    glow = new(24, 33)  # a dithered glow ring, then the lantern over it
    gd = ImageDraw.Draw(glow)
    gd.ellipse((0, 3, 23, 28), fill=GOLD_L)
    ga = np.array(glow)
    yy, xx = np.mgrid[0:33, 0:24]
    ga[(BAYER[yy % 4, xx % 4] >= 6)] = 0
    t.alpha_composite(Image.fromarray(ga))
    d.line((12, 0, 12, 3), fill=CORD)
    d.rectangle((8, 3, 15, 5), fill=GOLD)
    d.line((8, 3, 15, 3), fill=GOLD_L)
    d.ellipse((3, 5, 20, 24), fill=RED)
    d.ellipse((5, 6, 13, 20), fill=RED_L)
    d.ellipse((7, 7, 14, 21), fill=RED)
    for x in (7, 11, 15):
        d.line((x, 7, x, 22), fill=RED_D)
    d.rectangle((6, 9, 7, 12), fill="#FFB08A")
    d.rectangle((8, 24, 15, 26), fill=GOLD)
    d.line((8, 26, 15, 26), fill=GOLD_D)
    d.rectangle((11, 27, 12, 32), fill=RED)
    d.rectangle((10, 30, 13, 32), fill=GOLD_D)
    return fix_band(outline(t))


def sun() -> Image.Image:
    t = new(54, 54)
    d = ImageDraw.Draw(t)
    halo = new(54, 54)
    ImageDraw.Draw(halo).ellipse((2, 2, 51, 51), fill="#FFD9A0")
    ha = np.array(halo)
    yy, xx = np.mgrid[0:54, 0:54]
    r = np.hypot(xx - 26.5, yy - 26.5)
    ha[(BAYER[yy % 4, xx % 4] >= np.clip((25 - r) * 1.6, 0, 16))] = 0
    t.alpha_composite(Image.fromarray(ha))
    d.ellipse((8, 8, 45, 45), fill="#FFA640")
    d.ellipse((10, 10, 43, 43), fill="#FFC75A")
    d.ellipse((13, 12, 38, 36), fill="#FFDA7A")
    d.ellipse((16, 14, 28, 25), fill="#FFF0B8")
    return t


def cloud(v: int) -> Image.Image:
    t = new(90, 27)
    d = ImageDraw.Draw(t)
    blobs = [[(4, 12, 40, 26), (18, 3, 52, 26), (42, 7, 74, 26), (62, 13, 86, 26)],
             [(2, 14, 30, 26), (14, 6, 46, 26), (36, 1, 68, 26), (58, 11, 88, 26)],
             [(8, 11, 44, 26), (28, 2, 62, 26), (50, 9, 82, 26)]][v]
    for b in blobs:
        d.ellipse(b, fill="#E59A98")
    for b in blobs:
        d.ellipse((b[0] + 2, b[1], b[2] - 3, b[3] - 4), fill="#F7B6A2")
    for b in blobs:
        d.ellipse((b[0] + 5, b[1] + 1, b[2] - 8, b[1] + (b[3] - b[1]) // 2), fill="#FFDCC8")
    dither_fill(t, (0, 19, 89, 26), "#E59A98", "#C97A8A", 0.0, 0.9)
    a = np.array(t)
    base = new(90, 27)
    bd = ImageDraw.Draw(base)
    for b in blobs:
        bd.ellipse(b, fill="#FFFFFF")
    a[np.array(base)[:, :, 3] == 0] = 0
    a[26:, :] = 0
    return outline(Image.fromarray(a), "#B4707A")


def canopy(kind: str, rng: random.Random) -> Image.Image:
    if kind == "kumquat":
        t = new(72, 80)
        d = ImageDraw.Draw(t)
        d.rectangle((34, 60, 37, 79), fill=WOOD["base"])
        d.ellipse((4, 6, 67, 68), fill=GREEN["leafd"])
        for _ in range(70):  # leaf clusters, lit from the upper left
            x, y = rng.randint(8, 62), rng.randint(9, 62)
            if (x - 35.5) ** 2 + (y - 37) ** 2 > 29 ** 2:
                continue
            c = GREEN["ll"] if x + y < 58 else GREEN["leaf"] if x + y < 84 else GREEN["m"]
            d.ellipse((x - 3, y - 2, x + 3, y + 2), fill=c)
        for _ in range(40):
            x, y = rng.randint(9, 61), rng.randint(10, 62)
            if (x - 35.5) ** 2 + (y - 37) ** 2 > 28 ** 2:
                continue
            d.ellipse((x, y, x + 3, y + 3), fill="#F28C28")
            d.point((x + 1, y + 1), fill="#FFC15A")
            d.point((x + 3, y + 3), fill="#C2611A")
        d.rectangle((40, 30, 44, 38), fill=RED)  # a lì xì hung on a branch
        d.line((40, 33, 44, 33), fill=GOLD)
        return fix_band(outline(t))
    t = new(120, 105)
    d = ImageDraw.Draw(t)
    limbs = [(14, 46), (30, 20), (56, 6), (86, 16), (106, 44), (26, 70), (96, 68), (60, 40), (44, 30), (76, 34)]
    pal = (["#A8325E", "#D9658C", "#F48FB1", "#FBC4D4", "#FFE6EE"] if kind == "peach"
           else ["#A85A18", "#E0962A", "#F6C843", "#FFE27A", "#FFF4B8"])
    clusters = [(14, 44, 13), (32, 20, 15), (56, 10, 15), (86, 18, 15), (104, 42, 13), (28, 66, 12), (94, 64, 12),
                (60, 38, 17), (42, 44, 12), (78, 44, 12), (60, 62, 11)]
    blobs = []
    for (bx, by, r) in clusters:  # each cluster is many small puffs, so the edge breaks up like blossom
        for _ in range(r * 2):
            ang, dist = rng.uniform(0, 2 * math.pi), rng.uniform(0, r)
            blobs.append((bx + dist * math.cos(ang), by + dist * math.sin(ang) * 0.8, rng.randint(2, 5), bx, by, r))
    for (x, y, s, bx, by, r) in sorted(blobs, key=lambda b: b[1]):  # back to front: shade by height in the cluster
        u = (y - (by - r)) / (2 * r) - (x - bx) / (4 * r)
        c = pal[3] if u < 0.25 else pal[2] if u < 0.6 else pal[1]
        d.ellipse((x - s, y - s, x + s, y + s), fill=c)
    for (x1, y1) in limbs:  # branches over the back puffs, under the flowers
        mx, my = (60 + x1) // 2, (104 + y1) // 2 + 8
        d.line((60, 104, mx, my), fill=WOOD["base"], width=4)
        d.line((mx, my, x1, y1), fill=WOOD["base"], width=2)
        d.line((mx - 1, my, x1 - 1, y1), fill=WOOD["light"], width=1)
    for (x, y, s, bx, by, r) in blobs[::3]:  # front puffs over the branches
        u = (y - (by - r)) / (2 * r) - (x - bx) / (4 * r)
        d.ellipse((x - s + 1, y - s + 1, x + s - 1, y + s - 1), fill=pal[3] if u < 0.35 else pal[2])
    mask = np.array(t)[:, :, 3] > 0
    for _ in range(220):  # single five-petal flowers with dark centres
        x, y = rng.randint(4, 115), rng.randint(2, 84)
        if not mask[y, x]:
            continue
        d.rectangle((x - 1, y, x + 1, y), fill=pal[3])
        d.rectangle((x, y - 1, x, y + 1), fill=pal[3])
        d.point((x - 1, y - 1), fill=pal[4])
        d.point((x, y), fill=pal[0] if kind == "peach" else "#C2611A")
    if kind == "mai":
        for _ in range(18):
            x, y = rng.randint(10, 110), rng.randint(10, 80)
            if mask[y, x]:
                d.line((x, y, x + 2, y + 1), fill=GREEN["l"])
    return fix_band(outline(t))


def awning_sheet() -> Image.Image:
    cw, ch, n = 72, 24, 4
    sheet = new(cw * n, ch)
    for f in range(n):
        t = new(cw, ch)
        d = ImageDraw.Draw(t)
        d.rectangle((1, 1, cw - 2, 4), fill=WOOD["beam"])
        d.line((1, 1, cw - 2, 1), fill=WOOD["beaml"])
        for i, x in enumerate(range(2, cw - 2, 8)):
            drop = (0, 1, 2, 1)[(i + f) % 4]
            red = i % 2 == 0
            c, cs = (RED, RED_D) if red else (WHITE, "#D9C9B8")
            d.rectangle((x, 5, x + 7, 15 + drop), fill=c)
            d.line((x + 6, 5, x + 7, 15 + drop), fill=cs)
            d.pieslice((x, 11 + drop, x + 7, 21 + drop), 0, 180, fill=c)
            d.line((x, 5, x + 7, 5), fill=cs)  # the beam's shadow on the canvas
        sheet.alpha_composite(outline(t), (cw * f, 0))
    return fix_band(sheet)


def lion_sheet() -> Image.Image:
    cw, ch, n = 120, 60, 8
    sheet = new(cw * n, ch)
    feet = ch - 2
    for f in range(n):
        t = new(cw, ch)
        d = ImageDraw.Draw(t)
        bob = (0, -1, -2, -1, 0, 1, 2, 1)[f]
        drum_top = feet - 20
        d.rectangle((6, drum_top, 21, feet - 8), fill=RED_D)
        d.rectangle((7, drum_top + 2, 9, feet - 9), fill=RED)
        d.rectangle((6, drum_top, 21, drum_top + 1), fill="#F3DDB0")
        for y in (drum_top + 5, feet - 10):
            d.line((6, y, 21, y), fill=GOLD)
        d.line((8, feet - 8, 6, feet), fill=WOOD["beam"])
        d.line((19, feet - 8, 21, feet), fill=WOOD["beam"])
        person(d, 27, feet + 1, look(34, "#2E5D8C", "#1E3E62", "#2A2A3A", hat="khan", phase=0), 0)
        stick = f % 2 == 0
        d.line((22, feet - 24, 16, drum_top - (6 if stick else 1)), fill="#E9CF8E")
        for i, lx in enumerate((42, 51, 72, 81)):
            lift = 3 if (f + i) % 4 in (0, 1) and i % 2 == f % 2 else 0
            d.rectangle((lx, feet - 14 - lift, lx + 3, feet - 1 - lift), fill=GOLD)
            d.line((lx + 3, feet - 14 - lift, lx + 3, feet - 1 - lift), fill=GOLD_D)
            d.rectangle((lx - 1, feet - 1 - lift, lx + 3, feet - lift), fill=HAIR)
        top = feet - 33 + bob // 2
        body = [(36, feet - 12), (36, top + 6), (50, top + (2 if f % 2 else 0)), (66, top - 1), (82, top + 1), (90, feet - 12)]
        d.polygon(body, fill=RED)
        d.polygon([(36, feet - 12), (36, top + 12), (90, top + 8), (90, feet - 12)], fill=RED_D)
        d.polygon([(38, top + 7), (50, top + (3 if f % 2 else 1)), (66, top), (82, top + 2), (82, top + 6), (38, top + 11)],
                  fill=RED_L)
        for sy in range(top + 6, feet - 13, 4):
            for sx in range(40 + (sy // 4) % 2 * 3, 88, 6):
                d.point((sx, sy), fill=GOLD)
                d.point((sx + 1, sy + 1), fill=GOLD_D)
        for hx in range(36, 91, 3):
            d.rectangle((hx, feet - 14, hx + 1, feet - 11 + (hx // 3) % 2), fill=WHITE)
        d.polygon([(30, top + 10), (37, top + 6), (37, top + 16)], fill=GOLD)
        hx0, hy0 = 82, feet - 50 + bob
        d.rounded_rectangle((hx0, hy0 + 6, hx0 + 30, hy0 + 32), 6, fill=RED)
        d.rounded_rectangle((hx0 + 2, hy0 + 20, hx0 + 30, hy0 + 32), 4, fill=RED_D)
        d.rectangle((hx0 + 2, hy0 + 6, hx0 + 28, hy0 + 12), fill=GOLD)
        d.line((hx0 + 2, hy0 + 6, hx0 + 28, hy0 + 6), fill=GOLD_L)
        d.rectangle((hx0 + 13, hy0 + 2, hx0 + 17, hy0 + 6), fill=JADE)
        d.rectangle((hx0 + 13, hy0 + 7, hx0 + 17, hy0 + 10), fill="#DDE6EE")
        d.point((hx0 + 14, hy0 + 8), fill=WHITE)
        for ex in (hx0 + 8, hx0 + 21):
            d.ellipse((ex - 3, hy0 + 13, ex + 4, hy0 + 19), fill=WHITE)
            d.rectangle((ex + 1, hy0 + 15, ex + 2, hy0 + 17), fill=HAIR)
            d.line((ex - 3, hy0 + 12, ex + 4, hy0 + 12), fill=HAIR)
        d.rectangle((hx0 + 26, hy0 + 18, hx0 + 31, hy0 + 22), fill=JADE_D)
        jaw = 3 if f in (2, 3, 6, 7) else 0
        d.rectangle((hx0 + 6, hy0 + 24, hx0 + 31, hy0 + 26), fill=RED_D)
        d.rectangle((hx0 + 8, hy0 + 27, hx0 + 30, hy0 + 28 + jaw), fill=HAIR)
        for tx in range(hx0 + 9, hx0 + 30, 3):
            d.point((tx, hy0 + 27), fill=WHITE)
        d.rectangle((hx0 + 6, hy0 + 29 + jaw, hx0 + 31, hy0 + 32 + jaw), fill=RED)
        for bx in range(hx0 + 8, hx0 + 31, 3):
            d.rectangle((bx, hy0 + 33 + jaw, bx + 1, hy0 + 36 + jaw + (bx // 3) % 2), fill=WHITE)
        for fx in range(hx0 - 1, hx0 + 32, 3):
            d.rectangle((fx, hy0 + 3 + (fx // 3) % 2, fx + 1, hy0 + 6), fill=WHITE)
        d.rectangle((hx0 - 2, hy0 + 8, hx0 + 1, hy0 + 26), fill=JADE)
        d.rectangle((hx0 - 2, hy0 + 8, hx0 - 1, hy0 + 26), fill=GOLD)
        sheet.alpha_composite(outline(t), (cw * f, 0))
    return fix_band(sheet)


def compose(seed: int = 2026) -> tuple[dict[str, Image.Image], dict, dict]:
    rng = random.Random(seed)
    art: dict[str, Image.Image] = {}
    skip_gate1_sky(rng)
    art["far-sky"] = far_sky(random.Random(seed + 1))
    art["far-roofs"], clear = far_roofs(rng)
    art["mid"], a = mid_layer(rng)
    art["fence"] = fence()
    art["near"] = near(rng)
    for v, name in enumerate(("crowd", "crowd-2", "crowd-3")):
        art[name] = crowd_sheet(v)
    art["lion"] = lion_sheet()
    art["awning"] = awning_sheet()
    art["lantern"] = lantern()
    for kind in ("peach", "mai", "kumquat"):
        art[f"branch-{kind}"] = canopy(kind, rng)
    art["sun"] = sun()
    for v in range(3):
        art[f"cloud-{v + 1}"] = cloud(v)
    tw = W / 1.5
    st = lambda v: round(v / 1.5, 1)
    low = lambda v: st(v + DROP)  # street anchors stand on the lowered street
    br = a["branch"]
    # interleave so anchor k has kind ("peach", "mai", "kumquat")[k % 3], the parts.json file order (arena.ts files[k % 3])
    branch = [{"x": st(p[0]), "y": low(p[1]), "kind": kind} for trio in zip(br["peach"], br["mai"], br["kumquat"])
              for kind, p in zip(("peach", "mai", "kumquat"), trio)]
    n = 40  # crowd groups every 68.3 stage px (56 to 72): never overlapping, with room between for pots and stalls
    anchors = {
        "tileWidth": round(tw, 2),
        "sun": [{"x": 920, "y": 104}],
        "cloud": [{"x": round(tw * (i + 0.3) / 6, 1), "y": (60, 82, 70, 98, 64, 88)[i]} for i in range(6)],
        "lantern": sorted(({"x": st(p[0]), "y": low(p[1])} for p in a["lantern"]), key=lambda p: p["x"]),
        "branch": branch,
        "awning": sorted(({"x": st(p[0]), "y": low(p[1])} for p in a["awning"]), key=lambda p: p["x"]),
        "crowd": sorted(({"x": round((tw * i / n + 20) % tw, 1), "y": low(249), "variant": i % 3} for i in range(n)),
                        key=lambda p: p["x"]),
        "lionLane": [{"y": low(255)}],
    }
    return art, anchors, {"far_roofs_clear": clear, "branch_counts": {k: len(v) for k, v in br.items()}}
