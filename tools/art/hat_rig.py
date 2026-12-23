#!/usr/bin/env python3
"""Put the shared Santa hat on a copy of a normal rig (WI-20261222-01 FR-177, AC-FE-20 b).

Usage:
  hat_rig.py <normal rig.svg> --out <rig.svg> --at X Y [--hat-scale S] [--rotate DEG] [--rig-scale F]
  hat_rig.py <normal rig.svg> --out <rig.svg> --part BONE=PART.svg@TRANSFORM [--part ...] [--rig-scale F]
  hat_rig.py <normal rig.svg> --out <rig.svg> --kit ID [--kits art/themes/newyear/kits.md]
  hat_rig.py --self-test

New Year kit (WI-20261223-02 FR-216): each part of art/themes/newyear/kit/ holds one `kit-<part id>` group and
goes on one bone by its prefix: hw- headwear on head, nk- neck piece on torso, hd- held item on fore_f, pt- pet
on root. --kit takes the role's row of kits.md (| Role | Headwear | Neck | Held | Pet | Transforms | Rig scale |,
"none" for a part left out, transforms as "head translate(X Y); torso ...; fore_f ...; root ..."). Refuses a
missing bone, a part on another bone, a rig scale outside 0.90 to 1.00, and a held item on a hand that already
holds a prop bone (the signature prop). The part ids are recorded as data-kit-parts on the root <svg>.

Copies the rig, optionally scales the whole figure by F (0.90 to 1.00) about the rig's data-anchor, so the
feet stay on the ground line (y = 120 in the packed cell, FR-49), then inserts the one `santa-hat` group of
art/themes/christmas/santa-hat.svg as the last child of the `head` bone with
transform="translate(X Y) rotate(DEG) scale(S)" in the output rig's coordinates. The rig scale is
recorded as data-rig-scale on the root <svg>. Refuses F below 0.90 or above 1.00, a rig with no head bone,
a rig that already holds a hat, and an existing output file.
"""
from __future__ import annotations

import argparse
import sys
import tempfile
import xml.etree.ElementTree as ET
from pathlib import Path

SVG_NS = "http://www.w3.org/2000/svg"
REPO = Path(__file__).resolve().parents[2]
HAT = REPO / "art/themes/christmas/santa-hat.svg"
KIT_DIR, KITS = REPO / "art/themes/newyear/kit", REPO / "art/themes/newyear/kits.md"
PART_BONE = {"hw": "head", "nk": "torso", "hd": "fore_f", "pt": "root"}
PART_Z = {"head": "49", "torso": "62", "fore_f": "58", "root": "55"}  # headwear over the head slots; the neck piece over the front arm (60), so it shows in side view
HAT_ID = "santa-hat"
HAT_Z = "49"  # above every head slot (head slots use 40 to 46), below the front arm (60)
MIN_SCALE = 0.90
ET.register_namespace("", SVG_NS)


def _q(tag: str) -> str:
    return f"{{{SVG_NS}}}{tag}"


def parse(path: Path) -> ET.Element:
    return ET.fromstring(path.read_text(encoding="utf-8"), parser=ET.XMLParser(target=ET.TreeBuilder(insert_comments=True)))


def _fmt(v: float) -> str:
    return f"{v:.3f}".rstrip("0").rstrip(".")


def _has_bone(el: ET.Element) -> bool:
    return any(n.get("data-pivot") is not None for n in el.iter())


def scale_rig(svg: ET.Element, f: float) -> None:
    """Scale every bone pivot and every slot about the anchor; bones keep no transform (rig_animate rule)."""
    ax, ay = (float(v) for v in svg.get("data-anchor").split())
    m = f"translate({_fmt(ax)} {_fmt(ay)}) scale({_fmt(f)}) translate({_fmt(-ax)} {_fmt(-ay)})"

    def walk(el: ET.Element) -> None:
        for i, child in enumerate(list(el)):
            if not isinstance(child.tag, str) or child.tag in (_q("style"), _q("defs")):
                continue
            if child.tag == _q("g") and _has_bone(child):
                if child.get("data-pivot") is not None:
                    px, py = (float(v) for v in child.get("data-pivot").split())
                    child.set("data-pivot", f"{_fmt(ax + f * (px - ax))} {_fmt(ay + f * (py - ay))}")
                walk(child)
            else:  # a slot or a plain group of slots: wrap it, z still inherits through the wrapper
                wrap = ET.Element(_q("g"), {"transform": m})
                el.remove(child)
                wrap.append(child)
                el.insert(i, wrap)

    walk(svg)


def head_of(svg: ET.Element) -> ET.Element:
    heads = [g for g in svg.iter(_q("g")) if g.get("id") == "head" and g.get("data-pivot") is not None]
    if len(heads) != 1:
        raise ValueError(f"rig has {len(heads)} head bones, want 1")
    return heads[0]


def bone_of(svg: ET.Element, name: str) -> ET.Element:
    bones = [g for g in svg.iter(_q("g")) if g.get("id") == name and g.get("data-pivot") is not None]
    if len(bones) != 1:
        raise ValueError(f"rig has {len(bones)} {name} bones, want 1")
    return bones[0]


def kit_rows(kits: Path = KITS) -> dict[str, dict]:
    rows = {}
    for line in kits.read_text(encoding="utf-8").splitlines():
        c = [x.strip() for x in line.strip().strip("|").split("|")]
        if len(c) == 7 and len(c[0]) == 4 and c[0][0] in "VWIN" and c[0][1:].isdigit():
            rows[c[0]] = {"parts": c[1:5], "transforms": dict(tuple(t.strip().split(" ", 1)) for t in c[5].split(";") if t.strip()),
                          "scale": float(c[6])}
    return rows


def kit_parts(row: dict) -> list[tuple[str, Path, str]]:
    return [(PART_BONE[p[:2]], KIT_DIR / f"{p}.svg", row["transforms"][PART_BONE[p[:2]]]) for p in row["parts"] if p != "none"]


def make_kit(src: Path, out: Path, parts: list[tuple[str, Path, str]], rig_scale: float = 1.0) -> None:
    if out.exists():
        raise ValueError(f"{out} exists")
    if not MIN_SCALE <= rig_scale <= 1.0:
        raise ValueError(f"rig scale {rig_scale} outside {MIN_SCALE:.2f} to 1.00 (FR-216)")
    svg = parse(src)
    if any((g.get("id") or "").startswith("kit-") for g in svg.iter(_q("g"))):
        raise ValueError(f"{src} already holds a kit part")
    if rig_scale != 1.0:
        scale_rig(svg, rig_scale)
    ids = {b: "none" for b in PART_Z}
    for bone, part, transform in parts:
        pid = part.stem
        if PART_BONE.get(pid[:2]) != bone:
            raise ValueError(f"{pid} goes on {PART_BONE.get(pid[:2])}, not {bone}")
        b = bone_of(svg, bone)
        if bone == "fore_f" and (props := [g.get("id") for g in b.iter(_q("g")) if g is not b and g.get("data-pivot") is not None]):
            raise ValueError(f"fore_f already holds the prop {', '.join(props)}; leave the held item out (FR-216)")
        group = [g for g in parse(part).iter(_q("g")) if g.get("id") == f"kit-{pid}"]
        if len(group) != 1:
            raise ValueError(f"{part} holds {len(group)} kit-{pid} groups, want 1")
        g = group[0]
        g.set("data-z", PART_Z[bone])
        g.set("transform", transform)
        b.append(g)
        ids[bone] = pid
    svg.set("data-rig-scale", f"{rig_scale:.2f}")
    svg.set("data-kit-parts", " ".join(ids[b] for b in PART_Z))
    svg.insert(0, ET.Comment(f" New Year copy (WI-20261223-02): kit parts by tools/art/hat_rig.py, rig scale {rig_scale:.2f}."
                             " Code-drawn, no image model. "))
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(ET.tostring(svg, encoding="unicode") + "\n", encoding="utf-8")


def hat_groups(svg: ET.Element) -> list[ET.Element]:
    return [g for g in svg.iter(_q("g")) if g.get("id") == HAT_ID]


def make(src: Path, out: Path, at: tuple[float, float], hat_scale: float = 1.0, rotate: float = 0.0,
         rig_scale: float = 1.0, hat: Path = HAT) -> None:
    if out.exists():
        raise ValueError(f"{out} exists")
    if not MIN_SCALE <= rig_scale <= 1.0:
        raise ValueError(f"rig scale {rig_scale} outside {MIN_SCALE:.2f} to 1.00 (FR-177)")
    svg = parse(src)
    head = head_of(svg)
    if hat_groups(svg):
        raise ValueError(f"{src} already holds a {HAT_ID} group")
    if rig_scale != 1.0:
        scale_rig(svg, rig_scale)
    group = [g for g in parse(hat).iter(_q("g")) if g.get("id") == HAT_ID]
    if len(group) != 1:
        raise ValueError(f"{hat} holds {len(group)} {HAT_ID} groups, want 1")
    g = group[0]
    g.set("data-z", HAT_Z)
    g.set("transform", f"translate({_fmt(at[0])} {_fmt(at[1])}) rotate({_fmt(rotate)}) scale({_fmt(hat_scale)})")
    head.append(g)
    svg.set("data-rig-scale", f"{rig_scale:.2f}")
    svg.insert(0, ET.Comment(f" Christmas copy (WI-20261222-01): shared Santa hat by tools/art/hat_rig.py,"
                             f" rig scale {rig_scale:.2f}. Code-drawn, no image model. "))
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(ET.tostring(svg, encoding="unicode") + "\n", encoding="utf-8")


def self_test() -> int:
    ok = True

    def expect(name, cond):
        nonlocal ok
        print(f"{'ok  ' if cond else 'FAIL'} {name}")
        ok &= bool(cond)

    rig = ('<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64" data-codeart="rig.v1" '
           'data-anchor="32 61"><style>.c-out{stroke:#000;stroke-width:1}</style>'
           '<g id="root" data-pivot="32 61"><g id="hips" data-pivot="32 36"><rect x="30" y="36" width="4" height="25"/>'
           '<g id="head" data-pivot="32 20" data-z="40"><circle cx="32" cy="14" r="6"/></g></g></g></svg>')
    with tempfile.TemporaryDirectory() as td:
        t = Path(td)
        (t / "r.svg").write_text(rig)
        make(t / "r.svg", t / "a.svg", (33, 10), 0.9, -8)
        a = parse(t / "a.svg")
        head = head_of(a)
        expect("one hat group, inside head", len(hat_groups(a)) == 1 and len(hat_groups(head)) == 1)
        expect("hat transform per role", hat_groups(a)[0].get("transform") == "translate(33 10) rotate(-8) scale(0.9)")
        expect("rig scale recorded 1.00", a.get("data-rig-scale") == "1.00")
        make(t / "r.svg", t / "b.svg", (33, 12), rig_scale=0.9)
        b = parse(t / "b.svg")
        expect("head pivot scaled about the anchor", head_of(b).get("data-pivot") == "32 24.1")
        expect("root pivot (on the ground) unchanged", b.find(f"{{{SVG_NS}}}g").get("data-pivot") == "32 61")
        expect("bones carry no transform", all(g.get("transform") is None for g in b.iter(_q("g")) if g.get("data-pivot")))
        expect("slots wrapped in the scale", b.text is None and
               sum(1 for g in b.iter(_q("g")) if (g.get("transform") or "").startswith("translate(32 61) scale(0.9)")) == 2)
        expect("rig scale recorded 0.90", b.get("data-rig-scale") == "0.90")
        for name, kw in (("refuses rig scale 0.89", {"rig_scale": 0.89}), ("refuses rig scale 1.01", {"rig_scale": 1.01})):
            try:
                make(t / "r.svg", t / f"x{name[-4:]}.svg", (0, 0), **kw)
                expect(name, False)
            except ValueError:
                expect(name, True)
        try:
            make(t / "a.svg", t / "c.svg", (0, 0))
            expect("refuses a rig that already wears the hat", False)
        except ValueError:
            expect("refuses a rig that already wears the hat", True)
        try:
            make(t / "r.svg", t / "a.svg", (0, 0))
            expect("refuses an existing output", False)
        except ValueError:
            expect("refuses an existing output", True)
        (t / "n.svg").write_text(rig.replace('id="head"', 'id="skull"'))
        try:
            make(t / "n.svg", t / "d.svg", (0, 0))
            expect("refuses a rig with no head bone", False)
        except ValueError:
            expect("refuses a rig with no head bone", True)

        # New Year kit (WI-20261223-02 FR-216, AC-FE-32)
        kit_rig = rig.replace('<circle cx="32" cy="14" r="6"/></g>', '<circle cx="32" cy="14" r="6"/></g>'
                              '<g id="torso" data-pivot="32 36"><g id="arm_f" data-pivot="34 23"><g id="fore_f" data-pivot="34 29">'
                              '<rect x="33" y="29" width="2" height="5"/></g></g></g>')
        (t / "k.svg").write_text(kit_rig)
        lib = sorted(KIT_DIR.glob("*.svg"))
        kinds = {k: [p.stem for p in lib if p.stem.startswith(k + "-")] for k in PART_BONE}
        expect("kit library: at least 4 headwear, 3 neck, 6 held, 3 pets",
               [len(kinds[k]) for k in ("hw", "nk", "hd", "pt")] >= [4, 3, 6, 3] and all(
                   len(kinds[k]) >= n for k, n in (("hw", 4), ("nk", 3), ("hd", 6), ("pt", 3))))
        expect("every kit part holds one kit-<id> group", all(
            len([g for g in parse(p).iter(_q("g")) if g.get("id") == f"kit-{p.stem}"]) == 1 for p in lib))
        parts = [("head", KIT_DIR / "hw-khanvan.svg", "translate(32 8)"), ("torso", KIT_DIR / "nk-coins.svg", "translate(33 21)"),
                 ("fore_f", KIT_DIR / "hd-sparkler.svg", "translate(34 34)"), ("root", KIT_DIR / "pt-goat.svg", "translate(22 61)")]
        make_kit(t / "k.svg", t / "k1.svg", parts, 1.0)
        k1 = parse(t / "k1.svg")
        got = {b: [g.get("id") for g in bone_of(k1, b) if g.tag == _q("g") and (g.get("id") or "").startswith("kit-")]
               for b in ("head", "torso", "fore_f", "root")}
        expect(f"each part in its bone {got}", got == {"head": ["kit-hw-khanvan"], "torso": ["kit-nk-coins"],
                                                       "fore_f": ["kit-hd-sparkler"], "root": ["kit-pt-goat"]})
        expect("kit parts recorded on the rig", k1.get("data-kit-parts") == "hw-khanvan nk-coins hd-sparkler pt-goat")
        make_kit(t / "k.svg", t / "k2.svg", parts, 1.0)
        expect("two builds of one row are byte-identical", (t / "k1.svg").read_bytes() == (t / "k2.svg").read_bytes())
        for name, args in (("refuses a missing bone", ([("tail", KIT_DIR / "pt-goat.svg", "translate(0 0)")], 1.0)),
                           ("refuses rig scale 0.89", (parts[:1], 0.89)),
                           ("refuses a part on the wrong bone", ([("torso", KIT_DIR / "hw-khanvan.svg", "translate(0 0)")], 1.0))):
            try:
                make_kit(t / "k.svg", t / f"x-{name[-6:]}.svg", *args)
                expect(name, False)
            except ValueError:
                expect(name, True)
        (t / "p.svg").write_text(kit_rig.replace('height="5"/></g>', 'height="5"/><g id="spear" data-pivot="34 34"><rect/></g></g>'))
        try:
            make_kit(t / "p.svg", t / "p1.svg", parts[2:3], 1.0)
            expect("refuses a held item on a signature-prop hand", False)
        except ValueError as e:
            expect("refuses a held item on a signature-prop hand", "spear" in str(e))
        make_kit(t / "p.svg", t / "p2.svg", [parts[0], parts[3]], 1.0)
        expect("the prop hand's role takes headwear and pet without a held item", parse(t / "p2.svg").get("data-kit-parts")
               == "hw-khanvan none none pt-goat")
        km = t / "kits.md"
        km.write_text("| Role | Headwear | Neck | Held | Pet | Transforms | Rig scale |\n|---|---|---|---|---|---|---|\n"
                      "| V099 | hw-khanvan | nk-coins | hd-sparkler | pt-goat | head translate(32 8); torso translate(33 21); "
                      "fore_f translate(34 34); root translate(22 61) | 1.00 |\n")
        row = kit_rows(km)["V099"]
        expect("kits.md row parsed", row["parts"] == ["hw-khanvan", "nk-coins", "hd-sparkler", "pt-goat"] and row["scale"] == 1.0
               and kit_parts(row) == parts)
        code = main([str(t / "k.svg"), "--out", str(t / "k3.svg"), *sum((["--part", f"{b}={p}@{tr}"] for b, p, tr in parts), [])])
        expect("--part repeated builds the same rig", code == 0 and (t / "k3.svg").read_bytes() == (t / "k1.svg").read_bytes())
        code = main([str(t / "k.svg"), "--out", str(t / "k4.svg"), "--kit", "V099", "--kits", str(km)])
        expect("--kit reads the kits.md row", code == 0 and (t / "k4.svg").read_bytes() == (t / "k1.svg").read_bytes())
    print("self-test", "PASS" if ok else "FAIL")
    return 0 if ok else 1


def main(argv=None) -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("rig", nargs="?", type=Path)
    ap.add_argument("--out", type=Path)
    ap.add_argument("--at", nargs=2, type=float, metavar=("X", "Y"))
    ap.add_argument("--hat-scale", type=float, default=1.0)
    ap.add_argument("--rotate", type=float, default=0.0)
    ap.add_argument("--rig-scale", type=float, default=1.0)
    ap.add_argument("--part", action="append", default=[], metavar="BONE=PART.svg@TRANSFORM")
    ap.add_argument("--kit", metavar="ID")
    ap.add_argument("--kits", type=Path, default=KITS)
    ap.add_argument("--self-test", action="store_true")
    a = ap.parse_args(argv)
    if a.self_test:
        return self_test()
    if not (a.rig and a.out) or sum(map(bool, (a.at, a.part, a.kit))) != 1:
        ap.print_usage(sys.stderr)
        return 2
    try:
        if a.kit:
            row = kit_rows(a.kits).get(a.kit)
            if row is None:
                raise ValueError(f"{a.kit} has no row in {a.kits}")
            make_kit(a.rig, a.out, kit_parts(row), row["scale"])
        elif a.part:
            parts = []
            for spec in a.part:
                bone, rest = spec.split("=", 1)
                path, transform = rest.split("@", 1)
                parts.append((bone, Path(path), transform))
            make_kit(a.rig, a.out, parts, a.rig_scale)
        else:
            make(a.rig, a.out, tuple(a.at), a.hat_scale, a.rotate, a.rig_scale)
    except (ValueError, OSError, ET.ParseError) as e:
        print(f"error: {e}", file=sys.stderr)
        return 1
    print(a.out)
    return 0


if __name__ == "__main__":
    sys.exit(main())
