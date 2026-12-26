#!/usr/bin/env python3
"""One painted sheet of 8 at 35 degrees -> named pictures (WI-20261226-01 T-FE-02).

Usage: cut_moves.py SHEET ROLE NAME [--smoke]      NAME as in the guides: 00-turnaround, 01-run-e, 03-idle-cast-e, ...
       cut_moves.py --learn BODY [ROLE]            the guide body's pictures -> poses.json: what each pose measures
       cut_moves.py --self-test

Writes art/pilot/<role>/bare/<move>-<direction>.webp, a strip of 384 px cells, and the mirrored direction beside it.
hands.py then puts the items in. Every figure takes the size and the place of the doll's same pose, so sheets painted apart still fit together.
"""
import argparse
import json
import re
import sys
import tempfile
from pathlib import Path

import numpy as np
from PIL import Image

HERE = Path(__file__).parent
sys.path[:0] = [str(HERE.parent / "sheet_cut"), str(HERE.parent)]
from sheet import SheetError, background, body_box, key_out, premultiplied, split, straight  # noqa: E402

CELL, DOLL = 384, 640
K = CELL / DOLL
ROOT = HERE.parents[2] / "art/pilot"
MIRROR = {"se": "sw", "e": "w", "ne": "nw"}
ROUND = ("s", "se", "e", "ne", "n", "nw", "w", "sw")
LIMIT = {"idle": .04, "walk": .04, "stand": .04, "run": .12, "cast": None}  # DRV-01; cast crouches and rises, so by eye


def poses(role: str = "") -> dict:
    """What each pose measures; a role with a hood or a hat has its own measures of head and height."""
    own = HERE / f"poses-{role}.json"
    return json.loads((own if own.exists() else HERE / "poses.json").read_text())


def names(sheet: str) -> list[tuple[str, int, str]]:
    """(move, number, direction) of the 8 figures of a sheet."""
    if sheet == "00-turnaround":
        return [("stand", 1, d) for d in ROUND]
    m = re.fullmatch(r"\d\d-(run|walk|idle-cast)-(s|se|e|ne|n)", sheet)
    if not m:
        raise SheetError(f"{sheet} is no sheet of the guides")
    if m[1] == "idle-cast":
        return [(v, i, m[2]) for v in ("idle", "cast") for i in range(1, 5)]
    return [(m[1], i, m[2]) for i in range(1, 9)]


def head_x(alpha: np.ndarray, box: tuple[int, int, int, int]) -> float:
    x0, y0, x1, y1 = box
    band = alpha[y0:y0 + max(2, round((y1 - y0) * .28)), x0:x1] > 127
    return x0 + float(np.median(np.nonzero(band)[1]))  # the median: a raised fist beside the head must not pull it


def cut(im: Image.Image, sheet: str, size: float = 1, smoke: bool = False, role: str = "") -> tuple[dict[str, list[Image.Image]], list[str]]:
    """Strips by move and direction, and what is outside the limits."""
    a = np.asarray(im.convert("RGB")).astype(np.float32)
    figures, _ = split(key_out(a, smoke)[0])
    what, known, out, wrong = names(sheet), poses(role), {}, []
    boxes = [body_box(f[..., 3]) for f in figures]
    ratio = np.array([(b[3] - b[1]) / known[f"{m}{i}-{d.upper()}"]["height"] for b, (m, i, d) in zip(boxes, what)])
    middle = float(np.median(ratio))
    for (m, i, d), r in zip(what, ratio):
        if LIMIT[m] and abs(r / middle - 1) > LIMIT[m]:
            wrong.append(f"{m} {i} {d.upper()} is {r / middle - 1:+.0%} off the height of its pose (at most {LIMIT[m]:.0%})")
    for f, b, (m, i, d) in zip(figures, boxes, what):
        p = known[f"{m}{i}-{d.upper()}"]
        k = K * size / middle
        gx, gy = p["ground"][0] * K, p["ground"][1] * K
        x = gx + (p["head_x"] * K - gx) * size - head_x(f[..., 3], b) * k  # where the canvas' own corner goes
        y = gy + (p["bottom"] * K - gy) * size - b[3] * k
        pic = premultiplied(f).transform((CELL * 2, CELL * 2), Image.Transform.AFFINE, (1 / k / 2, 0, -x / k, 0, 1 / k / 2, -y / k), Image.Resampling.BICUBIC) if k > .5 else \
            premultiplied(f).resize((max(1, round(f.shape[1] * k * 2)), max(1, round(f.shape[0] * k * 2))), Image.Resampling.LANCZOS)
        if k <= .5:
            c = Image.new("RGBa", (CELL * 2, CELL * 2))
            c.paste(pic, (round(x * 2), round(y * 2)))
            pic = c
        out.setdefault(f"{m}-{d}", []).append(Image.fromarray(straight(pic.resize((CELL, CELL), Image.Resampling.BOX))))
    return out, wrong


def strip(cells: list[Image.Image]) -> Image.Image:
    s = Image.new("RGBA", (CELL * len(cells), CELL))
    for i, c in enumerate(cells):
        s.paste(c, (i * CELL, 0))
    return s


def mirrored(cells: list[Image.Image]) -> list[Image.Image]:
    return [c.transpose(Image.Transpose.FLIP_LEFT_RIGHT) for c in cells]


def write(strips: dict[str, list[Image.Image]], folder: Path) -> list[str]:
    folder.mkdir(parents=True, exist_ok=True)
    done = []
    for name, cells in strips.items():
        move, d = name.rsplit("-", 1)
        todo = {name: cells} | ({f"{move}-{MIRROR[d]}": mirrored(cells)} if move != "stand" and d in MIRROR else {})
        for n, c in todo.items():
            strip(c).save(folder / f"{n}.webp", quality=92, method=6)
            done.append(n)
    return done


def learn(doll: Path, role: str = "") -> None:
    p = json.loads((doll / "poses.json").read_text())
    for n, v in p.items():
        alpha = np.asarray(Image.open(doll / f"{n}.png").convert("RGBA"))[..., 3]
        b = body_box(alpha)
        v |= {"height": b[3] - b[1], "bottom": b[3], "head_x": round(head_x(alpha, b), 1)}
    (HERE / (f"poses-{role}.json" if role else "poses.json")).write_text(json.dumps(p, indent=0) + "\n")


def self_test() -> int:
    """The doll's own guide sheets go through the cutter: each pose must come back at its place."""
    known = poses()
    guides = HERE.parents[2] / "tools/art/pilot/test"
    for sheet, larger in (("00-turnaround", 1.4), ("01-run-e", 1)):  # painted sheets come in other sizes
        im = Image.open(guides / f"{sheet}.webp")
        out, wrong = cut(im.resize((round(im.width * larger), round(im.height * larger))), sheet)
        assert not wrong, wrong
        for (m, i, d) in names(sheet):
            alpha = np.asarray(out[f"{m}-{d}"][i - 1])[..., 3]
            b, p = body_box(alpha), known[f"{m}{i}-{d.upper()}"]
            assert abs(b[3] - p["bottom"] * K) < 3 and abs((b[3] - b[1]) - p["height"] * K) < 5 and abs(head_x(alpha, b) - p["head_x"] * K) < 3, (m, i, d, b, p)
    with tempfile.TemporaryDirectory() as t:
        done = write(out, Path(t))
        assert done == ["run-e", "run-w"]
        e, w = (np.asarray(Image.open(Path(t) / f"{n}.webp").convert("RGBA")).astype(int) for n in done)
        assert np.abs(e[:, :CELL] - w[:, :CELL][:, ::-1]).mean() < 1, "W is E mirrored"
    a = np.asarray(im).copy()
    a[:a.shape[0] // 2, :a.shape[1] // 4] = background(a.astype(np.float32))[0, 0]
    try:
        cut(Image.fromarray(a), "01-run-e")
        raise AssertionError("a sheet of 7 was taken")
    except SheetError as e:
        assert "7 figures" in str(e), e
    print("self-test OK")
    return 0


def main() -> int:
    if sys.argv[1:] == ["--self-test"]:
        return self_test()
    if sys.argv[1:2] == ["--learn"]:
        learn(Path(sys.argv[2]), *sys.argv[3:4])
        return 0
    ap = argparse.ArgumentParser()
    ap.add_argument("sheet", type=Path), ap.add_argument("role"), ap.add_argument("name"), ap.add_argument("--smoke", action="store_true")
    q = ap.parse_args()
    import chibi_stills
    try:
        out, wrong = cut(Image.open(q.sheet), q.name, chibi_stills.height_of(q.role) / 200, q.smoke, q.role)
    except SheetError as e:
        print(f"REFUSED: {e}")
        return 1
    print(q.role, *write(out, ROOT / q.role / "bare"), sep="\n  ")
    print("".join(f"  LIMIT: {w}\n" for w in wrong), end="")
    return 1 if wrong else 0


if __name__ == "__main__":
    sys.exit(main())
