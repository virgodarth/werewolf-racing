#!/usr/bin/env python3
"""Gate checks for theme sets (WI-20261222-01 AC-FE-20 d, FR-180, FR-181, NFR-77).

Usage:
  theme_gates.py --check <theme dir> <gates.md> [--handoff <handoff.md>]
                                                     folders = index.json ids = gate-row ids; quotes in handoff.md; byte caps
  theme_gates.py --check-sheets <dir>                every outfit role's sheet_sha256 equals its concept sheet's sha256
  theme_gates.py --check-hats <dir>                  every hat role's rig: one santa-hat group, inside head; rig scale 0.90 to 1.00
  theme_gates.py --expect outfits|hats <dir>... [--gates <gates.md>]
                                                     the dirs together hold a set for every role of the list, except dropped
  theme_gates.py --self-test

Outfit roles are the 75 of WI-20261221-02's closing report ("The 75 approved roles"); hat roles are its 120
("The 120 roles not made"). gates.md holds one Markdown table row per gate:
| Gate | Date | Approved ids | Dropped ids | Virgo's words |, ids comma-separated, words quoted verbatim from handoff.md.
Exit 0 pass, 1 fail (one line per failure), 2 usage error.
"""
from __future__ import annotations

import argparse
import hashlib
import json
import re
import sys
import tempfile
import xml.etree.ElementTree as ET
from pathlib import Path

REPO = Path(__file__).resolve().parents[2]
CLOSING = REPO / "docs/delivery/WI-20261221-02/batches/closing-report.md"
SHEETS = REPO / "art/concept-sheets"
HANDOFF = REPO / "docs/discovery/werewolf-chase/handoff.md"
GATES = REPO / "art/themes/christmas/gates.md"
SVG = "{http://www.w3.org/2000/svg}"
FOLDER_CAP = 7_100_000   # NFR-77, raised by Virgo 2026-12-23 (SB-WI-20261222-01-v2)
ROLE_WEBP_CAP = 15_000   # NFR-77, the four WebP strips of one role
ANIMS = ("idle", "run", "victory", "defeat")
ID = re.compile(r"\b[VWIN]\d{3}\b")


def sha(p: Path) -> str:
    return hashlib.sha256(p.read_bytes()).hexdigest()


def role_lists(closing: Path = CLOSING) -> dict[str, list[str]]:
    text = closing.read_text(encoding="utf-8")
    a, b = text.index("## The 75 approved roles"), text.index("## The 120 roles not made")
    end = text.index("\n## ", b + 1) if "\n## " in text[b + 1:] else len(text)
    # the 120 section's closing paragraph re-names three of them; keep each id once, in order
    hats = list(dict.fromkeys(ID.findall(text[b:end])))
    return {"outfits": list(dict.fromkeys(ID.findall(text[a:b]))), "hats": hats}


def folders(d: Path) -> list[Path]:
    return sorted(p for p in d.iterdir() if p.is_dir() and not p.name.startswith(".")) if d.is_dir() else []


def gate_rows(gates: Path) -> list[dict]:
    rows = []
    for line in gates.read_text(encoding="utf-8").splitlines():
        cells = [c.strip() for c in line.strip().strip("|").split("|")]
        if not line.lstrip().startswith("|") or len(cells) != 5 or cells[0] in ("Gate", "") or set(cells[0]) <= set("-: "):
            continue
        rows.append({"gate": cells[0], "date": cells[1], "ids": ID.findall(cells[2]), "dropped": ID.findall(cells[3]),
                     "quote": cells[4].strip().strip('"').strip("“”")})
    return rows


def check(theme: Path, gates: Path, handoff: Path = HANDOFF) -> list[str]:
    errs = []
    present = {p.name for p in folders(theme)}
    idx = theme / "index.json"
    try:
        listed = json.loads(idx.read_text(encoding="utf-8"))
        if not isinstance(listed, list) or not all(isinstance(x, str) for x in listed):
            raise ValueError("not a list of ids")
    except (OSError, ValueError) as e:
        errs.append(f"index.json unreadable: {e}")
        listed = []
    rows = gate_rows(gates)
    gated = {i for r in rows for i in r["ids"]}
    for name, s in (("index.json", set(listed)), ("gates.md", gated)):
        for i in sorted(present - s):
            errs.append(f"{i} folder not listed in {name}")
        for i in sorted(s - present):
            errs.append(f"{i} listed in {name} but no folder")
    text = handoff.read_text(encoding="utf-8") if handoff.is_file() else ""
    for r in rows:
        if not r["quote"] or r["quote"] not in text:
            errs.append(f"gate {r['gate']} quote not found in {handoff.name}: {r['quote']!r}")
    total = sum(f.stat().st_size for f in theme.rglob("*") if f.is_file())
    if total > FOLDER_CAP:
        errs.append(f"folder {total} bytes over {FOLDER_CAP}")
    for p in folders(theme):
        w = sum((p / f"{a}.webp").stat().st_size for a in ANIMS if (p / f"{a}.webp").is_file())
        if w > ROLE_WEBP_CAP:
            errs.append(f"{p.name} webp strips {w} bytes over {ROLE_WEBP_CAP}")
    return errs


def provenance(p: Path) -> dict:
    try:
        return json.loads((p / "provenance.json").read_text(encoding="utf-8"))
    except (OSError, ValueError):
        return {}


def check_sheets(d: Path, outfits: list[str], sheets: Path = SHEETS) -> list[str]:
    errs = []
    for p in folders(d):
        if p.name not in outfits:
            continue
        want = sheets / p.name / "sheet.webp"
        got = provenance(p).get("sheet_sha256")
        if not want.is_file():
            errs.append(f"{p.name} no concept sheet at {want}")
        elif got != sha(want):
            errs.append(f"{p.name} sheet_sha256 {got} differs from the sheet's {sha(want)}")
    return errs


def hat_report(rig: Path) -> tuple[int, int, float | None]:
    """(hat groups in the rig, hat groups inside the head bone, rig scale)."""
    svg = ET.parse(rig).getroot()
    hats = [g for g in svg.iter(f"{SVG}g") if g.get("id") == "santa-hat"]
    heads = [g for g in svg.iter(f"{SVG}g") if g.get("id") == "head" and g.get("data-pivot") is not None]
    in_head = sum(1 for h in heads for g in h.iter(f"{SVG}g") if g.get("id") == "santa-hat")
    try:
        scale = float(svg.get("data-rig-scale"))
    except (TypeError, ValueError):
        scale = None
    return len(hats), in_head, scale


def check_hats(d: Path, hats: list[str]) -> list[str]:
    errs = []
    for p in folders(d):
        if p.name not in hats:
            continue
        rig = p / f"{p.name}.rig.svg"
        if not rig.is_file():
            errs.append(f"{p.name} rig missing")
            continue
        n, inside, scale = hat_report(rig)
        if n != 1 or inside != 1:
            errs.append(f"{p.name} has {n} santa-hat groups, {inside} inside head; want exactly 1, inside head")
        if scale is None or not 0.90 <= scale <= 1.00:
            errs.append(f"{p.name} rig scale {scale} outside 0.90 to 1.00")
    return errs


def expect(kind: str, dirs: list[Path], lists: dict[str, list[str]], gates: Path = GATES) -> list[str]:
    dropped = {i for r in gate_rows(gates) for i in r["dropped"]} if gates.is_file() else set()
    have = {p.name for d in dirs for p in folders(d)}
    if not have & set(lists[kind]):
        return [f"no {kind} set in {', '.join(map(str, dirs))}"]
    return [f"{i} no {kind} set and not dropped in gates.md" for i in lists[kind] if i not in have and i not in dropped]


def self_test() -> int:
    ok = True

    def t(name, cond):
        nonlocal ok
        print(f"{'ok  ' if cond else 'FAIL'} {name}")
        ok &= bool(cond)

    lists = role_lists()
    t("closing report gives 75 outfit and 120 hat roles, disjoint, 195 in all",
      len(lists["outfits"]) == 75 and len(lists["hats"]) == 120 and not set(lists["outfits"]) & set(lists["hats"]))
    t("the 75 are the roles with a concept sheet",
      set(lists["outfits"]) == {p.name for p in SHEETS.iterdir() if (p / "sheet.webp").is_file()})
    hat_rig_svg = ('<svg xmlns="http://www.w3.org/2000/svg" data-rig-scale="{s}"><g id="root" data-pivot="0 0">'
                   '<g id="head" data-pivot="0 0">{h}</g>{o}</g></svg>')
    hat = '<g id="santa-hat"><rect/></g>'
    with tempfile.TemporaryDirectory() as td:
        r = Path(td)
        handoff = r / "handoff.md"
        handoff.write_text('Virgo, 2026-12-23: "Approve all eight"\n')
        theme = r / "christmas"
        for rid in ("V001", "V046"):
            (theme / rid).mkdir(parents=True)
            for a in ANIMS:
                (theme / rid / f"{a}.webp").write_bytes(b"x" * 100)
        (theme / "index.json").write_text('["V001", "V046"]')
        g = r / "gates.md"
        head = "| Gate | Date | Approved ids | Dropped ids | Virgo's words |\n|---|---|---|---|---|\n"
        g.write_text(head + '| 1 | 2026-12-23 | V001, V046 | - | "Approve all eight" |\n')
        t("--check passes when folders, index.json and gate rows agree", check(theme, g, handoff) == [])
        g2 = r / "gates2.md"
        g2.write_text(head + '| 1 | 2026-12-23 | V001, V046 | - | "Approve them all" |\n')
        t("--check fails a gate row whose quote is not in handoff.md",
          any("quote not found" in e for e in check(theme, g2, handoff)))
        (theme / "index.json").write_text('["V001"]')
        t("--check fails a folder not in index.json", any("V046 folder not listed in index.json" in e for e in check(theme, g, handoff)))
        (theme / "index.json").write_text('["V001", "V046"]')
        (theme / "W076").mkdir()
        t("--check fails a folder with no gate row", any("W076 folder not listed in gates.md" in e for e in check(theme, g, handoff)))
        (theme / "W076").rmdir()
        (theme / "V046" / "run.webp").write_bytes(b"x" * 15_000)
        t("--check fails a role over 15,000 B of WebP", any("V046 webp strips" in e for e in check(theme, g, handoff)))
        (theme / "V046" / "run.webp").write_bytes(b"x" * 100)
        (theme / "big.bin").write_bytes(b"\0" * (FOLDER_CAP + 1))
        t("--check fails a folder over 7,100,000 B", any("over 7100000" in e for e in check(theme, g, handoff)))
        (theme / "big.bin").unlink()
        # sheets
        sheets = r / "sheets"
        (sheets / "V001").mkdir(parents=True)
        (sheets / "V001" / "sheet.webp").write_bytes(b"sheet")
        (theme / "V001" / "provenance.json").write_text(json.dumps({"sheet_sha256": sha(sheets / "V001" / "sheet.webp")}))
        t("--check-sheets passes a matching sheet_sha256", check_sheets(theme, ["V001"], sheets) == [])
        (theme / "V001" / "provenance.json").write_text(json.dumps({"sheet_sha256": "0" * 64}))
        t("--check-sheets fails a wrong sheet_sha256", len(check_sheets(theme, ["V001"], sheets)) == 1)
        # hats
        rig = theme / "V046" / "V046.rig.svg"
        rig.write_text(hat_rig_svg.format(s="0.92", h=hat, o=""))
        t("--check-hats passes one hat inside head at scale 0.92", check_hats(theme, ["V046"]) == [])
        rig.write_text(hat_rig_svg.format(s="1.00", h=hat, o=hat))
        t("--check-hats fails a second hat outside head", len(check_hats(theme, ["V046"])) == 1)
        rig.write_text(hat_rig_svg.format(s="1.00", h="", o=hat))
        t("--check-hats fails a hat outside head", len(check_hats(theme, ["V046"])) == 1)
        rig.write_text(hat_rig_svg.format(s="0.85", h=hat, o=""))
        t("--check-hats fails rig scale 0.85", any("rig scale" in e for e in check_hats(theme, ["V046"])))
        # expect
        small = {"outfits": ["V001", "W076"], "hats": ["V046"]}
        t("--expect fails a missing role", expect("outfits", [theme], small, g) == ["W076 no outfits set and not dropped in gates.md"])
        g.write_text(head + '| 1 | 2026-12-23 | V001, V046 | W076 | "Approve all eight" |\n')
        t("--expect excuses a dropped role", expect("outfits", [theme], small, g) == [])
        t("--expect fails at 0 sets", expect("outfits", [r / "empty"], small, g) != [])
    print("self-test", "PASS" if ok else "FAIL")
    return 0 if ok else 1


def main(argv=None) -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--check", nargs=2, type=Path, metavar=("THEME_DIR", "GATES_MD"))
    ap.add_argument("--check-sheets", type=Path)
    ap.add_argument("--check-hats", type=Path)
    ap.add_argument("--expect", nargs="+", metavar="KIND DIR")
    ap.add_argument("--gates", type=Path, default=GATES)
    ap.add_argument("--handoff", type=Path, default=HANDOFF, help="handoff.md holding the gate quotes (default: this checkout's)")
    ap.add_argument("--self-test", action="store_true")
    a = ap.parse_args(argv)
    if a.self_test:
        return self_test()
    lists = role_lists()
    if a.check:
        errs = check(*a.check, handoff=a.handoff)
    elif a.check_sheets:
        errs = check_sheets(a.check_sheets, lists["outfits"])
    elif a.check_hats:
        errs = check_hats(a.check_hats, lists["hats"])
    elif a.expect and a.expect[0] in ("outfits", "hats") and len(a.expect) > 1:
        errs = expect(a.expect[0], [Path(x) for x in a.expect[1:]], lists, a.gates)
    else:
        ap.print_usage(sys.stderr)
        return 2
    for e in errs:
        print(e)
    print("PASS" if not errs else f"FAIL {len(errs)}")
    return 1 if errs else 0


if __name__ == "__main__":
    sys.exit(main())
