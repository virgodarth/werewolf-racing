#!/usr/bin/env python3
"""One sheet from Virgo -> the five files of a role, its gate notes, a contact sheet and a clip (WI-20261225-03).

Usage:
  cut_role.py SHEET --role W076 --kind wolf [--run RUNSHEET] [--height PX]
  cut_role.py --self-test

--kind: skirt, trousers, wolf (on two legs), four-legged, floating: gait.py's joint table.
--run: a second sheet with 8 painted running poses; they are used instead of the ones built from figure 7 (painted.py).
--height: the body's height in the 256 px cell. Without it the role keeps its height from the catalogue picture.
The files land in art/work/normal-look/roles/<role>/ (git-ignored) until Virgo approves them; the notes in
art/themes/normal/gate/<role>.json. A sheet that cannot be used is refused with the reason. Exit 0: every number of
AC-FE-13 is met. The points marked "open" in the notes need a person's eye: write "pass" or "fail" there.
"""
from __future__ import annotations

import argparse
import hashlib
import json
import sys
import tempfile
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw

sys.path[:0] = [str(Path(__file__).parent), str(Path(__file__).parents[1])]
import chibi_stills as stills  # noqa: E402
import files  # noqa: E402
import gait  # noqa: E402
import painted  # noqa: E402
from sheet import CELL, FEET, VIEWS, Figure, SheetError, read_sheet, to_cell  # noqa: E402

DRAFTS = stills.DRAFTS
ROAD = stills.ITEM_DOCS / "reference/race-background.webp"


def largest(im: np.ndarray, at: tuple[float, float]) -> float:
    """The scale at which the canvas, `at` on the ground's middle, still leaves 4 px free all round the cell."""
    ys, xs = np.nonzero(im[..., 3] > 8)
    side = max(at[0] - xs.min(), xs.max() + 1 - at[0], 1)
    return min((CELL / 2 - 4) / side, (FEET - 4) / max(at[1] - ys.min(), 1), (CELL - FEET - 2) / max(ys.max() + 1 - at[1], .1))


def cut(im: Image.Image, kind: str, height: float, run_sheet: Image.Image | None = None, role: str = "", folder: Path = Path()) -> tuple[dict[str, bytes], np.ndarray, list[str]]:
    figures, colour, notes = read_sheet(im, height, painted.settings(role).get("smoke", False))
    notes += painted.again(role, figures, folder)
    views, run, won = figures[:6], figures[6], figures[7]
    if painted.settings(role).get("SE") == "mirrored":  # drafts only, unless Virgo says yes (Brief Q-08)
        sw, w = views[1], views[1].im.shape[1]
        views[0] = Figure("SE", sw.im[:, ::-1].copy(), sw.height, (w - sw.foot[0], sw.foot[1]))
        notes.append("SE is SW mirrored: the sheet has no view that turns to the right")
    if painted.settings(role).get("victory") == "standing":  # its victory picture is to come
        won = views[0]
        notes.append("victory shows the standing view until a new picture comes")
    if run_sheet:
        poses, middle, close, info = painted.run_cycle(run_sheet, role, height)
    else:
        (poses, middle, info), close = gait.run_cycle(run.im, kind), 1
    want = height / float(np.median([f.height for f in views]))
    room = min([largest(f.im, f.foot) for f in views] + [largest(p, middle) / close for p in poses])
    k = min(want, room)
    if k < want * .98:
        notes.append(f"drawn {k / want:.0%} of its height, so its widest or highest view fits the cell")
    kv = min(k, largest(won.im, won.foot))
    if kv < k * .98:
        notes.append(f"the victory view is drawn {kv / k:.0%} as large as the others, so its raised item fits")
    notes += [f"run: {a} {b}" for a, b in info.items()]
    # painted views differ by a few percent in size: each is brought to the middle one, by 3% at most
    usual = float(np.median([f.height for f in views]))
    even = [float(np.clip(usual / f.height, .97, 1.03)) for f in views]
    cells = [to_cell(f.im, k * e, f.foot) for f, e in zip(views, even)]
    # the sheet paints victory once; the other five views are the standing ones (Brief §7)
    return files.pack(cells, [to_cell(p, k * close, middle) for p in poses], [to_cell(won.im, kv, won.foot), *cells[1:]]), colour, notes


def cut_role(sheet: Path, role: str, kind: str, height: float | None, run: Path | None = None) -> int:
    if role not in stills.roles():
        raise ValueError(f"{role} is no role id")
    raw = sheet.read_bytes()
    picture = Image.open(sheet)
    data, colour, notes = cut(picture, kind, height or stills.height_of(role), Image.open(run) if run else None, role, sheet.parent)
    about = {"file": sheet.name, "size": list(picture.size), "sha256": hashlib.sha256(raw).hexdigest(), "background": [round(float(v), 1) for v in colour]}
    if run:
        about["run"] = {"file": run.name, "sha256": hashlib.sha256(run.read_bytes()).hexdigest()}
    return report(role, kind, about, data, notes)


def report(role: str, kind: str, about: dict, data: dict[str, bytes], notes: list[str]) -> int:
    """The drafts, the gate notes, the board and the clip. What a person wrote in the notes stays while the files are the same."""
    m = files.measure(data, about["background"])
    bad, points, sha = files.faults(m, "run" in about), files.gate(m), stills.digest_of(data)
    path = stills.GATE_NOTES / f"{role}.json"
    if path.is_file() and (old := json.loads(path.read_text(encoding="utf-8")))["files_sha256"] == sha:
        points |= {n: p for n, p in old["gate"].items() if n in points}
    files.write_role(DRAFTS / role, data)
    review = stills.DOCS / "review" / role
    review.mkdir(parents=True, exist_ok=True)
    files.board([(role, stills.his_figure(role), data)], review / "board.png")
    files.clip([(role, data)], ROAD, review / "run.mp4")
    files.write_notes(path, {"role": role, "kind": kind, "sheet": about, "files_sha256": sha, "notes": notes, "measured": m, "faults": bad, "gate": points})
    print(f"{role}: {sum(map(len, data.values())):,} B in {DRAFTS / role}\n  look at {review / 'board.png'} and run.mp4")
    print("".join(f"  note: {n}\n" for n in notes) + "".join(f"  FAULT: {b}\n" for b in bad)
          + "".join(f"  {p['result']:4} {n} {p['asks']} {p['note']}\n" for n, p in points.items() if p["result"] != "pass"), end="")
    return 1 if bad or any(p["result"] == "fail" and n not in stills.KNOWN.get(role, {}) for n, p in points.items()) else 0


# --- self-test ------------------------------------------------------------------------------------------------------

def crude(view: str, legs: int, coat: str = "#7a4a38") -> Image.Image:
    """A made-up beast with a tail, a staff and a violet stone: rough, but with everything the cutter must tell apart."""
    im = Image.new("RGBA", (380, 440))
    q = ImageDraw.Draw(im)
    fur, dark, ink = "#7a4a38", "#54342c", "#17110f"

    def shape(pts: list[tuple[int, int]], fill: str) -> None:
        pts = [(190 + (-a if view in ("SW", "W", "NW") else a), 430 - b) for a, b in pts]
        q.polygon(pts, fill=fill)
        q.line([*pts, pts[0]], fill=ink, width=6, joint="curve")

    if legs == 4:
        shape([(-110, 190), (-165, 230), (-170, 290), (-150, 230), (-100, 160)], fur)
        if view == "RUN":
            shape([(-120, 150), (-140, 80), (-175, 40), (-165, 10), (-125, 20), (-95, 70), (-60, 140)], dark)
            shape([(50, 150), (90, 60), (115, 40), (150, 40), (155, 0), (90, 0), (60, 30), (10, 130)], fur)
        else:
            for x in (-110, -70, 40, 80):
                shape([(x - 20, 150), (x - 16, 0), (x + 24, 0), (x + 24, 22), (x + 16, 150)], fur if x in (-70, 80) else dark)
        shape([(-130, 120), (-135, 220), (-60, 250), (70, 250), (110, 200), (95, 125), (0, 105)], coat)
        shape([(40, 230), (30, 330), (70, 360), (120, 350), (170, 310), (165, 285), (110, 270), (100, 210)], fur)
        shape([(95, 325), (108, 325), (108, 310), (95, 310)], "#9a5cf0")
        return im
    shape([(-60, 150), (-135, 190), (-150, 240), (-140, 160), (-60, 110)], fur)
    if legs and view == "RUN":
        shape([(-45, 160), (-80, 100), (-125, 75), (-160, 70), (-165, 42), (-115, 40), (-75, 65), (-5, 130)], dark)
        shape([(-5, 160), (60, 110), (90, 45), (145, 32), (145, 0), (50, 0), (45, 50), (15, 90), (-45, 130)], fur)
    elif legs:
        shape([(-70, 160), (-80, 80), (-80, 0), (-15, 0), (-15, 25), (-40, 30), (-35, 140)], dark)
        shape([(-20, 160), (0, 80), (0, 0), (65, 0), (65, 25), (40, 30), (40, 140)], fur)
    else:
        shape([(-60, 170), (-80, 0), (-30, 25), (0, 0), (30, 25), (70, 0), (50, 170)], fur)
    shape([(-80, 130), (-90, 230), (-50, 290), (50, 290), (80, 230), (65, 130), (0, 105)], coat)
    shape([(-70, 270), (-80, 350), (-40, 405), (40, 405), (75, 350), (60, 270)], fur)
    if view not in ("NW", "NE"):
        shape([(60, 340), (125, 325), (125, 295), (55, 290)], "#b08a70")
        shape([(35, 350), (48, 350), (48, 335), (35, 335)], ink)
    up = 60 if view == "VICTORY" else 0
    shape([(118, 60 + up), (126, 60 + up), (126, 280 + up), (118, 280 + up)], "#6a4a2c")
    shape([(122, 270 + up), (106, 295 + up), (122, 325 + up), (138, 295 + up)], "#9a5cf0")
    shape([(40, 220), (118, 200), (118, 180), (40, 180)], fur)
    return im


def crude_sheet(size: tuple[int, int] = (1717, 1003), legs: int = 2, coat: str = "#7a4a38", back: tuple[int, int, int] = (250, 6, 246), skip: int = 0,
                together: bool = False, scale: float = 1, order: tuple[str, ...] = (*VIEWS, "RUN", "VICTORY")) -> Image.Image:
    y, x = np.mgrid[0:size[1], 0:size[0]]
    a = np.dstack([back[0] - 9 * x / size[0], back[1] + 8 * y / size[1], back[2] - 7 * y / size[1]])
    im = Image.fromarray((a + np.random.default_rng(3).normal(0, 2, a.shape)).clip(0, 255).astype(np.uint8)).convert("RGBA")
    for i, view in enumerate(order[:8 - skip]):
        f = crude(view, legs, coat)
        f = f.resize((round(f.width * scale), round(f.height * scale)), Image.Resampling.LANCZOS)
        place = (i % 4 + .5) * (.15 if together else .25)
        im.alpha_composite(f, (round(size[0] * place - f.width / 2), round(size[1] * (.485 if i < 4 else .975) - f.height)))
    return im.convert("RGB")


def self_test() -> int:
    def refused(im: Image.Image, why: str, kind: str = "wolf") -> None:
        try:
            cut(im, kind, 210)
        except SheetError as e:
            assert why in str(e), f"{e} instead of {why}"
        else:
            raise AssertionError(f"not refused: {why}")
    refused(crude_sheet(back=(60, 180, 70)), "not flat magenta")
    refused(crude_sheet(skip=1), "7 figures on the sheet, not 8")
    refused(crude_sheet(together=True), "touch each other")
    refused(crude_sheet(size=(900, 520), scale=.45), "px tall")
    refused(crude_sheet(order=(*VIEWS, "E", "VICTORY")), "is not running")

    for kind, legs in (("wolf", 2), ("trousers", 2), ("skirt", 2), ("four-legged", 4), ("floating", 0)):
        data, colour, _ = cut(crude_sheet(legs=legs, coat="#3f6a3a" if kind == "skirt" else "#7a4a38"), kind, 210)
        m = files.measure(data, list(colour))
        assert files.faults(m) == [], (kind, files.faults(m))
        bent = {**m, "run_height_spread": .09}
        assert files.faults(bent) and not files.faults(bent, painted=True)
        assert m["facing"]["SE/SW"] > 0 and m["facing"]["E/W"] > 0, (kind, m["facing"])
        for name in files.FILES:
            for f in files.frames(data[name], name):
                a = f[..., 3]
                assert max(a[0].max(), a[-1].max(), a[:, 0].max(), a[:, -1].max()) < 24, (kind, name, "touches its cell's edge")
                soft = f[(a > 10) & (a < 245)].astype(int)
                assert (np.minimum(soft[:, 0], soft[:, 2]) - soft[:, 1] > 150).sum() == 0, (kind, name, "magenta fringe")
        assert kind == "four-legged" or any(((f[..., 2] > 200) & (f[..., 0] < 200) & (f[..., 3] > 250)).sum() > 30 for f in files.frames(data["turn"], "turn")), "the violet stone stays"
    wrong = crude_sheet(order=("SE", "SE", "W", "NW", "NE", "E", "RUN", "VICTORY"))
    data, colour, _ = cut(wrong, "wolf", 210)
    assert files.gate(files.measure(data, list(colour)))["4.1"]["result"] == "fail", "SW drawn like SE is seen"
    with tempfile.TemporaryDirectory() as tmp:
        files.board([("W076", crude("SE", 2), data)], Path(tmp, "board.png"))
        files.write_role(Path(tmp, "W076"), data)
        assert files.read_role(Path(tmp, "W076")) == data
    print("self-test OK")
    return 0


def main(argv=None) -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("sheet", nargs="?", type=Path)
    ap.add_argument("--role")
    ap.add_argument("--kind", choices=list(gait.KINDS))
    ap.add_argument("--height", type=float)
    ap.add_argument("--run", type=Path)
    ap.add_argument("--self-test", action="store_true")
    a = ap.parse_args(argv)
    if a.self_test:
        return self_test()
    if not (a.sheet and a.role and a.kind):
        ap.error("give a sheet, --role and --kind")
    try:
        return cut_role(a.sheet, a.role, a.kind, a.height, a.run)
    except SheetError as e:
        print(f"SHEET REFUSED, {a.role}: {e}.", file=sys.stderr)
    except (ValueError, OSError, RuntimeError) as e:
        print(f"error: {e}", file=sys.stderr)
    return 1


if __name__ == "__main__":
    sys.exit(main())
