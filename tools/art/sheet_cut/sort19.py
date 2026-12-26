#!/usr/bin/env python3
"""Virgo's big sheet (6 views, 8 running poses, 5 others, with labels) -> the two 2x4 sheets cut_role.py reads.

Usage: sort19.py SHEET ROLE      writes ROLE-8-figures.png and ROLE-run-8.png beside SHEET

His tool paints the same layout each time whatever the labels say: figures 1 and 2 look SW, 3 and 4 NE, 5 SE, 6 E. W and NW
are not there: they are E and NE mirrored (Virgo, N180: "Keep mirrored"). Look at the board before you trust this order.
"""
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageOps

sys.path.insert(0, str(Path(__file__).parent))
from sheet import key_out, label  # noqa: E402

RUN, LOW = 1.28, 1.13  # the second and third row are painted smaller than the first: measured on the heads of N180


def boxes(im: Image.Image) -> list[tuple[int, int, int, int]]:
    parts, n = label(key_out(np.asarray(im).astype(np.float32))[0][..., 3] > 100)
    size = np.bincount(parts.ravel(), minlength=n + 1)
    size[0] = 0
    out = []
    for i in np.flatnonzero(size > .25 * size.max()):
        ys, xs = np.nonzero(parts == i)
        out.append((int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1))
    out.sort(key=lambda b: b[3])
    if len(out) != 19:
        raise SystemExit(f"{len(out)} figures, not 19: this is another layout")
    return sorted(out[:6]) + sorted(out[6:14]) + sorted(out[14:])


def sheet(im: Image.Image, cells: list[tuple[tuple[int, int, int, int], float, bool]], out: Path) -> None:
    figures = []
    for (x0, y0, x1, y1), k, mirrored in cells:
        c = im.crop((x0 - 8, y0 - 8, x1 + 8, y1 + 3))
        c = c.resize((round(c.width * k), round(c.height * k)), Image.Resampling.LANCZOS)
        figures.append(ImageOps.mirror(c) if mirrored else c)
    w, h = max(c.width for c in figures) + 60, max(c.height for c in figures) + 60
    grid = Image.new("RGB", (4 * w, 2 * h), im.getpixel((5, 5)))
    for i, c in enumerate(figures):
        grid.paste(c, (i % 4 * w + (w - c.width) // 2, i // 4 * h + h - 30 - c.height))
    grid.save(out)
    print(out, grid.size)


if __name__ == "__main__":
    path, role = Path(sys.argv[1]), sys.argv[2]
    picture = Image.open(path).convert("RGB")
    b = boxes(picture)
    sheet(picture, [(b[4], 1, False), (b[1], 1, False), (b[5], 1, True), (b[2], 1, True), (b[2], 1, False), (b[5], 1, False),
                    (b[8], RUN, False), (b[17], LOW, False)], path.with_name(f"{role}-8-figures.png"))
    sheet(picture, [(x, RUN, False) for x in b[6:14]], path.with_name(f"{role}-run-8.png"))
