#!/usr/bin/env python3
"""The item of a standing figure, put into the running hand: for a run Virgo painted without it. Only his own paint moves.

Usage: hold.py FOLDER ROLE     reads ROLE-8-figures.png and ROLE-run-8.png (sort19.py), writes ROLE-run-item.png

runs/<role>.json "hold": item (outline round the item on the first figure), grip (where the hand holds it there), scale,
tilt (degrees, top forward), hands ([x, y] on the run sheet, one a pose), fist (radius that stays in front of the item),
raw (keep the item's own edge), wipe (boxes to clear: background becomes background again), mend (boxes filled with the paint dx, dy further on).
"""
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw

sys.path.insert(0, str(Path(__file__).parent))
from painted import settings  # noqa: E402
from sheet import key_out, premultiplied, straight  # noqa: E402

folder, role = Path(sys.argv[1]), sys.argv[2]
s = settings(role)["hold"]
standing = np.asarray(Image.open(folder / f"{role}-8-figures.png").convert("RGB")).astype(np.float32)
run = np.asarray(Image.open(folder / f"{role}-run-8.png").convert("RGB")).astype(np.float32).copy()
key = run[2, 2].copy()

outline = Image.new("L", standing.shape[1::-1])
ImageDraw.Draw(outline).polygon([tuple(p) for p in s["item"]], fill=255)
rgba = key_out(standing, not s.get("raw"))[0]
if s.get("raw"):  # a pale light would lose its rim if it were keyed twice: its own magenta edge stays for the cutter
    rgba = np.dstack([standing, (rgba[..., 3] > 10) * 255.]).astype(np.float32)
rgba[np.asarray(outline) == 0] = 0

for x0, y0, x1, y1 in s.get("wipe", []):
    run[y0:y1, x0:x1] = key
for x0, y0, x1, y1, dx, dy in s.get("mend", []):
    run[y0:y1, x0:x1] = run[y0 + dy:y1 + dy, x0 + dx:x1 + dx].copy()

yy, xx = np.mgrid[:run.shape[0], :run.shape[1]]
before = run.copy()
a, k, (gx, gy) = np.radians(s.get("tilt", 0)), s.get("scale", 1), s["grip"]
c, d = np.cos(a) / k, np.sin(a) / k
for hx, hy in s["hands"]:
    turn = (c, d, gx - c * hx - d * hy, -d, c, gy + d * hx - c * hy)
    item = straight(premultiplied(rgba).transform(run.shape[1::-1], Image.Transform.AFFINE, turn, Image.Resampling.BICUBIC)).astype(np.float32)
    front = np.hypot(xx - hx, yy - hy) < s["fist"]
    front &= np.abs(before - key).max(-1) > 90
    alpha = np.where(front, 0, item[..., 3:].squeeze() / 255)[..., None]
    run = run * (1 - alpha) + item[..., :3] * alpha
Image.fromarray(run.round().clip(0, 255).astype(np.uint8)).save(folder / f"{role}-run-item.png")
