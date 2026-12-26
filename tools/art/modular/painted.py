"""Virgo's large painted parts (checklist, 2026-12-27) off their magenta, and put on the painted bodies."""
import sys
from functools import lru_cache
from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter

HERE = Path(__file__).parent
sys.path[:0] = [str(HERE), str(HERE.parent / "sheet_cut")]
import parts as P  # noqa: E402


@lru_cache
def off(path, mark=True):
    """The picture without its background. Only a thin band at the magenta is mixed apart, so violet cloth keeps its colour."""
    a = np.asarray(Image.open(path).convert("RGB")).astype(float)
    lean = np.minimum(a[..., 0], a[..., 2]) - a[..., 1]
    ground = lean > 165
    grow = lambda m, px: np.asarray(Image.fromarray((m * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(2 * px + 1))) > 0
    band = grow(ground, 5) & ~ground
    alpha = np.where(ground, 0, np.where(band, 1 - ((lean - 60) / 150).clip(0, 1), 1.0))
    c = np.where(band[..., None], ((a - (1 - alpha[..., None]) * np.array([255, 0, 255])) / np.maximum(alpha[..., None], .05)).clip(0, 255), a)
    spill = np.where(band, (np.minimum(c[..., 0], c[..., 2]) - c[..., 1] - 12).clip(0), 0)
    c[..., 0] -= spill
    c[..., 2] -= spill
    if mark:  # the painting tool's star in the corner is not part of the item
        h, w = alpha.shape
        alpha[round(h * .93):, round(w * .88):] = 0
    return Image.fromarray(np.dstack([c, alpha * 255]).round().clip(0, 255).astype(np.uint8), "RGBA")


def put(out, im, scale=1.0, frm=(0, 0), to=(0, 0), flip=False, turn=0.0):
    """`im` with its point `frm` at `to`, scaled and turned clockwise."""
    import math
    if flip:
        im = im.transpose(Image.Transpose.FLIP_LEFT_RIGHT)
        frm = (im.width - frm[0], frm[1])
    c, s = math.cos(math.radians(turn)) / scale, math.sin(math.radians(turn)) / scale
    src = im.convert("RGBa")
    if scale < .6:
        k = 2
        src = src.resize((src.width // k, src.height // k), Image.Resampling.BOX)
        c, s, frm = c / k, s / k, (frm[0] / k, frm[1] / k)
    layer = src.transform(out.size, Image.Transform.AFFINE, (c, s, frm[0] - c * to[0] - s * to[1], -s, c, frm[1] + s * to[0] - c * to[1]), Image.Resampling.BICUBIC)
    a = np.asarray(layer).copy()
    a[..., :3] = np.minimum(a[..., :3], a[..., 3:])
    out.alpha_composite(Image.fromarray(a, "RGBa").convert("RGBA"))
