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

New Year (WI-20261223-02, --theme newyear before the mode):
  --check <dir> <gates.md>      also needs the cap row: | cap | date | folder N; role M | - | "words" |, M default 15000
  --check-sheets <dir>          against art/concept-sheets-newyear/
  --check-kits <dir> [--kits art/themes/newyear/kits.md]
                                each kit set's kit_parts equal its kits.md row and its rig equals a rebuild of the row
  --check-mounts <dir>          each mounted set's rider is seated (no leg IK, one angle per leg bone in idle, run
                                and victory, A-807), its rig has data-rider-scale >= 0.75 and every strip cell's
                                opaque pixels end on y = 120 (lowest row 119, as the normal sets' feet)
  --pilot-report <report.md> <dir>
                                the report's set bytes and projection equal a recount of <dir>, a warning comes first
                                when the projection is over 10,000,000 B, and it links frame-rate-pilot.md
  --expect outfits|kits <dir>...
New Year outfit roles, families and mounts come from art/themes/newyear/extras.md; kit roles are the other 120.
--check, --check-kits and --check-sheets also apply the strip colour rule (NFR-107): no opaque colour within
CIEDE2000 10 of #FFD23F that the role's normal strips do not already use.

Outfit roles are the 75 of WI-20261221-02's closing report ("The 75 approved roles"); hat roles are its 120
("The 120 roles not made"). gates.md holds one Markdown table row per gate:
| Gate | Date | Approved ids | Dropped ids | Virgo's words |, ids comma-separated, words quoted verbatim from handoff.md.
Exit 0 pass, 1 fail (one line per failure), 2 usage error.
"""
from __future__ import annotations

import argparse
import hashlib
import json
import math
import re
import shutil
import sys
import tempfile
import xml.etree.ElementTree as ET
from pathlib import Path

from PIL import Image

sys.path.insert(0, str(Path(__file__).parent))
import hat_rig  # noqa: E402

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
NORMAL = REPO / "public/art/sprites"
ROSTER = REPO / "docs/discovery/werewolf-chase/role-roster-195.json"
NY_EXTRAS, NY_SHEETS = REPO / "art/themes/newyear/extras.md", REPO / "art/concept-sheets-newyear"
NY_GATES, NY_KITS = REPO / "art/themes/newyear/gates.md", REPO / "art/themes/newyear/kits.md"
SIGNAL = (0xFF, 0xD2, 0x3F)  # the yellow accent (R-019)
WARN_BYTES = 10_000_000  # NFR-103: warn above this projection


def ny_lists() -> dict[str, list[str]]:
    rows = re.findall(r"^\| ([VWIN]\d{3}) \| [^|]+ \| [^|]+ \| ([^|]+?) \|", NY_EXTRAS.read_text(encoding="utf-8"), re.M)
    outfits = [i for i, _ in rows]
    roster = [r["id"] for r in json.loads(ROSTER.read_text(encoding="utf-8"))["roles"]]
    return {"outfits": outfits, "kits": [i for i in roster if i not in outfits], "mounts": [i for i, k in rows if k == "mount"]}


def lab(c, raw: bool = False) -> tuple[float, float, float]:
    if raw:
        return c
    lin = [(v / 255 / 12.92) if v / 255 <= 0.04045 else ((v / 255 + 0.055) / 1.055) ** 2.4 for v in c]
    xyz = [sum(m * v for m, v in zip(row, lin)) for row in ((0.4124564, 0.3575761, 0.1804375), (0.2126729, 0.7151522, 0.0721750),
                                                           (0.0193339, 0.1191920, 0.9503041))]
    f = [v ** (1 / 3) if v > 216 / 24389 else (24389 / 27 * v + 16) / 116 for v in (xyz[0] / 0.95047, xyz[1], xyz[2] / 1.08883)]
    return 116 * f[1] - 16, 500 * (f[0] - f[1]), 200 * (f[1] - f[2])


def de2000(p, q) -> float:
    """CIEDE2000 (Sharma, Wu and Dalal 2005)."""
    (l1, a1, b1), (l2, a2, b2) = p, q
    cb = (math.hypot(a1, b1) + math.hypot(a2, b2)) / 2
    g = 0.5 * (1 - math.sqrt(cb ** 7 / (cb ** 7 + 25 ** 7)))
    a1, a2 = a1 * (1 + g), a2 * (1 + g)
    c1, c2 = math.hypot(a1, b1), math.hypot(a2, b2)
    h1, h2 = (math.degrees(math.atan2(b, a)) % 360 if (a or b) else 0 for a, b in ((a1, b1), (a2, b2)))
    dl, dc = l2 - l1, c2 - c1
    dh = 0 if c1 * c2 == 0 else (h2 - h1 if abs(h2 - h1) <= 180 else h2 - h1 - 360 if h2 > h1 else h2 - h1 + 360)
    dhh = 2 * math.sqrt(c1 * c2) * math.sin(math.radians(dh / 2))
    lb, cbp = (l1 + l2) / 2, (c1 + c2) / 2
    hb = h1 + h2 if c1 * c2 == 0 else ((h1 + h2) / 2 if abs(h1 - h2) <= 180 else (h1 + h2 + 360) / 2 if h1 + h2 < 360 else (h1 + h2 - 360) / 2)
    t = 1 - 0.17 * math.cos(math.radians(hb - 30)) + 0.24 * math.cos(math.radians(2 * hb)) \
        + 0.32 * math.cos(math.radians(3 * hb + 6)) - 0.20 * math.cos(math.radians(4 * hb - 63))
    sl = 1 + 0.015 * (lb - 50) ** 2 / math.sqrt(20 + (lb - 50) ** 2)
    sc, sh = 1 + 0.045 * cbp, 1 + 0.015 * cbp * t
    rt = -2 * math.sqrt(cbp ** 7 / (cbp ** 7 + 25 ** 7)) * math.sin(math.radians(60 * math.exp(-(((hb - 275) / 25) ** 2))))
    return math.sqrt((dl / sl) ** 2 + (dc / sc) ** 2 + (dhh / sh) ** 2 + rt * (dc / sc) * (dhh / sh))


def colours(png: Path) -> set[tuple[int, int, int]]:
    return {c[1][:3] for c in Image.open(png).convert("RGBA").getcolors(1 << 24) if c[1][3] > 0}


def colour_errs(set_dir: Path, normal_dir: Path) -> list[str]:
    own = set().union(*(colours(normal_dir / f"{a}.png") for a in ANIMS if (normal_dir / f"{a}.png").is_file()))
    sig, errs = lab(SIGNAL), []
    for a in ANIMS:
        if (set_dir / f"{a}.png").is_file():
            near = sorted(c for c in colours(set_dir / f"{a}.png") - own if de2000(lab(c), sig) < 10)
            errs += [f"{set_dir.name} {a}.png colour #{r:02x}{g:02x}{b:02x} within CIEDE2000 10 of #FFD23F" for r, g, b in near]
    return errs


def caps(gates: Path) -> tuple[int, int] | None:
    for line in gates.read_text(encoding="utf-8").splitlines():
        cells = [c.strip() for c in line.strip().strip("|").split("|")]
        if len(cells) == 5 and cells[0] == "cap" and (f := re.search(r"folder (\d+)", cells[2])):
            r = re.search(r"role (\d+)", cells[2])
            return int(f.group(1)), int(r.group(1)) if r else ROLE_WEBP_CAP
    return None


def check_kits(d: Path, kits_md: Path, normal: Path, kits: list[str]) -> list[str]:
    rows, errs = hat_rig.kit_rows(kits_md), []
    for p in folders(d):
        if p.name not in kits:
            continue
        row = rows.get(p.name)
        if row is None:
            errs.append(f"{p.name} kit set has no row in {kits_md.name}")
            continue
        if provenance(p).get("kit_parts") != row["parts"]:
            errs.append(f"{p.name} kit_parts {provenance(p).get('kit_parts')} differ from the row {row['parts']}")
        with tempfile.TemporaryDirectory() as td:
            again = Path(td) / f"{p.name}.rig.svg"
            try:
                hat_rig.make_kit(normal / p.name / f"{p.name}.rig.svg", again, hat_rig.kit_parts(row), row["scale"])
                if again.read_bytes() != (p / f"{p.name}.rig.svg").read_bytes():
                    errs.append(f"{p.name} rig differs from a rebuild of its kits.md row")
            except (ValueError, OSError) as e:
                errs.append(f"{p.name} row does not rebuild: {e}")
        errs += colour_errs(p, normal / p.name)
    print(f"kits.md rows: {len(rows)} of {len(kits)}")
    return errs


def check_mounts(d: Path, mounts: list[str]) -> list[str]:
    errs, n = [], 0
    for p in folders(d):
        if p.name not in mounts:
            continue
        n += 1
        try:
            rider = float(ET.parse(p / f"{p.name}.rig.svg").getroot().get("data-rider-scale"))
        except (OSError, TypeError, ValueError, ET.ParseError):
            rider = None
        if rider is None or rider < 0.75:
            errs.append(f"{p.name} rider scale {rider}, want data-rider-scale >= 0.75 on the rig")
        try:  # seated riders (A-807): no leg IK and fixed leg angles in idle, run and victory
            clips = json.loads((p / f"{p.name}.anim.json").read_text(encoding="utf-8"))["clips"]
        except (OSError, ValueError, KeyError) as e:
            errs.append(f"{p.name} anim unreadable: {e}")
            clips = {}
        for k in ("idle", "run", "victory"):
            clip = clips.get(k, {})
            if clip.get("ik"):
                errs.append(f"{p.name} {k} keeps leg IK; a seated rider has none (A-807)")
            for b in ("thigh_f", "thigh_b", "shin_f", "shin_b"):
                values = {json.dumps(v) for _, v in clip.get("tracks", {}).get(b, {}).get("rotate", [[0, None]])}
                if len(values) != 1 or values == {"null"}:
                    errs.append(f"{p.name} {k} {b}: the rider's legs move or are not set (A-807)")
        for a in ANIMS:
            im = Image.open(p / f"{a}.png").convert("RGBA")
            for c in range(im.width // 128):
                box = im.crop((c * 128, 0, c * 128 + 128, 128)).getchannel("A").getbbox()
                if not box or box[3] != 120:  # feet on y = 120: the lowest opaque row is 119, as in every normal set
                    errs.append(f"{p.name} {a}.png cell {c} bottom edge {box[3] if box else None}, want 120 (FR-218)")
    print(f"{n} mounted sets checked")
    return errs


def pilot_report(report: Path, d: Path, lists: dict[str, list[str]]) -> list[str]:
    sets = {p.name: sum(f.stat().st_size for f in p.rglob("*") if f.is_file()) for p in folders(d)}
    out = [n for i, n in sets.items() if i in lists["outfits"] and i not in lists["mounts"]]
    mounted = [n for i, n in sets.items() if i in lists["mounts"]]
    kit = [n for i, n in sets.items() if i in lists["kits"]]
    text = report.read_text(encoding="utf-8") if report.is_file() else ""
    lines = text.splitlines()
    errs = []
    for i, n in sets.items():
        m = re.search(rf"^\| {i} \|[^|]*\| (\d+) \|", text, re.M)
        if not m or int(m.group(1)) != n:
            errs.append(f"{i} report gives {m.group(1) if m else 'no row'}, the set holds {n} B")
    if not (out and mounted and kit):
        errs.append("no projection: needs an outfit set, a mounted outfit set and a kit set")
    else:
        mean = lambda xs: sum(xs) / len(xs)  # noqa: E731
        want = round((75 * mean(out) + 15 * (mean(mounted) - mean(out)) + 120 * mean(kit)) * 1.15)
        m = re.search(r"Projection: (\d+) B", text)
        if not m or int(m.group(1)) != want:
            errs.append(f"projection {m.group(1) if m else 'missing'}, recount gives {want} B")
        first = next((k for k, line in enumerate(lines) if re.match(r"\| [VWIN]\d{3} \|", line) or "Projection:" in line), 0)
        if want > WARN_BYTES and not any("warning" in line.lower() for line in lines[:first]):
            errs.append(f"projection {want} B is over {WARN_BYTES}: the report needs a warning first")
    if "frame-rate-pilot.md" not in text:
        errs.append("the report does not link frame-rate-pilot.md")
    return errs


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


def check(theme: Path, gates: Path, handoff: Path = HANDOFF, newyear: bool = False) -> list[str]:
    errs = []
    folder_cap, role_cap = FOLDER_CAP, ROLE_WEBP_CAP
    if newyear:
        if (cap := caps(gates)) is None:
            errs.append(f"{gates.name} has no cap row (A-707)")
        else:
            folder_cap, role_cap = cap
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
    if total > folder_cap:
        errs.append(f"folder {total} bytes over {folder_cap}")
    for p in folders(theme):
        w = sum((p / f"{a}.webp").stat().st_size for a in ANIMS if (p / f"{a}.webp").is_file())
        if w > role_cap:
            errs.append(f"{p.name} webp strips {w} bytes over {role_cap}")
        if newyear:
            errs += colour_errs(p, NORMAL / p.name)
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

        # New Year (WI-20261223-02 AC-FE-32)
        ny = ny_lists()
        t("New Year lists: 75 outfits from extras.md, 120 kits, 15 mounts", (len(ny["outfits"]), len(ny["kits"]), len(ny["mounts"]))
          == (75, 120, 15) and not set(ny["outfits"]) & set(ny["kits"]))
        t("CIEDE2000 reference pair (Sharma 2005, pair 1) = 2.0425",
          abs(de2000(lab((50, 2.6772, -79.7751), raw=True), lab((50, 0, -82.7485), raw=True)) - 2.0425) < 1e-3)
        t("#FFD23F is 0 from itself; #C9A227 (kit gold) is over 10", de2000(lab(SIGNAL), lab(SIGNAL)) < 1e-9
          and de2000(lab((0xC9, 0xA2, 0x27)), lab(SIGNAL)) > 10)
        # strip colour rule
        nd, sd = r / "normal" / "V099", r / "ny" / "V099"
        for d_ in (nd, sd):
            d_.mkdir(parents=True)
        def strip(path, colours):
            im = Image.new("RGBA", (1024, 128), (0, 0, 0, 0))
            for k, c in enumerate(colours):
                im.putpixel((10 + k, 100), (*c, 255))
            im.save(path)
        for a in ANIMS:
            strip(nd / f"{a}.png", [(250, 205, 60), (10, 10, 10)])
            strip(sd / f"{a}.png", [(250, 205, 60), (10, 10, 10), (179, 18, 46)])
        t("colour rule: the role's own near-yellow and a new crimson pass", colour_errs(sd, nd) == [])
        strip(sd / "run.png", [(255, 214, 70)])
        t("colour rule: a new colour within 10 of #FFD23F fails", any("run.png" in e for e in colour_errs(sd, nd)))
        # cap row
        gy = r / "ny-gates.md"
        gy.write_text(head + '| cap | 2026-12-26 | folder 9000000; role 20000 | - | "Approve all eight" |\n')
        t("cap row read: folder and role caps", caps(gy) == (9_000_000, 20_000))
        gy.write_text(head)
        t("no cap row: None", caps(gy) is None)
        nyt = r / "newyear"
        nyt.mkdir()
        (nyt / "index.json").write_text("[]")
        t("--check of New Year fails with no cap row", any("cap row" in e for e in check(nyt, gy, handoff, newyear=True)))
        gy.write_text(head + '| cap | 2026-12-26 | folder 10 | - | "Approve all eight" |\n')
        (nyt / "x.bin").write_bytes(b"x" * 11)
        t("--check of New Year uses the cap row's folder cap", any("over 10" in e for e in check(nyt, gy, handoff, newyear=True)))
        # kits: rebuild the rig from the row and compare
        import hat_rig
        rid = "V028"
        kd = r / "kits" / rid
        kd.mkdir(parents=True)
        km = r / "kits.md"
        km.write_text("| Role | Headwear | Neck | Held | Pet | Transforms | Rig scale |\n|---|---|---|---|---|---|---|\n"
                      f"| {rid} | hw-khanvan | nk-collar-red | hd-lantern | none | head translate(34 9.6); torso translate(36 21.5); "
                      "fore_f translate(34 35) | 1.00 |\n")
        hat_rig.make_kit(NORMAL / rid / f"{rid}.rig.svg", kd / f"{rid}.rig.svg", hat_rig.kit_parts(hat_rig.kit_rows(km)[rid]), 1.0)
        (kd / "provenance.json").write_text(json.dumps({"kit_parts": ["hw-khanvan", "nk-collar-red", "hd-lantern", "none"]}))
        for a in ANIMS:
            shutil.copy(NORMAL / rid / f"{a}.png", kd / f"{a}.png")
        t("--check-kits passes a set built from its row", check_kits(r / "kits", km, NORMAL, ny["kits"]) == [])
        (kd / "provenance.json").write_text(json.dumps({"kit_parts": ["hw-nonla", "nk-collar-red", "hd-lantern", "none"]}))
        t("--check-kits fails kit_parts that differ from the row", any("kit_parts" in e for e in check_kits(r / "kits", km, NORMAL, ny["kits"])))
        (kd / "provenance.json").write_text(json.dumps({"kit_parts": ["hw-khanvan", "nk-collar-red", "hd-lantern", "none"]}))
        rig = (kd / f"{rid}.rig.svg").read_text()
        (kd / f"{rid}.rig.svg").write_text(rig.replace("translate(34 9.6)", "translate(34 9.7)"))
        t("--check-kits fails a rig that differs from a rebuild of the row", any("rebuild" in e for e in check_kits(r / "kits", km, NORMAL, ny["kits"])))
        (kd / f"{rid}.rig.svg").write_text(rig)
        km.write_text(km.read_text().replace(f"| {rid} |", "| V099 |"))
        t("--check-kits fails a kit set with no kits.md row", any("no row" in e for e in check_kits(r / "kits", km, NORMAL, ny["kits"])))
        # mounts
        md = r / "mounts" / "I149"
        md.mkdir(parents=True)
        (md / "I149.rig.svg").write_text('<svg xmlns="http://www.w3.org/2000/svg" data-rider-scale="0.75"/>')
        def mount_strip(bottom):
            im = Image.new("RGBA", (1024, 128), (0, 0, 0, 0))
            for c in range(8):
                for y in range(60, bottom + 1):
                    im.putpixel((c * 128 + 60, y), (20, 120, 80, 255))
            return im
        seated = {"clips": {k: {"tracks": {b: {"rotate": [[0, v], [1, v]]} for b, v in
                                          (("thigh_f", -80), ("thigh_b", -80), ("shin_f", 80), ("shin_b", 80))}}
                            for k in ("idle", "run", "victory")}}
        (md / "I149.anim.json").write_text(json.dumps(seated))
        for a in ANIMS:
            mount_strip(119).save(md / f"{a}.png")
        t("--check-mounts passes rider 0.75 and every cell's bottom edge on y = 120", check_mounts(r / "mounts", ny["mounts"]) == [])
        (md / "I149.rig.svg").write_text('<svg xmlns="http://www.w3.org/2000/svg" data-rider-scale="0.70"/>')
        t("--check-mounts fails rider scale 0.70", any("rider" in e for e in check_mounts(r / "mounts", ny["mounts"])))
        (md / "I149.rig.svg").write_text('<svg xmlns="http://www.w3.org/2000/svg" data-rider-scale="0.80"/>')
        moving = json.loads(json.dumps(seated))
        moving["clips"]["run"]["tracks"]["thigh_f"]["rotate"] = [[0, -80], [0.5, -60], [1, -80]]
        (md / "I149.anim.json").write_text(json.dumps(moving))
        t("--check-mounts fails a rider whose legs move across run frames (A-807)",
          any("legs" in e for e in check_mounts(r / "mounts", ny["mounts"])))
        moving = json.loads(json.dumps(seated))
        moving["clips"]["run"]["ik"] = {"leg_f": {}}
        (md / "I149.anim.json").write_text(json.dumps(moving))
        t("--check-mounts fails a rider whose run keeps leg IK", any("IK" in e for e in check_mounts(r / "mounts", ny["mounts"])))
        (md / "I149.anim.json").write_text(json.dumps(seated))
        mount_strip(120).save(md / "run.png")
        t("--check-mounts fails a mount that reaches below y = 120", any("run.png" in e for e in check_mounts(r / "mounts", ny["mounts"])))
        # pilot report
        pd = r / "pilot"
        for rid_, n in (("V001", 100), ("I149", 300), ("V020", 50), ("V028", 70)):
            (pd / rid_).mkdir(parents=True)
            (pd / rid_ / "idle.webp").write_bytes(b"x" * n)
        want = round((75 * 100 + 15 * (300 - 100) + 120 * 60) * 1.15)
        rep = r / "pilot-report.md"
        rows = "".join(f"| {i} | {k} | {n} |\n" for i, k, n in (("V001", "outfit", 100), ("I149", "outfit, mounted", 300),
                                                                ("V020", "kit", 50), ("V028", "kit", 70)))
        rep.write_text(rows + f"Projection: {want} B\n[frame rate](perf/frame-rate-pilot.md)\n")
        t(f"--pilot-report passes a report whose figures match ({want} B)", pilot_report(rep, pd, ny) == [])
        rep.write_text(rows.replace("| 70 |", "| 71 |") + f"Projection: {want} B\n[frame rate](perf/frame-rate-pilot.md)\n")
        t("--pilot-report fails a set's bytes that differ", any("V028" in e for e in pilot_report(rep, pd, ny)))
        rep.write_text(rows + f"Projection: {want} B\n")
        t("--pilot-report fails with no frame-rate link", any("frame-rate-pilot.md" in e for e in pilot_report(rep, pd, ny)))
        (pd / "V001" / "idle.webp").write_bytes(b"x" * 200_000)
        big = round((75 * 200_000 + 15 * (300 - 200_000) + 120 * 60) * 1.15)
        rep.write_text(rows.replace("| 100 |", "| 200000 |") + f"Projection: {big} B\n[frame rate](perf/frame-rate-pilot.md)\n")
        t("--pilot-report fails a projection over 10,000,000 B with no warning first", any("warning" in e for e in pilot_report(rep, pd, ny)))
        rep.write_text("**Warning:** over 10,000,000 B\n" + rows.replace("| 100 |", "| 200000 |")
                       + f"Projection: {big} B\n[frame rate](perf/frame-rate-pilot.md)\n")
        t("--pilot-report passes the warning first", pilot_report(rep, pd, ny) == [])
        shutil.rmtree(pd / "V001")
        shutil.rmtree(pd / "I149")
        t("--pilot-report fails with no outfit set to project from", any("outfit" in e for e in pilot_report(rep, pd, ny)))
        # expect kits
        gk = r / "gk.md"
        gk.write_text(head)
        t("--expect kits names the 120 kit roles", len(expect("kits", [r / "kits"], ny, gk)) == 119)
    print("self-test", "PASS" if ok else "FAIL")
    return 0 if ok else 1


def main(argv=None) -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--check", nargs=2, type=Path, metavar=("THEME_DIR", "GATES_MD"))
    ap.add_argument("--check-sheets", type=Path)
    ap.add_argument("--check-hats", type=Path)
    ap.add_argument("--expect", nargs="+", metavar="KIND DIR")
    ap.add_argument("--check-kits", type=Path)
    ap.add_argument("--kits", type=Path, default=NY_KITS)
    ap.add_argument("--check-mounts", type=Path)
    ap.add_argument("--pilot-report", nargs=2, type=Path, metavar=("REPORT_MD", "DIR"))
    ap.add_argument("--theme", choices=("christmas", "newyear"), default="christmas")
    ap.add_argument("--gates", type=Path)
    ap.add_argument("--handoff", type=Path, default=HANDOFF, help="handoff.md holding the gate quotes (default: this checkout's)")
    ap.add_argument("--self-test", action="store_true")
    a = ap.parse_args(argv)
    if a.self_test:
        return self_test()
    ny = a.theme == "newyear"
    lists = ny_lists() if ny else role_lists()
    gates = a.gates or (NY_GATES if ny else GATES)
    if a.check:
        errs = check(*a.check, handoff=a.handoff, newyear=ny)
    elif a.check_sheets:
        errs = check_sheets(a.check_sheets, lists["outfits"], NY_SHEETS if ny else SHEETS)
        if ny:
            errs += [e for p in folders(a.check_sheets) if p.name in lists["outfits"] for e in colour_errs(p, NORMAL / p.name)]
    elif a.check_hats and not ny:
        errs = check_hats(a.check_hats, lists["hats"])
    elif a.check_kits and ny:
        errs = check_kits(a.check_kits, a.kits, NORMAL, lists["kits"])
    elif a.check_mounts and ny:
        errs = check_mounts(a.check_mounts, lists["mounts"])
    elif a.pilot_report and ny:
        errs = pilot_report(*a.pilot_report, lists)
    elif a.expect and a.expect[0] in (("outfits", "kits") if ny else ("outfits", "hats")) and len(a.expect) > 1:
        errs = expect(a.expect[0], [Path(x) for x in a.expect[1:]], lists, gates)
    else:
        ap.print_usage(sys.stderr)
        return 2
    for e in errs:
        print(e)
    print("PASS" if not errs else f"FAIL {len(errs)}")
    return 1 if errs else 0


if __name__ == "__main__":
    sys.exit(main())
