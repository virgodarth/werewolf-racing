#!/usr/bin/env python3
"""A role on a plain 35-degree ground, all moves in all 8 directions (WI-20261226-01 T-FE-04).

Usage: ground.py ROLE_FOLDER OUT.mp4 | --self-test      a move that is not painted yet stands still
"""
import math
import subprocess
import sys
import tempfile
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFont

CELL, W, H, FPS, SECONDS = 384, 1280, 720, 24, 2
TILT = math.sin(math.radians(35))  # how much a square on the ground is flattened
WAYS = {"s": 0, "se": 45, "e": 90, "ne": 135, "n": 180, "nw": -135, "w": -90, "sw": -45}
ORDER = ("nw", "n", "ne", "e", "w", "sw", "s", "se")
STEP = {"idle": 0, "walk": 34, "run": 92, "cast": 0}  # px a second along the ground at this size
RATE = {"idle": 4, "walk": 10, "run": 14, "cast": 5}


def floor(w: int, h: int, dx: float, dy: float, tile: int = 46) -> Image.Image:
    y, x = np.mgrid[:h, :w]
    u, v = x + dx, (y / TILT) + dy
    dark = ((np.floor(u / tile) + np.floor(v / tile)) % 2)[..., None]
    return Image.fromarray((np.array([62, 68, 84]) + dark * np.array([12, 13, 15])).astype(np.uint8))


def frames(folder: Path):
    strips = {f.stem: Image.open(f).convert("RGBA") for f in folder.glob("*.webp")}
    try:
        font = ImageFont.truetype("/System/Library/Fonts/Supplemental/Arial.ttf", 20)
    except OSError:
        font = ImageFont.load_default()
    w, h = W // 4, H // 2
    for move in ("idle", "walk", "run", "cast"):
        for t in range(FPS * SECONDS):
            f = Image.new("RGB", (W, H))
            for i, d in enumerate(ORDER):
                a, go = math.radians(WAYS[d]), STEP[move] * t / FPS
                p = floor(w - 4, h - 4, math.sin(a) * go, math.cos(a) * go)
                s = strips.get(f"{move}-{d}") or strips.get(f"stand-{d}")
                if s:
                    n = s.width // CELL
                    c = s.crop(((k := t * RATE[move] // FPS % n) * CELL, 0, k * CELL + CELL, CELL))
                    shade = Image.new("L", p.size)
                    ImageDraw.Draw(shade).ellipse([w // 2 - 44, h - 74 - 44 * TILT, w // 2 + 44, h - 74 + 44 * TILT], fill=90)
                    p.paste((10, 10, 16), mask=shade)
                    p.paste(c, (w // 2 - CELL // 2, h - 74 - round(CELL * 534.1 / 640)), c)
                ImageDraw.Draw(p).text((10, 8), f"{move} {d.upper()}", font=font, fill="white")
                f.paste(p, (i % 4 * w, i // 4 * h))
            yield f


def clip(folder: Path, out: Path) -> int:
    ff = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-",
                           "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "18", str(out)], stdin=subprocess.PIPE)
    for f in frames(folder):
        ff.stdin.write(f.tobytes())
    ff.stdin.close()
    return ff.wait()


def self_test() -> int:
    with tempfile.TemporaryDirectory() as t:
        t = Path(t)
        for i, d in enumerate(WAYS):
            Image.new("RGBA", (CELL, CELL), (255, 30 * i, 0, 255)).save(t / f"stand-{d}.webp", lossless=True)
        f = np.asarray(next(frames(t)))
        assert f.shape == (H, W, 3)
        for i, d in enumerate(ORDER):  # each direction stands in its own field
            assert abs(int(f[i // 4 * 360 + 200, i % 4 * 320 + 160][1]) - 30 * list(WAYS).index(d)) < 6, d
        assert clip(t, t / "x.mp4") == 0 and (t / "x.mp4").stat().st_size > 1000
    print("self-test OK")
    return 0


if __name__ == "__main__":
    sys.exit(self_test() if sys.argv[1:] == ["--self-test"] else clip(Path(sys.argv[1]), Path(sys.argv[2])))
