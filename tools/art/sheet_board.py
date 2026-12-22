#!/usr/bin/env python3
"""Draw the review board of one gate of Christmas concept sheets (WI-20261221-02 AC-FE-03).

Usage:
  sheet_board.py --gate pilot|1..8|R --picks art/work/concept-sheets/boards/<gate>-picks.json --out <png>
  sheet_board.py --self-test

The picks file is a JSON object with one entry for every role of the gate:

  {
    "V001": {"pick": "p1-t2", "others": {"p1-t1": "back view missing", "p1-t3": "kept, weaker face"}},
    "N172": {"pick": null, "others": {"p1-t1": "garbled title", "p2-t1": "no palette panel"}}
  }

pick    the take folder shown on the board, or null when no take is left ("proposed missing")
others  every other take folder of the role, with why it was dropped or not chosen

Keep the file at the path above: check_sheets.py --approve reads it there and takes only the pick.
"""
from __future__ import annotations

import argparse
import contextlib
import io
import json
import sys
import tempfile
import textwrap
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

sys.path.insert(0, str(Path(__file__).parent))
import check_sheets as ch  # noqa: E402
import sheet_prompt as sp  # noqa: E402

GAP, PANEL = 24, 1120
BACK, INK = (236, 236, 232), (24, 24, 24)
ARIAL = "/System/Library/Fonts/Supplemental/Arial.ttf"  # shortcut: macOS only; Pillow's own font has no en dash
FONT, BIG = ImageFont.truetype(ARIAL, 24), ImageFont.truetype(ARIAL, 72)


def row_text(rid: str, row: dict) -> list[str]:
    role = sp.load_role(rid)
    lines = [f"{rid} {role['name_en']}", f"take {row['pick']}" if row["pick"] else "proposed missing"]
    lines += [f"other take {n}: {why}" for n, why in row["others"].items()]
    return [*lines, "", role["concept_en"]]


def label_list(rid: str, row: dict) -> list[str]:
    if not row["pick"]:
        return sp.labels(sp.load_role(rid))
    folder = ch.WORK / rid / f"{ch.RETRY.sub('', row['pick'])}-in"
    return (folder / "labels.txt").read_text(encoding="utf-8").splitlines()


def board(gate: str, picks: dict, out: Path) -> None:
    ids = ch.members(gate, ch.load_gates(ch.SHEETS))
    if set(ids) != set(picks):
        raise ValueError(f"the picks file and gate {gate} differ on {', '.join(sorted(set(ids) ^ set(picks)))}")
    w, h = ch.SIZE
    im = Image.new("RGB", (w + PANEL + 3 * GAP, len(ids) * (h + GAP) + GAP), BACK)
    draw = ImageDraw.Draw(im)
    for i, rid in enumerate(ids):
        y, x, row = GAP + i * (h + GAP), 2 * GAP + w, picks[rid]
        if row["pick"]:
            take = ch.WORK / rid / row["pick"] / "generated.png"
            if not take.is_file():
                raise ValueError(f"{rid} has no {take}")
            im.paste(Image.open(take).convert("RGB").resize(ch.SIZE), (GAP, y))
        else:
            draw.text((GAP + w // 2, y + h // 2), "proposed missing", INK, BIG, anchor="mm")
        idle = Image.open(io.BytesIO(sp.references(rid)["ref-idle.png"]))
        im.paste(idle, (x, y), idle)
        draw.multiline_text((x + 512 + GAP, y), "Labels to check:\n" + "\n".join(label_list(rid, row)), INK, FONT, spacing=8)
        lines = [part for line in row_text(rid, row) for part in textwrap.wrap(line, 80) or [""]]
        draw.multiline_text((x, y + 512 + GAP), "\n".join(lines), INK, FONT, spacing=8)
    out.parent.mkdir(parents=True, exist_ok=True)
    im.save(out)


def self_test() -> int:
    saved = ch.WORK, ch.SHEETS, ch.PILOT
    ok = True

    def expect(name, cond):
        nonlocal ok
        print(f"{'ok  ' if cond else 'FAIL'} {name}")
        ok &= bool(cond)

    with tempfile.TemporaryDirectory() as td:
        t = Path(td)
        ch.WORK, ch.SHEETS, ch.PILOT = t / "work", t / "sheets", ("V001", "N172")
        try:
            ch.SHEETS.mkdir()
            (ch.SHEETS / "gates.json").write_text('{"gates": []}')
            for d in ("p1-t2-r1", "p1-t2-in"):
                (ch.WORK / "V001" / d).mkdir(parents=True)
            Image.new("RGB", ch.SIZE, (10, 200, 30)).save(ch.WORK / "V001/p1-t2-r1/generated.png")
            (ch.WORK / "V001/p1-t2-in/labels.txt").write_text("LABEL ONE\nLABEL TWO\n")
            picks = {"V001": {"pick": "p1-t2-r1", "others": {"p1-t1": "back view missing"}},
                     "N172": {"pick": None, "others": {"p1-t1": "garbled title"}}}
            pf, out = t / "picks.json", t / "boards/b.png"

            def run(p):
                pf.write_text(json.dumps(p))
                err = io.StringIO()
                with contextlib.redirect_stderr(err), contextlib.redirect_stdout(io.StringIO()):
                    return main(["--gate", "pilot", "--picks", str(pf), "--out", str(out)]), err.getvalue()

            expect("board exits 0", run(picks)[0] == 0)
            im = Image.open(out).convert("RGB")
            expect("one row per role", im.size == (ch.SIZE[0] + PANEL + 3 * GAP, 2 * (ch.SIZE[1] + GAP) + GAP))
            expect("row 1 holds the whole take", im.crop((GAP, GAP, GAP + 1536, GAP + 1024)).getcolors() == [(1536 * 1024, (10, 200, 30))])
            x, y = GAP * 2 + ch.SIZE[0], GAP
            cell = sp.references("V001")["ref-idle.png"]
            want = Image.new("RGB", (512, 512), BACK)
            idle = Image.open(io.BytesIO(cell))
            want.paste(idle, (0, 0), idle)
            expect("row 1 holds the shipped idle frame at 4x", im.crop((x, y, x + 512, y + 512)).tobytes() == want.tobytes())
            expect("the font draws the title's en dash", bytes(FONT.getmask("–")) != bytes(FONT.getmask("\uffff")))
            expect("every label fits its column", all(
                FONT.getlength(s) <= PANEL - 512 - GAP for i in ch.cs.roster_ids() for s in sp.labels(sp.load_role(i))))
            text = "\n".join(row_text("V001", picks["V001"]))
            role = sp.load_role("V001")
            expect("row 1 text: concept, take, other takes with reasons", all(s in text for s in (
                role["concept_en"], "take p1-t2-r1", "p1-t1: back view missing")))
            expect("row 1 labels come from labels.txt", label_list("V001", picks["V001"]) == ["LABEL ONE", "LABEL TWO"])
            expect("row 2 reads 'proposed missing'", "proposed missing" in "\n".join(row_text("N172", picks["N172"])))
            blank = im.crop((GAP, 2 * GAP + 1024, GAP + 1536, 2 * GAP + 2048))
            expect("row 2 shows the words where the take would be", len(blank.getcolors(1 << 24)) > 1)
            code, err = run({**picks, "V001": {"pick": "p1-t3", "others": {}}})
            expect("a missing take folder exits 1", code == 1 and "V001" in err)
            code, err = run({"V001": picks["V001"]})
            expect("a role of the gate absent from the picks exits 1", code == 1 and "N172" in err)
        finally:
            ch.WORK, ch.SHEETS, ch.PILOT = saved
    print("self-test", "PASS" if ok else "FAIL")
    return 0 if ok else 1


def main(argv=None) -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--gate", choices=ch.GATES)
    ap.add_argument("--picks", type=Path)
    ap.add_argument("--out", type=Path)
    ap.add_argument("--self-test", action="store_true")
    a = ap.parse_args(argv)
    if a.self_test:
        return self_test()
    if not (a.gate and a.picks and a.out):
        ap.print_usage(sys.stderr)
        return 2
    try:
        board(a.gate, json.loads(a.picks.read_text(encoding="utf-8")), a.out)
    except (sp.Refused, OSError, ValueError, KeyError) as e:
        print(f"error: {e}", file=sys.stderr)
        return 1
    print(a.out)
    return 0


if __name__ == "__main__":
    sys.exit(main())
