#!/usr/bin/env python3
"""Draw the review board of one gate of concept sheets (WI-20261221-02 AC-FE-03; WI-20261223-02 AC-FE-30).

Usage:
  sheet_board.py [--theme christmas|newyear] --gate GATE --picks <work folder>/boards/<gate>-picks.json --out <png>
  sheet_board.py --self-test

GATE is pilot, 1..8 or R for Christmas and 1, 2, 3 or R for New Year. A New Year board also names each role's
family and extra, and sheet gate 1's board ends with the list of mounted roles (A-709).

The picks file is a JSON object with one entry for every role of the gate:

  {
    "V001": {"pick": "p1-t2", "others": {"p1-t1": "back view missing", "p1-t3": "kept, weaker face"}},
    "N172": {"pick": null, "others": {"p1-t1": "garbled title", "p2-t1": "no palette panel"}}
  }

pick    the take folder shown on the board, or null when no take is left ("proposed missing")
others  every other take folder of the role, with why it was dropped or not chosen; the pick and the others
        must name exactly the role's take folders on disk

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

GAP, PANEL, FOOTER = 24, 1120, 640
BACK, INK = (236, 236, 232), (24, 24, 24)
ARIAL = "/System/Library/Fonts/Supplemental/Arial.ttf"  # shortcut: macOS only; Pillow's own font has no en dash
FONT, BIG = ImageFont.truetype(ARIAL, 24), ImageFont.truetype(ARIAL, 72)


def row_text(rid: str, row: dict) -> list[str]:
    role = sp.load_role(rid)
    lines = [f"{rid} {role['name_en']}", f"take {row['pick']}" if row["pick"] else "proposed missing"]
    lines += [f"other take {n}: {why}" for n, why in row["others"].items()]
    if ch.THEME == "newyear":
        lines += [f"family: {role['family']}", f"extra: {role['extra']}"]
    return [*lines, "", role["concept_en"]]


def mounts_text() -> str:
    rows = [r for r in sp.outfit_rows().values() if r["kind"] == "mount"]
    return "\n".join([f"Mounted roles ({len(rows)} of at most 15, A-709):",
                      *(f"{r['id']} {r['name']}: {r['extra']}" for r in rows)])


def label_list(rid: str, row: dict) -> list[str]:
    if not row["pick"]:
        return sp.labels(sp.load_role(rid))
    folder = ch.WORK / rid / f"{ch.RETRY.sub('', row['pick'])}-in"
    return (folder / "labels.txt").read_text(encoding="utf-8").splitlines()


def board(gate: str, picks: dict, out: Path) -> None:
    ids = ch.members(gate, ch.load_gates(ch.SHEETS))
    if set(ids) != set(picks):
        raise ValueError(f"the picks file and gate {gate} differ on {', '.join(sorted(set(ids) ^ set(picks)))}")
    for rid in ids:
        home, row = ch.WORK / rid, picks[rid]
        disk = {p.name for p in home.iterdir() if p.is_dir() and ch.TAKE.fullmatch(p.name)} if home.is_dir() else set()
        named = {n for n in (row["pick"], *row["others"]) if n}
        if disk != named:
            raise ValueError(f"{rid}: the picks file names {sorted(named)}, the take folders are {sorted(disk)}")
    footer = FOOTER if ch.THEME == "newyear" and gate == ch.GATES[0] else 0
    w, h = ch.SIZE
    im = Image.new("RGB", (w + PANEL + 3 * GAP, len(ids) * (h + GAP) + GAP + footer), BACK)
    draw = ImageDraw.Draw(im)
    for i, rid in enumerate(ids):
        y, x, row = GAP + i * (h + GAP), 2 * GAP + w, picks[rid]
        if row["pick"]:
            take = ch.WORK / rid / row["pick"] / "generated.png"
            if not take.is_file():
                raise ValueError(f"{rid} has no {take}")
            with Image.open(take) as raw:
                if raw.size != ch.SIZE:
                    raise ValueError(f"{rid} take {row['pick']} is {raw.width} x {raw.height}, not 1536 x 1024")
                im.paste(raw.convert("RGB"), (GAP, y))
        else:
            draw.text((GAP + w // 2, y + h // 2), "proposed missing", INK, BIG, anchor="mm")
        idle = Image.open(io.BytesIO(sp.references(rid)["ref-idle.png"]))
        im.paste(idle, (x, y), idle)
        draw.multiline_text((x + 512 + GAP, y), "Labels to check:\n" + "\n".join(label_list(rid, row)), INK, FONT, spacing=8)
        lines = [part for line in row_text(rid, row) for part in textwrap.wrap(line, 80) or [""]]
        draw.multiline_text((x, y + 512 + GAP), "\n".join(lines), INK, FONT, spacing=8)
    if footer:
        draw.multiline_text((GAP, im.height - footer), mounts_text(), INK, FONT, spacing=8)
    out.parent.mkdir(parents=True, exist_ok=True)
    im.save(out)


def self_test() -> int:
    saved = ch.WORK, ch.SHEETS, ch.PILOT, ch.SHEETS_ROOT, ch.WORK_ROOT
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
            for d in ("V001/p1-t2-r1", "V001/p1-t2-in", "V001/p1-t1", "N172/p1-t1"):
                (ch.WORK / d).mkdir(parents=True)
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
            # RV-fe-1-05: the label column and the text block of row 1 are drawn
            run(picks)
            im = Image.open(out).convert("RGB")
            labels_box = im.crop((x + 512 + GAP, y, x + PANEL, y + 512))
            text_box = im.crop((x, y + 512 + GAP, x + PANEL, y + 1024))
            expect("(05) row 1's label column is drawn", len(labels_box.getcolors(1 << 24)) > 1)
            expect("(05) row 1's text block is drawn", len(text_box.getcolors(1 << 24)) > 1)
            # RV-fe-1-11: a wrong-size take and a take folder the picks file leaves out
            (ch.WORK / "V001/p1-t3").mkdir()
            code, err = run(picks)
            expect("(11) a take folder the picks file omits exits 1", code == 1 and "p1-t3" in err)
            (ch.WORK / "V001/p1-t3").rmdir()
            Image.new("RGB", (1024, 1024)).save(ch.WORK / "V001/p1-t2-r1/generated.png")
            code, err = run(picks)
            expect("(11) a take of another size exits 1", code == 1 and "1024 x 1024" in err)
            Image.new("RGB", ch.SIZE, (10, 200, 30)).save(ch.WORK / "V001/p1-t2-r1/generated.png")

            # --theme newyear: sheet gate 1 with the family, extra and the mounts list (A-709)
            ch.SHEETS_ROOT, ch.WORK_ROOT = t / "ny-repo", t / "ny-main"
            ch.set_theme("newyear")
            ch.SHEETS.mkdir(parents=True)
            (ch.SHEETS / "gates.json").write_text('{"gates": []}')
            (ch.WORK / "V001/p1-t1-in").mkdir(parents=True)
            (ch.WORK / "V001/p1-t1").mkdir()
            Image.new("RGB", ch.SIZE, (200, 30, 40)).save(ch.WORK / "V001/p1-t1/generated.png")
            (ch.WORK / "V001/p1-t1-in/labels.txt").write_text("\n".join(sp.labels(sp.load_role("V001"))) + "\n")
            ny = {r: {"pick": None, "others": {}} for r in ch.PILOT}
            ny["V001"] = {"pick": "p1-t1", "others": {}}
            pf.write_text(json.dumps(ny))
            err = io.StringIO()
            with contextlib.redirect_stderr(err), contextlib.redirect_stdout(io.StringIO()):
                code = main(["--theme", "newyear", "--gate", "1", "--picks", str(pf), "--out", str(out)])
            rows = sp.outfit_rows()
            text = "\n".join(row_text("V001", ny["V001"]))
            expect(f"(ny) gate 1 board exits 0 {err.getvalue().strip()}", code == 0)
            expect("(ny) row text names family and extra", "Eastern festival" in text and rows["V001"]["extra"] in text)
            mounts = mounts_text()
            expect("(ny) the mounts list fits the footer", len(mounts.splitlines()) * (24 + 8) + GAP <= FOOTER)
            expect("(ny) the mounts list names every mounted role", all(i in mounts for i, r in rows.items() if r["kind"] == "mount")
                   and not any(i in mounts for i, r in rows.items() if r["kind"] != "mount"))
            im = Image.open(out).convert("RGB")
            expect("(ny) the board has four rows and the mounts list below them",
                   im.height == 4 * (ch.SIZE[1] + GAP) + GAP + FOOTER
                   and len(im.crop((GAP, im.height - FOOTER, im.width, im.height)).getcolors(1 << 24)) > 1)
        finally:
            ch.WORK, ch.SHEETS, ch.PILOT, ch.SHEETS_ROOT, ch.WORK_ROOT = saved
            ch.set_theme("christmas")
            ch.WORK, ch.SHEETS, ch.PILOT = saved[:3]
    print("self-test", "PASS" if ok else "FAIL")
    return 0 if ok else 1


def main(argv=None) -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--gate", choices=ch.ALL_GATES)
    ap.add_argument("--theme", choices=tuple(sp.THEMES))
    ap.add_argument("--picks", type=Path)
    ap.add_argument("--out", type=Path)
    ap.add_argument("--self-test", action="store_true")
    a = ap.parse_args(argv)
    if a.self_test:
        return self_test()
    if not (a.gate and a.picks and a.out):
        ap.print_usage(sys.stderr)
        return 2
    if a.theme:
        ch.set_theme(a.theme)
    if a.gate not in ch.GATES:
        print(f"error: {ch.THEME} gates are {', '.join(ch.GATES)}", file=sys.stderr)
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
