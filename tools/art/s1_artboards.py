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
from PIL import Image, ImageDraw, ImageFilter

W = 4096  # 1080p layer width (NFR-131 cap)
TILE = W // 2  # one artboard tile at 1080p; 4,096 px at 2x
OUT = "#603B32"
LUM_BAND = (0.157, 0.175)

# --- palette ------------------------------------------------------------------------------------------------------
SKY = ["#4A2C7A", "#7B3F8E", "#C2577E", "#F28C5C"]
FAR = dict(roof="#9C4F4A", roofd="#7A3A3E", wall="#D9A27A", walls="#B98463", tree="#6A4E6E", treel="#86627E")
MID = dict(roof="#C45C3E", roofd="#8C3A2C", roofl="#D0704A", ridge="#6E2A24", wall="#E6AE52", walll="#F2C772",
           walls="#C98E3E", strip="#6E4428", stripl="#83532F", teal="#28706C", teald="#1F5C59", door="#6A3A22",
           doord="#4C2818", ground="#4A3026", curb="#5E4033", curbl="#B08A6A", cord="#8E1F1F", trunk="#5A3424",
           trunkl="#7A4A30", pot="#A9442E", potd="#7E2F22", post="#7A4A30", banh="#36703A", banhl="#6FA84A",
           tie="#E9D9A6", melon="#2F6B2E", melons="#9BC45A", melonr="#E2433F", banner="#C8322E", bannerd="#9E2424",
           cap="#F7D9A0")
FENCE = dict(wood="#6E3F27", woodl="#A86B3C", woodd="#4E2A1A")
NEAR = dict(g1="#3F7A34", g2="#2F5E2A", g3="#67A443", g4="#8CC152", pink="#F29BB5", pinkd="#D9658C", yel="#F6C843",
            yeld="#E0962A", banh="#3E7D3A", banhl="#6FA84A", tie="#E9D9A6", melon="#2F6B2E", melons="#9BC45A",
            melonr="#E2433F", seed="#3A1F1A", rind="#F4E9C8")
SKIN, SKIN_D, HAIR = "#E8B48A", "#C98D66", "#2A1A14"
GOLD, GOLD_D, JADE, JADE_D, RED, RED_D, WHITE = "#F4A93A", "#C77D22", "#2FA37A", "#1E7556", "#E8423A", "#A3221F", "#FBF3E4"


def rgb(h: str) -> tuple[int, int, int]:
    return int(h[1:3], 16), int(h[3:5], 16), int(h[5:7], 16)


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
        if x + dx < dst.width and x + dx + src.width > 0:
            dst.alpha_composite(src, (x + dx, y)) if x + dx >= 0 else _composite_clip(dst, src, x + dx, y)


def _composite_clip(dst: Image.Image, src: Image.Image, x: int, y: int) -> None:
    cut = src.crop((-x, 0, src.width, src.height))
    dst.alpha_composite(cut, (0, y))


# --- layers -------------------------------------------------------------------------------------------------------
def far_sky() -> Image.Image:
    h = 138
    im = new(W, h)
    d = ImageDraw.Draw(im)
    edges = [0, 30, 62, 96, h]
    for i, c in enumerate(SKY):
        d.rectangle((0, edges[i], W - 1, edges[i + 1] - 1), fill=c)
    # a 2 px stepped seam between bands: dashes of the lower colour, every 8 px (stays within 4 colours)
    for i in range(1, 4):
        for x in range(0, W, 8):
            d.rectangle((x, edges[i] - 2, x + 3, edges[i] - 1), fill=SKY[i])
    return im


def far_roofs(rng: random.Random) -> tuple[Image.Image, float]:
    h = 138
    im = new(W, h)
    x = 0
    while x < W:
        w = rng.randint(60, 140)
        tall = rng.random() < 0.28
        top = rng.randint(70, 94) if tall else rng.randint(100, 112)
        if rng.random() < 0.25 and not tall:  # a distant tree crown between houses
            t = new(w + 2, h)
            td = ImageDraw.Draw(t)
            td.ellipse((1, top - 12, w, top + 40), fill=FAR["tree"])
            td.ellipse((6, top - 8, w // 2, top + 10), fill=FAR["treel"])
            td.rectangle((w // 2 - 3, min(top + 30, h - 2), w // 2 + 3, h - 1), fill=FAR["tree"])
            paste_wrap(im, outline(t), x - 1, 0)
        else:
            t = new(w + 12, h)
            td = ImageDraw.Draw(t)
            eave = top + 16
            td.rectangle((6, eave, w + 5, h - 1), fill=FAR["wall"])
            td.rectangle((6, eave, w + 5, eave + 3), fill=FAR["walls"])
            for wx in range(14, w - 8, 22):  # distant shutters
                td.rectangle((wx, eave + 10, wx + 7, eave + 19), fill=FAR["roofd"])
            td.polygon([(1, eave), (w + 10, eave), (w - 8, top), (18, top)], fill=FAR["roof"])
            for ry in range(top + 4, eave, 4):
                td.line((1, ry, w + 10, ry), fill=FAR["roofd"])
            td.polygon([(1, eave), (w + 10, eave), (w - 8, top), (18, top)], outline=FAR["roofd"])
            paste_wrap(im, outline(t), x - 6, 0)
        x += w + rng.randint(-4, 8)
    a = np.array(im.getchannel("A"))[:98]
    clear = float((a.max(axis=0) == 0).mean())
    return im, clear


def lantern_cord(d: ImageDraw.ImageDraw, x0: int, x1: int, y: int, sag: int, every: int) -> list[tuple[int, int]]:
    """A sagging cord from x0 to x1 at row y; returns the cord-top points for lantern anchors."""
    pts = []
    for x in range(x0, x1 + 1):
        t = (x - x0) / max(1, x1 - x0)
        yy = y + round(sag * 4 * t * (1 - t))
        d.point((x, yy), fill=MID["cord"])
    n = max(1, (x1 - x0) // every)
    for i in range(n):
        x = x0 + round((i + 0.5) * (x1 - x0) / n)
        t = (x - x0) / max(1, x1 - x0)
        pts.append((x, y + round(sag * 4 * t * (1 - t))))
    return pts


def house(w: int, ridge: int, rng: random.Random, kind: str) -> Image.Image:
    """A shophouse front w wide (plus a 7 px eave each side), rows as the mid layer's (eave on row 44)."""
    h = 164
    t = new(w + 16, h)
    d = ImageDraw.Draw(t)
    L, R = 8, w + 7
    d.rectangle((L, 44, R, 140), fill=MID["wall"])
    d.rectangle((L, 44, R, 49), fill=MID["walls"])  # shadow under the eave
    d.rectangle((L, 87, R, 140), fill=MID["strip"])  # the crowd strip: a flat shadowed wall
    d.rectangle((L, 87, R, 88), fill=MID["stripl"])
    d.rectangle((L, 84, R, 86), fill=MID["walll"])  # plaster sill above the strip
    for _ in range(w // 14):  # weathered plaster: light and shaded patches
        px, py = rng.randint(L + 2, R - 10), rng.randint(51, 80)
        d.rectangle((px, py, px + rng.randint(3, 9), py + rng.randint(1, 3)), fill=MID["walll" if rng.random() < 0.5 else "walls"])
    d.rectangle((L, 44, L + 3, 86), fill=MID["walls"])  # pilasters at the party walls
    d.rectangle((R - 3, 44, R, 86), fill=MID["walls"])
    # shutters and door, spaced across the front
    bays = max(2, (w - 16) // 44)
    for b in range(bays):
        cx = L + round((b + 0.5) * (R - L) / bays)
        if b == bays // 2 and kind != "stall":
            d.rectangle((cx - 9, 56, cx + 9, 86), fill=MID["door"])
            d.rectangle((cx - 1, 56, cx, 86), fill=MID["doord"])
            d.rectangle((cx - 9, 56, cx + 9, 57), fill=MID["doord"])
        else:
            d.rectangle((cx - 10, 56, cx + 10, 76), fill=MID["teal"])
            for sx in range(cx - 8, cx + 9, 4):
                d.line((sx, 58, sx, 74), fill=MID["teald"])
            d.rectangle((cx - 1, 56, cx, 76), fill=MID["teald"])
            d.rectangle((cx - 11, 77, cx + 11, 78), fill=MID["walll"])
    if kind == "banner":
        bw = min(60, w - 40)
        cx = (L + R) // 2
        d.rectangle((cx - bw // 2, 50, cx + bw // 2, 60), fill=MID["banner"])  # a blank red banner, no text (FR-266)
        d.rectangle((cx - bw // 2, 50, cx + bw // 2, 50), fill=GOLD)
        d.rectangle((cx - bw // 2, 60, cx + bw // 2, 60), fill=MID["bannerd"])
        for tx in (cx - bw // 2, cx + bw // 2 - 1):
            d.rectangle((tx, 61, tx + 1, 64), fill=GOLD)
    # roof: ridge row `ridge`, eave on row 44
    roof = [(0, 44), (w + 15, 44), (w - 10, ridge), (25, ridge)]
    d.polygon(roof, fill=MID["roof"])
    for ry in range(ridge + 4, 44, 5):
        inset = round(25 * (44 - ry) / (44 - ridge))
        d.line((inset, ry, w + 15 - inset, ry), fill=MID["roofd"])
        for tx in range(inset + 3, w + 13 - inset, 7):
            d.point((tx, ry - 2), fill=MID["roofl"])
    d.rectangle((25, ridge - 3, w - 10, ridge), fill=MID["ridge"])
    d.rectangle((21, ridge - 5, 25, ridge), fill=MID["ridge"])
    d.rectangle((w - 10, ridge - 5, w - 6, ridge), fill=MID["ridge"])
    d.rectangle((0, 43, w + 15, 44), fill=MID["roofd"])
    if kind == "plain" and w > 220:  # a front gable over the door bay
        cx = (L + R) // 2
        d.polygon([(cx - 24, 44), (cx + 24, 44), (cx, ridge + 4)], fill=MID["roofl"])
        d.polygon([(cx - 18, 42), (cx + 18, 42), (cx, ridge + 10)], fill=MID["walll"])
        d.rectangle((cx - 3, ridge + 22, cx + 3, ridge + 28), fill=MID["teal"])
        d.line((cx - 24, 44, cx, ridge + 4), fill=MID["ridge"], width=2)
        d.line((cx, ridge + 4, cx + 24, 44), fill=MID["ridge"], width=2)
    return outline(t)


def stall(w: int) -> Image.Image:
    """Stall frame (posts, shelf, goods) in front of a wall; the awning canvas is a sprite (A-841)."""
    t = new(w + 4, 164)
    d = ImageDraw.Draw(t)
    d.rectangle((2, 50, 5, 140), fill=MID["post"])
    d.rectangle((w - 2, 50, w + 1, 140), fill=MID["post"])
    d.rectangle((2, 50, w + 1, 53), fill=MID["post"])
    d.rectangle((2, 84, w + 1, 87), fill=MID["post"])  # the shelf, above the crowd's heads
    x = 8
    while x < w - 12:
        if (x // 14) % 3 == 2:  # a watermelon, cut
            d.ellipse((x, 74, x + 11, 84), fill=MID["melon"])
            d.pieslice((x, 74, x + 11, 94), 180, 360, fill=MID["melonr"])
            d.line((x + 3, 79, x + 3, 79), fill=HAIR)
            d.line((x + 7, 78, x + 7, 78), fill=HAIR)
        else:  # bánh chưng, stacked
            d.rectangle((x, 76, x + 9, 83), fill=MID["banh"])
            d.line((x + 4, 76, x + 4, 83), fill=MID["tie"])
            d.line((x, 79, x + 9, 79), fill=MID["tie"])
            if (x // 14) % 2 == 0:
                d.rectangle((x + 2, 69, x + 7, 75), fill=MID["banhl"])
                d.line((x + 4, 69, x + 4, 75), fill=MID["tie"])
        x += 14
    return outline(t)


def trunk(fork: int, kind: str, rng: random.Random) -> Image.Image:
    t = new(30, 164)
    d = ImageDraw.Draw(t)
    if kind == "kumquat":
        d.polygon([(4, 116), (25, 116), (22, 140), (7, 140)], fill=MID["pot"])
        d.rectangle((3, 116, 26, 119), fill=MID["potd"])
        d.rectangle((9, 124, 20, 127), fill=GOLD)  # a gold band on the pot
        d.rectangle((13, fork, 16, 115), fill=MID["trunk"])
    else:
        x = 13
        for y in range(fork, 141):
            if (y - fork) % 11 == 10:
                x += rng.choice((-1, 0, 1))
            d.rectangle((x, y, x + 4 + (y - fork) // 30, y), fill=MID["trunk"])
            d.point((x + 1, y), fill=MID["trunkl"])
    return outline(t)


def courtyard(w: int) -> Image.Image:
    t = new(w, 164)
    d = ImageDraw.Draw(t)
    d.rectangle((0, 70, w - 1, 140), fill=MID["wall"])
    d.rectangle((0, 66, w - 1, 70), fill=MID["roofd"])  # tile cap on the low wall
    d.rectangle((0, 87, w - 1, 140), fill=MID["strip"])
    d.rectangle((0, 87, w - 1, 88), fill=MID["stripl"])
    return t


def mid_layer(rng: random.Random) -> tuple[Image.Image, dict]:
    h = 164
    im = new(W, h)
    anchors = {"lantern": [], "branch": [], "awning": []}
    # the plan: houses and gaps that fill exactly W
    plan, x = [], 0
    while True:
        hw = rng.randint(190, 280)
        gw = rng.randint(56, 92)
        if x + hw + gw > W - 150:
            rest = W - x
            hw2 = max(190, rest - 70)
            plan.append(("house", x, hw2))
            plan.append(("gap", x + hw2, rest - hw2))
            break
        plan.append(("house", x, hw))
        plan.append(("gap", x + hw, gw))
        x += hw + gw
    gaps = [p for p in plan if p[0] == "gap"]
    trees = ["peach", "mai", "kumquat"]
    # low courtyard walls in the gaps first (behind trunks), then trunks, then houses over the gap edges
    for i, (_, gx, gw) in enumerate(gaps):
        paste_wrap(im, courtyard(gw + 16), gx - 8, 0)
    k = 0
    for i, (_, gx, gw) in enumerate(gaps):
        kind = trees[k % 3]
        fork = 100 if kind == "kumquat" else rng.randint(56, 66)
        cx = gx + gw // 2
        paste_wrap(im, trunk(fork, kind, rng), cx - 15, 0)
        anchors["branch"].append({"x": (cx % W), "y": 108 + fork, "kind": kind})
        k += 1
    kinds = ["banner", "plain", "stall", "plain", "stall", "banner", "plain", "stall"]
    houses = [p for p in plan if p[0] == "house"]
    for i, (_, hx, hw) in enumerate(houses):
        kind = kinds[i % len(kinds)]
        paste_wrap(im, house(hw, rng.randint(8, 18), rng, kind), hx - 8, 0)
        if kind == "stall":
            sw = min(96, hw - 40)
            sx = hx + (hw - sw) // 2
            paste_wrap(im, stall(sw), sx - 2, 0)
            anchors["awning"].append({"x": (sx + sw // 2) % W, "y": 108 + 52})
    # second-floor trees in front of some houses? No: canopies are sprites; only their trunks are in the layer.
    # lantern cords: under each eave and across each gap, cord tops for the lantern sprites
    cord = new(W, h)
    cd = ImageDraw.Draw(cord)
    for i, (_, hx, hw) in enumerate(houses):
        pts = lantern_cord(cd, hx + 4, hx + hw - 4, 46, 3, 44)
        anchors["lantern"] += [{"x": px % W, "y": 108 + py} for px, py in pts]
    im.alpha_composite(cord)  # every cord lies within its house, so none crosses the tile edge
    # ground: curb and earth, fully opaque from row 141 (rows 144 to 163 must be opaque behind the fence)
    d = ImageDraw.Draw(im)
    d.rectangle((0, 141, W - 1, 163), fill=MID["ground"])
    d.rectangle((0, 141, W - 1, 144), fill=MID["curb"])
    for x in range(0, W, 24):
        d.rectangle((x, 141, x + 1, 144), fill=MID["ground"])
    for x in range(6, W, 37):
        d.rectangle((x, 150 + (x // 37) % 9, x + 2, 151 + (x // 37) % 9), fill=MID["curb"])
    return im, anchors


def fence() -> Image.Image:
    h = 64
    t = new(W, h)
    d = ImageDraw.Draw(t)
    d.rectangle((0, 44, W - 1, 48), fill=FENCE["wood"])  # top rail on row 44 (1080p y 252)
    d.rectangle((0, 44, W - 1, 44), fill=FENCE["woodl"])
    d.rectangle((0, 48, W - 1, 48), fill=FENCE["woodd"])
    d.rectangle((0, 55, W - 1, 58), fill=FENCE["wood"])
    d.rectangle((0, 58, W - 1, 58), fill=FENCE["woodd"])
    for x in range(13, W, 32):
        d.rectangle((x, 39, x + 5, 63), fill=FENCE["wood"])
        d.rectangle((x, 39, x + 1, 63), fill=FENCE["woodl"])
        d.rectangle((x + 5, 39, x + 5, 63), fill=FENCE["woodd"])
        d.rectangle((x + 1, 37, x + 4, 38), fill=FENCE["wood"])
    # outline only above and at the ends of the shapes; the bottom row stays wood on the track line
    o = outline(t)
    o.paste(t.crop((0, 62, W, 64)), (0, 62))
    return o


def near(rng: random.Random) -> Image.Image:
    h = 56
    im = new(W, h)
    d = ImageDraw.Draw(im)
    d.rectangle((0, 0, W - 1, h - 1), fill=NEAR["g1"])
    d.rectangle((0, 40, W - 1, h - 1), fill=NEAR["g2"])
    d.rectangle((0, 0, W - 1, 1), fill=NEAR["g2"])
    for x in range(0, W, 3):  # grass blades
        y = rng.randint(2, 38)
        d.line((x, y, x, y + rng.randint(2, 4)), fill=NEAR["g3"] if x % 2 else NEAR["g4"])
    x = 20
    while x < W - 60:
        c = rng.random()
        if c < 0.18:  # bánh chưng
            t = new(22, 22)
            td = ImageDraw.Draw(t)
            td.rectangle((2, 4, 19, 19), fill=NEAR["banh"])
            td.rectangle((2, 4, 19, 6), fill=NEAR["banhl"])
            td.line((10, 4, 10, 19), fill=NEAR["tie"])
            td.line((2, 12, 19, 12), fill=NEAR["tie"])
            paste_wrap(im, outline(t), x, 22)
            x += 34
        elif c < 0.34:  # a watermelon, whole or cut
            t = new(26, 20)
            td = ImageDraw.Draw(t)
            if rng.random() < 0.5:
                td.ellipse((1, 2, 24, 18), fill=NEAR["melon"])
                for sx in (6, 12, 18):
                    td.line((sx, 3, sx, 17), fill=NEAR["melons"])
            else:
                td.pieslice((1, -6, 24, 18), 0, 180, fill=NEAR["rind"])
                td.pieslice((3, -6, 22, 16), 0, 180, fill=NEAR["melonr"])
                td.rectangle((1, 5, 24, 6), fill=NEAR["melon"])
                for sx in (7, 12, 17):
                    td.point((sx, 10), fill=NEAR["seed"])
            paste_wrap(im, outline(t), x, 26)
            x += 36
        else:  # flowers: pink peach and yellow mai
            for _ in range(3):
                fx, fy = x + rng.randint(0, 20), rng.randint(6, 40)
                pink = rng.random() < 0.5
                c1, c2 = (NEAR["pink"], NEAR["pinkd"]) if pink else (NEAR["yel"], NEAR["yeld"])
                d.rectangle((fx - 1, fy, fx + 1, fy), fill=c1)
                d.rectangle((fx, fy - 1, fx, fy + 1), fill=c1)
                d.point((fx, fy), fill=c2)
            x += rng.randint(14, 30)
    return im


# --- sprites (1080p cells) ----------------------------------------------------------------------------------------
def person(d: ImageDraw.ImageDraw, cx: int, feet: int, look: dict, f: int) -> None:
    """A villager, feet on `feet`; look: tall, top, pants, hat, hair, hold, phase. f: frame 0 to 5."""
    tall = look["tall"]
    bounce = (0, 1, 1, 0, 0, 1)[(f + look["phase"]) % 6]
    top = feet - tall - bounce
    leg = round(tall * 0.3)
    head = max(6, round(tall * 0.2))
    torso_top = top + head + 1
    hip = feet - leg - bounce
    # legs
    d.rectangle((cx - 3, hip, cx - 1, feet - 1), fill=look["pants"])
    d.rectangle((cx + 1, hip, cx + 3, feet - 1), fill=look["pants"])
    d.rectangle((cx - 3, feet - 1, cx - 1, feet - 1), fill=HAIR)
    d.rectangle((cx + 1, feet - 1, cx + 3, feet - 1), fill=HAIR)
    # torso; an áo dài runs past the knee in two flaps
    d.rectangle((cx - 4, torso_top, cx + 4, hip), fill=look["top"])
    if look.get("aodai"):
        d.rectangle((cx - 3, hip, cx + 3, feet - 5), fill=look["top"])
        d.line((cx, hip + 1, cx, feet - 5), fill=look.get("trim", GOLD))
    # head
    d.rectangle((cx - 3, top, cx + 3, top + head - 1), fill=SKIN)
    d.point((cx + 1, top + head // 2), fill=HAIR)
    d.point((cx - 2, top + head // 2), fill=HAIR)
    if look["hat"]:  # nón lá
        d.polygon([(cx - 8, top + 2), (cx + 8, top + 2), (cx, top - 5)], fill="#E9CF8E")
        d.line((cx - 8, top + 2, cx + 8, top + 2), fill="#C9A45E")
    else:
        d.rectangle((cx - 3, top - 1, cx + 3, top + 1), fill=HAIR)
        if look.get("long"):
            d.rectangle((cx - 4, top, cx - 3, top + head + 4), fill=HAIR)
    # arms: one waves through the loop, the other holds the item up or by the side
    up = look["wave"][(f + look["phase"]) % 6]
    sh = torso_top + 1
    if up == 2:
        d.rectangle((cx + 5, sh - 9, cx + 6, sh), fill=look["top"])
        d.rectangle((cx + 5, sh - 11, cx + 6, sh - 10), fill=SKIN)
        hand = (cx + 5, sh - 11)
    elif up == 1:
        d.line((cx + 5, sh, cx + 9, sh - 6), fill=look["top"], width=2)
        d.rectangle((cx + 9, sh - 8, cx + 10, sh - 7), fill=SKIN)
        hand = (cx + 9, sh - 8)
    else:
        d.rectangle((cx + 5, sh, cx + 6, sh + 8), fill=look["top"])
        d.rectangle((cx + 5, sh + 9, cx + 6, sh + 10), fill=SKIN)
        hand = None
    d.rectangle((cx - 6, sh, cx - 5, sh + 8), fill=look["top"])
    d.rectangle((cx - 6, sh + 9, cx - 5, sh + 10), fill=SKIN)
    if hand and look["hold"] == "flag":  # a blank red pennant on a stick
        hx, hy = hand
        d.line((hx, hy - 8, hx, hy), fill="#7A4A30")
        d.polygon([(hx + 1, hy - 8), (hx + 8, hy - 6), (hx + 1, hy - 4)], fill=RED)
    elif hand and look["hold"] == "lixi":  # a lì xì envelope with a gold band, no text
        hx, hy = hand
        d.rectangle((hx - 1, hy - 7, hx + 3, hy - 1), fill=RED)
        d.rectangle((hx - 1, hy - 4, hx + 3, hy - 4), fill=GOLD)


CROWD_LOOKS = [
    [dict(tall=40, top="#E8423A", pants=WHITE, hat=False, long=True, aodai=True, hold="flag", wave=(2, 1, 0, 0, 1, 2)),
     dict(tall=36, top="#3B5BA9", pants="#2A2A3A", hat=True, hold="none", wave=(0, 1, 2, 2, 1, 0)),
     dict(tall=26, top="#F4A93A", pants="#2A2A3A", hat=False, hold="lixi", wave=(2, 2, 1, 0, 1, 2)),
     dict(tall=41, top="#7A4A30", pants="#2A2A3A", hat=False, hold="flag", wave=(1, 0, 0, 1, 2, 2))],
    [dict(tall=39, top="#F29BB5", pants=WHITE, hat=False, long=True, aodai=True, trim=RED, hold="lixi", wave=(0, 1, 2, 2, 1, 0)),
     dict(tall=42, top="#2E5D8C", pants="#2A2A3A", hat=False, hold="flag", wave=(2, 1, 0, 0, 1, 2)),
     dict(tall=37, top="#4C3B6E", pants="#2A2A3A", hat=True, hold="none", wave=(1, 2, 2, 1, 0, 0)),
     dict(tall=27, top="#2FA37A", pants="#2A2A3A", hat=False, hold="flag", wave=(2, 1, 0, 1, 2, 2)),
     dict(tall=38, top="#F6C843", pants=WHITE, hat=False, long=True, aodai=True, trim=RED, hold="none", wave=(0, 0, 1, 2, 1, 0))],
    [dict(tall=38, top="#2FA37A", pants=WHITE, hat=False, long=True, aodai=True, hold="flag", wave=(1, 2, 2, 1, 0, 0)),
     dict(tall=40, top="#8C3A2C", pants="#2A2A3A", hat=True, hold="lixi", wave=(2, 1, 0, 0, 1, 2)),
     dict(tall=35, top="#E8423A", pants=WHITE, hat=False, long=True, aodai=True, hold="none", wave=(0, 1, 2, 1, 0, 0))],
]


def crowd_sheet(v: int) -> Image.Image:
    cw, ch, n = 72, 54, 6
    sheet = new(cw * n, ch)
    looks = CROWD_LOOKS[v]
    for f in range(n):
        cell = new(cw, ch)
        d = ImageDraw.Draw(cell)
        span = 56
        order = sorted(range(len(looks)), key=lambda i: -looks[i]["tall"])  # taller ones behind
        for i in order:
            cx = 8 + round((i + 0.5) * span / len(looks))
            person(d, cx, ch - 1, dict(looks[i], phase=i), f)
        sheet.alpha_composite(outline(cell), (cw * f, 0))
    return sheet


def lantern() -> Image.Image:
    t = new(24, 33)
    d = ImageDraw.Draw(t)
    d.line((12, 0, 12, 2), fill="#7A1A1A")
    d.rectangle((8, 3, 15, 5), fill=GOLD)
    d.ellipse((2, 5, 21, 24), fill=RED)
    for x in (7, 12, 16):
        d.line((x, 6, x, 23), fill=RED_D)
    d.rectangle((5, 9, 6, 13), fill="#F06A4C")
    d.rectangle((8, 24, 15, 26), fill=GOLD)
    d.rectangle((11, 27, 12, 31), fill=RED)
    d.rectangle((10, 29, 13, 31), fill=GOLD_D)
    return outline(t)


def sun() -> Image.Image:
    t = new(54, 54)
    d = ImageDraw.Draw(t)
    for a in range(0, 360, 15):  # pixel halo
        import math
        r = 23 if a % 30 else 25
        x, y = 27 + round(r * math.cos(math.radians(a))), 27 + round(r * math.sin(math.radians(a)))
        d.rectangle((x - 1, y - 1, x, y), fill="#FFE2A0")
    d.ellipse((7, 7, 46, 46), fill="#FFB347")
    d.ellipse((10, 10, 43, 43), fill="#FFD36A")
    d.ellipse((14, 13, 30, 27), fill="#FFE9A8")
    return t


def cloud(v: int) -> Image.Image:
    t = new(90, 27)
    d = ImageDraw.Draw(t)
    blobs = [[(4, 12, 40, 26), (20, 4, 52, 26), (44, 8, 76, 26), (62, 14, 86, 26)],
             [(2, 14, 30, 26), (16, 6, 46, 26), (38, 2, 66, 26), (58, 12, 88, 26)],
             [(10, 10, 44, 26), (30, 3, 62, 26), (52, 11, 80, 26)]][v]
    for b in blobs:
        d.ellipse(b, fill="#F4AE9C")
    for b in blobs:
        d.ellipse((b[0] + 3, b[1] + 1, b[2] - 6, b[1] + (b[3] - b[1]) // 2), fill="#FFD6C2")
    d.rectangle((4, 24, 86, 26), fill="#D98C8C")
    t.paste((0, 0, 0, 0), (0, 25, 90, 27))
    return outline(t, "#B4707A")


def canopy(kind: str, rng: random.Random) -> Image.Image:
    if kind == "kumquat":
        t = new(72, 80)
        d = ImageDraw.Draw(t)
        d.rectangle((34, 60, 37, 79), fill=MID["trunk"])
        d.ellipse((4, 4, 67, 66), fill="#2F6B2E")
        d.ellipse((10, 8, 50, 40), fill="#3E8A38")
        for _ in range(26):
            x, y = rng.randint(10, 60), rng.randint(10, 58)
            d.rectangle((x, y, x + 2, y + 2), fill="#F28C28")
            d.point((x, y), fill="#FFC15A")
        return outline(t)
    t = new(120, 105)
    d = ImageDraw.Draw(t)
    # branches from the fork at bottom centre
    for (x1, y1) in [(18, 40), (40, 18), (62, 10), (88, 22), (104, 44), (30, 64), (92, 66)]:
        d.line((60, 104, (60 + x1) // 2, (104 + y1) // 2 + 6), fill=MID["trunk"], width=3)
        d.line(((60 + x1) // 2, (104 + y1) // 2 + 6, x1, y1), fill=MID["trunk"], width=2)
    c1, c2, c3 = ("#F48FB1", "#FBC4D4", "#C2185B") if kind == "peach" else ("#F6C843", "#FFE27A", "#D9822B")
    shade = "#E07A9E" if kind == "peach" else "#E8A93A"
    # blossom clouds along the branch ends, under the single flowers, so the canopy reads full at 1080p
    for (bx, by, r) in [(18, 40, 14), (40, 18, 15), (62, 12, 15), (88, 22, 15), (104, 44, 13), (30, 62, 12),
                        (92, 64, 12), (60, 38, 16), (44, 48, 12), (76, 46, 12)]:
        d.ellipse((bx - r, by - r + 2, bx + r, by + r - 2), fill=shade)
        d.ellipse((bx - r + 2, by - r + 1, bx + r - 3, by + r - 5), fill=c1)
        d.ellipse((bx - r + 5, by - r + 2, bx + r // 3, by), fill=c2)
    for _ in range(110 if kind == "peach" else 100):
        x, y = rng.randint(8, 110), rng.randint(6, 80)
        if (x - 60) ** 2 / 55 ** 2 + (y - 44) ** 2 / 42 ** 2 > 1:
            continue
        d.rectangle((x - 2, y, x + 2, y), fill=c1)
        d.rectangle((x, y - 2, x, y + 2), fill=c1)
        d.rectangle((x - 1, y - 1, x + 1, y + 1), fill=c2 if kind == "peach" else c1)
        d.point((x, y), fill=c3)
    return outline(t)


def awning_sheet() -> Image.Image:
    cw, ch, n = 72, 24, 4
    sheet = new(cw * n, ch)
    for f in range(n):
        t = new(cw, ch)
        d = ImageDraw.Draw(t)
        d.rectangle((1, 1, cw - 2, 4), fill=MID["post"])
        for i, x in enumerate(range(2, cw - 2, 8)):
            drop = (0, 1, 2, 1)[(i + f) % 4]
            d.rectangle((x, 5, x + 7, 15 + drop), fill=RED if i % 2 == 0 else WHITE)
            d.pieslice((x, 11 + drop, x + 7, 21 + drop), 0, 180, fill=RED if i % 2 == 0 else WHITE)
        sheet.alpha_composite(outline(t), (cw * f, 0))
    return sheet


def lion_sheet() -> Image.Image:
    cw, ch, n = 120, 60, 8
    sheet = new(cw * n, ch)
    feet = ch - 2
    for f in range(n):
        t = new(cw, ch)
        d = ImageDraw.Draw(t)
        bob = (0, -1, -2, -1, 0, 1, 2, 1)[f]
        # drummer and trống, at the back (left)
        drum_top = feet - 20
        d.rectangle((6, drum_top, 21, feet - 8), fill=RED_D)
        d.rectangle((6, drum_top, 21, drum_top + 1), fill="#F3DDB0")
        d.rectangle((6, drum_top + 5, 21, drum_top + 5), fill=GOLD)
        d.rectangle((6, feet - 10, 21, feet - 10), fill=GOLD)
        d.line((8, feet - 8, 6, feet), fill="#7A4A30")
        d.line((19, feet - 8, 21, feet), fill="#7A4A30")
        person(d, 27, feet + 1, dict(tall=36, top="#2E5D8C", pants="#2A2A3A", hat=False, hold="none", wave=(0,) * 6, phase=0), 0)
        d.rectangle((24, feet - 34, 30, feet - 34), fill=RED)  # headband
        stick = (f % 2 == 0)
        d.line((22, feet - 24, 16, drum_top - (6 if stick else 1)), fill="#E9CF8E", width=1)
        # dancers' legs (yellow trousers), stepping
        for i, lx in enumerate((42, 51, 72, 81)):
            lift = 3 if (f + i) % 4 in (0, 1) and i % 2 == f % 2 else 0
            d.rectangle((lx, feet - 14 - lift, lx + 3, feet - 1 - lift), fill=GOLD)
            d.rectangle((lx - 1, feet - 1 - lift, lx + 3, feet - lift), fill=HAIR)
        # cloth body: red with gold scales and a white fur hem, a wave along its back
        top = feet - 33 + bob // 2
        body = [(36, feet - 12), (36, top + 6), (50, top + (2 if f % 2 else 0)), (66, top - 1), (82, top + 1), (90, feet - 12)]
        d.polygon(body, fill=RED)
        for sy in range(top + 6, feet - 13, 5):
            for sx in range(40 + (sy // 5) % 2 * 3, 88, 6):
                d.point((sx, sy), fill=GOLD)
                d.point((sx + 1, sy + 1), fill=GOLD)
        for hx in range(36, 91, 3):
            d.rectangle((hx, feet - 14, hx + 1, feet - 11 + (hx // 3) % 2), fill=WHITE)
        d.polygon([(30, top + 10), (37, top + 6), (37, top + 16)], fill=GOLD)  # tail tuft
        # head, facing right
        hx0, hy0 = 82, feet - 50 + bob
        d.rounded_rectangle((hx0, hy0 + 6, hx0 + 30, hy0 + 32), 6, fill=RED)
        d.rectangle((hx0 + 2, hy0 + 6, hx0 + 28, hy0 + 12), fill=GOLD)  # gold forehead
        d.rectangle((hx0 + 13, hy0 + 2, hx0 + 17, hy0 + 6), fill=JADE)  # jade horn
        d.rectangle((hx0 + 13, hy0 + 7, hx0 + 17, hy0 + 10), fill="#DDE6EE")  # the mirror
        d.rectangle((hx0 + 14, hy0 + 8, hx0 + 15, hy0 + 8), fill=WHITE)
        for ex in (hx0 + 8, hx0 + 21):  # big eyes with lashes
            d.ellipse((ex - 3, hy0 + 13, ex + 4, hy0 + 19), fill=WHITE)
            d.rectangle((ex + 1, hy0 + 15, ex + 2, hy0 + 17), fill=HAIR)
            d.line((ex - 3, hy0 + 12, ex + 4, hy0 + 12), fill=HAIR)
        d.rectangle((hx0 + 26, hy0 + 18, hx0 + 31, hy0 + 22), fill=JADE_D)  # nose
        jaw = 3 if f in (2, 3, 6, 7) else 0
        d.rectangle((hx0 + 6, hy0 + 24, hx0 + 31, hy0 + 26), fill=RED_D)
        d.rectangle((hx0 + 8, hy0 + 27, hx0 + 30, hy0 + 28 + jaw), fill=HAIR)  # the open mouth
        for tx in range(hx0 + 9, hx0 + 30, 3):
            d.point((tx, hy0 + 27), fill=WHITE)
        d.rectangle((hx0 + 6, hy0 + 29 + jaw, hx0 + 31, hy0 + 32 + jaw), fill=RED)
        for bx in range(hx0 + 8, hx0 + 31, 3):  # white beard
            d.rectangle((bx, hy0 + 33 + jaw, bx + 1, hy0 + 36 + jaw + (bx // 3) % 2), fill=WHITE)
        for fx in range(hx0 - 1, hx0 + 32, 3):  # fur fringe on top
            d.rectangle((fx, hy0 + 3 + (fx // 3) % 2, fx + 1, hy0 + 6), fill=WHITE)
        d.rectangle((hx0 - 2, hy0 + 8, hx0 + 1, hy0 + 26), fill=JADE)  # jade side trim and ear
        d.rectangle((hx0 - 2, hy0 + 8, hx0 - 1, hy0 + 26), fill=GOLD)
        sheet.alpha_composite(outline(t), (cw * f, 0))
    return sheet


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


LAYER_TOP = {"far-sky": 72, "far-roofs": 72, "mid": 108, "fence": 208, "near": 928}


def compose(rng_seed: int = 2026) -> tuple[dict[str, Image.Image], dict, dict]:
    rng = random.Random(rng_seed)
    art: dict[str, Image.Image] = {}
    art["far-sky"] = far_sky()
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
    # branch kinds follow the parts.json order peach, mai, kumquat (arena.ts picks files[k % n])
    branches = sorted(a["branch"], key=lambda p: p["x"])
    order = ("peach", "mai", "kumquat")
    anchors = {
        "tileWidth": round(tw, 2),
        "sun": [{"x": 920, "y": 76}],
        "cloud": [{"x": round(tw * (i + 0.3) / 6, 1), "y": (52, 60, 66, 56, 72, 62)[i]} for i in range(6)],
        "lantern": sorted(({"x": st(p["x"]), "y": st(p["y"])} for p in a["lantern"]), key=lambda p: p["x"]),
        "branch": [{"x": st(p["x"]), "y": st(p["y"]), "kind": order[k % 3]} for k, p in enumerate(branches)],
        "awning": sorted(({"x": st(p["x"]), "y": st(p["y"])} for p in a["awning"]), key=lambda p: p["x"]),
        "crowd": [],
        "lionLane": [{"y": 170}],
    }
    # the trunks were drawn in the order peach, mai, kumquat by gap; redraw-free check that kinds agree by position
    by_x = {round(st(p["x"]), 1): p["kind"] for p in a["branch"]}
    mismatch = [b for b in anchors["branch"] if by_x.get(b["x"]) != b["kind"]]
    n = 42
    for i in range(n):
        x = tw * i / n + (3 if i % 3 == 0 else -3 if i % 3 == 1 else 0) + 24
        anchors["crowd"].append({"x": round(x % tw, 1), "y": 166, "variant": i % 3})
    anchors["crowd"].sort(key=lambda p: p["x"])
    meta = {"far_roofs_clear": clear, "branch_kind_mismatch": len(mismatch)}
    return art, anchors, meta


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
    """Colours in the tag band (mid rows from 42, the fence) inside the luminance band 0.157 to 0.175 (NFR-134)."""
    bad = []
    # the sprites drawn in the tag band count too: crowd, lanterns, awnings, branches, lion (design spec 2.1 anchors)
    band = [n for n in art if n.startswith(("crowd", "lion", "lantern", "awning", "branch"))]
    for name, im in [("mid", art["mid"].crop((0, 42, W, 164))), ("fence", art["fence"])] + [(n, art[n]) for n in band]:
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
    return 0 if meta["far_roofs_clear"] >= 0.6 and not meta["branch_kind_mismatch"] and not palette_check(art) else 1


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
    d.rectangle((0, 0, 1919, 71), fill=SKY[0])  # above the far band: the sky's top colour (code-drawn in the game)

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

    tiled("far-sky", 72)
    if finish:  # A-764: dusk over the far sky only, 40% at stage 48 to 15% at 140
        ov = Image.new("RGBA", (1920, 1080), (0, 0, 0, 0))
        od = ImageDraw.Draw(ov)
        for y in range(48, 140, 4):
            al = round(255 * (0.40 + (0.15 - 0.40) * (y - 48) / 92))
            od.rectangle((0, round(y * 1.5), 1919, round((y + 4) * 1.5) - 1), fill=rgb(DUSK) + (al,))
        c.alpha_composite(ov)
    for k, x, y in each("sun", 0):
        put(sheet["sun"][0], x, y, 0.5, 1)
    for k, x, y in each("cloud", 0.1):
        x -= (t_ms / 1000) * (4 + k % 5) * 1.5
        put(sheet["clouds"][k % len(sheet["clouds"])], x % (a["tileWidth"] * 1.5), y, 0.5, 1)
    tiled("far-roofs", 72)
    tiled("mid", 108)
    for k, x, y in each("lantern", 0.6):
        put(sheet["lanterns"][k % len(sheet["lanterns"])], x, y, 0.5, 0)
    for k, x, y in each("branch", 0.6):
        put(sheet["branches"][k % len(sheet["branches"])], x, y, 0.5, 1)
    for k, x, y in each("awning", 0.6):
        put(cell(sheet["awnings"][k % len(sheet["awnings"])], 4, 0), x, y, 0.5, 1)
    for k, x, y in each("crowd", 0.6):
        put(cell(sheet["crowd"][k % len(sheet["crowd"])], 6, (t_ms // 125 + 2 * k) % 6), x, 166 * 1.5, 0.5, 1)
    lion = sheet["lion"][0]
    put(cell(lion, 8, (t_ms // 100) % 8), 1920 * 0.45, 170 * 1.5, 0, 1)
    tiled("fence", 208)
    for i in range(5):  # the code-drawn track: alternating bands and the four lane lines
        y0, y1 = round(FEET_BANDS[i] * 1.5) if i else 272, round(FEET_BANDS[i + 1] * 1.5) if i < 4 else 928
        d.rectangle((0, y0, 1919, y1 - 1), fill=TRACK[i % 2])
    for y in FEET_BANDS[1:5]:
        d.rectangle((0, round(y * 1.5) - 1, 1919, round(y * 1.5)), fill="#F3E3D3")
    tiled("near", 928)
    d.rectangle((0, 984, 1919, 1079), fill=NEAR["g2"])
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
