"""Counts distinct RGB colours in the sprite area of the two filtering screenshots (Task 3.a, A-107).

Usage: .venv-art/bin/python -I docs/delivery/WI-20261204-02/spike/count_colours.py
Writes shots/filter-colours.txt and prints the same lines. The crop (0, 0, 440, 400) of each 560 x 420 shot
is the stage left of the leaderboard panel, where the characters stand.
"""
from pathlib import Path

from PIL import Image

SHOTS = Path(__file__).parent / "shots"
CROP = (0, 0, 440, 400)
lines = []
for name in ("filter-nearest.png", "filter-linear.png"):
    im = Image.open(SHOTS / name).convert("RGB").crop(CROP)
    lines.append(f"{name} crop {CROP}: {len(set(im.tobytes()[i:i + 3] for i in range(0, len(im.tobytes()), 3)))} distinct colours")
(SHOTS / "filter-colours.txt").write_text("\n".join(lines) + "\n", encoding="utf-8")
print("\n".join(lines))
