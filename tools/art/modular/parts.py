#!/usr/bin/env python3
"""Virgo's two painted base bodies cut at the joints into loose limbs, plus the hair of the woman.

Usage: parts.py SHEETS OUT | parts.py SHEETS --self-test
Writes OUT/<body>/<limb>.png (all on one canvas, K px for one px of the assembly picture) and OUT/parts.json.
The woman comes from the large base figure of V002-equipment.webp, which is the same painting at twice the size; only what
her hair covers there comes from the small one. The man is painted small only.
"""
import json
import math
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

AT = {"female": (312, 196), "male": (506, 192)}  # top left of each body's canvas in the picture
SIZE = (212, 428)
K = 2
LARGE = (2.093, -23.0, 2.09, -297.3)  # x, y of the large figure = these times x, y of the assembly picture; measured, 1 to 2 px off at most
HAIR = [(660, 90), (1020, 90), (1020, 560), (925, 625), (915, 540), (820, 590), (790, 480), (745, 630), (600, 610), (612, 480), (690, 352)]
JOINTS = {
    "female": {"neck": (411, 342), "shoulder_r": (378, 364), "elbow_r": (359, 411), "wrist_r": (340, 448), "tip_r": (328, 486), "shoulder_l": (445, 364), "elbow_l": (461, 408), "wrist_l": (487, 443),
               "tip_l": (505, 472), "hip_r": (394, 462), "knee_r": (383, 528), "ankle_r": (369, 588), "toe_r": (367, 614), "hip_l": (441, 460), "knee_l": (441, 527), "ankle_l": (440, 580), "toe_l": (462, 598)},
    "male": {"neck": (608, 340), "shoulder_r": (570, 362), "elbow_r": (555, 410), "wrist_r": (543, 455), "tip_r": (541, 495), "shoulder_l": (650, 362), "elbow_l": (660, 408), "wrist_l": (677, 446),
             "tip_l": (678, 487), "hip_r": (593, 464), "knee_r": (580, 530), "ankle_r": (568, 588), "toe_r": (567, 614), "hip_l": (640, 462), "knee_l": (637, 530), "ankle_l": (637, 580), "toe_l": (662, 598)}}
sys.path.insert(0, str(Path(__file__).parents[1] / "sheet_cut"))
from sheet import label  # noqa: E402

SKIN = (244, 203, 176)
WIDE = {"upper_arm": 14, "forearm": 11, "hand": 13, "thigh": 20, "shin": 14, "foot": 14}
LINES = {"upper_arm": ("shoulder", "elbow"), "forearm": ("elbow", "wrist"), "hand": ("wrist", "tip"), "thigh": ("hip", "knee"), "shin": ("knee", "ankle"), "foot": ("ankle", "toe")}
CORE = {  # head, neck, trunk and shorts by outline; everything else goes to the nearest limb
    "female": {"head": [(415, 200), (480, 200), (480, 320), (450, 336), (430, 341), (405, 336), (395, 328), (374, 314), (350, 316), (350, 200)],
               "neck": [(390, 326), (430, 338), (430, 347), (412, 352), (392, 346)],
               "trunk": [(383, 349), (392, 345), (430, 347), (441, 349), (448, 364), (454, 384), (450, 402), (449, 420), (456, 442), (437, 449), (412, 452), (390, 448), (375, 440), (383, 415), (379, 397), (390, 380), (389, 364)],
               "seat": [(374, 439), (390, 448), (412, 452), (437, 449), (457, 441), (462, 483), (440, 491), (419, 490), (416, 477), (410, 490), (390, 493), (374, 486), (364, 483), (369, 460)]},
    "male": {"head": [(610, 194), (680, 194), (680, 310), (650, 330), (628, 338), (602, 334), (590, 326), (574, 312), (545, 312), (545, 194)],
             "neck": [(588, 324), (626, 337), (626, 346), (608, 350), (589, 344)],
             "trunk": [(572, 348), (590, 342), (625, 345), (641, 347), (651, 372), (651, 400), (649, 420), (654, 444), (630, 451), (600, 451), (571, 441), (577, 418), (571, 398), (584, 380), (584, 364)],
             "seat": [(571, 440), (600, 451), (630, 451), (655, 443), (659, 486), (640, 493), (617, 493), (613, 478), (607, 493), (590, 496), (565, 488)]}}
ORDER = ["foot_l", "shin_l", "thigh_l", "hand_l", "forearm_l", "upper_arm_l", "foot_r", "shin_r", "thigh_r", "upper_arm_r", "neck", "seat", "trunk", "head", "hand_r", "forearm_r"]


def key(picture, skin=True):
    """Off the magenta with the whole ink line kept: these small bodies have no magenta of their own."""
    a = np.asarray(picture).astype(float)
    lean = np.minimum(a[..., 0], a[..., 2]) - a[..., 1]
    alpha = 1 - ((lean - 75) / 165).clip(0, 1)
    c = ((a - (1 - alpha[..., None]) * np.array([255, 0, 255])) / np.maximum(alpha[..., None], .05)).clip(0, 255)
    if skin:  # no violet left in the brown ink
        c[..., 2] = np.minimum(c[..., 2], c[..., 1] * 1.12 + 14)
    edge = ((lean - 22) / 55).clip(0, 1)[..., None]  # what still leans to the background is his ink line: in its own dark colour
    c = c * (1 - edge) + np.array([72, 26, 32] if skin else [26, 22, 32]) * edge
    return np.dstack([c, alpha * 255])


def soft(q, r):
    """A quick even blur of r px, on every channel."""
    q = np.asarray(q, float)
    for axis in (0, 1, 0, 1):
        n = q.shape[axis]
        s = np.cumsum(np.concatenate([np.zeros_like(np.take(q, [0], axis)), q], axis), axis)
        lo, hi = np.maximum(np.arange(n) - r, 0), np.minimum(np.arange(n) + r + 1, n)
        shape = [1] * q.ndim
        shape[axis] = n
        q = (np.take(s, hi, axis) - np.take(s, lo, axis)) / (hi - lo).reshape(shape)
    return q


def bled(a):
    """The colours of the edge carried out into the open, so that enlarging and reshaping never mix the ink line with nothing."""
    c, al = a[..., :3].astype(float).copy(), (a[..., 3] > 200).astype(float)
    if not al.any():
        return a
    for r in (1, 2, 4, 8, 16, 32):
        got = soft(np.dstack([c * al[..., None], al]), r)
        new = (al < .5) & (got[..., 3] > .02)
        c[new] = (got[..., :3] / np.maximum(got[..., 3:], .001))[new]
        al[new] = 1
    return np.dstack([c, a[..., 3]])


def big(im, k=K, ky=None, pull=1.6, passes=3):
    """Enlarged with crisp lines: the pixels beside an edge are drawn towards it, so an ink line stays a line (as Anime4K does)."""
    b = bled(np.asarray(im).astype(float))
    size = (round(im.width * k), round(im.height * (ky or k)))
    one = lambda q: np.asarray(Image.fromarray(q.astype(np.float32)).resize(size, Image.Resampling.LANCZOS)).astype(float)
    a, al = np.dstack([one(b[..., i]) for i in range(3)]), one(b[..., 3]).clip(0, 255) / 255
    yy, xx = np.mgrid[:a.shape[0], :a.shape[1]].astype(float)
    for _ in range(passes):
        gy, gx = np.gradient(soft(a.mean(-1), 1))
        edge = soft(np.minimum(np.hypot(gx, gy), 40) / 40, 1)
        ey, ex = np.gradient(edge)
        a = at(a, xx - ex * pull * 6, yy - ey * pull * 6)
    a = a + .35 * (a - soft(a, 2))
    al = ((al - .5) * 1.8 + .5).clip(0, 1) * (al > .02)
    return rgba_image(np.dstack([a.clip(0, 255), al * 255]))


def at(a, x, y):
    """The picture read at the places x, y, between its pixels."""
    x, y = x.clip(0, a.shape[1] - 1.01), y.clip(0, a.shape[0] - 1.01)
    i, j = x.astype(int), y.astype(int)
    fx, fy = (x - i)[..., None], (y - j)[..., None]
    i1, j1 = np.minimum(i + 1, a.shape[1] - 1), np.minimum(j + 1, a.shape[0] - 1)
    return (a[j, i] * (1 - fx) + a[j, i1] * fx) * (1 - fy) + (a[j1, i] * (1 - fx) + a[j1, i1] * fx) * fy


def inked(a, wide=2.2, ink=(20, 16, 24)):
    """A clean edge: the outline evened out, with an ink line along it like his other lines."""
    al = soft(np.pad(a[..., 3], 6), 1)[6:-6, 6:-6] / 255
    al = ((al - .5) * 2.2 + .5).clip(0, 1)
    solid = np.pad((al > .5) * 255, 8).astype(np.uint8)
    deep = np.asarray(Image.fromarray(solid).filter(ImageFilter.MinFilter(2 * round(wide) + 1)).filter(ImageFilter.GaussianBlur(.9)))[8:-8, 8:-8] / 255
    k = (1 - deep)[..., None]
    return np.dstack([a[..., :3] * (1 - k) + np.array(ink) * k, al * 255])


def biggest(mask):
    bits, _ = label(mask)
    size = np.bincount(bits.ravel())
    size[0] = 0
    return bits == size.argmax()


def spread(mask, px):
    return np.asarray(Image.fromarray((mask > 0).astype(np.uint8) * 255).filter(ImageFilter.MaxFilter(2 * px + 1))) > 0


def large_figure(sheets):
    """The base figure of the equipment sheet: (all of it, where her hair is), at its own size."""
    im = Image.open(sheets / "V002-equipment.webp").convert("RGB")
    a, cool = key(im), key(im, skin=False)
    m = Image.new("L", im.size)
    ImageDraw.Draw(m).polygon(HAIR, fill=255)
    zone = np.asarray(m) > 0
    c = np.asarray(im).astype(float)
    grey = zone & (a[..., 3] > 0) & (np.ptp(c, axis=-1) < 36) & (c[..., 2] - c[..., 0] > -20) & (c.min(-1) > 60)
    hair = biggest(spread(grey, 3) & zone & (a[..., 3] > 0))
    return a, cool, hair


def on_canvas(im, body="female"):
    sx, ox, sy, oy = LARGE
    x0, y0 = AT[body]
    w = im.convert("RGBa").transform((SIZE[0] * K, SIZE[1] * K), Image.Transform.AFFINE, (sx / K, 0, ox + sx * x0, 0, sy / K, oy + sy * y0), Image.Resampling.BICUBIC)
    a = np.asarray(w).copy()
    a[..., :3] = np.minimum(a[..., :3], a[..., 3:])
    return Image.fromarray(a, "RGBa").convert("RGBA")


def rgba_image(a):
    return Image.fromarray(a.round().clip(0, 255).astype(np.uint8), "RGBA")


def wholes(sheets):
    """Both painted figures on their canvases, K px for one px of the assembly picture, and the woman's hair at its sheet's size."""
    sheets = Path(sheets)
    small = key(Image.open(sheets / "V002-assembly.webp").convert("RGB").crop((0, 0, 1344, 710)))
    whole, cool, hair = large_figure(sheets)
    out = {}
    for body, (x0, y0) in AT.items():
        a = small[y0:y0 + SIZE[1], x0:x0 + SIZE[0]].copy()
        yy, xx = np.mgrid[:SIZE[1], :SIZE[0]] + np.array([y0, x0])[:, None, None]
        if body == "female":
            a[(xx < 330) & (yy < 434), 3] = 0  # a label of the drawing
            a[xx > 516, 3] = 0
        else:
            a[(xx < 526) | (xx > 698), 3] = 0
        a[yy > 617, 3] = 0
        rim = (a[..., 3] > 200) & (np.minimum(a[..., 0], a[..., 2]) - a[..., 1] > 10) & ~(np.asarray(Image.fromarray((a[..., 3] > 200).astype(np.uint8) * 255).filter(ImageFilter.MinFilter(9))) > 0)
        a[..., 2] = np.where(rim, np.minimum(a[..., 2], a[..., 1] * .96), a[..., 2])  # the pink of the background on his rim light
        yy, xx = grid(body)
        a = np.asarray(big(rgba_image(a))).astype(float)
        if body == "female":  # the large painting, but for her head and what the hair covers
            b = np.asarray(on_canvas(rgba_image(whole))).astype(float)
            blue = (cool[..., 2] - cool[..., 0] > -8) & (cool[..., :3].max(-1) > 55) & (whole[..., 3] > 0)  # what is left of the hair beside her
            covered = np.asarray(on_canvas(rgba_image(np.dstack([whole[..., :3], (spread(hair, 4) | spread(blue, 3)) * 255.]))))[..., 3] > 8
            covered &= yy < 470
            old = Image.fromarray(((covered | (yy < 350)) * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.5))
            w = np.asarray(old)[..., None] / 255
            al = a[..., 3:] * w + b[..., 3:] * (1 - w)
            a = np.dstack([(a[..., :3] * a[..., 3:] * w + b[..., :3] * b[..., 3:] * (1 - w)) / np.maximum(al, 1), al])
        a[~biggest(a[..., 3] > 60), 3] = 0  # letters and sparks of the drawing
        out[body] = a
    # her open hair with the face it was painted round
    yy = np.mgrid[:whole.shape[0], :whole.shape[1]][0]
    m = Image.new("L", whole.shape[1::-1])
    ImageDraw.Draw(m).polygon(HAIR, fill=255)
    head = (np.asarray(m) > 0) & (yy < 414) & (cool[..., 3] > 0)
    skin = (whole[..., 0] - whole[..., 2] > 34) & (yy < 414)
    c = np.where(skin[..., None], whole, cool)
    c[..., 3] *= np.asarray(Image.fromarray((biggest(head | hair) * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(.6))) / 255
    out["hair"] = rgba_image(c)  # at the size of its sheet: it is wider than the body's canvas
    return out


def grid(body):
    """y and x of every pixel of a body's canvas, in px of the assembly picture."""
    return np.mgrid[:SIZE[1] * K, :SIZE[0] * K] / K + np.array(AT[body][::-1])[:, None, None]


def inside(body, name, x, y):
    """Which places of the painted figure belong to the head, the neck, the trunk or the shorts."""
    m = Image.new("L", (SIZE[0] * 4, SIZE[1] * 4))
    ImageDraw.Draw(m).polygon([((u - AT[body][0]) * 4, (v - AT[body][1]) * 4) for u, v in CORE[body][name]], fill=255)
    m = np.asarray(m) > 0
    i, j = ((x - AT[body][0]) * 4).round().astype(int), ((y - AT[body][1]) * 4).round().astype(int)
    ok = (i >= 0) & (j >= 0) & (i < m.shape[1]) & (j < m.shape[0])
    return ok & m[j.clip(0, m.shape[0] - 1), i.clip(0, m.shape[1] - 1)]


def partition(a, body, core_of=None):
    """The figure `a` cut into its 16 parts at JOINTS. core_of: name -> mask, where the figure is not as painted."""
    yy, xx = grid(body)
    size = xx.shape
    out = {}
    owner, near, names = np.full(size, -1), np.full(size, 1e9), []
    j = JOINTS[body]
    discs = {}
    for s in "rl":
        for limb, (p, q) in LINES.items():
            (ax, ay), (bx, by) = j[f"{p}_{s}"], j[f"{q}_{s}"]
            t = np.clip(((xx - ax) * (bx - ax) + (yy - ay) * (by - ay)) / ((bx - ax) ** 2 + (by - ay) ** 2), 0, 1)
            d = np.hypot(xx - ax - t * (bx - ax), yy - ay - t * (by - ay)) - WIDE[limb] * .3
            owner[d < near] = len(names)
            near = np.minimum(near, d)
            names.append(f"{limb}_{s}")
            # round under the joint, so that a bent limb shows no gap
            far = np.hypot(xx - bx, yy - by) < WIDE[limb] * (1.5 if body == "male" and limb == "forearm" else 1.1 if limb in ("shin", "forearm") else .9 if "arm" in limb or limb == "thigh" else 0)
            discs[f"{limb}_{s}"] = far | (np.hypot(xx - ax, yy - ay) < WIDE[limb] * (1.25 if body == "male" and "arm" in limb else 1.0))
    for name in CORE[body]:
        owner[core_of[name] if core_of else inside(body, name, xx, yy)] = len(names)
        names.append(name)
    ink = (a[..., 3] > 0) & ((a[..., 0] - a[..., 2] < 48) | (a[..., :3].max(-1) < 130))  # the cloth's own outline stays with the cloth
    for name in ("trunk", "seat"):
        k = names.index(name)
        owner[spread(owner == k, 3 * K) & ink & (owner < len(LINES) * 2)] = k
    for i in range(len(LINES) * 2):  # crumbs cut off from their limb go to the cloth beside them
        mine = (owner == i) & (a[..., 3] > 0)
        owner[mine & ~biggest(mine)] = names.index("seat" if names[i].startswith(("thigh", "shin")) else "trunk")
    core = owner >= len(LINES) * 2
    for i, name in enumerate(names):
        keep = owner == i
        part = a.copy()
        if name in discs:
            keep |= discs[name] & ~core
            if name.startswith(("upper_arm", "thigh")):  # goes on under the shirt or the shorts, in plain skin
                x, y = j[name.replace("upper_arm", "shoulder").replace("thigh", "hip")]
                under = core & (np.hypot(xx - x, yy - y) < (31 if name.startswith("thigh") else 21)) & (a[..., 3] > 250)
                part[under] = (*SKIN, 255)
                keep |= under
        part[~keep, 3] = 0
        out[body, name] = rgba_image(part)
    out[body, "whole"] = rgba_image(a)
    return out


def cut(sheets):
    w = wholes(sheets)
    return partition(w["female"], "female") | partition(w["male"], "male") | {("female", "hair"): w["hair"]}


CHILD = {"upper_arm": ("forearm", "hand"), "forearm": ("hand",), "hand": (), "thigh": ("shin", "foot"), "shin": ("foot",), "foot": (), "neck": ("head",), "head": ()}


def build(parts, body, turns=None, swap=None, scale=K):
    """The figure from its limbs. turns: limb -> degrees round its joint; swap: limb -> the other body's limb."""
    turns, swap, j = turns or {}, swap or {}, JOINTS[body]
    origin = AT[body]
    size = (SIZE[0] * scale, SIZE[1] * scale)
    scale = scale / K
    out = Image.new("RGBA", size)
    joint = lambda b, limb: JOINTS[b]["neck"] if limb in ("neck", "head") else JOINTS[b][f"{LINES[limb[:-2]][0]}_{limb[-1]}"]
    for limb in ORDER:
        source = swap.get(limb, body)
        m = np.eye(3)
        chain = [limb] if limb in ("trunk", "seat") else ["neck", "head"] if limb == "head" else ["neck"] if limb == "neck" else [f"{u}_{limb[-1]}" for u in LINES if u == limb[:-2] or limb[:-2] in CHILD[u]]
        for q in chain:
            if q in turns:
                x, y = joint(body, q)
                x, y, r = (x - origin[0]) * K, (y - origin[1]) * K, math.radians(turns[q])
                c, s = math.cos(r), math.sin(r)
                m = m @ np.array([[c, -s, x - c * x + s * y], [s, c, y - s * x - c * y], [0, 0, 1]])
        if source != body:
            top = next((q for q in chain if swap.get(q) == source), limb)  # a swapped arm hangs together from its own shoulder
            (x, y), (u, v) = joint(body, top), joint(source, top)
            m = m @ np.array([[1, 0, (x - origin[0] - u + AT[source][0]) * K], [0, 1, (y - origin[1] - v + AT[source][1]) * K], [0, 0, 1]])
        if np.allclose(m, np.eye(3)) and scale == 1:
            piece = parts[source, limb]
        else:
            i = np.linalg.inv(m)
            i[:2, :2] /= scale
            piece = parts[source, limb].convert("RGBa").transform(size, Image.Transform.AFFINE, tuple(i[:2].ravel()), Image.Resampling.BILINEAR).convert("RGBA")
        out.alpha_composite(piece)
    return out


if __name__ == "__main__":
    parts = cut(sys.argv[1])
    for body in AT:
        a, b = (np.asarray(im.convert("RGBa")).astype(int) for im in (build(parts, body), parts[body, "whole"]))
        inside = np.asarray(parts[body, "whole"])[..., 3] == 255
        assert inside.sum() > 90000 and (a[inside] == b[inside]).all(), f"{body}: the limbs together are not the painted figure"
        assert all(np.asarray(parts[body, n])[..., 3].max() == 255 for n in ORDER), f"{body}: an empty limb"
    if sys.argv[2] == "--self-test":
        print("self-test OK: the limbs give the painted figures again, pixel for pixel")
    else:
        out = Path(sys.argv[2])
        for (body, name), im in parts.items():
            (out / body).mkdir(parents=True, exist_ok=True)
            im.save(out / body / f"{name}.png")
        rel = {b: {n: [(x - AT[b][0]) * K, (y - AT[b][1]) * K] for n, (x, y) in js.items()} for b, js in JOINTS.items()}
        (out / "parts.json").write_text(json.dumps({"cell": [v * K for v in SIZE], "draw_order": ORDER, "joints": rel}, indent=1))
        print("saved", len(parts), "parts")
