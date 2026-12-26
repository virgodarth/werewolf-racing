"""The 3D renders beside Virgo's paintings. Usage: beside.py RENDERS ROLES OUT"""
import subprocess
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFont

R, G, O = map(Path, sys.argv[1:4])
O.mkdir(parents=True, exist_ok=True)
VIEWS = ("SE", "SW", "W", "NW", "NE", "E")
BACK = (62, 66, 82, 255)
font = ImageFont.truetype("/System/Library/Fonts/Supplemental/Arial.ttf", 26)


def ours(role, name, tall, side=256):
    """One scale and one ground line for all pictures of a role: standing SE is `tall` px high."""
    se = np.asarray(Image.open(R / role / "SE.png").convert("RGBA"))[..., 3] > 127
    rows = np.flatnonzero(se.any(1))
    k = tall / (rows[-1] + 1 - rows[0])
    im = Image.open(R / role / f"{name}.png").convert("RGBA")
    im = im.convert("RGBa").resize((round(1024 * k), round(1024 * k)), Image.Resampling.LANCZOS).convert("RGBA")
    c = Image.new("RGBA", (side, side))
    c.alpha_composite(im, (0, 0), (max(0, (im.width - side) // 2), max(0, round((rows[-1] + 1) * k) - round(side * 240 / 256)))) if im.width >= side else c.alpha_composite(im, ((side - im.width) // 2, round(side * 240 / 256) - round((rows[-1] + 1) * k)))
    return c


def his(role):
    t, v, r = (Image.open(G / role / f"{n}.webp").convert("RGBA") for n in ("turn", "victory", "run-large"))
    cell = lambda im, i, s: im.crop((i * s, 0, i * s + s, s)).convert("RGBa").resize((256, 256), Image.Resampling.LANCZOS).convert("RGBA")
    return [cell(t, i, 192) for i in range(6)] + [cell(v, 0, 192)], [cell(r, i, 256) for i in range(8)]


rows, runs = [], []
for role, name in (("V050", "Little Girl"), ("N180", "Moon Oracle")):
    a, ra = his(role)
    box = np.flatnonzero((np.asarray(a[0])[..., 3] > 127).any(1))
    tall = box[-1] + 1 - box[0]
    rows += [(f"{name}: your painting", a + ra[:2]), (f"{name}: 3D", [ours(role, n, tall) for n in (*VIEWS, "victory", "run1", "run3")])]
    runs.append((ra, [ours(role, f"run{i}", tall) for i in range(1, 9)]))
    if role == "V050":
        girl = tall
rows.append(("Little Girl: 3D, one line of the recipe changed", [ours("V050-staff", n, girl) for n in (*VIEWS, "victory", "run1", "run3")]))
board = Image.new("RGBA", (9 * 236 + 40, len(rows) * 330 + 20), BACK)
d = ImageDraw.Draw(board)
for j, (title, cells) in enumerate(rows):
    d.text((20, j * 330 + 14), title, font=font, fill="white")
    for i, c in enumerate(cells):
        board.alpha_composite(c, (10 + i * 236, j * 330 + 40))
        s = c.convert("RGBa").resize((64, 64), Image.Resampling.LANCZOS).convert("RGBA")
        board.alpha_composite(s, (10 + i * 236 + 170, j * 330 + 256))
board.convert("RGB").save(O / "rig-beside.png")
W, H = 1280, 640
ff = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", "24", "-i", "-", "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "17", str(O / "rig-run.mp4")], stdin=subprocess.PIPE)
for t in range(144):
    f = Image.new("RGBA", (W, H), BACK)
    q = ImageDraw.Draw(f)
    for i, (label, set_) in enumerate((("your painting", runs[0][0]), ("3D", runs[0][1]), ("your painting", runs[1][0]), ("3D", runs[1][1]))):
        c = set_[t // 2 % 8]
        q.text((i * 320 + 160, 24), label, font=font, fill="white", anchor="ma")
        f.alpha_composite(c.convert("RGBa").resize((384, 384), Image.Resampling.LANCZOS).convert("RGBA").crop((32, 0, 352, 384)), (i * 320, 60))
        f.alpha_composite(c.convert("RGBa").resize((96, 96), Image.Resampling.LANCZOS).convert("RGBA"), (i * 320 + 112, 500))
    ff.stdin.write(f.convert("RGB").tobytes())
ff.stdin.close()
sys.exit(ff.wait())
