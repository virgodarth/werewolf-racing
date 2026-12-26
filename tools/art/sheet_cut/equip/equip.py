#!/usr/bin/env python3
"""Another item in a character's hand, in all its poses (WI-20261225-03).  Usage: equip.py SHEETS ROLE ITEM OUT

runs/<role>.json "sockets": `bare` takes the painted item off (as "patch"); `hands` holds, for each sheet, one line a pose:
[x, y, tilt in degrees to the right, mirrored?, px of the hand that stay in front]; `tall` is the figure's height on that sheet.
"""
import math
import sys
import tempfile
from pathlib import Path

import numpy as np
from PIL import Image

sys.path[:0] = [str(Path(__file__).parents[1]), str(Path(__file__).parent)]
import files  # noqa: E402
import painted  # noqa: E402
from cut_role import cut  # noqa: E402
from items import ITEMS  # noqa: E402
from patch import clear, mirror, put  # noqa: E402

ROOM = 80  # a tall item needs more space round the figure than his sheet leaves
NAMES = {"figures": "8-figures.png", "run": "run-8.png", "large": "portrait.webp"}


def roomy(a: np.ndarray, cols: int = 4, rows: int = 2) -> np.ndarray:
    h, w = a.shape[0] // rows, a.shape[1] // cols
    out = np.empty((rows * (h + 2 * ROOM), cols * (w + 2 * ROOM), 3), a.dtype)
    out[:] = a[2, 2]
    for r in range(rows):
        for c in range(cols):
            y, x = r * (h + 2 * ROOM) + ROOM, c * (w + 2 * ROOM) + ROOM
            out[y:y + h, x:x + w] = a[r * h:r * h + h, c * w:c * w + w]
    return out


def equip(folder: Path, role: str, item: str, height: float) -> dict[str, bytes]:
    s, it = painted.settings(role)["sockets"], ITEMS[item]
    sheets = {n: np.asarray(Image.open(folder / f"{role}-{f}").convert("RGB")).astype(np.float32).copy() for n, f in NAMES.items()}
    clear(sheets, s["bare"])
    for p in painted.settings(role).get("patch", {}).get("put", []):
        if p.get("keep"):  # sharper paint that is no item: the face
            put(sheets[p["on"]], folder, p)
    size = {n: (a.shape[1] // 4, a.shape[0] // 2) for n, a in sheets.items()}
    sheets = {n: a if n == "large" else roomy(a) for n, a in sheets.items()}
    for n, hands in s["hands"].items():
        for x, y, tilt, flip, front in hands:
            if n != "large":
                x, y = x + ROOM * (2 * (x // size[n][0]) + 1), y + ROOM * (2 * (y // size[n][1]) + 1)
            a = 0 if it.get("hang") else math.radians(tilt)
            put(sheets[n], folder, {"from": it["from"], "shape": it["shape"], "points": [it["grip"], it["up"]], "flip": bool(flip), "front": front,
                                    "scale": s["tall"][n] / it["tall"] * s.get("size", 1), "at": [[[x, y], [x + 50 * math.sin(a), y - 50 * math.cos(a)]]]})
    mirror(sheets["figures"], [[5, 2], [4, 3]])
    with tempfile.TemporaryDirectory() as t:  # the cutter looks for the large drawing beside the sheet
        for n, v in sheets.items():
            Image.fromarray(v.round().clip(0, 255).astype(np.uint8)).save(Path(t) / f"{role}-{NAMES[n]}", **({"lossless": True} if n == "large" else {}))
        im, run = (Image.open(Path(t) / f"{role}-{NAMES[n]}").convert("RGB") for n in ("figures", "run"))
        return cut(im, "skirt", height, run, role, Path(t))[0]


if __name__ == "__main__":
    import chibi_stills
    where, who, what, out = sys.argv[1:5]
    files.write_role(Path(out) / f"{who}-{what}", equip(Path(where), who, what, chibi_stills.height_of(who)))
    print(who, what)
