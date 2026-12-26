#!/usr/bin/env python3
"""Items in the empty fists, in every move and direction (WI-20261226-01 T-FE-03).

Usage: hands.py ROLE OUTFIT [right=ITEM] [left=ITEM]     art/pilot/<role>/bare/ -> art/pilot/<role>/<outfit>/
       hands.py --self-test

The items are those of sheet_cut/equip/items.py. The fists are where the doll's are; art/pilot/<role>/hands.json moves one
where the painting differs: {"run3-E": {"right": [4, -2]}} in px of the 384 px cell.
"""
import json
import math
import sys
from concurrent.futures import ProcessPoolExecutor
from functools import lru_cache
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw

HERE = Path(__file__).parent
sys.path[:0] = [str(HERE), str(HERE.parent / "sheet_cut"), str(HERE.parent / "sheet_cut/equip"), str(HERE.parent)]
from cut_moves import CELL, K, MIRROR, ROOT, mirrored, poses, strip  # noqa: E402
from items import ITEMS  # noqa: E402
from sheet import key_out, premultiplied  # noqa: E402

SHEETS = HERE.parents[2] / "docs/discovery/werewolf-chase/wi-20261225-03/reference/sheets"
FIST = 15     # px round the fist that stay in front of the item
TALL = 252    # a grown figure in the cell, px
LEAN = {"stand": 8, "idle": 8, "walk": 12, "run": 28, "cast": 14}  # degrees a held item leans, forward in E and NE, else outward


@lru_cache
def cutout(item: str, k: float) -> tuple[Image.Image, list[tuple[float, float]]]:
    """The painted item alone, k times its size, colours premultiplied, and where its grip and its upper point are."""
    it = ITEMS[item]
    rgba = key_out(np.asarray(Image.open(SHEETS / it["from"]).convert("RGB")).astype(np.float32), it.get("smoke", True))[0]
    m = Image.new("L", rgba.shape[1::-1])
    ImageDraw.Draw(m).polygon([tuple(q) for q in it["shape"]], fill=255)
    rgba[..., 3] *= np.asarray(m) / 255
    xs, ys = zip(*it["shape"])
    x0, y0 = max(0, int(min(xs)) - 2), max(0, int(min(ys)) - 2)
    pic = premultiplied(rgba[y0:int(max(ys)) + 3, x0:int(max(xs)) + 3])
    small = pic.resize((max(1, round(pic.width * k)), max(1, round(pic.height * k))), Image.Resampling.LANCZOS)
    return small, [((it[n][0] - x0) * k, (it[n][1] - y0) * k) for n in ("grip", "up")]


def hold(cell: Image.Image, item: str, at: tuple[float, float], lean: float, flip: bool, front: bool, size: float) -> Image.Image:
    it = ITEMS[item]
    big = 4 if TALL / it["tall"] * size < .5 else 2
    small, ((gx, gy), (ux, uy)) = cutout(item, TALL / it["tall"] * size * big)
    f = -1 if flip else 1
    turn = (0 if it.get("hang") else math.radians(lean)) - math.atan2(f * (ux - gx), gy - uy)
    c, s = math.cos(turn), math.sin(turn)
    X, Y = at[0] * big, at[1] * big
    layer = small.transform((CELL * big, CELL * big), Image.Transform.AFFINE,
                            (f * c, f * s, gx - f * (c * X + s * Y), -s, c, gy - (c * Y - s * X)), Image.Resampling.BICUBIC).resize((CELL, CELL), Image.Resampling.BOX)
    body, over = np.asarray(premultiplied(np.asarray(cell.convert("RGBA")))).astype(float), np.asarray(layer).astype(float)
    if front:  # the item lies over the body, the fingers over the item
        yy, xx = np.mgrid[:CELL, :CELL]
        over = np.where((np.hypot(xx - at[0], yy - at[1]) < FIST * size)[..., None], over * (1 - body[..., 3:] / 255), over)
        out = over + body * (1 - over[..., 3:] / 255)
    else:
        out = body + over * (1 - body[..., 3:] / 255)
    return Image.fromarray(out.round().clip(0, 255).astype(np.uint8), "RGBa").convert("RGBA")


def equip(cells: list[Image.Image], move: str, d: str, items: dict[str, str], size: float, moved: dict) -> list[Image.Image]:
    known, out = poses(), []
    for i, cell in enumerate(cells, 1):
        name = f"{move}{i}-{d.upper()}"
        p = known[name]
        gx, gy = (v * K for v in p["ground"])
        for hand, item in sorted(items.items(), key=lambda h: p["front"][h[0]]):  # the far hand first
            dx, dy = moved.get(name, {}).get(hand, (0, 0))
            x, y = gx + (p[hand][0] * K - gx) * size + dx, gy + (p[hand][1] * K - gy) * size + dy
            ahead = {"e": 1, "ne": 1, "w": -1, "nw": -1}.get(d) if move in ("walk", "run") else None  # SE: outward, clear of the face
            side = ahead or (1 if x >= gx else -1)
            cell = hold(cell, item, (x, y), side * LEAN[move], side > 0, p["front"][hand], size)
        out.append(cell)
    return out


def cells_of(f: Path) -> list[Image.Image]:
    s = Image.open(f).convert("RGBA")
    return [s.crop((i * CELL, 0, i * CELL + CELL, CELL)) for i in range(s.width // CELL)]


def dress(folder: Path, out: Path, items: dict[str, str], size: float = 1) -> int:
    moved = json.loads(f.read_text()) if (f := folder.parent / "hands.json").exists() else {}
    out.mkdir(parents=True, exist_ok=True)
    with ProcessPoolExecutor(4) as pool:
        return sum(pool.map(one, [(f, out, items, size, moved) for f in sorted(folder.glob("*.webp"))]))


def one(job: tuple) -> int:
    f, out, items, size, moved = job
    move, d = f.stem.rsplit("-", 1)
    if move != "stand" and d in MIRROR.values():
        return 0  # made from its painted side, so the item is mirrored with the figure
    got = equip(cells_of(f), move, d, items, size, moved)
    done = {f.stem: got} | ({f"{move}-{MIRROR[d]}": mirrored(got)} if move != "stand" and d in MIRROR else {})
    for name, c in done.items():
        strip(c).save(out / f"{name}.webp", quality=92, method=4)
    return len(done)


def self_test() -> int:
    grey = np.zeros((CELL, CELL, 4), np.uint8)
    grey[120:330, 150:240] = (120, 120, 120, 255)
    body, seen = Image.fromarray(grey), {}
    for item in ITEMS:
        a = np.asarray(hold(body, item, (240, 230), 10, True, True, 1)).astype(int)
        seen[item] = np.abs(a - grey).max(-1) > 0
        assert seen[item].sum() > 200, f"{item} is not there"
        assert not seen[item][200:, :110].any(), f"{item} changes the figure far from the hand"
        assert np.abs(a[226:234, 232:238] - 120)[..., :3].max() <= 1, f"{item} covers the fingers"
    a, b = (np.asarray(hold(body, i, (240, 230), 10, True, True, 1)).astype(int) for i in ("moon_staff", "lantern"))
    other = np.abs(a - b).max(-1) > 0
    assert not (other & ~(seen["moon_staff"] | seen["lantern"])).any(), "a swap changes only the items' own area"
    behind = np.asarray(hold(body, "moon_staff", (200, 230), 0, False, False, 1)).astype(int)
    assert np.abs(behind[120:330, 150:240] - grey[120:330, 150:240]).max() <= 1, "an item behind the body does not cover it"
    up = [np.nonzero(np.asarray(hold(Image.new("RGBA", (CELL, CELL)), "moon_staff", (190, 200), l, l > 0, True, 1))[:130, :, 3] > 60)[1].mean() for l in (-28, 28)]
    assert up[0] < 170 and up[1] > 210, f"the staff leans the right way: {up}"
    print("self-test OK")
    return 0


def main() -> int:
    if sys.argv[1:] == ["--self-test"]:
        return self_test()
    if len(sys.argv) < 4:
        print(__doc__)
        return 2
    import chibi_stills
    role, outfit, *rest = sys.argv[1:]
    items = dict(r.split("=") for r in rest)
    if set(items) - {"right", "left"} or set(items.values()) - set(ITEMS):
        print(f"right= or left=, and one of: {', '.join(ITEMS)}")
        return 2
    print(role, outfit, dress(ROOT / role / "bare", ROOT / role / outfit, items, chibi_stills.height_of(role) / 200), "strips")
    return 0


if __name__ == "__main__":
    sys.exit(main())
