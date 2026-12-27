"""The 3D bodies beside Virgo's sheet, and how far their outlines agree. Usage: python bodies3d_check.py SHEET PICTURES"""
import json
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFont

SHEET, PICTURES = Image.open(sys.argv[1]).convert("RGB"), Path(sys.argv[2])
NAMES = ["front", "front-right", "right", "back-right", "back", "back-left", "left", "front-left"]
MIDDLE = {"woman": (191.5, 390, 562, 739, 927, 1113.5, 1289, 1456), "man": (191.5, 390, 561, 739, 927, 1113.5, 1289, 1456)}
TOP = {"woman": (153, 381.5), "man": (649, 386)}
W, H, K = 200, 400, 2
font = ImageFont.load_default(18)
out = Image.new("RGB", (8 * W * K, 4 * H * K), (249, 246, 238))
draw, worst, rows = ImageDraw.Draw(out), 100, []


def body(im):
    a = np.asarray(im).astype(int)
    return ((a.max(-1) - a.min(-1)) > 34) | (a.max(-1) < 150)


for j, who in enumerate(("woman", "man")):
    top, tall = TOP[who]
    line = []
    for i, name in enumerate(NAMES):
        f = tall / 381.5
        x = MIDDLE[who][i]
        his = SHEET.transform((W * K, H * K), Image.Transform.AFFINE, (f / K, 0, x - 100 * f, 0, f / K, top - 8 * f), Image.Resampling.BICUBIC)
        im = Image.open(PICTURES / f"base-{i:02d}.png").convert("RGB")
        px = im.width / 2.7 * 1.955 / 381.5  # pixels of the picture for one of the sheet
        cx, foot = im.width / 2 + (-.62, .62)[j] * im.width / 2.7, im.height / 2 + .98 * im.width / 2.7
        mine = im.transform((W * K, H * K), Image.Transform.AFFINE, (px / K, 0, cx - 100 * px, 0, px / K, foot - 389.5 * px), Image.Resampling.BICUBIC)
        a, b = body(his), body(mine)
        a[int(388 * K):], b[int(388 * K):] = 0, 0
        shadow = np.zeros_like(a)
        best = max((a & np.roll(b, s, 1)).sum() / (a | np.roll(b, s, 1)).sum() for s in range(-14, 15))  # he did not centre every view alike
        line.append(best * 100)
        out.paste(his, (i * W * K, 2 * j * H * K)), out.paste(mine, (i * W * K, (2 * j + 1) * H * K))
        draw.text((i * W * K + 150, 2 * j * H * K + 2), name, (90, 80, 70), font)
        draw.text((i * W * K + 150, (2 * j + 1) * H * K + 2), f"3D: {best * 100:.0f}%", (90, 80, 70), font)
    print(who, "  ".join(f"{n} {v:.1f}%" for n, v in zip(NAMES, line)), f"| mean {np.mean(line):.1f}%")
    worst = min(worst, *(v for n, v in zip(NAMES, line) if "-" not in n))  # his slanting views are not drawn at 45 degrees, see README
out.save(PICTURES / "beside-his-sheet.png")

# the standard skeleton over the bodies: front, right, game view
told = json.loads((PICTURES / "skeleton.json").read_text())
views = [("front", 0), ("right", 2), ("game view", 13)]
page = Image.new("RGB", (3600, 1000), "white")
for i, (name, n) in enumerate(views):
    im = Image.open(PICTURES / f"base-{n:02d}.png").convert("RGB")
    draw, k = ImageDraw.Draw(im), im.width / 2.7
    spot = lambda x, z: (im.width / 2 + x * k, im.height / 2 - (z - .98) * k)
    for bones in told[name].values():
        for joints in (False, True):
            for b, (x0, y0, z0, x1, y1, z1) in bones.items():
                if b in ("root", "cog_ctrl"):
                    continue
                gear = b.startswith(("cape", "hair", "tassel", "shoulder_pad", "hip_guard", "skirt"))
                small = gear or "twist" in b or b.startswith(("thumb", "index", "middle", "ring", "pinky", "eye", "brow", "cheek", "lip", "toe_end"))
                colour = (225, 155, 20) if gear else (120, 60, 190) if "twist" in b else (215, 30, 40) if b.endswith("_r") else (25, 80, 220) if b.endswith("_l") else (25, 25, 25)
                if joints:
                    r, (x, y) = 3 if small else 6, spot(x0, z0)
                    draw.ellipse([x - r, y - r, x + r, y + r], fill="white", outline=colour if "twist" in b else "black", width=2)
                else:
                    draw.line([spot(x0, z0), spot(x1, z1)], fill=colour, width=2 if small else 5)
    page.paste(im, (i * 1200, 0))
page.save(PICTURES / "skeleton.png")
assert worst > 85, f"an outline agrees only {worst:.0f}%"
