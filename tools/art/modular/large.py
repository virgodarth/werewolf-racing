"""Virgo's large figures (base-body-large.webp, about 805 px tall) laid over his turnaround sheet (381 px): the same places, sharper lines. The proportions of the two
sheets differ (heads smaller, shoulders higher), so every place of the turnaround looks for its like in the large painting, smoothly. Nothing is drawn anew.
Usage: python large.py TURNAROUND LARGE OUT_FOLDER   writes WHO-VIEW.png for front, right, back and left (left: the mirrored right side), 8 points for one pixel"""
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter

import outlines as L

FINE, W, H = 8, L.W, L.H
# in the large sheet: middle of the figure, row of the crown, size of one turnaround pixel
LARGE = {("woman", "front"): (221.3, 174), ("woman", "right"): (511.2, 174), ("woman", "back"): (813.3, 174), ("man", "front"): (1188.8, 174), ("man", "right"): (1481.5, 174), ("man", "back"): (1779.5, 174)}
ONE = 2.112


def box(q, r):
    for axis in (0, 1):
        s = np.cumsum(np.pad(q, [(r + 1, r) if i == axis else (0, 0) for i in (0, 1)]), axis)
        n = q.shape[axis]
        q = (np.take(s, np.arange(n) + 2 * r + 1, axis) - np.take(s, np.arange(n), axis)) / (2 * r + 1)
    return q


def sample(a, x, y):
    x, y = np.clip(x, 0, a.shape[1] - 1.001), np.clip(y, 0, a.shape[0] - 1.001)
    i, j = x.astype(int), y.astype(int)
    u, v = (x - i)[..., None], (y - j)[..., None]
    return (a[j, i] * (1 - u) + a[j, i + 1] * u) * (1 - v) + (a[j + 1, i] * (1 - u) + a[j + 1, i + 1] * u) * v


def like(his, big, reach, patch, calm, start=None):
    """For every point of `his` how far away its like in `big` lies."""
    h, w = his.shape[:2]
    yy, xx = np.mgrid[:h, :w].astype(float)
    gx, gy = start if start is not None else (np.zeros((h, w)), np.zeros((h, w)))
    moved = sample(big, xx + gx, yy + gy)
    best, second, bx, by = np.full((h, w), 9e9), np.full((h, w), 0.0), np.zeros((h, w)), np.zeros((h, w))
    for dy in range(-reach, reach + 1):
        for dx in range(-reach, reach + 1):
            c = box(box((np.abs(his - np.roll(moved, (-dy, -dx), (0, 1)))).sum(-1), patch), patch) + .15 * (abs(dx) + abs(dy))
            second += c
            take = c < best
            best[take], bx[take], by[take] = c[take], dx, dy
    sure = np.clip(second / (2 * reach + 1) ** 2 - best, 0, None) ** 1.5 + 1e-6  # plain skin says nothing about its place
    for _ in range(2):
        sx, sy, s = (box(box(q, calm), calm) for q in (bx * sure, by * sure, sure))
        far = np.hypot(bx - sx / s, by - sy / s) > 2.5 * (reach > 4) + 1.5
        sure = np.where(far, sure * .05, sure)
    return gx + sx / s, gy + sy / s


if __name__ == "__main__":
    sheet, large, out = Image.open(sys.argv[1]).convert("RGB"), Image.open(sys.argv[2]).convert("RGB"), Path(sys.argv[3])
    out.mkdir(parents=True, exist_ok=True)
    page = Image.new("RGB", (6 * 440, 2 * 784), "white")
    for k, ((who, view), (mid, top)) in enumerate(LARGE.items()):
        t, tall = L.TOP[who]
        f, (x0, x1) = tall / 381.5, L.SPAN[view]
        his = {q: np.asarray(sheet.transform((W * q, H * q), Image.Transform.AFFINE, (f / q, 0, (x0 + x1) / 2 - W / 2 * f, 0, f / q, t - 4 * f), Image.Resampling.BICUBIC).filter(ImageFilter.GaussianBlur(q * .5))).astype(float) for q in (1, 2)}
        big = lambda q: large.filter(ImageFilter.GaussianBlur(ONE / q * .6)) if q < 3 else large
        cut = lambda q: np.asarray(big(q).transform((W * q, H * q), Image.Transform.AFFINE, (ONE / q, 0, mid - W / 2 * ONE, 0, ONE / q, top - 4 * ONE), Image.Resampling.BICUBIC)).astype(float)
        gx, gy = like(his[1], cut(1), 11, 6, 9)
        up = lambda g, q: np.asarray(Image.fromarray(g.astype(np.float32)).resize((W * q, H * q), Image.Resampling.BICUBIC)).astype(float) * q
        gx, gy = like(his[2], cut(2), 4, 6, 8, (up(gx, 2), up(gy, 2)))
        gx, gy = (np.asarray(Image.fromarray(g.astype(np.float32)).resize((W * FINE, H * FINE), Image.Resampling.BICUBIC)).astype(float) * FINE / 2 for g in (gx, gy))
        yy, xx = np.mgrid[:H * FINE, :W * FINE].astype(float)
        sharp = Image.fromarray(sample(cut(FINE), xx + gx, yy + gy).clip(0, 255).astype(np.uint8))
        sharp.save(out / f"{who}-{view}.png")
        if view == "right":
            sharp.transpose(Image.Transpose.FLIP_LEFT_RIGHT).save(out / f"{who}-left.png")
        page.paste(Image.fromarray(his[2].astype(np.uint8)).resize((440, 784)), (k * 440, 0)), page.paste(sharp.resize((440, 784), Image.Resampling.LANCZOS), (k * 440, 784))
        near = np.abs(np.asarray(sharp.resize((W, H), Image.Resampling.BOX)).astype(float) - his[1]).max(-1)
        body = np.abs(his[1] - his[1][0, 0]).max(-1) > 25
        print(who, view, f"{(near[body] < 32).mean() * 100:.0f} % of the body has the same colour in the same place, moved up to {np.percentile(np.hypot(gx, gy), 99) / FINE:.1f} px", flush=True)
    page.save(out / "check.png")
