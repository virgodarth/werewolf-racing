#!/usr/bin/env python3
"""Put the shared Santa hat on a copy of a normal rig (WI-20261222-01 FR-177, AC-FE-20 b).

Usage:
  hat_rig.py <normal rig.svg> --out <rig.svg> --at X Y [--hat-scale S] [--rotate DEG] [--rig-scale F]
  hat_rig.py --self-test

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
HAT = Path(__file__).resolve().parents[2] / "art/themes/christmas/santa-hat.svg"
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
    ap.add_argument("--self-test", action="store_true")
    a = ap.parse_args(argv)
    if a.self_test:
        return self_test()
    if not (a.rig and a.out and a.at):
        ap.print_usage(sys.stderr)
        return 2
    try:
        make(a.rig, a.out, tuple(a.at), a.hat_scale, a.rotate, a.rig_scale)
    except (ValueError, OSError, ET.ParseError) as e:
        print(f"error: {e}", file=sys.stderr)
        return 1
    print(a.out)
    return 0


if __name__ == "__main__":
    sys.exit(main())
