#!/usr/bin/env python3
"""Contact sheet for theme sets (WI-20261222-01 FR-180, AC-FE-20 c).

Usage:
  theme_contact.py <set dir> --out <sheet.png> [--normal public/art/sprites] [--sheets art/concept-sheets]
  theme_contact.py --theme newyear <set dir> --out <sheet.png>
  theme_contact.py --theme <id> [<set dir>] [--out <sheet.png>]
  theme_contact.py --self-test

--theme takes any id with an art/themes/<id>/gates.md (WI-20261227-02). A theme after Christmas and New Year shows Normal's
idle beside its own idle, run, victory, defeat and, where there is one, celebrate; no concept sheets. With --theme the set
dir defaults to public/art/themes/<id> and the sheet to art/work/<id>-contact.png.

--theme newyear (WI-20261223-02 FR-220): outfit roles are the 75 of art/themes/newyear/extras.md, shown beside
their sheet in art/concept-sheets-newyear/; every other role is a kit role, listed with its four part ids.

One row per role folder in <set dir>: the role id, kind (outfit or hat) and rig scale; its normal idle
frame and its theme idle frame at 4x (256 px); the theme idle and run strips at 2x (128 px cells), and for
New Year also victory and, beside it, celebrate (FR-286); and,
for an outfit role, its concept sheet. A rig scale below 1.00 is written in the row and listed under the
sheet (FR-177). The output belongs in git-ignored art/work/ (A-98).
"""
from __future__ import annotations

import argparse
import json
import shutil
import sys
import tempfile
import xml.etree.ElementTree as ET
from pathlib import Path

from PIL import Image, ImageDraw

sys.path.insert(0, str(Path(__file__).parent))
import theme_gates  # noqa: E402

REPO = Path(__file__).resolve().parents[2]
CELL, BIG, LABEL, ROW = 128, 256, 240, 288
ROW_NY = 16 + 4 * CELL + 16  # New Year rows: idle, run, victory and celebrate (FR-286)
ROW_ADDED = 16 + 5 * CELL + 16  # any later theme: all five clips
SHEET_W = 384  # concept sheets are 3:2, shown 384 x 256
BG, FG, PANEL = (88, 104, 132, 255), (245, 245, 245, 255), (70, 84, 108, 255)


def cell0(strip: Path, size: int) -> Image.Image:
    return Image.open(strip).convert("RGBA").crop((0, 0, CELL, CELL)).resize((size, size), Image.Resampling.NEAREST)


def strip_of(f: Path, anim: str) -> Path | None:
    return next((p for e in ("png", "webp") if (p := f / f"{anim}.{e}").is_file()), None)


def rig_scale(folder: Path) -> float:
    rig = folder / f"{folder.name}.rig.svg"
    return (theme_gates.hat_report(rig)[2] or 1.0) if rig.is_file() else 1.0


def row_label(f: Path, kind: str) -> list[str]:
    label = [f.name, kind, f"rig scale {rig_scale(f):.2f}"]
    rig = f / f"{f.name}.rig.svg"
    if rig.is_file() and (rider := ET.parse(rig).getroot().get("data-rider-scale")):
        label.append(f"mounted, rider scale {rider}")  # FR-218
    if kind in ("kit", "mounted", "aura"):
        try:
            prov = json.loads((f / "provenance.json").read_text(encoding="utf-8"))
        except (OSError, ValueError):
            prov = {}
        label += [f"{n} {p}" for n, p in zip(("head", "neck", "held", "pet"), prov.get("kit_parts") or [])]
        label += [f"{k} {prov[k]}" for k in ("mount", "aura") if prov.get(k)]
        label += [f"item {prov['kit_item']}"] if prov.get("kit_item") else []  # the visible item (ruling 2026-12-24)
    return label


def ny_kind(f: Path, outfits: list[str]) -> str:
    """A New Year set's kind from its own files: a sheet makes an outfit, a mount 'mounted', else a kit."""
    try:
        prov = json.loads((f / "provenance.json").read_text(encoding="utf-8"))
    except (OSError, ValueError):
        prov = {}
    rig = f / f"{f.name}.rig.svg"
    if prov.get("sheet_sha256") and f.name in outfits:
        return "outfit"
    root = ET.parse(rig).getroot() if rig.is_file() else None
    if root is not None and root.get("data-mount"):
        return "mounted"
    return "aura" if root is not None and root.get("data-aura") else "kit"


def build(sets: Path, out: Path, normal: Path, sheets: Path, outfits: list[str], kind_other: str = "hat") -> list[str]:
    roles = theme_gates.folders(sets)
    if not roles:
        raise ValueError(f"no role folders in {sets}")
    ny, added = kind_other == "kit", kind_other == "theme"
    clips = ("idle", "run", "victory", "celebrate") if ny else theme_gates.CLIPS5 if added else ("idle", "run")
    row_h = ROW_NY if ny else ROW_ADDED if added else ROW
    width = LABEL + 2 * BIG + 8 * CELL + (0 if added else SHEET_W) + 5 * 8
    im = Image.new("RGBA", (width, 32 + row_h * len(roles) + 24 * (len(roles) + 2)), BG)
    d = ImageDraw.Draw(im)
    x0 = [8, LABEL + 8, LABEL + BIG + 16, LABEL + 2 * BIG + 24, LABEL + 2 * BIG + 8 * CELL + 32]
    strips = f"theme {', '.join(clips)} 2x" if ny or added else "theme idle and run 2x"
    for x, h in zip(x0, ("role", "normal idle 4x", "theme idle 4x", strips, *(() if added else ("concept sheet",)))):
        d.text((x, 10), h, fill=FG)
    notes = []
    for n, f in enumerate(roles):
        y = 32 + n * row_h
        kind = ny_kind(f, outfits) if kind_other == "kit" else ("outfit" if f.name in outfits else kind_other)
        s = rig_scale(f)
        label = row_label(f, kind)
        if s < 1.0:
            notes.append(f"{f.name} rig scale {s:.2f}")
        d.rectangle((0, y, width, y + row_h - 8), fill=PANEL)
        d.multiline_text((x0[0], y + 12), "\n".join(label), fill=FG, spacing=6)
        if (normal / f.name / "idle.png").is_file():
            im.alpha_composite(cell0(normal / f.name / "idle.png", BIG), (x0[1], y + 16))
        im.alpha_composite(cell0(strip_of(f, "idle") or f / "idle.png", BIG), (x0[2], y + 16))
        for k, anim in enumerate(clips):
            strip = strip_of(f, anim)
            if strip is not None:
                im.alpha_composite(Image.open(strip).convert("RGBA"), (x0[3], y + 16 + k * CELL))
            elif anim == "celebrate":
                d.text((x0[3] + 8, y + 16 + k * CELL + 56), "no celebrate clip: the podium plays victory", fill=FG)
            elif added:
                d.text((x0[3] + 8, y + 16 + k * CELL + 56), f"{anim} strip missing", fill=FG)
        sheet = sheets / f.name / "sheet.webp"
        if kind == "outfit" and sheet.is_file():
            sh = Image.open(sheet).convert("RGBA")
            sh.thumbnail((SHEET_W, BIG))
            im.alpha_composite(sh, (x0[4], y + 16))
    y = 32 + row_h * len(roles) + 8
    d.text((8, y), "Rig scale below 1.00: " + (", ".join(notes) or "none"), fill=FG)
    if not added:
        d.text((8, y + 24), "Code-drawn, no image model. Concept sheets are design references, never loaded by the game.", fill=FG)
    out.parent.mkdir(parents=True, exist_ok=True)
    im.convert("RGB").save(out)
    return notes


def self_test() -> int:
    import check_sprites as cs

    global REPO
    ok = True

    def t(name, cond):
        nonlocal ok
        print(f"{'ok  ' if cond else 'FAIL'} {name}")
        ok &= bool(cond)

    with tempfile.TemporaryDirectory() as td:
        r = Path(td)
        for root in ("sets", "normal"):
            for rid in ("V001", "V046"):
                cs.write_set(r / root / rid, route="code")
        (r / "sets" / "V046" / "V046.rig.svg").write_text('<svg xmlns="http://www.w3.org/2000/svg" data-rig-scale="0.92"/>')
        (r / "sheets" / "V001").mkdir(parents=True)
        Image.new("RGB", (1536, 1024), (200, 30, 40)).save(r / "sheets" / "V001" / "sheet.webp")
        out = r / "contact.png"
        notes = build(r / "sets", out, r / "normal", r / "sheets", ["V001"])
        im = Image.open(out)
        t("one row per role", im.size[1] == 32 + 2 * ROW + 24 * 4)
        t("rig scale below 1.00 is noted", notes == ["V046 rig scale 0.92"])
        px = im.getpixel((LABEL + 2 * BIG + 8 * CELL + 32 + 10, 32 + 16 + 10))
        t("outfit row shows its concept sheet", abs(px[0] - 200) < 8 and px[1] < 50 and px[2] < 60)
        t("normal idle shown at 4x", im.getpixel((LABEL + 8 + 128, 32 + 16 + 100))[:3] != PANEL[:3])
        # New Year (WI-20261223-02 FR-220): kit rows name their four part ids; outfits show their New Year sheet
        import json
        (r / "sets" / "V046" / "provenance.json").write_text(json.dumps({"kit_parts": ["hw-khanvan", "nk-coins", "none", "pt-goat"]}))
        t("a New Year kit row names its four part ids", row_label(r / "sets" / "V046", "kit")[1:] ==
          ["kit", "rig scale 0.92", "head hw-khanvan", "neck nk-coins", "held none", "pet pt-goat"])
        (r / "sets" / "V046" / "provenance.json").write_text(json.dumps({"kit_parts": ["none", "none", "none", "pt-goat"],
                                                                         "kit_item": "hd-lantern"}))
        t("a kit row with the visible item names it", row_label(r / "sets" / "V046", "kit")[-1] == "item hd-lantern")
        (r / "sets" / "V001" / "V001.rig.svg").write_text('<svg xmlns="http://www.w3.org/2000/svg" data-rider-scale="0.75"/>')
        t("a mounted outfit row names its rider scale", "mounted, rider scale 0.75" in row_label(r / "sets" / "V001", "outfit"))
        (r / "sets" / "V001" / "V001.rig.svg").write_text(
            '<svg xmlns="http://www.w3.org/2000/svg" data-rider-scale="0.75" data-mount="mt-lan"/>')
        t("a New Year set with a mount and no sheet is 'mounted', not an outfit, so no sheet is shown",
          ny_kind(r / "sets" / "V001", ["V001"]) == "mounted")
        (r / "sets" / "V001" / "V001.rig.svg").write_text('<svg xmlns="http://www.w3.org/2000/svg"/>')
        (r / "sets" / "V001" / "provenance.json").write_text(json.dumps({"sheet_sha256": "a" * 64}))
        t("a New Year set with a sheet sha256 is an outfit", ny_kind(r / "sets" / "V001", ["V001"]) == "outfit")
        (r / "sets" / "V001" / "provenance.json").write_text(json.dumps({"kit_parts": ["none", "nk-collar-red", "none", "none"],
                                                                         "aura": "au-swirl"}))
        (r / "sets" / "V001" / "V001.rig.svg").write_text('<svg xmlns="http://www.w3.org/2000/svg" data-aura="au-swirl"/>')
        lab = row_label(r / "sets" / "V001", ny_kind(r / "sets" / "V001", []))
        t(f"an aura set is kind 'aura' and lists its kit parts and its aura {lab}", lab[1] == "aura"
          and "neck nk-collar-red" in lab and "aura au-swirl" in lab)
        (r / "sets" / "V001" / "V001.rig.svg").write_text('<svg xmlns="http://www.w3.org/2000/svg"/>')
        (r / "sets" / "V001" / "provenance.json").write_text(json.dumps({"sheet_sha256": "a" * 64}))
        notes = build(r / "sets", r / "ny.png", r / "normal", r / "sheets", ["V001"], kind_other="kit")
        im = Image.open(r / "ny.png")
        t("a New Year sheet has taller rows (idle, run, victory, celebrate) and the outfit's sheet",
          im.size[1] == 32 + 2 * ROW_NY + 24 * 4 and abs(im.getpixel((LABEL + 2 * BIG + 8 * CELL + 32 + 10, 32 + 16 + 10))[0] - 200) < 8)
        jump = Image.new("RGBA", (8 * CELL, CELL), (0, 0, 0, 0))
        jump.paste((30, 200, 60, 255), (40, 40, 90, 119))
        jump.save(r / "sets" / "V046" / "celebrate.webp", lossless=True)
        build(r / "sets", r / "ny2.png", r / "normal", r / "sheets", ["V001"], kind_other="kit")
        im = Image.open(r / "ny2.png").convert("RGB")
        x3, y46 = LABEL + 2 * BIG + 24, 32 + ROW_NY  # V046 is the second row
        t("the celebrate strip is drawn beside victory, in the fourth strip row", im.getpixel((x3 + 60, y46 + 16 + 3 * CELL + 80))
          == (30, 200, 60))
        # any other theme (WI-20261227-02 AC-FE-06): WebP only, as it ships; V046 has a celebrate clip, V001 none
        for rid in ("V001", "V046"):
            for png in (r / "sets" / rid).glob("*.png"):
                png.unlink()
        for k, anim in enumerate(theme_gates.CLIPS5):
            block = Image.new("RGBA", (8 * CELL, CELL), (0, 0, 0, 0))
            block.paste((40 * k + 20, 200, 60, 255), (40, 40, 90, 119))
            block.save(r / "sets" / "V046" / f"{anim}.webp", lossless=True)
        build(r / "sets", r / "new.png", r / "normal", r / "none", [], kind_other="theme")
        im = Image.open(r / "new.png").convert("RGB")
        y46 = 32 + ROW_ADDED
        t("a new theme shows idle, run, victory, defeat and celebrate, top to bottom, with Normal's idle beside them",
          im.size == (LABEL + 2 * BIG + 8 * CELL + 40, 32 + 2 * ROW_ADDED + 24 * 4)
          and [im.getpixel((x3 + 60, y46 + 16 + k * CELL + 80)) for k in range(5)] == [(40 * k + 20, 200, 60) for k in range(5)]
          and im.crop((LABEL + 8, y46 + 16, LABEL + 8 + BIG, y46 + 16 + BIG)).getcolors(1) is None)
        t("a new theme without a celebrate clip says so", im.crop((x3, 32 + 16 + 4 * CELL, x3 + 300, 32 + 16 + 5 * CELL)).getcolors(1) is None)
        repo, REPO = REPO, r / "repo"
        shutil.copytree(r / "sets", REPO / "public/art/themes/made")
        (REPO / "art/themes/made").mkdir(parents=True)
        t("an id with no gates.md is refused", main(["--theme", "made"]) == 2)
        (REPO / "art/themes/made/gates.md").write_text("")
        t("--theme <new id> alone writes art/work/<id>-contact.png", main(["--theme", "made"]) == 0 and (REPO / "art/work/made-contact.png").is_file())
        REPO = repo
        try:
            build(r / "empty", r / "x.png", r / "normal", r / "sheets", [])
            t("refuses an empty set dir", False)
        except ValueError:
            t("refuses an empty set dir", True)
    print("self-test", "PASS" if ok else "FAIL")
    return 0 if ok else 1


def main(argv=None) -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("sets", nargs="?", type=Path)
    ap.add_argument("--out", type=Path)
    ap.add_argument("--normal", type=Path, default=theme_gates.NORMAL)
    ap.add_argument("--sheets", type=Path)
    ap.add_argument("--theme", help="any id with an art/themes/<id>/gates.md (default: christmas)")
    ap.add_argument("--self-test", action="store_true")
    a = ap.parse_args(argv)
    if a.self_test:
        return self_test()
    if a.theme:
        gates = REPO / "art/themes" / a.theme / "gates.md"
        if not gates.is_file():
            print(f"error: --theme {a.theme}: no {gates}", file=sys.stderr)
            return 2
        a.sets, a.out = a.sets or REPO / "public/art/themes" / a.theme, a.out or REPO / "art/work" / f"{a.theme}-contact.png"
    if not (a.sets and a.out):
        ap.print_usage(sys.stderr)
        return 2
    try:
        if a.theme == "newyear":
            notes = build(a.sets, a.out, a.normal, a.sheets or theme_gates.NY_SHEETS, theme_gates.ny_lists()["outfits"], "kit")
        elif a.theme not in (None, "christmas"):
            notes = build(a.sets, a.out, a.normal, a.normal, [], "theme")
        else:
            notes = build(a.sets, a.out, a.normal, a.sheets or REPO / "art/concept-sheets", theme_gates.role_lists()["outfits"])
    except (ValueError, OSError) as e:
        print(f"error: {e}", file=sys.stderr)
        return 1
    print(f"{a.out}: rig scale below 1.00: {', '.join(notes) or 'none'}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
