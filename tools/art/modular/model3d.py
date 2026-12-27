"""The two base bodies as 3D models, measured from Virgo's turnaround sheet (base-body-turnaround.webp). Plain numbers and pictures, no Blender.
Usage: python model3d.py SHEET OUT
All measures are pixels of the sheet: x from the middle of the front view (his picture's right is +), s from the back of the head in the
right view (forward is +), r down from the crown. Woman and man have the same number of points in the same order, so any limb of one can
become the limb of the other."""
import json
import sys
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

import numpy as np
from PIL import Image, ImageChops, ImageDraw, ImageFilter

SHEET, OUT = Path(sys.argv[1]), Path(sys.argv[2])
K, LINE, SOLE, U = 4, 1.8, 381.5, 1.955 / 381.5  # enlargement of the pictures; his ink line; the ground; one pixel in Blender units
VIEWS = {"woman": {"top": 153, "front": 191.5, "side": 507, "back": 927}, "man": {"top": 649, "front": 191.5, "side": 506, "back": 927}}
TALL = {"woman": 1, "man": 381.5 / 386}  # he drew the man a hair taller; one skeleton wants one height
SEG = 40  # points round every ring

HEAD = np.array([  # r, half width, back, front (without the nose)
    (-.6, 1.5, 53, 56), (.2, 9, 45.5, 62.5), (1.6, 16, 38.4, 69.4), (4, 22, 32.4, 75.6), (8, 29.2, 24, 83.5), (16, 38.6, 14.2, 94), (24, 44.6, 8.1, 100.3), (32, 48, 4.1, 104.2), (40, 50.2, 1.8, 106.8), (48, 51, .3, 108), (56, 51, 0, 107.8), (64, 49.8, .6, 106),
    (72, 47.6, 2.6, 103.6), (80, 45.2, 5.6, 102.4), (88, 42.6, 10.6, 102.2), (96, 40.2, 17.8, 102.2), (104, 37.4, 28.4, 101.6), (110, 32.4, 37, 100.5), (115, 24.6, 47, 98.8), (119, 15.2, 58, 97), (121.5, 8, 70, 95), (123, 2.5, 82, 92)], float)
BODY = {
    "woman": {
        "torso": [(112, 11.5, 40, 64), (120, 11.8, 39.5, 64.5), (128, 12, 37.5, 65), (133, 18, 35.6, 67), (136, 26, 34, 69), (140, 28, 32.5, 71.5), (144, 27, 31, 75), (152, 26.6, 29.6, 80), (160, 27.6, 29.6, 83.5), (168, 30.4, 30.4, 85), (176, 31.8, 31.4, 85.5), (184, 30.8, 32, 87),
                  (192, 28.7, 32, 88), (200, 29.5, 31.6, 88.6), (208, 32.7, 31, 88.7), (216, 36.8, 30, 89.4), (224, 40, 28.8, 89.4), (228, 41.6, 28, 88.2), (236, 44, 26.8, 86.6), (244, 46, 26.8, 86), (251, 46.6, 28.4, 85.4), (256, 38, 36, 78)],
        "bust": (13, 169, 8.5, 9.0, 9.5),
        "shorts": [(238, 38, 4, 34, 78), (246, 43.4, 1.6, 30, 83), (251, 46.6, 1.8, 29.4, 85), (256, 47.4, 2.6, 31, 84), (262, 46.4, 3.4, 33, 82.4), (268, 45, 4.4, 34.2, 81)],
        "leg": [(246, 40, 5, 35, 78), (256, 42.5, 5, 35.2, 77.5), (264, 43.6, 5.2, 35.6, 76.4), (272, 44.4, 6, 36, 74.6), (280, 43, 8, 36.6, 72), (288, 41.6, 10, 37.5, 69), (296, 40.6, 12, 38.2, 66), (304, 40.9, 13.9, 37.2, 63), (312, 42.9, 16, 34.8, 60.4), (320, 44.4, 17.2, 33, 58.6), (328, 43.9, 18.3, 32.6, 57.6), (336, 42.6, 20.4, 33.5, 56.8),
                (344, 41.5, 22.2, 35, 55.8), (352, 40.6, 23.4, 36.2, 55.6), (358, 41, 23.6, 36.4, 57.4), (364, 42.4, 23.2, 36, 63), (369, 44, 22.8, 35.4, 70), (374, 45.4, 22.2, 35.4, 77), (378, 45.4, 22.6, 36.4, 79.4), (381.5, 43, 25, 40, 76)],
        "arm": [(22, 50, 138.5, 6, 14), (28.5, 49, 141.5, 12.5, 21), (33.6, 47.8, 149.5, 17.4, 27), (36.8, 48, 160, 17.9, 27.6), (40.2, 45.5, 172, 18.2, 25), (44.2, 42.8, 184, 18.6, 22), (52, 42.2, 200, 19.6, 20.2), (59.8, 45, 216, 17.2, 18.4), (66, 48, 226, 14.6, 15.4), (70, 49.6, 232, 13.2, 14)],
        "hand": (.52, .10, .85), "size": 1.0},
    "man": {
        "torso": [(112, 13, 39.4, 66), (120, 14, 38.8, 66.6), (128, 15, 36, 67), (133, 24, 33.6, 69), (136, 30, 32, 70.8), (140, 31, 30.6, 73.8), (144, 30, 29.4, 77.2), (152, 29, 28, 82.6), (160, 30.4, 27.8, 86.4), (168, 32, 28.4, 88.6), (176, 33.6, 29, 89), (184, 34.6, 29.2, 89.2),
                  (192, 34, 29.2, 89.8), (200, 34.4, 29.2, 90), (208, 35.8, 29.6, 90.2), (216, 37.8, 29.6, 90.7), (224, 39.4, 29.2, 90.7), (228, 40.4, 29, 90), (236, 41, 28.8, 88.4), (244, 42.6, 29, 87.8), (253, 44, 30, 87), (259, 36, 38, 80)],
        "bust": (13, 164, 0, 9.0, 9.5),
        "shorts": [(240, 35, 4, 36, 80), (248, 40.6, 1.6, 32.4, 84.6), (253, 43.6, 1.8, 31, 86.8), (258, 44.6, 2.2, 32.4, 86), (265, 43.8, 2.8, 33.4, 85), (271.5, 43, 3.8, 34.4, 84)],
        "leg": [(246, 38, 5, 35, 81), (256, 40.5, 5, 35.6, 80), (264, 42.4, 5.4, 36.2, 79), (272, 43.2, 6.2, 37, 76.6), (280, 42.8, 7.9, 37.8, 74), (288, 42.2, 10, 38.2, 71), (296, 41.6, 12, 39, 68), (304, 41.6, 13.9, 38.3, 65), (312, 42.7, 15.6, 35.6, 62), (320, 44, 16, 33.3, 60), (328, 44.5, 16.8, 32.8, 59), (336, 43.7, 19, 33.8, 58),
                (344, 42.8, 21.5, 35, 57), (352, 42.4, 23.4, 36.2, 56.6), (360, 43.5, 23.9, 36.8, 58.4), (367, 45.8, 23.9, 36, 64), (373, 48.8, 23.9, 35, 72), (378, 51.4, 24, 34.4, 78.6), (382, 52, 24.8, 34.8, 80.6), (386, 48.6, 28, 39, 77)],
        "arm": [(23, 50, 137.5, 7, 15), (32, 49, 141, 14.5, 23), (38.8, 48, 149.5, 20, 29.5), (42, 48, 160, 20.8, 30.4), (45.6, 46.4, 172, 21, 28), (50, 44, 184, 21.6, 24.6), (58.3, 43.4, 200, 22.4, 22.6), (64.8, 45.6, 216, 19.6, 20.6), (69.4, 48.4, 226, 16.4, 17.2), (72.6, 50, 232, 15, 15.6)],
        "hand": (.30, .12, .95), "size": 1.1}}
JOINTS = {"neck": (0, 50, 134), "skull": (0, 50, 116), "crown": (0, 54, 6), "jaw": (0, 80, 108), "chin": (0, 95, 119), "hip": (0, 55, 246), "spine_01": (0, 57, 226), "spine_02": (0, 58, 196), "spine_03": (0, 54, 164),
          "shoulder": (37, 47.5, 148), "elbow": (55, 42.8, 200), "wrist": (71.3, 49.8, 232), "thigh": (23, 57, 250), "knee": (27, 51, 300), "ankle": (32.5, 45, 356), "heel": (32, 38, 376), "ball": (34, 66, 376), "toe": (34.5, 79, 379)}


def curve(rows, n):
    """n rows on a smooth line through the measured ones."""
    a = np.asarray(rows, float)
    way = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(a[:, :3], axis=0), axis=1))])
    t = np.linspace(0, way[-1], n)
    i = np.clip(np.searchsorted(way, t, "right") - 1, 0, len(a) - 2)
    h = np.diff(way)
    slope = np.gradient(a, way, axis=0)
    f = ((t - way[i]) / h[i])[:, None]
    return ((2 * f ** 3 - 3 * f ** 2 + 1) * a[i] + (f ** 3 - 2 * f ** 2 + f) * h[i][:, None] * slope[i] + (3 * f ** 2 - 2 * f ** 3) * a[i + 1] + (f ** 3 - f ** 2) * h[i][:, None] * slope[i + 1])


ANGLE = np.linspace(0, 2 * np.pi, SEG, endpoint=False)


def loft(centres, across, deep, square=2.0, ends=(True, True)):
    """Rings joined to a skin. across and deep: the two half axes of every ring."""
    c, q = np.cos(ANGLE), np.sin(ANGLE)
    e = 2 / square
    a, b = np.sign(c) * np.abs(c) ** e, np.sign(q) * np.abs(q) ** e
    p = (centres[:, None] + across[:, None] * a[None, :, None] + deep[:, None] * b[None, :, None])
    n = len(centres)
    i, j = np.mgrid[:n - 1, :SEG]
    k = (j + 1) % SEG
    faces = np.stack([i * SEG + j, i * SEG + k, (i + 1) * SEG + k, (i + 1) * SEG + j], -1).reshape(-1, 4)
    points, more = p.reshape(-1, 3), []
    for end, ring in ((ends[0], 0), (ends[1], n - 1)):
        if end:
            mid = len(points)
            points = np.concatenate([points, centres[ring][None]])
            r = ring * SEG + np.arange(SEG)
            tri = np.stack([np.full(SEG, mid), np.roll(r, -1), r, r], 1) if ring == 0 else np.stack([np.full(SEG, mid), r, np.roll(r, -1), np.roll(r, -1)], 1)
            more.append(tri)
    along = np.concatenate([np.repeat(np.linspace(0, 1, n), SEG), [0.0] * ends[0] + [1.0] * ends[1]])
    return points, np.concatenate([faces, *more]), along


X, FORE = np.array([1.0, 0, 0]), np.array([0, 1.0, 0])


def stack(rows, n, square=2.0, ends=(True, True)):
    """A skin from level cuts: r, outer x, inner x, back, front."""
    a = curve([(r, o, i, b, f) for r, o, i, b, f in rows], n)
    r, o, i, b, f = a.T
    o, i, b, f = o - LINE, i + LINE, b + LINE, f - LINE  # inside his line
    return loft(np.stack([(o + i) / 2, (b + f) / 2, r], 1), ((o - i) / 2)[:, None] * X, ((f - b) / 2)[:, None] * FORE, square, ends)


def build(who):
    q, parts = BODY[who], {}
    h = curve(HEAD / TALL[who], 60)  # the heads are alike
    p, f, t = loft(np.stack([0 * h[:, 0], (h[:, 2] + h[:, 3]) / 2, h[:, 0] + LINE * (1 - 2 * np.linspace(0, 1, 60) ** 6)], 1), (h[:, 1] - LINE)[:, None] * X, ((h[:, 3] - h[:, 2]) / 2 - LINE)[:, None] * FORE, 2.15)
    chin = np.clip((p[:, 2] - 88) / 30, 0, 1)
    p[:, 0] *= 1 - .40 * chin * np.clip((p[:, 1] - 66) / 34, 0, 1)  # seen from below the jaw comes to a point
    front = p[:, 1] > 80
    p[:, 1] += front * 8.2 * np.exp(-(p[:, 0] / 3.6) ** 2 - np.where(p[:, 2] < 95, (p[:, 2] - 95) / 6.5, (p[:, 2] - 95) / 3.2) ** 2)  # the nose
    parts["head"] = p, f, t
    p, f, t = stack([(r, w, -w, b, s) for r, w, b, s in q["torso"]], 64, 2.25)
    bx, br, much, wx, wr = q["bust"]
    p[:, 1] += (p[:, 1] > 62) * much * (np.exp(-((p[:, 0] - bx) / wx) ** 2) + np.exp(-((p[:, 0] + bx) / wx) ** 2)) * np.exp(-((p[:, 2] - br) / wr) ** 2)
    parts["torso"] = p, f, t
    for s, side in (("l", 1), ("r", -1)):
        new = {"shorts": stack(q["shorts"], 16, 2.2, (True, False)), "leg": stack(q["leg"], 72, 2.1)}
        # arm and palm in one, the hand a little turned
        a = curve(q["arm"], 46)
        way, big = np.array(q["hand"]) / np.linalg.norm(q["hand"]), q["size"]
        palm = np.array([a[-1, :3] + way * k * big for k in (3, 7, 11, 15, 18.5, 20.5)])
        c = np.concatenate([a[:, :3], palm])
        d = np.gradient(c, axis=0)
        d /= np.linalg.norm(d, axis=1)[:, None]
        deep = FORE - d * (d @ FORE)[:, None]
        deep /= np.linalg.norm(deep, axis=1)[:, None]
        wide = np.cross(d, deep)
        wide *= np.sign(wide[:, :1])
        turn = np.radians(np.concatenate([np.zeros(38), np.linspace(0, 46, 14)]))[:, None]
        one, two = wide * np.cos(turn) + deep * np.sin(turn), deep * np.cos(turn) - wide * np.sin(turn)
        flat, broad = np.concatenate([a[:, 3], np.array([12, 10.5, 9.6, 9, 7.6, 4.5]) * big]), np.concatenate([a[:, 4], np.array([15, 17.5, 19, 19, 17.6, 14]) * big])
        new["arm"] = loft(c, one * (flat / 2 - LINE * .8)[:, None], two * (broad / 2 - LINE * .8)[:, None], 2.1)
        n1, n2, end = one[-1], two[-1], palm[4]
        for name, off, long, thick in (("index", 6.6, 14.5, 2.7), ("middle", 2.2, 16.5, 2.8), ("ring", -2.2, 15.2, 2.7), ("pinky", -6.3, 12, 2.4)):
            go = way + n2 * off * .010 - n1 * .10
            go /= np.linalg.norm(go)
            k = np.linspace(0, 1, 12)[:, None]
            line = end - way * 3 + n2 * off * big + go * long * big * k - n1 * 2.0 * k ** 2 * big
            fat = np.interp(k[:, 0], [0, .7, .9, 1], [1, .9, .68, .25]) * (thick * big)
            new[f"finger_{name}"] = loft(line, n1 * fat[:, None], n2 * fat[:, None])
        k = np.linspace(0, 1, 12)[:, None]
        root = palm[0] + n2 * 5.5 * big
        go = way * .78 + n2 * .62 - n1 * .18
        line = root + go / np.linalg.norm(go) * 15.5 * big * k - n2 * 2.4 * k ** 2 * big
        fat = np.interp(k[:, 0], [0, .35, .75, .92, 1], [1.15, 1.1, .95, .7, .25]) * 2.9 * big
        new["finger_thumb"] = loft(line, n1 * fat[:, None], np.cross(n1, way)[None] * fat[:, None])
        # the ear
        z = np.linspace(-1, 1, 18)
        ring = np.sqrt(np.maximum(1 - z ** 2, .004))
        c = np.stack([48.6 + 3.4 * (z < 0) * -z * 1.0 + 2.2 * (1 - z ** 2), 43.5 - 1.5 * z, 84.8 + 13.6 * z], 1)
        new["ear"] = loft(c, ring[:, None] * np.array([5.2, -3.2, 0]), ring[:, None] * np.array([2.2, 8.8, 0]))
        for name, (p, f, t) in new.items():
            if side < 0:
                p = p * (-1, 1, 1)
                f = f[:, ::-1]
            parts[f"{name}_{s}"] = p, f, t
    out = {}
    for name, (p, f, t) in parts.items():
        p = p * TALL[who]
        a, b, c = p[f[:, 0]], p[f[:, 1]], p[f[:, 2]]
        n = np.cross(b - a, c - a)
        if (n * ((a + b + c) / 3 - p.mean(0))).sum() < 0:  # outwards, in the space of the sheet (r goes down)
            f, n = f[:, ::-1], -n
        normal = np.zeros_like(p)
        for k in range(4):
            np.add.at(normal, f[:, k], n)
        out[name] = {"p": p, "f": f, "t": t, "n": normal / np.maximum(np.linalg.norm(normal, axis=1), 1e-9)[:, None]}
    return out


# --- the colours: his front, side and back view, each part cleaned of what lies before it and of the line round it
HIDES = {"front": {"torso": ("head",), "leg": ("shorts",), "head": (), "arm": (), "shorts": (), "ear": ("head",)},
         "side": {"torso": ("arm", "finger", "head"), "leg": ("shorts", "finger", "arm"), "shorts": ("arm", "finger"), "head": ("ear",), "arm": (), "ear": ()},
         "back": {"torso": ("head",), "leg": ("shorts",), "head": ("ear", "torso"), "arm": (), "shorts": (), "ear": ()}}
WIDE = {"front": 100, "side": 0, "back": 100}


def box(q, r):
    for axis in (0, 1):
        s = np.cumsum(np.pad(q.astype(np.float64), [(r + 1, r) if i == axis else (0, 0) for i in (0, 1)]), axis)
        n = q.shape[axis]
        q = (np.take(s, np.arange(n) + 2 * r + 1, axis) - np.take(s, np.arange(n), axis)) / (2 * r + 1)
    return q


def filled(a, on, source=None):
    """The colours of `source` (or of all of `on`) carried on into the rest, softly; worked out at a quarter of the size."""
    source = on if source is None else on & source
    size = (a.shape[1], a.shape[0])
    small = lambda q: np.asarray(Image.fromarray(q.astype(np.float32)).resize((size[0] // 4, size[1] // 4), Image.Resampling.BOX)).astype(float)
    w, c = small(source), [small(a[..., i] * source) for i in range(3)]
    have = w > .3
    out = np.stack(c, -1) / np.maximum(w, 1e-9)[..., None]
    for r in (1, 2, 4, 8, 16, 32):
        ws = box(box(w, r), r)
        take = ~have & (ws > .03)
        out[take] = (np.stack([box(box(q, r), r) for q in c], -1) / np.maximum(ws, 1e-9)[..., None])[take]
        have |= take
    out[~have] = out[have].mean(0)
    big = np.stack([np.asarray(Image.fromarray(out[..., i].astype(np.float32)).resize(size, Image.Resampling.BICUBIC)) for i in range(3)], -1)
    near = np.asarray(Image.fromarray((on * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(3))) / 255.0
    k = np.clip(near * 2 - 1, 0, 1)[..., None] * on[..., None]  # without a hard edge
    return a * k + big * (1 - k)


def flat(p, view):
    """Where a point lies in a view, in pixels of the sheet from the picture's corner."""
    return np.stack([p[:, 0] + 100 if view == "front" else 100 - p[:, 0] if view == "back" else p[:, 1] + 10, p[:, 2] + 8], 1)


SIZE = {"front": (200, 398), "back": (200, 398), "side": (130, 398)}


def paintings(who, parts):
    im, v = Image.open(SHEET).convert("RGB"), VIEWS[who]
    kind = lambda n: n.split("_")[0]
    kinds = {kind(n) for n in parts}
    got = {}
    for view, (w, h) in SIZE.items():
        x0 = v[view] - (10 if view == "side" else 100)
        a = np.asarray(im.transform((w * K, h * K), Image.Transform.AFFINE, (1 / K / TALL[who], 0, v[view] - (v[view] - x0) / TALL[who], 0, 1 / K / TALL[who], v["top"] - 8 / TALL[who]), Image.Resampling.BICUBIC).filter(ImageFilter.UnsharpMask(3, 60, 0))).astype(float)
        seen = {}
        for q in kinds:
            m = Image.new("L", (w * K, h * K))
            d = ImageDraw.Draw(m)
            for n, s in parts.items():
                if kind(n) == q and not (view == "side" and n.endswith("_r") is False and "_" in n):  # the right view sees the right limbs
                    e = flat(s["p"], view) * K
                    for f in e[s["f"]].reshape(-1, 8).tolist():
                        d.polygon(f, fill=255)
            seen[q] = m
        cloth = ImageChops.lighter(seen["torso"], seen["shorts"])
        for q in kinds - {"finger"}:
            plain = None
            thin = {"head": 4, "arm": 2.4, "leg": 2, "ear": 1.4}.get(q, .8)
            mine = np.asarray((cloth if q in ("torso", "shorts") else seen[q]).filter(ImageFilter.MinFilter(2 * round(thin * K) + 1))) > 0
            if q in ("torso", "shorts"):  # his line down the sides goes, the hems and the collar stay
                near = ImageChops.lighter(cloth, ImageChops.lighter(seen["leg"], seen["head"]))
                mine &= np.asarray(near.filter(ImageFilter.MinFilter(2 * round(3 * K) + 1))) > 0
            for other in HIDES[view][q]:
                mine &= ~(np.asarray(seen[other].filter(ImageFilter.MaxFilter(2 * round((5 if other == "head" else 3.2) * K) + 1))) > 0)
            light, olive = a.max(-1), a[..., 0] - a[..., 2]
            down = np.arange(h * K)[:, None] / K - 8
            if q in ("arm", "leg", "head", "ear"):  # no ink and no cloth on the skin, but his toes, knuckles, ear and face
                skin = np.asarray(Image.fromarray((((light > 168) & (olive > 26)) * 255).astype(np.uint8)).filter(ImageFilter.MinFilter(7))) > 0
                own = {"arm": np.zeros_like(skin), "leg": (down > 370) & (down < 376.5) & (view != "back"), "head": np.full_like(skin, view == "front"), "ear": np.full_like(skin, view == "side")}[q]
                if q == "head" and view == "front":
                    x = np.abs(np.arange(w * K)[None] / K - 100)
                    own = own & ((x < 34) | (x < 43) & (down > 73) & (down < 96))
                    skin = skin & (x < 36)
                mine &= skin | own
                if q == "head":
                    plain = skin
            if q == "shorts":
                mine &= down > 230
            if q in ("shorts", "torso"):  # under the belt no skin
                mine &= (down < 222) | np.asarray(Image.fromarray(((olive < 45) * 255).astype(np.uint8)).filter(ImageFilter.MinFilter(9))) > 0
            if mine.sum() < 50:
                continue
            got[f"{q}-{view}"] = filled(a, mine, plain).clip(0, 255).astype(np.uint8)
            if q == "shorts":  # the hem
                hem = BODY[who]["shorts"][-1][0] * TALL[who]
                got[f"{q}-{view}"][round((hem + 8 - 1.5) * K):] = (58, 34, 30)
    return got


def round_the_cheek(p):
    q = p.copy()
    q[:, 0] = np.sign(p[:, 0]) * (np.abs(p[:, 0]) + .14 * np.maximum(98 - p[:, 1], 0))
    return q


def shares(name, s):
    """How much of a point's colour comes from the front, the side and the back view."""
    n, p = s["n"], s["p"]
    q = np.stack([np.maximum(n[:, 1], 0) ** 3, np.abs(n[:, 0]) ** 3, np.maximum(-n[:, 1], 0) ** 3], 1) + 1e-6
    if name == "head":  # the whole face from the front, behind the temples from the side
        face = np.clip((p[:, 1] - 62) / 11, 0, 1)
        q[:, 0] = face * 9 + 1e-6
        q[:, 1] *= 1 - face
        q[:, 2] *= 1 - face
    if name.startswith(("torso", "shorts")):  # the arm covers its side
        q[:, 1] = 0
    if name.startswith("finger"):
        q[:, 1] = 0
    return q / q.sum(1)[:, None]


if __name__ == "__main__":
    OUT.mkdir(parents=True, exist_ok=True)
    both = {who: build(who) for who in BODY}
    for name in both["woman"]:
        assert both["woman"][name]["p"].shape == both["man"][name]["p"].shape and (both["woman"][name]["f"] == both["man"][name]["f"]).all(), f"{name}: woman and man must have the same points"
    data = {}
    with ProcessPoolExecutor(2) as pool:
        painted = dict(zip(both, pool.map(paintings, both, both.values())))
    for who, parts in both.items():
        for name, im in painted[who].items():
            Image.fromarray(im).save(OUT / f"{who}-{name}.png")
        for name, s in parts.items():
            p = s["p"]
            data |= {f"{who}|{name}|p": np.stack([p[:, 0] * U, (55 - p[:, 1]) * U, (SOLE - p[:, 2]) * U], 1), f"{who}|{name}|f": s["f"], f"{who}|{name}|t": s["t"], f"{who}|{name}|share": shares(name, s)}
            for view, size in SIZE.items():
                e = flat(round_the_cheek(p) if name == "head" and view == "front" else p, view) / size
                data[f"{who}|{name}|{view}"] = np.stack([e[:, 0], 1 - e[:, 1]], 1)
    np.savez(OUT / "bodies.npz", **data)
    (OUT / "bodies.json").write_text(json.dumps({"unit": U, "line": LINE, "sole": SOLE, "joints": {k: (x * U, (55 - s) * U, (SOLE - r) * U) for k, (x, s, r) in JOINTS.items()}}))
    print(f"{len(both['man'])} parts, {sum(len(s['p']) for s in both['man'].values())} points each, woman and man alike")
