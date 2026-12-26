#!/usr/bin/env python3
"""Virgo's two painted base bodies cut at the joints into loose limbs, pixel for pixel, plus the hair layers.

Usage: parts.py PICTURE OUT | parts.py PICTURE --self-test
Writes OUT/<body>/<limb>.png (full-size cells, all on one canvas) and OUT/parts.json (joints, drawing order).
Put together in their rest place the limbs give the painted figure again, which the self-test checks.
"""
import json
import math
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

AT = {"female": (312, 196), "male": (506, 192)}  # top left of each body's canvas in the picture
SIZE = (212, 428)
JOINTS = {
    "female": {"neck": (411, 342), "shoulder_r": (377, 362), "elbow_r": (359, 411), "wrist_r": (340, 448), "tip_r": (328, 486), "shoulder_l": (444, 362), "elbow_l": (461, 408), "wrist_l": (485, 441),
               "tip_l": (505, 472), "hip_r": (391, 476), "knee_r": (383, 528), "ankle_r": (369, 588), "toe_r": (367, 614), "hip_l": (437, 476), "knee_l": (441, 527), "ankle_l": (440, 580), "toe_l": (462, 598)},
    "male": {"neck": (608, 340), "shoulder_r": (570, 362), "elbow_r": (555, 410), "wrist_r": (543, 455), "tip_r": (541, 495), "shoulder_l": (650, 362), "elbow_l": (660, 408), "wrist_l": (677, 446),
             "tip_l": (678, 487), "hip_r": (590, 478), "knee_r": (580, 530), "ankle_r": (568, 588), "toe_r": (567, 614), "hip_l": (636, 478), "knee_l": (637, 530), "ankle_l": (637, 580), "toe_l": (662, 598)}}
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
HAIR = {"back": (714, 232, 854, 416), "front": (866, 236, 986, 412)}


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


def cut(picture):
    rgba = key(picture)
    out = {}
    for body, (x0, y0) in AT.items():
        a = rgba[y0:y0 + SIZE[1], x0:x0 + SIZE[0]].copy()
        yy, xx = np.mgrid[:SIZE[1], :SIZE[0]] + np.array([y0, x0])[:, None, None]
        if body == "female":
            a[(xx < 330) & (yy < 434), 3] = 0  # a label of the drawing
            a[xx > 516, 3] = 0
        else:
            a[(xx < 526) | (xx > 698), 3] = 0
        a[yy > 617, 3] = 0
        owner, near, names = np.full(SIZE[::-1], -1), np.full(SIZE[::-1], 1e9), []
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
                far = np.hypot(xx - bx, yy - by) < WIDE[limb] * (.9 if "arm" in limb or limb in ("thigh", "shin") else 0)
                discs[f"{limb}_{s}"] = far | (np.hypot(xx - ax, yy - ay) < WIDE[limb] * (1.25 if body == "male" and "arm" in limb else .9))
        for name, shape in CORE[body].items():
            m = Image.new("L", SIZE)
            ImageDraw.Draw(m).polygon([(x - x0, y - y0) for x, y in shape], fill=255)
            owner[np.asarray(m) > 0] = len(names)
            names.append(name)
        ink = (a[..., 3] > 0) & ((a[..., 0] - a[..., 2] < 48) | (a[..., :3].max(-1) < 130))  # the cloth's own outline stays with the cloth
        for name in ("trunk", "seat"):
            k = names.index(name)
            near_ = np.asarray(Image.fromarray((owner == k).astype(np.uint8) * 255).filter(ImageFilter.MaxFilter(7))) > 0
            owner[near_ & ink & (owner < len(LINES) * 2)] = k
        for i in range(len(LINES) * 2):  # crumbs cut off from their limb go to the cloth beside them
            bits, n = label((owner == i) & (a[..., 3] > 0))
            if n > 1:
                size = np.bincount(bits.ravel())
                size[0] = 0
                owner[(bits > 0) & (bits != size.argmax())] = names.index("seat" if names[i].startswith(("thigh", "shin")) else "trunk")
        core = owner >= len(LINES) * 2
        for i, name in enumerate(names):
            keep = owner == i
            part = a.copy()
            if name in discs:
                keep |= discs[name] & ~core
                if name.startswith(("upper_arm", "thigh")):  # goes on under the shirt or the shorts, in plain skin
                    under = core & (np.hypot(xx - j[name.replace("upper_arm", "shoulder").replace("thigh", "hip")][0], yy - j[name.replace("upper_arm", "shoulder").replace("thigh", "hip")][1]) < 21)
                    part[under] = (*SKIN, 255)
                    keep |= under
            part[~keep, 3] = 0
            out[body, name] = Image.fromarray(part.round().clip(0, 255).astype(np.uint8), "RGBA")
        out[body, "whole"] = Image.fromarray(a.round().clip(0, 255).astype(np.uint8), "RGBA")
    grey = key(picture, skin=False)
    for n, b in HAIR.items():
        c = grey[b[1]:b[3], b[0]:b[2]].copy()
        if n == "front":
            yy, xx = np.mgrid[b[1]:b[3], b[0]:b[2]]
            c[(yy > 362) & ((xx < 893) | ((xx > 928) & (xx < 952))), 3] = 0  # the two loose hair bands
        skin = (c[..., 0] > 200) & (c[..., 0] - c[..., 2] > 45)  # the ear he drew in the hair
        c[skin, 3] = 0
        out["hair", n] = Image.fromarray(c.round().clip(0, 255).astype(np.uint8), "RGBA")
    return out


CHILD = {"upper_arm": ("forearm", "hand"), "forearm": ("hand",), "hand": (), "thigh": ("shin", "foot"), "shin": ("foot",), "foot": (), "neck": ("head",), "head": ()}


def build(parts, body, turns=None, swap=None, scale=1):
    """The figure from its limbs. turns: limb -> degrees round its joint; swap: limb -> the other body's limb."""
    turns, swap, j = turns or {}, swap or {}, JOINTS[body]
    origin = AT[body]
    size = (SIZE[0] * scale, SIZE[1] * scale)
    out = Image.new("RGBA", size)
    joint = lambda b, limb: JOINTS[b]["neck"] if limb in ("neck", "head") else JOINTS[b][f"{LINES[limb[:-2]][0]}_{limb[-1]}"]
    for limb in ORDER:
        source = swap.get(limb, body)
        m = np.eye(3)
        chain = [limb] if limb in ("trunk", "seat") else ["neck", "head"] if limb == "head" else ["neck"] if limb == "neck" else [f"{u}_{limb[-1]}" for u in LINES if u == limb[:-2] or limb[:-2] in CHILD[u]]
        for q in chain:
            if q in turns:
                x, y = joint(body, q)
                x, y, r = x - origin[0], y - origin[1], math.radians(turns[q])
                c, s = math.cos(r), math.sin(r)
                m = m @ np.array([[c, -s, x - c * x + s * y], [s, c, y - s * x - c * y], [0, 0, 1]])
        if source != body:
            top = next((q for q in chain if swap.get(q) == source), limb)  # a swapped arm hangs together from its own shoulder
            (x, y), (u, v) = joint(body, top), joint(source, top)
            m = m @ np.array([[1, 0, x - origin[0] - u + AT[source][0]], [0, 1, y - origin[1] - v + AT[source][1]], [0, 0, 1]])
        if np.allclose(m, np.eye(3)) and scale == 1:
            piece = parts[source, limb]
        else:
            i = np.linalg.inv(m)
            i[:2, :2] /= scale
            piece = parts[source, limb].convert("RGBa").transform(size, Image.Transform.AFFINE, tuple(i[:2].ravel()), Image.Resampling.BILINEAR).convert("RGBA")
        out.alpha_composite(piece)
    return out


if __name__ == "__main__":
    parts = cut(Image.open(sys.argv[1]).convert("RGB").crop((0, 0, 1344, 710)))
    for body in AT:
        a, b = (np.asarray(im.convert("RGBa")).astype(int) for im in (build(parts, body), parts[body, "whole"]))
        inside = np.asarray(parts[body, "whole"])[..., 3] == 255
        assert inside.sum() > 25000 and (a[inside] == b[inside]).all(), f"{body}: the limbs together are not the painted figure"
        assert all(np.asarray(parts[body, n])[..., 3].max() == 255 for n in ORDER), f"{body}: an empty limb"
    if sys.argv[2] == "--self-test":
        print("self-test OK: both figures come back pixel for pixel")
    else:
        out = Path(sys.argv[2])
        for (body, name), im in parts.items():
            (out / body).mkdir(parents=True, exist_ok=True)
            im.save(out / body / f"{name}.png")
        rel = {b: {n: [x - AT[b][0], y - AT[b][1]] for n, (x, y) in js.items()} for b, js in JOINTS.items()}
        (out / "parts.json").write_text(json.dumps({"cell": SIZE, "draw_order": ORDER, "joints": rel}, indent=1))
        print("saved", len(parts), "parts")
