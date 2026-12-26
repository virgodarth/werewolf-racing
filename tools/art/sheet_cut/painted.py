"""A run Virgo painted himself (WI-20261225-03): 8 poses facing E on one magenta sheet, in 2 rows of 4. They are put in
running order, on one scale and one head position, so nothing but the run moves. runs/<role>.json holds the order."""
from __future__ import annotations

import json
from pathlib import Path

import numpy as np
from PIL import Image

from sheet import Figure, body_box, premultiplied, read_row, read_sheet, straight

RUNS = Path(__file__).parent / "runs"


def settings(role: str) -> dict:
    f = RUNS / f"{role}.json"
    return json.loads(f.read_text()) if f.exists() else {}


def scaled(im: np.ndarray, k: float) -> np.ndarray:
    if k == 1:
        return im
    h, w = im.shape[:2]
    return straight(premultiplied(im).resize((round(w * k), round(h * k)), Image.Resampling.LANCZOS)).astype(np.float32)


def again(role: str, figures: list[Figure], folder: Path) -> list[str]:
    """Views Virgo painted again on a picture of their own take their place, as tall as the ones they replace."""
    s = settings(role).get("again")
    if not s:
        return []
    names = [f.name for f in figures]
    for name, new in zip(s["views"], read_row(Image.open(folder / s["file"]), len(s["views"]), settings(role).get("smoke", False))):
        if name == "-":  # painted, but not used
            continue
        old = figures[names.index("SW" if name == "SE" else name)]
        k = old.height / new.height
        figures[names.index(name)] = Figure(name, scaled(new.im, k), new.height * k, (new.foot[0] * k, new.foot[1] * k))
    return [f"{', '.join(v for v in s['views'] if v != '-')} from {s['file']}"]


def run_cycle(im: Image.Image, role: str, height: float) -> tuple[list[np.ndarray], tuple[float, float], float, dict]:
    """Eight canvases of one size in running order, the ground's middle, their scale against the standing sheet, notes."""
    s = settings(role)
    smoke = s.get("smoke", False)
    figures = read_row(im, s["poses"], smoke) if "poses" in s else read_sheet(im, height * .8, smoke)[0]  # a runner bends down
    for n in s.get("mirror", []):  # a pose painted running to the left
        figures[n - 1].im = figures[n - 1].im[:, ::-1].copy()
    sizes, air = s.get("scale", [1] * len(figures)), s.get("air", [0] * len(figures))
    poses = [scaled(f.im, k) for f, k in zip(figures, sizes)]
    boxes = [body_box(p[..., 3]) for p in poses]
    side = round(max(max(p.shape[:2]) for p in poses) * 1.6)
    ground = side - round(side * .1)
    canvas = []
    for p, b, up in zip(poses, boxes, air):
        c = np.zeros((side, side, 4), np.float32)
        y, x = round(ground - b[3] - up), (side - p.shape[1]) // 2
        c[y:y + p.shape[0], x:x + p.shape[1]] = p
        canvas.append(c)
    # the head is the steadiest part of a runner: every pose slides sideways until its head lies on the first one's
    tall = boxes[0][3] - boxes[0][1]
    band = round(tall * .42)

    def head(c: np.ndarray) -> np.ndarray:
        top = int(np.flatnonzero((c[..., 3] > 127).any(1))[0])
        return (c[..., :3].mean(-1) * (c[..., 3] / 255) + 90 * (1 - c[..., 3] / 255))[top:top + band]

    first, reach = head(canvas[0]), round(side * .2)
    for i in range(1, len(canvas)):
        other = head(canvas[i])
        far = [np.abs(np.roll(other, d, 1) - first)[:, side // 3:].mean() for d in range(-reach, reach + 1)]
        canvas[i] = np.roll(canvas[i], int(np.argmin(far)) - reach, 1)
    xs = [np.nonzero(c[..., 3] > 127)[1].mean() for c in canvas]
    order = [n - 1 for n in s.get("order", range(1, 9))]
    return [canvas[i] for i in order], (float(np.mean(xs)), ground), s.get("to_standing", 1), {"painted poses in the order": ", ".join(str(i + 1) for i in order)}
