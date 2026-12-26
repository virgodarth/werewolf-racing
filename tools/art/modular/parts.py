#!/usr/bin/env python3
"""Virgo's two painted base bodies in six whole pieces each (head, torso, arms, legs), plus the hair of the woman.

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
HAIR = [(660, 90), (1020, 90), (1020, 560), (925, 625), (915, 540), (820, 590), (790, 480), (745, 630), (600, 610), (612, 480), (640, 400), (676, 352)]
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


CHAINS = {"arm": ("shoulder", "elbow", "wrist", "tip"), "leg": ("hip", "knee", "ankle", "toe")}
PIECES = ["leg_l", "arm_l", "leg_r", "arm_r", "torso", "head"]  # from back to front


def partition(a, body, core_of=None, limbs=None):
    """The figure `a` in six whole pieces: head, torso, and each arm and leg in one, so that a bend has no cut to open.
    core_of: name -> mask, where the figure is not as painted. limbs: the arms and legs without the clothes over them."""
    yy, xx = grid(body)
    j = JOINTS[body]
    core = {n: core_of[n] if core_of else inside(body, n, xx, yy) for n in CORE[body]}
    ink = (a[..., 3] > 0) & ((a[..., 0] - a[..., 2] < 48) | (a[..., :3].max(-1) < 130))
    for n in ("trunk", "seat"):  # the cloth's own outline stays with the cloth
        grown = core[n] | (spread(core[n], 2 * K) & ink & ~core["head"] & ~core["neck"])
        core[n] = core[n] | (spread(~spread(~grown, 2), 2) & grown)  # without thin hooks of the arm's ink
    body_ = np.any(list(core.values()), axis=0)
    names, near = [], []
    for c, chain in CHAINS.items():
        for s in "rl":
            d = np.full(xx.shape, 1e9)
            for p, q in zip(chain, chain[1:]):
                (ax, ay), (bx, by) = j[f"{p}_{s}"], j[f"{q}_{s}"]
                u = np.clip(((xx - ax) * (bx - ax) + (yy - ay) * (by - ay)) / ((bx - ax) ** 2 + (by - ay) ** 2), 0, 1)
                d = np.minimum(d, np.hypot(xx - ax - u * (bx - ax), yy - ay - u * (by - ay)))
            names.append(f"{c}_{s}")
            near.append(d)
    owner = np.argmin(near, axis=0)
    out = {}
    lost = np.zeros(xx.shape, bool)
    for i, name in enumerate(names):
        mine = (owner == i) & ~body_ & (a[..., 3] > 0)
        main = biggest(mine)
        lost |= mine & ~main
        x, y = j[("shoulder_" if name.startswith("arm") else "hip_") + name[-1]]
        side = -1 if name[-1] == "r" else 1
        # goes on under the shirt or the shorts, in its own skin: this is what shows when it bends
        under = body_ & ~core["head"] & (np.hypot((xx - x) / (1.0 if name.startswith("arm") else .92), yy - y) < (17 if name.startswith("arm") else 27))
        cloth = core["trunk"] | core["neck"] if name.startswith("arm") else core["seat"]
        (ax, ay), (bx, by) = (j[f"{q}_{name[-1]}"] for q in (("shoulder", "elbow") if name.startswith("arm") else ("hip", "knee")))
        u = np.clip(((xx - ax) * (bx - ax) + (yy - ay) * (by - ay)) / ((bx - ax) ** 2 + (by - ay) ** 2), 0, 1)
        under |= body_ & (np.hypot(xx - ax - u * (bx - ax), yy - ay - u * (by - ay)) < (12 if name.startswith("arm") else 20))
        under &= np.asarray(Image.fromarray((cloth * 255).astype(np.uint8)).filter(ImageFilter.MinFilter(5 if name.startswith("arm") else 15))) > 0
        skin = main & (a[..., 0] - a[..., 2] > 40) & (a[..., :3].min(-1) > 120)
        c = bled(np.dstack([a[..., :3], skin * 255.]))
        part = np.dstack([a[..., :3], np.where(main, a[..., 3], 0)])
        touch = spread(main, 5 * K) & spread(under, 5 * K) & (body_ | (~spread(~spread(main | body_, 5), 5) & (a[..., 3] < 200)))  # only into cracks, never out into the open  # skin right up to the cloth and a little under it
        fill = (under | touch) & ~main
        part[fill] = np.dstack([soft(c[..., :3], 5), np.full(xx.shape, 255.)])[fill]
        out[body, name] = rgba_image(part)
    torso = np.any([core[n] for n in ("trunk", "seat", "neck")], axis=0) | (lost & spread(body_, 6))
    part = np.dstack([a[..., :3], np.where(torso, a[..., 3], 0)])
    nx = j["neck"][0]
    wide = core["neck"] & (yy > j["neck"][1] - 8) & (yy < j["neck"][1] - 2)
    cols = np.nonzero(wide.any(0))[0]
    if len(cols):  # the neck goes on up behind the chin
        lo, hi = xx[0, cols.min()] + 1, xx[0, cols.max()] - 1
        up = (xx > lo) & (xx < hi) & (yy > j["neck"][1] - 34) & (yy < j["neck"][1] - 2) & ~torso
        part[up] = (214, 152, 136, 255)  # skin in the shade of the chin
    out[body, "torso"] = rgba_image(part)
    out[body, "head"] = rgba_image(np.dstack([a[..., :3], np.where(core["head"], a[..., 3], 0)]))
    out[body, "whole"] = rgba_image(a)
    return out


def trimmed(im, body, joint, keep, soft_=1.2):
    """An arm or a leg up to a joint ("before") or from it on ("after"), with a round end."""
    chain = next(c for c in CHAINS.values() if joint[:-2] in c)
    n = chain.index(joint[:-2])
    s = joint[-2:]
    a_, b_, c_ = (np.array(JOINTS[body][chain[k] + s], float) for k in (n - 1, n, min(n + 1, len(chain) - 1)))
    way = (b_ - a_) / np.hypot(*(b_ - a_)) + ((c_ - b_) / max(np.hypot(*(c_ - b_)), 1e-6) if n + 1 < len(chain) else 0)
    way /= np.hypot(*way)
    yy, xx = grid(body)
    t = (xx - b_[0]) * way[0] + (yy - b_[1]) * way[1]
    a = np.asarray(im).astype(float)
    a[..., 3] *= ((-t if keep == "before" else t) / soft_ + .5).clip(0, 1)
    return rgba_image(a)


def cut(sheets):
    w = wholes(sheets)
    return partition(w["female"], "female") | partition(w["male"], "male") | {("female", "hair"): w["hair"]}


def build(parts, body, swap=None):
    """The figure from its six pieces. swap: piece -> the other body's piece, hung on this body's joint."""
    swap = swap or {}
    out = Image.new("RGBA", (SIZE[0] * K, SIZE[1] * K))
    for name in PIECES:
        source = swap.get(name, body)
        piece = parts[source, name]
        if source != body:
            joint = "neck" if name in ("torso", "head") else ("shoulder_" if name.startswith("arm") else "hip_") + name[-1]
            (x, y), (u, v) = JOINTS[body][joint], JOINTS[source][joint]
            move = [round(((x - AT[body][0]) - (u - AT[source][0])) * K), round(((y - AT[body][1]) - (v - AT[source][1])) * K)]
            moved = Image.new("RGBA", piece.size)
            moved.paste(piece, tuple(move))
            piece = moved
        out.alpha_composite(piece)
    return out


if __name__ == "__main__":
    parts = cut(sys.argv[1])
    for body in AT:
        a, b = (np.asarray(im.convert("RGBa")).astype(int) for im in (build(parts, body), parts[body, "whole"]))
        full = np.asarray(parts[body, "whole"])[..., 3] == 255
        same = (np.abs(a[full] - b[full]).max(-1) < 3).mean()
        assert full.sum() > 90000 and same > .985, f"{body}: only {same:.3f} of the painted figure comes back"
    if sys.argv[2] == "--self-test":
        print("self-test OK: the six pieces give the painted figures again")
    else:
        out = Path(sys.argv[2])
        for (body, name), im in parts.items():
            (out / body).mkdir(parents=True, exist_ok=True)
            im.save(out / body / f"{name}.png")
        rel = {b: {n: [(x - AT[b][0]) * K, (y - AT[b][1]) * K] for n, (x, y) in js.items()} for b, js in JOINTS.items()}
        (out / "parts.json").write_text(json.dumps({"cell": [v * K for v in SIZE], "draw_order": PIECES, "joints": rel}, indent=1))
        print("saved", len(parts), "parts")
