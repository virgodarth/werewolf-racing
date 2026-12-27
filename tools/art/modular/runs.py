#!/usr/bin/env python3
"""Virgo's painted running frames, 8 for each character, exactly as he painted them. Usage: runs.py SHEET LAYERS STRIPS
Run it after cast.py: the frames go to the layers for project.py, and a transparent strip of 8 for each character to STRIPS.
Only the paper and the shadow on the ground are taken off. Heights stay as painted; sideways the heads are lined up."""
import json
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter

sys.path.insert(0, str(Path(__file__).parent))
import parts as P  # noqa: E402

SHEET, LAYERS, STRIPS = Path(sys.argv[1]), Path(sys.argv[2]), Path(sys.argv[3])
ROWS = {"seer": (118, 382, 371), "ranger": (468, 730, 717), "fighter": (816, 1080, 1068)}  # top, bottom, ground
FIRST, STEP = 198, 229  # the middle of frame 1 and the way to the next
TALL, K = 9.8, 3  # body pixels for one of the sheet, from the width of the head; texture pixels for one of the sheet


# The skeleton on his paintings, in pixels of the sheet on the canvas of a frame: traced by eye on frame 1 (a long step) and frame 5
# (one foot under the body). r is the side with the weapon, nearer to us.
NAMES = "neck pelvis shoulder_r elbow_r wrist_r knuckle_r shoulder_l elbow_l wrist_l knuckle_l hip_r knee_r ankle_r heel_r ball_r toe_r hip_l knee_l ankle_l heel_l ball_l toe_l point butt held".split()
TRACED = {
    "seer": {1: [(180, 88), (168, 155), (133, 100), (128, 125), (136, 132), (146, 138), (196, 105), (208, 130), (218, 133), (230, 137), (175, 160), (192, 200), (201, 228), (200, 249), (218, 243), (226, 235), (158, 160), (120, 185), (97, 192), (88, 190), (86, 207), (88, 216), (264, 52), (53, 194), (233, 165)],
             5: [(178, 86), (163, 155), (129, 98), (125, 122), (133, 130), (142, 136), (193, 103), (205, 125), (214, 126), (224, 128), (150, 165), (135, 195), (112, 222), (103, 246), (113, 251), (120, 249), (180, 160), (200, 185), (176, 212), (166, 214), (175, 228), (182, 233), (265, 49), (58, 197), (222, 158)]},
    "ranger": {1: [(181, 88), (165, 158), (138, 88), (124, 107), (128, 132), (135, 141), (200, 98), (206, 124), (219, 127), (230, 117), (172, 165), (190, 195), (199, 225), (199, 246), (217, 240), (228, 231), (158, 165), (135, 193), (95, 184), (87, 175), (82, 194), (80, 205), (305, 60), (43, 177), (228, 119)],
               5: [(178, 88), (160, 158), (133, 88), (123, 107), (125, 132), (132, 141), (196, 98), (204, 125), (216, 128), (229, 116), (150, 165), (138, 190), (107, 224), (102, 244), (113, 249), (121, 246), (172, 162), (205, 180), (173, 212), (163, 209), (176, 225), (184, 230), (305, 61), (45, 179), (227, 118)]},
    "fighter": {1: [(184, 90), (165, 158), (140, 92), (125, 112), (124, 136), (128, 148), (205, 98), (206, 127), (219, 131), (234, 132), (170, 165), (190, 198), (196, 228), (196, 248), (216, 243), (228, 235), (157, 165), (130, 195), (97, 187), (88, 177), (81, 197), (80, 208), (250, 205), (98, 137), (227, 130)],
                5: [(181, 88), (160, 158), (136, 92), (121, 112), (120, 134), (124, 146), (200, 97), (201, 124), (214, 129), (231, 131), (150, 166), (137, 192), (107, 226), (101, 245), (112, 250), (120, 248), (175, 165), (200, 185), (172, 215), (160, 211), (175, 229), (183, 234), (250, 203), (98, 135), (229, 128)]}}
BY_HAND = {("seer", 3): {"knee_l": (185, 186), "ankle_l": (150, 211), "heel_l": (140, 221), "ball_l": (151, 233), "toe_l": (160, 239), "point": (265, 52)}, ("seer", 7): {"point": (265, 51)}, ("seer", 4): {"knee_l": (122, 195), "ankle_l": (107, 213), "heel_l": (90, 214), "ball_l": (91, 236), "toe_l": (98, 247)}}
SWAP = {("seer", 3), ("ranger", 3)}  # here the far leg carries the body: measured, it is painted darker
LIKE = {1: (1, 2, 4, 6, 8), 5: (3, 5, 7)}  # which traced frame a frame resembles


def grow(m, px):
    return np.asarray(Image.fromarray((m * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(2 * px + 1))) > 0


def cut(a, i, top, bottom, ground, shines):
    """Frame i of a row on its own canvas of 330 x (bottom - top) sheet pixels, K times enlarged: what is joined to the figure, also where the next one reaches in."""
    x0 = FIRST + i * STEP - 165
    q = np.full((bottom - top, 330, 3), 250.)
    lo, hi = max(x0, 0), min(x0 + 330, a.shape[1])
    q[:, lo - x0:hi - x0] = a[top:bottom, lo:hi]
    light, spread = q.min(-1), np.ptp(q, axis=-1)
    y = np.arange(top, bottom)[:, None]
    ground_colour = np.median(q[(light > 235) & (spread < 16)], axis=0)
    far = np.abs(q - ground_colour).max(-1)
    paper = far < 14
    shade = (light > 140) & (spread < 30) & (y > ground - 14) & (q[..., 0] >= q[..., 2])  # the shadow on the ground
    open_ = ~grow(~(paper | shade), 1)  # a gap of one pixel in an ink line lets nothing out
    bits, _ = P.label(open_)
    edge = np.unique(np.concatenate([bits[1], bits[-2], bits[:, 1], bits[:, -2]]))
    outside = grow(np.isin(bits, edge[edge > 0]), 1) & (paper | shade)
    bits, _ = P.label((far < 28) & (light > 222) & (q[..., 0] - q[..., 2] > 3) & ~outside)
    away = outside | ((np.bincount(bits.ravel()) > 4)[bits] & (bits > 0))  # and what shines through between arm and body
    glow = away
    for _ in range(60 if shines else 3):  # light that fades into the paper: round the orb and the lantern
        glow = away | grow(glow, 1) & (light > 165) & (y < ground - 14)
    glow = glow & ~away
    assert .5 < away.mean() < .85, f"frame {i + 1}: {away.mean():.2f} of the picture is paper"
    bits, _ = P.label(grow(~away, 1))
    middle = bits[:, 100:230].ravel()
    mine = bits == np.bincount(middle[middle > 0]).argmax()
    solid = ~away & ~glow & mine
    # enlarged first, then cut: a smooth contour, and the colours at the edge come from inside the ink line
    size = (330 * K, (bottom - top) * K)
    up = lambda m: np.asarray(Image.fromarray((m * 255).astype(np.uint8)).resize(size, Image.Resampling.BICUBIC).filter(ImageFilter.GaussianBlur(K * .55))) / 255.
    inner = solid & ~grow(~solid, 1)
    colour = P.bled(np.dstack([q, np.where(inner | glow & mine, 255, 0)]))[..., :3]
    colour = np.where((solid & ~inner)[..., None], np.minimum(colour, q), colour)
    big = Image.fromarray(colour.clip(0, 255).astype(np.uint8)).resize(size, Image.Resampling.LANCZOS)
    big = np.asarray(big.filter(ImageFilter.UnsharpMask(K * .8, 70, 0))).astype(float)
    alpha = ((up(solid) - .32) / .36).clip(0, 1)
    shine = up(np.where(glow & mine, (far / 110).clip(0, 1), 0))
    return Image.fromarray(np.dstack([big[..., :3], np.maximum(alpha, shine) * 255]).clip(0, 255).astype(np.uint8), "RGBA")


def head_shift(a, b):
    """How far b's head stands to the right of a's."""
    g = [np.asarray(im.convert("L")).astype(float) * (np.asarray(im)[..., 3] > 128) for im in (a, b)]
    t = g[0][6 * K:78 * K, 100 * K:240 * K]
    return min(range(-24 * K, 24 * K + 1), key=lambda d: np.abs(g[1][6 * K:78 * K, 100 * K + d:240 * K + d] - t).mean())


def follow(frames, who):
    """The points on all 8 frames: every point is looked for where the frame it resembles has it."""
    grey = [np.asarray(P.soft(np.asarray(f.convert("L")).astype(float) * (np.asarray(f)[..., 3] / 255), 2)) for f in frames]
    out, R, W = {}, 12 * K, 9 * K
    for traced, alike in LIKE.items():
        for n in alike:
            row = {}
            for name, (x, y) in zip(NAMES, TRACED[who][traced]):
                hand = BY_HAND.get((who, n), {}).get(name)
                if hand or n == traced:
                    row[name] = tuple(map(float, hand or (x, y)))
                    continue
                X, Y, best = round(x * K), round(y * K), None
                a = np.pad(grey[traced - 1], 60)[Y + 60 - R:Y + 60 + R, X + 60 - R:X + 60 + R]
                b = np.pad(grey[n - 1], 60 + W)
                for dy in range(-W, W + 1, 2):
                    for dx in range(-W, W + 1, 2):
                        c = b[Y + 60 + W - R + dy:Y + 60 + W + R + dy, X + 60 + W - R + dx:X + 60 + W + R + dx]
                        cost = np.abs(a - c).mean() + .012 * (dx * dx + dy * dy) ** .5
                        if best is None or cost < best[0]:
                            best = (cost, dx, dy)
                row[name] = (round(x + best[1] / K, 1), round(y + best[2] / K, 1))
            if (who, n) in SWAP:
                row = {k: row[k[:-1] + {"r": "l", "l": "r"}[k[-1]]] if k.split("_")[0] in ("hip", "knee", "ankle", "heel", "ball", "toe") else v for k, v in row.items()}
            out[n] = row
    return [out[n] for n in range(1, 9)]


if __name__ == "__main__":
    sheet = np.asarray(Image.open(SHEET).convert("RGB")).astype(float)
    data = json.loads((LAYERS / "layers.json").read_text())
    STRIPS.mkdir(parents=True, exist_ok=True)
    for who, (top, bottom, ground) in ROWS.items():
        frames = [cut(sheet, i, top, bottom, ground, who == "seer") for i in range(8)]
        shifts = [head_shift(frames[0], f) for f in frames]
        art = data["who"][who]["art"]
        strip = Image.new("RGBA", (330 * K * 8, (bottom - top) * K))
        head = 165 + 14
        lined = []
        for i, (im, d) in enumerate(zip(frames, shifts)):
            line = Image.new("RGBA", im.size)
            line.paste(im, (-d, 0))
            lined.append(line)
            strip.paste(line, (330 * K * i, 0))
            name = f"{who}_run_{i + 1}"
            line.save(LAYERS / art / f"{name}.png")
            data["boxes"][art][name] = [850 - head * TALL, 2400 - (ground - top) * TALL, 850 + (330 - head) * TALL, 2400 + (bottom - ground) * TALL]
            data["who"][who]["pieces"][name] = (50, "painted", f"frame == {i + 1}")
        points = follow(lined, who)
        data["who"][who]["run"] = [{n: (850 + (x - head) * TALL, 2400 + (y - (ground - top)) * TALL) for n, (x, y) in row.items()} for row in points]
        (STRIPS / f"points-{who}.json").write_text(json.dumps({"canvas": [330, bottom - top], "ground": ground - top, "frames": points}, indent=1))
        data["who"][who]["switches"]["frame"] = [0, 8, "0 the bones move him, 1 to 8 a painted frame of the run"]
        strip.save(STRIPS / f"run-{who}.png")
        print(who, "moved sideways by", [round(d / K, 1) for d in shifts], "pixels of the sheet")
    (LAYERS / "layers.json").write_text(json.dumps(data))
