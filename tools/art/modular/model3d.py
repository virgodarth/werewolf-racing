"""The two base bodies as 3D models, measured from Virgo's turnaround sheet (base-body-turnaround.webp). Plain numbers and pictures, no Blender.
Usage: python model3d.py SHEET HAND_SHEET OUT LARGE_FOLDER   (LARGE_FOLDER: the sharper pictures of large.py)
All measures are pixels of the sheet: x from the middle of the front view (his picture's right is +), s from the back of the head in the
right view (forward is +), r down from the crown. Woman and man have the same number of points in the same order, so any limb of one can
become the limb of the other."""
import json
import sys
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

import numpy as np
from PIL import Image, ImageChops, ImageDraw, ImageFilter

import hand3d
import shape3d

SHEET, HANDS, OUT, SHARP = map(Path, sys.argv[1:5])
K, LINE, SOLE, U = 4, 1.8, 381.5, 1.955 / 381.5  # enlargement of the pictures; his ink line; the ground; one pixel in Blender units
VIEWS = {"woman": {"top": 153, "front": 191.5, "side": 507, "back": 927}, "man": {"top": 649, "front": 191.5, "side": 506, "back": 927}}
TALL = {"woman": 1, "man": 381.5 / 386}  # he drew the man a hair taller; one skeleton wants one height
SEG = 40  # points round every ring

HEAD = np.array([  # r, half width, back, front (without the nose)
    (-.6, 1.5, 53, 56), (.2, 9, 45.5, 62.5), (1.6, 16, 38.4, 69.4), (4, 22, 32.4, 75.6), (8, 29.2, 24, 83.5), (16, 38.6, 14.2, 94), (24, 44.6, 8.1, 100.3), (32, 48, 4.1, 104.2), (40, 50.2, 1.8, 106.8), (48, 51, .3, 108), (56, 51, 0, 107.8), (64, 49.8, .6, 106),
    (72, 47.6, 2.6, 103.6), (80, 45.2, 5.6, 102.4), (88, 42.6, 10.6, 102.2), (96, 40.2, 17.8, 102.2), (104, 37.4, 28.4, 101.6), (110, 33.4, 37, 100.5), (115, 27, 46, 98.8), (118, 21, 56, 97.6), (120.5, 14.5, 66, 96), (122.3, 8, 76, 94), (123.2, 3, 84, 91)], float)
BODY = {
    "woman": {
        "torso": [(131, 8, 42, 60), (133, 15, 38, 64.5), (134.6, 22, 35.4, 67.5), (137, 26.8, 33.8, 69.6), (140, 28.2, 32.5, 71.5), (144, 28.3, 31, 75), (152, 28.5, 29.6, 80), (160, 29.6, 29.6, 83.5), (168, 31.6, 30.4, 85), (176, 31.8, 31.4, 85.5), (184, 30.8, 32, 87),
                  (192, 28.7, 32, 88), (200, 29.5, 31.6, 88.6), (208, 32.7, 31, 88.7), (216, 36.8, 30, 89.4), (224, 40, 28.8, 89.4), (228, 41.6, 28, 88.2), (236, 44, 26.8, 86.6), (244, 46, 26.8, 86), (251.4, 47.4, 28, 86), (255, 44.6, 29.6, 84), (258.4, 37, 34, 80), (261, 24, 42, 73), (262.4, 8, 50, 65)],
        "bust": (13, 169, 8.5, 9.0, 9.5),
        "shorts": [(238, 38, 4, 34, 78), (246, 42.4, 1.6, 31, 82), (251, 45.6, 1.8, 30.2, 84), (256, 47.4, 2.6, 31, 84), (262, 46.4, 3.4, 33, 82.4), (268, 45, 4.4, 34.2, 81)],
        "leg": [(246, 40, 5, 35, 78), (256, 42.5, 5, 35.2, 77.5), (264, 43.6, 5.2, 35.6, 76.4), (272, 44.4, 6, 36, 74.6), (280, 43, 8, 36.6, 72), (288, 41.6, 10, 37.5, 69), (296, 40.6, 12, 38.2, 66), (304, 40.9, 13.9, 37.2, 63), (312, 42.9, 16, 34.8, 60.4), (320, 44.4, 17.2, 33, 58.6), (328, 43.9, 18.3, 32.6, 57.6), (336, 42.6, 20.4, 33.5, 56.8),
                (344, 41.5, 22.2, 35, 55.8), (352, 40.6, 23.4, 36.2, 55.6), (357, 39.6, 24.4, 37.4, 54.6)],
        "arm": [(24.2, 49.3, 140.4, 6, 11), (29.0, 48.9, 141.5, 12.3, 20), (33.6, 47.8, 149.5, 17.4, 27), (36.8, 48, 160, 17.9, 27.6), (40.2, 45.5, 172, 18.2, 25), (44.2, 42.8, 184, 18.6, 22), (52, 42.2, 200, 19.6, 20.2), (59.8, 45, 216, 17.2, 18.4), (66, 48, 226, 14.6, 15.4), (70, 49.6, 232, 13.2, 14)],
        "hand": (.40, .16, .90), "size": 1.0, "foot": (32.0, 46, 4, 1.0)},
    "man": {
        "torso": [(127.6, 10, 42, 61), (129.8, 19, 36.6, 66), (132.6, 26, 33.4, 69), (136.4, 30.4, 32, 70.8), (140, 31, 30.6, 73.8), (144, 31.3, 29.4, 77.2), (152, 31.9, 28, 82.6), (160, 32.6, 27.8, 86.4), (168, 33.2, 28.4, 88.6), (176, 33.6, 29, 89), (184, 34.6, 29.2, 89.2),
                  (192, 34, 29.2, 89.8), (200, 34.4, 29.2, 90), (208, 35.8, 29.6, 90.2), (216, 37.8, 29.6, 90.7), (224, 39.4, 29.2, 90.7), (228, 40.4, 29, 90), (236, 41, 28.8, 88.4), (244, 42.6, 29, 87.8), (253.4, 44.6, 29.4, 87.6), (256.6, 41.6, 31, 85.4), (260, 34, 36, 81), (262.6, 22, 44, 74), (264, 8, 52, 66)],
        "bust": (13, 164, 0, 9.0, 9.5),
        "shorts": [(240, 35, 4, 36, 80), (248, 39.6, 1.6, 33.4, 83.6), (253, 42.8, 1.8, 32, 85.8), (258, 44.6, 2.2, 32.4, 86), (265, 43.8, 2.8, 33.4, 85), (271.5, 43, 3.8, 34.4, 84)],
        "leg": [(246, 38, 5, 35, 81), (256, 40.5, 5, 35.6, 80), (264, 42.4, 5.4, 36.2, 79), (272, 43.2, 6.2, 37, 76.6), (280, 42.8, 7.9, 37.8, 74), (288, 42.2, 10, 38.2, 71), (296, 41.6, 12, 39, 68), (304, 41.6, 13.9, 38.3, 65), (312, 42.7, 15.6, 35.6, 62), (320, 44, 16, 33.3, 60), (328, 44.5, 16.8, 32.8, 59), (336, 43.7, 19, 33.8, 58),
                (344, 42.8, 21.5, 35, 57), (352, 42.4, 23.4, 36.2, 56.6), (359, 41.2, 24.6, 37.6, 55.4)],
        "arm": [(26.0, 50.2, 139.2, 7, 10), (32.3, 49.9, 141.1, 14.3, 18), (38.8, 48.6, 149.5, 20, 28), (42, 48, 160, 20.8, 30.4), (45.6, 46.4, 172, 21, 28), (50, 44, 184, 21.6, 24.6), (58.3, 43.4, 200, 22.4, 22.6), (64.8, 45.6, 216, 19.6, 20.6), (69.4, 48.4, 226, 16.4, 17.2), (72.6, 50, 232, 15, 15.6)],
        "hand": (.40, .16, .90), "size": 1.0, "foot": (32.9, 46, 15, 1.05)}}
JOINTS = {"neck": (0, 52, 138), "skull": (0, 50, 119), "crown": (0, 54, 4), "jaw": (0, 74, 110), "chin": (0, 95, 120), "hip": (0, 55, 250), "spine_01": (0, 57, 229), "spine_02": (0, 58, 198), "spine_03": (0, 55, 168),
          "shoulder": (33.6, 48.4, 149.5), "elbow": (54.5, 42.8, 198), "wrist": (71.2, 50, 233), "thigh": (23, 56, 253), "knee": (27.5, 51, 306), "ankle": (32.4, 46, 354), "heel": (32, 38, 376), "ball": (34, 66, 375), "toe": (34.5, 79, 378)}  # from the rig guide of his concept pack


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


def loft(centres, across, deep, square=2.0, ends=(True, True), SEG=SEG):
    """Rings joined to a skin. across and deep: the two half axes of every ring."""
    c, q = (f(np.linspace(0, 2 * np.pi, SEG, endpoint=False)) for f in (np.cos, np.sin))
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


def stack(rows, n, square=2.0, ends=(True, True), seg=SEG):
    """A skin from level cuts: r, outer x, inner x, back, front."""
    a = curve([(r, o, i, b, f) for r, o, i, b, f in rows], n)
    r, o, i, b, f = a.T
    o, i, b, f = o - LINE, i + LINE, b + LINE, f - LINE  # inside his line
    return loft(np.stack([(o + i) / 2, (b + f) / 2, r], 1), ((o - i) / 2)[:, None] * X, ((f - b) / 2)[:, None] * FORE, square, ends, seg)


# the edges of the tank top, read off his drawing: the darkest point of his line on rays and rows. Neckline (x, r) front and back; armhole (s, r) in the side
# view; the strap's outer edge x on the shoulder. The back of the armhole lies behind the arm in every drawing: there it follows his shoulder sheet.
NECKLINE = {"woman": ([(18.6, 120), (18.5, 138), (18.0, 141), (17.5, 144.4), (16.6, 147.6), (15.5, 151), (13.2, 153.8), (10.3, 155.9), (6.9, 157), (3.5, 158), (0, 158)],
                      [(19.2, 120), (19, 138), (18.6, 141.3), (17.4, 144.3), (16, 147.2), (14.1, 149.9), (11.8, 152), (8.9, 153.4), (5.8, 154.1), (3, 155), (0, 155)]),
            "man": ([(19.4, 120), (19.3, 138), (18.1, 141.2), (16.5, 144), (14.6, 146.4), (12.3, 148.3), (10.1, 150), (7.4, 150.9), (4.8, 151.2), (2.3, 151.3), (0, 151.8)],
                    [(23, 120), (20, 128.5), (17.3, 132), (12.9, 134.3), (9.3, 135.4), (5.9, 135.6), (3.6, 136.3), (1.7, 136.7), (0, 137)])}
ARMHOLE = {"woman": (26.5, [(56, 120), (57, 138), (60, 144), (62, 150), (63.4, 156), (64, 161), (63, 165), (62, 168), (60, 171), (57, 174), (53, 175.4), (48, 174), (44, 170), (42, 163), (41.4, 154), (42.4, 144), (45, 138), (47, 120)]),
           "man": (30.1, [(56, 120), (57, 138), (60.3, 144), (62.3, 150), (63.3, 156), (63.2, 162), (62.3, 165), (60.3, 168), (58, 171), (54, 174), (49.5, 174.4), (44.5, 172), (41.6, 167), (40, 160), (39.6, 152), (41, 143), (44, 138), (46, 120)])}


def outside(q, line):
    """How far points lie outside a closed line (below zero: inside)."""
    a = np.array(line, float)
    b = np.roll(a, -1, 0)
    far, odd = np.full(len(q), 9e9), np.zeros(len(q), bool)
    for (x0, y0), (x1, y1) in zip(a, b):
        w, v = np.array([x1 - x0, y1 - y0]), q - (x0, y0)
        t = np.clip(v @ w / (w @ w), 0, 1)
        far = np.minimum(far, np.linalg.norm(v - t[:, None] * w, axis=1))
        if y0 != y1:
            odd ^= ((y0 > q[:, 1]) != (y1 > q[:, 1])) & (q[:, 0] < (x1 - x0) * (q[:, 1] - y0) / (y1 - y0) + x0)
    return np.where(odd, -far, far)


def shirt(who, p):
    """How far a point lies inside the edge of the tank top."""
    x, s, r = np.abs(p[:, 0]), p[:, 1], p[:, 2]
    front, back = (outside(np.stack([x, r], 1), [*q, *[(-a, b) for a, b in q[::-1][1:]]]) for q in NECKLINE[who])
    k = shape3d.smooth(44, 60, s)
    strap, hole = ARMHOLE[who]
    return np.clip(np.minimum(front * k + back * (1 - k), np.maximum(outside(np.stack([s, r], 1), hole), strap - x - 1.5 * np.maximum(r - 139, 0))), -8, 8)


def build(who):
    q, parts = BODY[who], {}
    h = curve(HEAD, 60)
    h[:, 1:3] += [-LINE, LINE]
    h[:, 3] -= LINE
    h[:, 0] += LINE * (1 - 2 * np.linspace(0, 1, 60) ** 6)
    parts["head"] = shape3d.head(h)
    p, f, t = stack([(r, w, -w, b, s) for r, w, b, s in q["torso"]], 130, 2.25, seg=112)
    bx, br, much, wx, wr = q["bust"]
    p[:, 1] += (p[:, 1] > 62) * much * (np.exp(-((p[:, 0] - bx) / wx) ** 2) + np.exp(-((p[:, 0] + bx) / wx) ** 2)) * np.exp(-((p[:, 2] - br) / wr) ** 2)
    parts["torso"] = {"p": p, "f": f, "t": t, "cloth": shirt(who, p), "plain": np.maximum(shape3d.smooth(ARMHOLE[who][0] - 4, ARMHOLE[who][0] - 2, np.abs(p[:, 0])), (who == "man") * (1 - shape3d.smooth(50, 56, p[:, 1])))}
    for s, side in (("l", 1), ("r", -1)):
        new = {"shorts": stack(q["shorts"], 34, 2.2, seg=64), "leg": stack(q["leg"], 72, 2.1)}
        new["shorts"][0][-1, 2] -= 14  # closed below by cloth turned in, so the opening round the thigh is never empty and the hem keeps its line all round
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
        hand = dict(HAND[who])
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
        round_ = shape3d.smooth(-1, 4, np.abs(p[:, 0]) / tall - np.interp(p[:, 2] / tall, *zip(*[(r, x) for x, _, r, _, _ in BODY[who]["arm"]])))
        ink = {"arm": (1 - shape3d.smooth(.955, .985, t)) * np.maximum(round_, shape3d.smooth(157, 167, p[:, 2] / tall)), "leg": 1 - shape3d.smooth(352, 356, p[:, 2] / tall), "torso": shape3d.smooth(*((131, 134) if who == "woman" else (127.8, 129.6)), p[:, 2]) * (1 - shape3d.smooth(0, 3, -made.get("cloth", np.ones(len(p)))) * (np.abs(p[:, 0]) > 20) * (1 - shape3d.smooth(152, 160, p[:, 2])))}.get(kind, np.ones(len(p)))
        if kind == "shorts":  # at the hem his own painted line; the line round the body only closes the corner
            ink = np.where(t > .985, .25, ink)
        if kind == "arm":
            fine = (1 - shape3d.smooth(.955, .985, t)) * (1 - .38 * shape3d.smooth(.78, .95, t))
            made["thin"], made["raised"] = ink * (1 - .38 * shape3d.smooth(.78, .95, t)), fine * np.maximum(round_, shape3d.smooth(147, 155, p[:, 2] / tall))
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


HAND, TONE = {}, {}
HEM = {"woman": {"front": 229.4, "back": 226.6}, "man": {"front": 228.2, "back": 223.2}}


def paintings(who, parts):
    v = VIEWS[who]
    kind = lambda n: n.split("_")[0]
    kinds = {kind(n) for n in parts}
    got = {}
    for view, (w, h) in SIZE.items():
        # his large painting in the shape of the turnaround: 8 points for one pixel, the middle of the view at 110, the crown at row 4
        sharp = Image.open(SHARP / f"{who}-{'right' if view == 'side' else view}.png").convert("RGB")
        paper = Image.new("RGB", (sharp.width + 160, sharp.height + 160), sharp.getpixel((4, 4)))
        paper.paste(sharp, (80, 80))
        mid = {"front": 192, "side": 562, "back": 927}[view]
        a = np.asarray(paper.transform((w * K, h * K), Image.Transform.AFFINE, (8 / K, 0, 80 + ((v[view] - mid) * TALL[who] - (10 if view == "side" else 100) + 110) * 8, 0, 8 / K, 80 - 32), Image.Resampling.BICUBIC)).astype(float)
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
            if q == "shorts":  # not his dark line down the sides
                calm = np.asarray(Image.fromarray(a.astype(np.uint8)).filter(ImageFilter.MedianFilter(5))).astype(int)
                body_ = np.asarray(cloth) > 0
                inside = np.asarray(Image.fromarray((body_ * 255).astype(np.uint8)).filter(ImageFilter.MinFilter(25))) > 0
                mine = mine & inside & ((down < 253) | (np.abs(np.arange(w * K)[None] / K - 100) > 9) | (view == "side")) & (calm.max(-1) > 70) & (calm.max(-1) < 180)
            got[f"{q}-{view}"] = filled(a, mine, plain).clip(0, 255).astype(np.uint8)
            soft = np.zeros((h * K, 1))  # plain skin without the marks that turn into smudges on a round arm
            if q == "arm":
                soft = np.ones_like(soft)
            if q == "head":
                soft = np.maximum(soft, 1 - shape3d.smooth(48, 58, down)) * (who == "woman" or view == "back")  # his crown has a shine that would sit in the wrong place once the head turns; the neck stays as he painted it
            if soft.any():
                was = got[f"{q}-{view}"].astype(float)
                calm = np.asarray(Image.fromarray(was.astype(np.uint8)).filter(ImageFilter.MedianFilter(9)).filter(ImageFilter.GaussianBlur(5 * K))).astype(float)
                if q == "arm":  # or his shading looks like a bruise once the arm turns
                    calm = calm * .35 + np.median(was[mine], 0) * .65
                got[f"{q}-{view}"] = (was * (1 - soft[..., None]) + calm * soft[..., None]).astype(np.uint8)
            if q == "head" and view != "side":  # the neck: his own pixels between chin and shirt, carried on to where the shirt covers it
                rows = np.arange(round((124 + 8) * K), h * K)
                neck = a[np.minimum(rows, round((133 + 8) * K))][:, np.clip(np.arange(w * K), round(90.5 * K), round(109.5 * K))]
                if view == "front":  # his shadow under the chin as one tone: enlarged, its few pixels turn into blocks
                    neck = np.broadcast_to(np.median(neck[:9 * K].reshape(-1, 3), 0), neck.shape)
                got[f"{q}-{view}"][rows] = neck.clip(0, 255).astype(np.uint8)
            if q == "torso":  # the cloth by itself and the skin by itself; where one ends is told by `shirt`
                away = lambda on, n: np.asarray(Image.fromarray((on * 255).astype(np.uint8)).filter(ImageFilter.MinFilter(n))) > 0
                calm = np.asarray(Image.fromarray(a.astype(np.uint8)).filter(ImageFilter.MedianFilter(5))).astype(int)
                olive_ = calm[..., 0] - calm[..., 2]
                x_ = np.abs(np.arange(w * K)[None] / K - 100)
                hem = HEM[who].get(view, 226) - .0052 * np.minimum(x_, 36) ** 2 * (view != "side")  # the shirt hangs over the shorts
                parts_ = []
                line = NECKLINE[who][view == "back"]
                yy, xx = np.nonzero(np.broadcast_to(down < 164, mine.shape))
                clear = np.ones_like(mine)
                clear[yy, xx] = outside(np.stack([np.abs(xx / K - 100), yy / K - 8], 1), [*line, *[(-c, e) for c, e in line[::-1][1:]]]) > 5
                clear &= (down > 172) | (x_ < ARMHOLE[who][0] - 5)  # his own pixels up to the lines of the edges, which the skin draws itself
                for on in (down < hem - 1.6, down > hem + 1.6):
                    cloth_ = on & clear & (olive_ < 50) & (calm.max(-1) < 180) & (down > 141) & ((down < 253) | (x_ > 7) & (down < 265)) & away(np.asarray(cloth) > 0, 25)
                    parts_.append(filled(a, cloth_))
                below = shape3d.smooth(hem - .15, hem + .15, down)[..., None]
                line_ = (np.clip(1.25 - np.abs(down - hem) / .8, 0, 1) * .92)[..., None]
                got[f"torso-{view}"] = ((parts_[0] * (1 - below) + parts_[1] * below) * (1 - line_) + np.array([58, 34, 30]) * line_).clip(0, 255).astype(np.uint8)
                flesh = np.zeros_like(mine)  # his neck and collar bones as he painted them, up to the line of the neckline
                yy, xx = np.nonzero((down > 135) & (down < 160) & (x_ < 24))
                line = NECKLINE[who][view == "back"]
                flesh[yy, xx] = outside(np.stack([np.abs(xx / K - 100), yy / K - 8], 1), [*line, *[(-c, e) for c, e in line[::-1][1:]]]) < -1.5
                flesh = away(flesh & (olive_ > 45) & (calm.max(-1) > 150), 11 if view == "back" else 1)  # not the soft edge of his line
                if view != "side" and flesh.sum() > 40 * K * K:
                    got[f"skin-{view}"] = filled(a, flesh).clip(0, 255).astype(np.uint8)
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
    with ProcessPoolExecutor(2) as pool:
        HAND |= dict(zip(BODY, pool.map(hand3d.fitted, [Image.open(HANDS).convert("RGB")] * 2, BODY)))
    both = {who: build(who) for who in BODY}
    for name in both["woman"]:
        assert both["woman"][name]["p"].shape == both["man"][name]["p"].shape and (np.sort(both["woman"][name]["f"], 1) == np.sort(both["man"][name]["f"], 1)).all(), f"{name}: woman and man must have the same points"
    data = {}
    with ProcessPoolExecutor(2) as pool:
        painted = dict(zip(both, pool.map(paintings, both, both.values())))
    for who, parts in both.items():
        arm = painted[who]["arm-front"][round(225 * K):round(236 * K)]
        tone = np.median(arm[arm.min(-1) > 90], 0)
        TONE[who] = tone.tolist()
        for side, (a, on, _, fits) in zip(("back", "front", "side"), HAND[who]["painted"]):  # his painted hands, in the skin tone of his turnaround
            plain = filled(a, on)
            painted[who][f"hand-{side}"] = (plain * tone / np.median(a[on], 0)).clip(0, 255).astype(np.uint8)
            print(f"{who}: his painted hand, {side}, lies on the skin to {fits * 100:.1f} %")
        for n in ("hand_l", "hand_r"):
            q = parts[n]
            q["his"] = [h[2] for h in HAND[who]["painted"]]
            q["share"] = np.stack([q["palm"] * (1 - q["edge"]), q["edge"], (1 - q["palm"]) * (1 - q["edge"])], 1)
        for name, im in painted[who].items():
            Image.fromarray(im).save(OUT / f"{who}-{name}.png")
        for name, s in parts.items():
            p = s["p"]
            data |= {f"{who}|{name}|p": np.stack([p[:, 0] * U, (55 - p[:, 1]) * U, (SOLE - p[:, 2]) * U], 1), f"{who}|{name}|f": s["f"], f"{who}|{name}|t": s["t"], f"{who}|{name}|share": s["share"] if "share" in s else shares(name, s)}
            data |= {f"{who}|{name}|{k}": s.get(k, np.zeros(len(p))) for k in ("ink", "line", "warm", "cloth", "plain")}
            data[f"{who}|{name}|thin"] = s.get("thin", s["ink"])
            if "raised" in s:
                data[f"{who}|{name}|raised"] = s["raised"]
            data |= {f"{who}|{name}|W|{k}": v for k, v in s.get("W", {}).items()}
            for view, size in SIZE.items():
                e = flat(round_the_cheek(p) if name == "head" and view == "front" else p, view) / size
                if "his" in s:
                    e = s["his"][("back", "front", "side").index(view)]
                data[f"{who}|{name}|{view}"] = np.stack([e[:, 0], 1 - e[:, 1]], 1)
    fingers = {}  # between the two bodies: finger joints, and the wrist with the three directions of the hand
    for s in "rl":
        w, m = (both[q][f"hand_{s}"]["joints"] for q in both)
        fingers[s] = {k: (((w[k] + m[k]) / 2 * (1, -1, -1) + ((0, 55, SOLE) if k != "frame" else np.array([(0, 55, SOLE)] + [(0, 0, 0)] * 3))) * U).tolist() for k in w}
    np.savez(OUT / "bodies.npz", **data)
    (OUT / "bodies.json").write_text(json.dumps({"unit": U, "line": LINE, "sole": SOLE, "joints": {k: (x * U, (55 - s) * U, (SOLE - r) * U) for k, (x, s, r) in JOINTS.items()}, "fingers": fingers, "tone": TONE}))
    print(f"{len(both['man'])} parts, {sum(len(s['p']) for s in both['man'].values())} points each, woman and man alike")
