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

import shape3d

SHEET, OUT = Path(sys.argv[1]), Path(sys.argv[2])
K, LINE, SOLE, U = 4, 1.8, 381.5, 1.955 / 381.5  # enlargement of the pictures; his ink line; the ground; one pixel in Blender units
VIEWS = {"woman": {"top": 153, "front": 191.5, "side": 507, "back": 927}, "man": {"top": 649, "front": 191.5, "side": 506, "back": 927}}
TALL = {"woman": 1, "man": 381.5 / 386}  # he drew the man a hair taller; one skeleton wants one height
SEG = 40  # points round every ring

HEAD = np.array([  # r, half width, back, front (without the nose)
    (-.6, 1.5, 53, 56), (.2, 9, 45.5, 62.5), (1.6, 16, 38.4, 69.4), (4, 22, 32.4, 75.6), (8, 29.2, 24, 83.5), (16, 38.6, 14.2, 94), (24, 44.6, 8.1, 100.3), (32, 48, 4.1, 104.2), (40, 50.2, 1.8, 106.8), (48, 51, .3, 108), (56, 51, 0, 107.8), (64, 49.8, .6, 106),
    (72, 47.6, 2.6, 103.6), (80, 45.2, 5.6, 102.4), (88, 42.6, 10.6, 102.2), (96, 40.2, 17.8, 102.2), (104, 37.4, 28.4, 101.6), (110, 33.4, 37, 100.5), (115, 27, 46, 98.8), (118, 21, 56, 97.6), (120.5, 14.5, 66, 96), (122.3, 8, 76, 94), (123.2, 3, 84, 91)], float)
BODY = {
    "woman": {
        "torso": [(131, 8, 42, 60), (133, 15, 38, 64.5), (134.6, 22, 35.4, 67.5), (137, 26.8, 33.8, 69.6), (140, 28.2, 32.5, 71.5), (144, 27, 31, 75), (152, 26.6, 29.6, 80), (160, 27.6, 29.6, 83.5), (168, 30.4, 30.4, 85), (176, 31.8, 31.4, 85.5), (184, 30.8, 32, 87),
                  (192, 28.7, 32, 88), (200, 29.5, 31.6, 88.6), (208, 32.7, 31, 88.7), (216, 36.8, 30, 89.4), (224, 40, 28.8, 89.4), (228, 41.6, 28, 88.2), (236, 44, 26.8, 86.6), (244, 46, 26.8, 86), (251, 46.6, 28.4, 85.4), (256, 38, 36, 78)],
        "bust": (13, 169, 8.5, 9.0, 9.5),
        "shorts": [(238, 38, 4, 34, 78), (246, 43.4, 1.6, 30, 83), (251, 46.6, 1.8, 29.4, 85), (256, 47.4, 2.6, 31, 84), (262, 46.4, 3.4, 33, 82.4), (268, 45, 4.4, 34.2, 81)],
        "leg": [(246, 40, 5, 35, 78), (256, 42.5, 5, 35.2, 77.5), (264, 43.6, 5.2, 35.6, 76.4), (272, 44.4, 6, 36, 74.6), (280, 43, 8, 36.6, 72), (288, 41.6, 10, 37.5, 69), (296, 40.6, 12, 38.2, 66), (304, 40.9, 13.9, 37.2, 63), (312, 42.9, 16, 34.8, 60.4), (320, 44.4, 17.2, 33, 58.6), (328, 43.9, 18.3, 32.6, 57.6), (336, 42.6, 20.4, 33.5, 56.8),
                (344, 41.5, 22.2, 35, 55.8), (352, 40.6, 23.4, 36.2, 55.6), (357, 39.6, 24.4, 37.4, 54.6)],
        "arm": [(22, 50, 138.5, 6, 14), (28.5, 49, 141.5, 12.5, 21), (33.6, 47.8, 149.5, 17.4, 27), (36.8, 48, 160, 17.9, 27.6), (40.2, 45.5, 172, 18.2, 25), (44.2, 42.8, 184, 18.6, 22), (52, 42.2, 200, 19.6, 20.2), (59.8, 45, 216, 17.2, 18.4), (66, 48, 226, 14.6, 15.4), (70, 49.6, 232, 13.2, 14)],
        "hand": (.40, .16, .90), "size": 1.0, "foot": (32.0, 46, 4, 1.0)},
    "man": {
        "torso": [(130, 10, 42, 61), (132, 19, 36.6, 66), (133.8, 26, 33.4, 69), (136.4, 30.4, 32, 70.8), (140, 31, 30.6, 73.8), (144, 30, 29.4, 77.2), (152, 29, 28, 82.6), (160, 30.4, 27.8, 86.4), (168, 32, 28.4, 88.6), (176, 33.6, 29, 89), (184, 34.6, 29.2, 89.2),
                  (192, 34, 29.2, 89.8), (200, 34.4, 29.2, 90), (208, 35.8, 29.6, 90.2), (216, 37.8, 29.6, 90.7), (224, 39.4, 29.2, 90.7), (228, 40.4, 29, 90), (236, 41, 28.8, 88.4), (244, 42.6, 29, 87.8), (253, 44, 30, 87), (259, 36, 38, 80)],
        "bust": (13, 164, 0, 9.0, 9.5),
        "shorts": [(240, 35, 4, 36, 80), (248, 40.6, 1.6, 32.4, 84.6), (253, 43.6, 1.8, 31, 86.8), (258, 44.6, 2.2, 32.4, 86), (265, 43.8, 2.8, 33.4, 85), (271.5, 43, 3.8, 34.4, 84)],
        "leg": [(246, 38, 5, 35, 81), (256, 40.5, 5, 35.6, 80), (264, 42.4, 5.4, 36.2, 79), (272, 43.2, 6.2, 37, 76.6), (280, 42.8, 7.9, 37.8, 74), (288, 42.2, 10, 38.2, 71), (296, 41.6, 12, 39, 68), (304, 41.6, 13.9, 38.3, 65), (312, 42.7, 15.6, 35.6, 62), (320, 44, 16, 33.3, 60), (328, 44.5, 16.8, 32.8, 59), (336, 43.7, 19, 33.8, 58),
                (344, 42.8, 21.5, 35, 57), (352, 42.4, 23.4, 36.2, 56.6), (359, 41.2, 24.6, 37.6, 55.4)],
        "arm": [(23, 50, 137.5, 7, 15), (32, 49, 141, 14.5, 23), (38.8, 48, 149.5, 20, 29.5), (42, 48, 160, 20.8, 30.4), (45.6, 46.4, 172, 21, 28), (50, 44, 184, 21.6, 24.6), (58.3, 43.4, 200, 22.4, 22.6), (64.8, 45.6, 216, 19.6, 20.6), (69.4, 48.4, 226, 16.4, 17.2), (72.6, 50, 232, 15, 15.6)],
        "hand": (.40, .16, .90), "size": 1.0, "foot": (32.9, 46, 15, 1.05)}}
JOINTS = {"neck": (0, 52, 138), "skull": (0, 50, 119), "crown": (0, 54, 4), "jaw": (0, 74, 110), "chin": (0, 95, 120), "hip": (0, 55, 250), "spine_01": (0, 57, 229), "spine_02": (0, 58, 198), "spine_03": (0, 55, 168),
          "shoulder": (36.5, 48, 150), "elbow": (54.5, 42.8, 198), "wrist": (71.2, 50, 233), "thigh": (23, 56, 253), "knee": (27.5, 51, 306), "ankle": (32.4, 46, 354), "heel": (32, 38, 376), "ball": (34, 66, 375), "toe": (34.5, 79, 378)}  # from the rig guide of his concept pack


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
    h = curve(HEAD, 60)
    h[:, 1:3] += [-LINE, LINE]
    h[:, 3] -= LINE
    h[:, 0] += LINE * (1 - 2 * np.linspace(0, 1, 60) ** 6)
    parts["head"] = shape3d.head(h)
    p, f, t = stack([(r, w, -w, b, s) for r, w, b, s in q["torso"]], 64, 2.25)
    bx, br, much, wx, wr = q["bust"]
    p[:, 1] += (p[:, 1] > 62) * much * (np.exp(-((p[:, 0] - bx) / wx) ** 2) + np.exp(-((p[:, 0] + bx) / wx) ** 2)) * np.exp(-((p[:, 2] - br) / wr) ** 2)
    parts["torso"] = p, f, t
    for s, side in (("l", 1), ("r", -1)):
        new = {"shorts": stack(q["shorts"], 16, 2.2, (True, False)), "leg": stack(q["leg"], 72, 2.1)}
        arm = curve(q["arm"], 46)
        way = np.array(q["hand"]) / np.linalg.norm(q["hand"])
        end = np.array([71.0, 49.9, 232.4]) / TALL[who]  # one skeleton: both bodies have the wrist in the same place
        arm[:, :3] += shape3d.smooth(.35, 1, np.linspace(0, 1, 46))[:, None] * (end - arm[-1, :3])
        c = np.concatenate([arm[:, :3], arm[-1, :3] + way * np.array([[1.5], [3], [4.5]])])
        d = np.gradient(c, axis=0)
        d /= np.linalg.norm(d, axis=1)[:, None]
        deep = FORE - d * (d @ FORE)[:, None]
        deep /= np.linalg.norm(deep, axis=1)[:, None]
        wide = np.cross(d, deep)
        flat_, broad = (np.concatenate([arm[:, k], arm[-1, k] * np.array([1, .96, .7])]) for k in (3, 4))
        new["arm"] = loft(c, wide * (flat_ / 2 - LINE * .8)[:, None], deep * (broad / 2 - LINE * .8)[:, None], 2.1)
        # the hand hangs with the palm to the body, turned a little back, so the thumb is on the inner side
        out = -X * np.cos(np.radians(34)) - FORE * np.sin(np.radians(34))
        out -= way * (way @ out)
        out /= np.linalg.norm(out)
        broadly = np.cross(out, way)
        broadly *= np.sign(broadly @ FORE)
        frame = np.stack([way, broadly, out]) * q["size"]
        hand = dict(shape3d.hand())
        hand["p"] = hand["p"] @ frame + arm[-1, :3]
        hand["joints"] = {k: v @ frame + arm[-1, :3] for k, v in hand["joints"].items()} | {"frame": np.concatenate([[arm[-1, :3]], frame])}
        new["hand"] = hand
        fx, fs, yaw, big = q["foot"]
        k, m = np.cos(np.radians(yaw)), np.sin(np.radians(yaw))
        foot = dict(shape3d.foot())
        foot["p"] = np.stack([(foot["p"][:, 0] * k + foot["p"][:, 1] * m) * big + fx, (foot["p"][:, 1] * k - foot["p"][:, 0] * m) * big + fs, foot["p"][:, 2] + SOLE - shape3d.SOLE_], 1)
        new["foot"] = foot
        for name, made in new.items():
            made = dict(made) if isinstance(made, dict) else dict(zip("pft", made))
            if side < 0:
                made["p"] = made["p"] * (-1, 1, 1)
                if "joints" in made:
                    made["joints"] = {k: v * (-1, 1, 1) for k, v in made["joints"].items()}
            parts[f"{name}_{s}"] = made
    out = {}
    for name, made in parts.items():
        made = dict(made) if isinstance(made, dict) else dict(zip("pft", made))
        kind, f = name.split("_")[0], made["f"]
        tall = 1 if kind in ("foot", "head") else TALL[who]
        p = made["p"] = made["p"] * tall
        if "joints" in made:
            made["joints"] = {k: v * tall for k, v in made["joints"].items()}
        a, b, c = p[f[:, 0]], p[f[:, 1]], p[f[:, 2]]
        n = np.cross(b - a, c - a) + np.cross(c - a, p[f[:, 3]] - a)
        if (n * (a - p.mean(0))).sum() < 0:  # outwards
            f, n = f[:, ::-1], -n
        normal = np.zeros_like(p)
        for k in range(4):
            np.add.at(normal, f[:, k], n)
        t = made.get("t", np.zeros(len(p)))
        ink = {"arm": 1 - shape3d.smooth(.965, .985, t), "leg": 1 - shape3d.smooth(352, 356, p[:, 2] / tall), "torso": shape3d.smooth(131, 134, p[:, 2])}.get(kind, np.ones(len(p)))
        out[name] = {"line": np.zeros(len(p)), "warm": np.zeros(len(p)), "ink": ink} | made | {"f": f, "t": t, "n": normal / np.maximum(np.linalg.norm(normal, axis=1), 1e-9)[:, None]}
    return out


# --- the colours: his front, side and back view, each part cleaned of what lies before it and of the line round it
HIDES = {"front": {"torso": ("head",), "leg": ("shorts",), "head": ("torso",), "arm": ("torso",), "shorts": ()},
         "side": {"torso": ("arm", "hand", "head"), "leg": ("shorts", "hand", "arm"), "shorts": ("arm", "hand"), "head": ("torso", "arm"), "arm": ()},
         "back": {"torso": ("head", "shorts"), "leg": ("shorts",), "head": ("torso",), "arm": ("torso",), "shorts": ()}}
LIKE = {"hand": "arm", "foot": "leg"}  # parts that take their colour from a neighbour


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
        for q in kinds - set(LIKE):
            plain = None
            thin = {"head": 4, "arm": 2.4, "leg": 2}.get(q, .8)
            mine = np.asarray((cloth if q in ("torso", "shorts") else seen[q]).filter(ImageFilter.MinFilter(2 * round(thin * K) + 1))) > 0
            if q in ("torso", "shorts"):  # his line down the sides goes, the hems and the collar stay
                near = ImageChops.lighter(cloth, ImageChops.lighter(seen["leg"], seen["head"]))
                mine &= np.asarray(near.filter(ImageFilter.MinFilter(2 * round(3 * K) + 1))) > 0
            for other in HIDES[view][q]:
                if q == "torso" and other == "head":  # the collar shows skin
                    mine &= ~((np.asarray(seen[other].filter(ImageFilter.MaxFilter(9))) > 0) & (np.arange(h * K)[:, None] / K - 8 < 127))
                    continue
                mine &= ~(np.asarray(seen[other].filter(ImageFilter.MaxFilter(2 * round((5 if other == "head" else 3.2) * K) + 1))) > 0)
            light, olive = a.max(-1), a[..., 0] - a[..., 2]
            down = np.arange(h * K)[:, None] / K - 8
            if q in ("arm", "leg", "head"):  # no ink and no cloth on the skin, but his face and the inside of the ear
                skin = np.asarray(Image.fromarray((((light > 168) & (olive > 26)) * 255).astype(np.uint8)).filter(ImageFilter.MinFilter(7))) > 0
                own = np.full_like(skin, q == "head" and view == "front") & (down < 114)
                across = np.arange(w * K)[None] / K - 10
                if q == "head" and view == "side":
                    own = own | (np.hypot((across - 45.5) / 5.6, (down - 85) / 8.8) < 1)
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
            soft = np.zeros((h * K, 1))  # plain skin without the marks that turn into smudges on a round arm
            if q == "arm":
                soft = np.ones_like(soft)
            if q == "head":
                soft = np.maximum(1 - shape3d.smooth(48, 58, down), shape3d.smooth(112, 118, down)) * (who == "woman" or view == "back") + shape3d.smooth(112, 118, down) * (who == "man" and view != "back")
            if soft.any():
                was = got[f"{q}-{view}"].astype(float)
                calm = np.asarray(Image.fromarray(was.astype(np.uint8)).filter(ImageFilter.MedianFilter(9)).filter(ImageFilter.GaussianBlur(5 * K))).astype(float)
                got[f"{q}-{view}"] = (was * (1 - soft[..., None]) + calm * soft[..., None]).astype(np.uint8)
            if q == "torso" and view == "front":  # the shadow of the chin belongs to the neck, not to the shirt
                im_ = got[f"{q}-{view}"].astype(float)
                flesh = im_[..., 0] - im_[..., 2] > 50
                x_ = np.abs(np.arange(w * K)[None] / K - 100)
                tone = np.median(im_[flesh & (down > 143) & (down < 150) & (x_ < 10)], 0)
                k_ = (np.asarray(Image.fromarray((flesh * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(2))) / 255 * (1 - shape3d.smooth(138, 146, down)) * .85)[..., None]
                got[f"{q}-{view}"] = (im_ * (1 - k_) + tone * k_).astype(np.uint8)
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
        face = (shape3d.smooth(54, 78, p[:, 1]) * (1 - shape3d.smooth(119, 124, p[:, 2])))[:, None]
        q[:, 0] *= p[:, 2] > 119
        q = q / q.sum(1)[:, None] * (1 - face) + face * [[1, 0, 0]]
    if name.startswith(("torso", "shorts")):  # the arm covers its side
        q[:, 1] = 0
    return q / q.sum(1)[:, None]


if __name__ == "__main__":
    OUT.mkdir(parents=True, exist_ok=True)
    both = {who: build(who) for who in BODY}
    for name in both["woman"]:
        assert both["woman"][name]["p"].shape == both["man"][name]["p"].shape and (np.sort(both["woman"][name]["f"], 1) == np.sort(both["man"][name]["f"], 1)).all(), f"{name}: woman and man must have the same points"
    data = {}
    with ProcessPoolExecutor(2) as pool:
        painted = dict(zip(both, pool.map(paintings, both, both.values())))
    for who, parts in both.items():
        for name, im in painted[who].items():
            Image.fromarray(im).save(OUT / f"{who}-{name}.png")
        for name, s in parts.items():
            p = s["p"]
            data |= {f"{who}|{name}|p": np.stack([p[:, 0] * U, (55 - p[:, 1]) * U, (SOLE - p[:, 2]) * U], 1), f"{who}|{name}|f": s["f"], f"{who}|{name}|t": s["t"], f"{who}|{name}|share": shares(name, s)}
            data |= {f"{who}|{name}|{k}": s[k] for k in ("ink", "line", "warm")} | {f"{who}|{name}|W|{k}": v for k, v in s.get("W", {}).items()}
            for view, size in SIZE.items():
                e = flat(round_the_cheek(p) if name == "head" and view == "front" else p, view) / size
                data[f"{who}|{name}|{view}"] = np.stack([e[:, 0], 1 - e[:, 1]], 1)
    fingers = {}  # between the two bodies: finger joints, and the wrist with the three directions of the hand
    for s in "rl":
        w, m = (both[q][f"hand_{s}"]["joints"] for q in both)
        fingers[s] = {k: (((w[k] + m[k]) / 2 * (1, -1, -1) + ((0, 55, SOLE) if k != "frame" else np.array([(0, 55, SOLE)] + [(0, 0, 0)] * 3))) * U).tolist() for k in w}
    np.savez(OUT / "bodies.npz", **data)
    (OUT / "bodies.json").write_text(json.dumps({"unit": U, "line": LINE, "sole": SOLE, "joints": {k: (x * U, (55 - s) * U, (SOLE - r) * U) for k, (x, s, r) in JOINTS.items()}, "fingers": fingers}))
    print(f"{len(both['man'])} parts, {sum(len(s['p']) for s in both['man'].values())} points each, woman and man alike")
