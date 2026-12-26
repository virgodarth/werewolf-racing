#!/usr/bin/env python3
"""Better paint of his own, moved to where a figure is small, eaten by the glow, or without its item. Nothing is redrawn.

Usage: patch.py FOLDER ROLE     ROLE-8-figures.png and ROLE-run-8.png -> ROLE-figures-fixed.png and ROLE-run-fixed.png

runs/<role>.json "patch":
  wipe: {"figures" | "run": boxes that become background}      mend: boxes [x0, y0, x1, y1, dx, dy] filled from dx, dy further on
  put: [{from: file, shape: outline, points: [a, b], flip, on: "figures" | "run", at: [[a', b'], ...], scale, front}]
    a and b in the source land on a' and b'; `scale` fixes the size (then only the direction comes from b');
    `front`: this many px round a' stay in front of the piece: the hand that holds it.
  mirror: [[from cell, to cell], ...] on the figures sheet, done last
"""
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

sys.path.insert(0, str(Path(__file__).parent))
from painted import settings  # noqa: E402
from sheet import key_out, premultiplied  # noqa: E402

def clear(sheets: dict, s: dict) -> None:
    for n, boxes in s.get("wipe", {}).items():
        for q in boxes:
            m = Image.new("L", sheets[n].shape[1::-1])
            ImageDraw.Draw(m).polygon([tuple(c) for c in q] if isinstance(q[0], list) else [(q[0], q[1]), (q[2] - 1, q[1]), (q[2] - 1, q[3] - 1), (q[0], q[3] - 1)], fill=255)
            sheets[n][np.asarray(m) > 0] = sheets[n][2, 2]
    for n, boxes in s.get("mend", {}).items():
        for x0, y0, x1, y1, dx, dy in boxes:
            sheets[n][y0:y1, x0:x1] = sheets[n][y0 + dy:y1 + dy, x0 + dx:x1 + dx].copy()
    for n, shapes in s.get("heal", {}).items():  # a thin shaft over cloth: each row takes the nearer paint on its left or right
        for q in shapes:
            m = Image.new("L", sheets[n].shape[1::-1])
            ImageDraw.Draw(m).polygon([tuple(c) for c in q], fill=255)
            m = np.asarray(m) > 0
            for y in np.flatnonzero(m.any(1)):
                xs = np.flatnonzero(m[y])
                l, r, mid = xs[0], xs[-1], (xs[0] + xs[-1] + 1) // 2
                row = sheets[n][y]
                row[l:mid], row[mid:r + 1] = row[l - (mid - l):l][::-1].copy(), row[r + 1:r + 1 + r + 1 - mid][::-1].copy()


def put(sheet: np.ndarray, folder: Path, p: dict) -> None:
    source = np.asarray(Image.open(folder / p["from"]).convert("RGB")).astype(np.float32)
    rgba = key_out(source, p.get("smoke", True))[0]
    m = Image.new("L", source.shape[1::-1])
    ImageDraw.Draw(m).polygon([tuple(q) for q in p["shape"]], fill=255)
    if p.get("soft"):
        m = m.filter(ImageFilter.GaussianBlur(p["soft"]))
    rgba[..., 3] *= np.asarray(m) / 255
    key, h, w = sheet[2, 2].copy(), *sheet.shape[:2]
    yy, xx = np.mgrid[:h, :w]
    a, b = (complex(*q) for q in p["points"])
    for q1, q2 in p["at"]:
        a2, b2 = complex(*q1), complex(*q2)
        turn = (b2 - a2) / ((-(b - a).conjugate()) if p.get("flip") else (b - a))
        k = p.get("scale", abs(turn))
        turn *= k / abs(turn)
        i = 1 / turn  # back from the sheet to the source
        f = -1 if p.get("flip") else 1
        inverse = (f * i.real, -f * i.imag, a.real - f * (i.real * a2.real - i.imag * a2.imag), i.imag, i.real, a.imag - (i.imag * a2.real + i.real * a2.imag))
        size = 4  # drawn four times as large, then brought down: a clean edge
        big = tuple(v / size if j % 3 < 2 else v for j, v in enumerate(inverse))
        small = premultiplied(rgba)
        if k < .5:  # a large drawing is brought down first, so no line falls between the pixels
            r = .5 / k / 2
            small = small.filter(ImageFilter.GaussianBlur(r * .8))
        piece = np.asarray(small.transform((w * size, h * size), Image.Transform.AFFINE, big, Image.Resampling.BICUBIC).resize((w, h), Image.Resampling.BOX)).astype(np.float32)
        alpha = piece[..., 3:] / 255
        if p.get("front"):
            hand = (np.hypot(xx - q1[0], yy - q1[1]) < p["front"]) & (np.abs(sheet - key).max(-1) > 90)
            piece, alpha = np.where(hand[..., None], 0, piece), np.where(hand[..., None], 0, alpha)
        sheet[:] = sheet * (1 - alpha) + piece[..., :3]


def main() -> None:
    folder, role = Path(sys.argv[1]), sys.argv[2]
    s = settings(role)["patch"]
    sheets = {n: np.asarray(Image.open(folder / f"{role}-{f}.png").convert("RGB")).astype(np.float32).copy() for n, f in (("figures", "8-figures"), ("run", "run-8"))}
    clear(sheets, s)
    for p in s["put"]:
        put(sheets[p["on"]], folder, p)
    mirror(sheets["figures"], s.get("mirror", []))
    for n, v in sheets.items():
        Image.fromarray(v.round().clip(0, 255).astype(np.uint8)).save(folder / f"{role}-{n}-fixed.png")


def mirror(f: np.ndarray, pairs: list) -> None:
    ch, cw = f.shape[0] // 2, f.shape[1] // 4
    cell = lambda c: (slice(c // 4 * ch, c // 4 * ch + ch), slice(c % 4 * cw, c % 4 * cw + cw))
    for a, b in pairs:
        f[cell(b)] = f[cell(a)][:, ::-1]


if __name__ == "__main__":
    main()
