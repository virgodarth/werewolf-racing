#!/usr/bin/env python3
"""Put the shared Santa hat on a copy of a normal rig (WI-20261222-01 FR-177, AC-FE-20 b).

Usage:
  hat_rig.py <normal rig.svg> --out <rig.svg> --at X Y [--hat-scale S] [--rotate DEG] [--rig-scale F]
  hat_rig.py <normal rig.svg> --out <rig.svg> --part BONE=PART.svg@TRANSFORM [--part ...] [--rig-scale F]
  hat_rig.py <normal rig.svg> --out <rig.svg> --kit ID [--kits art/themes/newyear/kits.md]
  hat_rig.py <normal rig.svg> --out <rig.svg> --mount art/themes/newyear/mounts/mt-lan.svg --seat-y Y [--rider-scale S]
  hat_rig.py --self-test

--mount (WI-20261223-02 Q-183, A-807): scales the whole rider by S (0.75 to 1.00, FR-218) so its hips land on the
mount's seat at rig y Y, records data-rider-scale and data-mount, and moves every child of the mount part's one
group into the root bone, where the mount's own bones (ln_*, kq_*) can be moved by the anim. The rider's clothes
stay its own; code_anims.py --seated folds its legs.

New Year kit (WI-20261223-02 FR-216): each part of art/themes/newyear/kit/ holds one `kit-<part id>` group and
goes on one bone by its prefix: hw- headwear on head, nk- neck piece on torso, hd- held item on fore_f, pt- pet
on root. --kit takes the role's row of kits.md (| Role | Headwear | Neck | Held | Pet | Transforms | Rig scale |,
"none" for a part left out, transforms as "head translate(X Y); torso ...; fore_f ...; root ..."). Refuses a
missing bone, a part on another bone, a rig scale outside 0.90 to 1.00, and a held item on a hand that already
holds a prop bone (the signature prop). The part ids are recorded as data-kit-parts on the root <svg>.
Visible item (run-ledger ruling 2026-12-24): a 13th column, Item, adds one non-covering item where the leave-out rule
leaves fewer than 2 parts or only small ones: hd-lixi or hd-lantern in the back hand (fore_b, behind the body),
pt-goat or pt-lantern on root (only when Pet is none), or hw-blossompin behind the head; its transform is
"item translate(...)" in Transforms; recorded as data-kit-item. "Try harder" (Virgo, kit gate 3): up to 2 items,
"A + B", the second's transform "item2 translate(...)"; `hd-lixi@waist` or `hd-lantern@waist` hangs at the waist
(hips, z 32), and `pt-lantern@float` is the lantern companion floating beside a pet. theme_gates.py --check-visible measures it.

Copies the rig, optionally scales the whole figure by F (0.90 to 1.00) about the rig's data-anchor, so the
feet stay on the ground line (y = 120 in the packed cell, FR-49), then inserts the one `santa-hat` group of
art/themes/christmas/santa-hat.svg as the last child of the `head` bone with
transform="translate(X Y) rotate(DEG) scale(S)" in the output rig's coordinates. The rig scale is
recorded as data-rig-scale on the root <svg>. Refuses F below 0.90 or above 1.00, a rig with no head bone,
a rig that already holds a hat, and an existing output file.
"""
from __future__ import annotations

import argparse
import re
import sys
import tempfile
import xml.etree.ElementTree as ET
from pathlib import Path

SVG_NS = "http://www.w3.org/2000/svg"
REPO = Path(__file__).resolve().parents[2]
HAT = REPO / "art/themes/christmas/santa-hat.svg"
KIT_DIR, KITS = REPO / "art/themes/newyear/kit", REPO / "art/themes/newyear/kits.md"
MOUNT_DIR = REPO / "art/themes/newyear/mounts"
AURA_DIR = REPO / "art/themes/newyear/aura"
AURA_TOKEN = "#F2A7BC"  # the swirl's petal colour in au-swirl.svg, replaced per faction (A-814)
FACTION_PETAL = {"VILLAGE": "#F2A7BC", "WEREWOLF": "#D8574A", "INDEPENDENT": "#A887D6", "SPECIAL": "#57C28E"}
EARS = REPO / "art/themes/newyear/ears.md"
EARS_ID, EARS_Z = "kit-ears", "50"  # the role's own ear shapes drawn again just over its headwear (49)
MIN_RIDER = 0.75  # FR-218
PART_BONE = {"hw": "head", "nk": "torso", "hd": "fore_f", "pt": "root"}
PART_Z = {"head": "49", "torso": "38", "fore_f": "58", "root": "55"}  # neck piece under the head (40), so a tilting chin covers it (NFR-152)
# visible item (run-ledger ruling 2026-12-24): one non-covering Tết item where the leave-out rule leaves too little
ITEM_PARTS = ("hd-lixi", "hd-lantern", "pt-goat", "pt-lantern", "hw-blossompin")
ITEM_BONE = {"hd": "fore_b", "pt": "root", "hw": "head"}
ITEM_Z = {"fore_b": "6", "root": "55", "head": "39", "hips": "32"}  # back hand over the back arm (5), under the body (30);
# pin under the head (40); waist over the body's slots (30, 31), under the head, the front leg (50) and the front arm (60)
ITEM_SLOT = {"back": "fore_b", "pet": "root", "pin": "head", "waist": "hips", "float": "root"}
SLOT_PARTS = {"waist": ("hd-lixi", "hd-lantern"), "float": ("pt-lantern",)}  # float: the lantern companion beside a pet  # "Try harder" (kit gate 3): @waist, 2 items
MAX_ITEMS = 2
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
    """| Role | Headwear | Neck | Held | Pet | Transforms | Rig scale | Mount | Seat y | Aura | Eye line | Prop | Item |
    (revision 3; a 7-column row of revision 2 has no mount, aura, eye line or prop; a 12-column row has no item).
    Prop and Item may name several, "A + B"."""
    rows = {}
    for line in kits.read_text(encoding="utf-8").splitlines():
        c = [x.strip() for x in line.strip().strip("|").split("|")]
        if len(c) in (7, 12, 13) and len(c[0]) == 4 and c[0][0] in "VWIN" and c[0][1:].isdigit():
            c += ["none", "-", "none", "-", "none"] * (len(c) == 7)
            c += ["none"] * (len(c) == 12)
            none = lambda v: None if v in ("none", "-", "") else v  # noqa: E731
            rows[c[0]] = {"parts": c[1:5], "transforms": dict(tuple(t.strip().split(" ", 1)) for t in c[5].split(";") if t.strip()),
                          "scale": float(c[6]), "mount": none(c[7]), "seat": float(c[8]) if none(c[8]) else None,
                          "aura": none(c[9]), "eye": float(c[10]) if none(c[10]) else None, "prop": none(c[11]),
                          "item": none(c[12])}
    return rows


def ear_cells(ears: Path = EARS) -> dict[str, tuple[str, str]]:
    """ears.md: | Role | Ears | Note |, as {role: (Ears, Note)}."""
    rows = {}
    for line in ears.read_text(encoding="utf-8").splitlines():
        c = [x.strip() for x in line.strip().strip("|").split("|")]
        if len(c) == 3 and len(c[0]) == 4 and c[0][0] in "VWIN" and c[0][1:].isdigit():
            rows[c[0]] = (c[1], c[2])
    return rows


def ear_rows(ears: Path = EARS) -> dict[str, list]:
    """The ears to draw over a hat: the positions of the ear shapes among the head bone's own shapes, or ["bone NAME"], or
    [] for `none` and for `hidden N`, an ear that never shows."""
    return {r: [] if c == "none" or c.startswith("hidden ") else [c] if c.startswith("bone ") else [int(x) for x in c.split(",")]
            for r, (c, _) in ear_cells(ears).items()}


def pts(e: ET.Element) -> list[tuple[float, float]]:
    """Corner points of a shape in its own coordinates (enough for bounds)."""
    f = lambda k: float(e.get(k) or 0)  # noqa: E731
    t = e.tag.split("}")[-1]
    if t == "rect":
        return [(f("x"), f("y")), (f("x") + f("width"), f("y") + f("height"))]
    if t in ("circle", "ellipse"):
        rx, ry = (f("r"), f("r")) if t == "circle" else (f("rx"), f("ry"))
        return [(f("cx") - rx, f("cy") - ry), (f("cx") + rx, f("cy") + ry)]
    v = [float(x) for x in re.findall(r"-?\d+\.?\d*", e.get("d") or e.get("points") or "")]
    return list(zip(v[0::2], v[1::2]))


def head_shapes(svg: ET.Element) -> list[ET.Element]:
    """The head bone's own shapes in document order, without kit parts and nested bones."""
    own = []

    def walk(el: ET.Element) -> None:
        for c in el:
            if not isinstance(c.tag, str) or c.get("data-pivot") is not None or (c.get("id") or "").startswith("kit-"):
                continue
            if c.tag != _q("g"):
                own.append(c)
            walk(c)
    walk(head_of(svg))
    return own


def ear_shapes(svg: ET.Element, positions: list[int]) -> list[ET.Element]:
    """The listed shapes of the head bone."""
    own = head_shapes(svg)
    if positions and max(positions) >= len(own):
        raise ValueError(f"the head has {len(own)} shapes, ears.md names {positions}")
    return [own[i] for i in positions]


def _add_ears(svg: ET.Element, positions: list[int]) -> None:
    """Ears through the hat (Virgo, 2026-12-25): copies of the role's own ear shapes, unchanged, over its headwear."""
    group = ET.Element(_q("g"), {"id": EARS_ID, "data-z": EARS_Z})
    for shape in ear_shapes(svg, positions):
        copy = ET.fromstring(ET.tostring(shape, encoding="unicode"))
        copy.attrib.pop("data-z", None)  # back ear first, front ear last, as listed
        group.append(copy)
    head_of(svg).append(group)


def prop_ids(row: dict) -> list[str]:
    """The Prop cell's bones: every prop of the rig, "A + B" (RV-cr-1-01)."""
    return [q.strip() for q in row["prop"].split("+")] if row.get("prop") else []


def hat_groups_kit(svg: ET.Element) -> list[ET.Element]:
    return [g for g in svg.iter(_q("g")) if (g.get("id") or "").startswith("kit-")]


def faction_of(rid: str) -> str:
    import json
    roster = REPO / "docs/discovery/werewolf-chase/role-roster-195.json"
    return next((r["faction"] for r in json.loads(roster.read_text(encoding="utf-8"))["roles"] if r["id"] == rid), "VILLAGE")


def kit_parts(row: dict) -> list[tuple[str, Path, str]]:
    return [(PART_BONE[p[:2]], KIT_DIR / f"{p}.svg", row["transforms"][PART_BONE[p[:2]]]) for p in row["parts"] if p != "none"]


def make_kit(src: Path, out: Path, parts: list[tuple[str, Path, str]], rig_scale: float = 1.0) -> None:
    if out.exists():
        raise ValueError(f"{out} exists")
    svg = parse(src)
    _add_kit(svg, parts, rig_scale, src)
    _write(svg, out, f" New Year copy (WI-20261223-02): kit parts by tools/art/hat_rig.py, rig scale {rig_scale:.2f}."
                     " Code-drawn, no image model. ")


def _write(svg: ET.Element, out: Path, comment: str) -> None:
    svg.insert(0, ET.Comment(comment))
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(ET.tostring(svg, encoding="unicode") + "\n", encoding="utf-8")


def _add_item(svg: ET.Element, entry: str, transform: str) -> None:
    """The ruling's visible item: a lì xì or lantern in the back hand (or, as `@waist`, hung at the waist), a Goat or
    lantern pet, or a blossom pin behind the head. Refuses a second pet, a back hand that holds a prop, a part twice."""
    pid, _, slot = entry.partition("@")
    if pid not in ITEM_PARTS or (slot and pid not in SLOT_PARTS.get(slot, ())):
        raise ValueError(f"item {entry} is not one of {', '.join(ITEM_PARTS)} (@waist: {SLOT_PARTS['waist']}, "
                         f"@float: {SLOT_PARTS['float']})")
    bone = ITEM_SLOT[slot] if slot else ITEM_BONE[pid[:2]]
    b = bone_of(svg, bone)
    if bone == "root" and slot != "float" and any((g.get("id") or "").startswith("kit-pt-") for g in b):
        raise ValueError(f"the row already has a pet; {pid} cannot be its item")
    if bone == "fore_b" and (props := [g.get("id") for g in b.iter(_q("g")) if g is not b and g.get("data-pivot") is not None]):
        raise ValueError(f"fore_b holds the prop {', '.join(props)}; the item cannot go in the back hand")
    if any(g.get("id") == f"kit-{pid}" for g in svg.iter(_q("g"))):
        raise ValueError(f"the row already wears {pid}")
    g = [g for g in parse(KIT_DIR / f"{pid}.svg").iter(_q("g")) if g.get("id") == f"kit-{pid}"][0]
    g.set("data-z", ITEM_Z[bone])
    g.set("transform", transform)
    b.append(g)


def _add_kit(svg: ET.Element, parts: list[tuple[str, Path, str]], rig_scale: float, src: Path,
             item: list[tuple[str, str]] | None = None) -> None:
    if not MIN_SCALE <= rig_scale <= 1.0:
        raise ValueError(f"rig scale {rig_scale} outside {MIN_SCALE:.2f} to 1.00 (FR-216)")
    if any((g.get("id") or "").startswith("kit-") for g in svg.iter(_q("g"))):
        raise ValueError(f"{src} already holds a kit part")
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
    ears = ear_rows().get(src.name[:4], [])
    if ears and isinstance(ears[0], int) and any(p.stem.startswith("hw-") for _, p, _ in parts):
        _add_ears(svg, ears)
    for entry, transform in item or []:
        _add_item(svg, entry, transform)
    if item:
        svg.set("data-kit-item", " + ".join(e for e, _ in item))
    if rig_scale != 1.0:  # after the parts, so they shrink with the body about the feet
        scale_rig(svg, rig_scale)
    svg.set("data-rig-scale", f"{rig_scale:.2f}")
    svg.set("data-kit-parts", " ".join(ids[b] for b in PART_Z))


def make_mount(src: Path, out: Path, mount: Path, seat_y: float, rider_scale: float = MIN_RIDER) -> None:
    if out.exists():
        raise ValueError(f"{out} exists")
    svg = parse(src)
    _add_mount(svg, mount, seat_y, rider_scale)
    _write(svg, out, f" New Year copy (WI-20261223-02): rider at {rider_scale:.2f} on {mount.stem} by "
                     f"tools/art/hat_rig.py, mount mode; the rider keeps its own clothes. Code-drawn, no image model. ")


def _add_mount(svg: ET.Element, mount: Path, seat_y: float, rider_scale: float = MIN_RIDER) -> None:
    if not MIN_RIDER <= rider_scale <= 1.0:
        raise ValueError(f"rider scale {rider_scale} outside {MIN_RIDER:.2f} to 1.00 (FR-218)")
    hips_y = float(bone_of(svg, "hips").get("data-pivot").split()[1])
    ax = float(svg.get("data-anchor").split()[0])
    anchor = svg.get("data-anchor")
    if rider_scale != 1.0:  # scale about the point that maps the hips onto the seat
        svg.set("data-anchor", f"{_fmt(ax)} {_fmt((seat_y - rider_scale * hips_y) / (1 - rider_scale))}")
        scale_rig(svg, rider_scale)
        svg.set("data-anchor", anchor)
    group = [g for g in parse(mount).iter(_q("g")) if g.get("id") == mount.stem]
    if len(group) != 1:
        raise ValueError(f"{mount} holds {len(group)} {mount.stem} groups, want 1")
    root = bone_of(svg, "root")
    for child in list(group[0]):
        child.set("data-part", "mount")  # so --check-unchanged can take every mount piece out again
        root.append(child)
    svg.set("data-rider-scale", f"{rider_scale:.2f}")
    svg.set("data-mount", mount.stem)


# Each rider's eye (Virgo, 2026-12-26: "Fix the eyes"): its place among the head's shapes, then the long and short side in drawn pixels
# and a nudge x, y in the normal rig's units. At 0.75 of its size an eye falls between pixels, so it is drawn again about two pixels
# large; the nudges were searched so that it shows where the face does, stays clear of the outline and moves no other pixel.
# I144 and W085 have a lens, V004 has no eye, and V017's hair hides it in the normal set too.
RIDER_EYE = {"I131": (3, 2, 1.5, 0, 0), "I133": (3, 1.8, 1.8, -.2, 0), "I141": (2, 2, 1.5, -.6, -.6), "I142": (4, 2, 1.5, -.8, 0),
             "I149": (2, 2, 1.5, -.8, 0), "W079": (4, 2, 1.5, 0, 0), "W081": (2, 2, 1.5, -.4, 0), "W082": (3, 2.2, 1.5, -.8, .2),
             "W084": (4, 1.8, 1.8, -.2, 0), "N178": (3, 2, 1.5, -.6, 0), "N180": (2, 2, 1.5, -1, 0)}


def _add_rider_eye(svg: ET.Element, position: int, long: float, short: float, dx: float, dy: float) -> None:
    """The rider's eye over its scaled original in the same colour, the longer side as in the original."""
    eye = ear_shapes(svg, [position])[0]
    if not re.search(r"c-(ink|eye|gem)\b", eye.get("class") or ""):
        raise ValueError(f"head shape {position} is {eye.get('class')}, not an eye")
    parent, scale = {c: p for p in svg.iter() for c in p}, float(svg.get("data-rider-scale"))
    at = eye
    while at.get("data-z") is None:
        at = parent[at]
    (x0, y0), (x1, y1) = (tuple(f(v) for v in zip(*pts(eye))) for f in (min, max))
    w, h = (v / scale for v in ((long, short) if x1 - x0 > y1 - y0 else (short, long)))
    group = ET.SubElement(parent[eye], _q("g"), {"data-part": "mount"})  # so --check-unchanged can take it out again
    ET.SubElement(group, _q("rect"), {"class": eye.get("class"), "x": _fmt((x0 + x1 - w) / 2 + dx), "y": _fmt((y0 + y1 - h) / 2 + dy),
                                      "width": _fmt(w), "height": _fmt(h), "data-z": _fmt(float(at.get("data-z")) + .05)})


def _add_aura(svg: ET.Element, aura: str, faction: str) -> None:
    text = (AURA_DIR / f"{aura}.svg").read_text(encoding="utf-8").replace(AURA_TOKEN, FACTION_PETAL[faction])
    group = [g for g in ET.fromstring(text).iter(_q("g")) if g.get("id") == aura]
    if len(group) != 1:
        raise ValueError(f"{aura}.svg holds {len(group)} {aura} groups, want 1")
    root = bone_of(svg, "root")
    for child in list(group[0]):
        child.set("data-part", "aura")
        root.append(child)
    svg.set("data-aura", aura)


def build_row(src: Path, out: Path, row: dict, faction: str) -> None:
    """A role's New Year rig from its kits.md row: kit parts, the rig scale, an aura, then a mount (revision 3)."""
    if out.exists():
        raise ValueError(f"{out} exists")
    svg = parse(src)
    entries = [e.strip() for e in row["item"].split("+")] if row.get("item") else []
    if len(entries) > MAX_ITEMS:
        raise ValueError(f"{len(entries)} items; at most {MAX_ITEMS}")
    keys = ["item", "item2"][:len(entries)]
    if any(k not in row["transforms"] for k in keys):
        raise ValueError(f"item {row['item']} needs {' and '.join(keys)} transforms in the Transforms cell")
    item = [(e, row["transforms"][k]) for e, k in zip(entries, keys)]
    _add_kit(svg, kit_parts(row), row["scale"], src, item)
    if row.get("aura"):
        _add_aura(svg, row["aura"], faction)
    if row.get("mount"):
        _add_mount(svg, MOUNT_DIR / f"{row['mount']}.svg", row["seat"])
        if src.name[:4] in RIDER_EYE:
            _add_rider_eye(svg, *RIDER_EYE[src.name[:4]])
    _write(svg, out, f" New Year copy (WI-20261223-02): Tết kit{', ' + row['aura'] if row.get('aura') else ''}"
                     f"{', on ' + row['mount'] if row.get('mount') else ''} by tools/art/hat_rig.py; the role keeps its own "
                     "body and clothes. Code-drawn, no image model. ")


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
        parts = [("head", KIT_DIR / "hw-khanvan.svg", "translate(32 8)"), ("torso", KIT_DIR / "nk-collar-red.svg", "translate(33 21)"),
                 ("fore_f", KIT_DIR / "hd-lixi.svg", "translate(34 34)"), ("root", KIT_DIR / "pt-goat.svg", "translate(22 61)")]
        make_kit(t / "k.svg", t / "k1.svg", parts, 1.0)
        k1 = parse(t / "k1.svg")
        got = {b: [g.get("id") for g in bone_of(k1, b) if g.tag == _q("g") and (g.get("id") or "").startswith("kit-")]
               for b in ("head", "torso", "fore_f", "root")}
        expect(f"each part in its bone {got}", got == {"head": ["kit-hw-khanvan"], "torso": ["kit-nk-collar-red"],
                                                       "fore_f": ["kit-hd-lixi"], "root": ["kit-pt-goat"]})
        expect("kit parts recorded on the rig", k1.get("data-kit-parts") == "hw-khanvan nk-collar-red hd-lixi pt-goat")
        make_kit(t / "k.svg", t / "k9.svg", parts, 0.9)
        k9 = parse(t / "k9.svg")
        hw = [g for g in k9.iter(_q("g")) if g.get("id") == "kit-hw-khanvan"][0]
        wrapped = [g for g in k9.iter(_q("g")) if hw in list(g) and (g.get("transform") or "").startswith("translate(32 61) scale(0.9)")]
        expect("at rig scale 0.90 the parts scale with the body (wrapped like every slot)", len(wrapped) == 1)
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
                      "| V099 | hw-khanvan | nk-collar-red | hd-lixi | pt-goat | head translate(32 8); torso translate(33 21); "
                      "fore_f translate(34 34); root translate(22 61) | 1.00 |\n")
        row = kit_rows(km)["V099"]
        expect("kits.md row parsed", row["parts"] == ["hw-khanvan", "nk-collar-red", "hd-lixi", "pt-goat"] and row["scale"] == 1.0
               and kit_parts(row) == parts)
        code = main([str(t / "k.svg"), "--out", str(t / "k3.svg"), *sum((["--part", f"{b}={p}@{tr}"] for b, p, tr in parts), [])])
        expect("--part repeated builds the same rig", code == 0 and (t / "k3.svg").read_bytes() == (t / "k1.svg").read_bytes())
        code = main([str(t / "k.svg"), "--out", str(t / "k4.svg"), "--kit", "V099", "--kits", str(km)])
        build_row(t / "k.svg", t / "k5.svg", kit_rows(km)["V099"], "VILLAGE")
        expect("--kit builds the kits.md row", code == 0 and (t / "k4.svg").read_bytes() == (t / "k5.svg").read_bytes())

        # revision 3 rows: kit, mount and aura from one kits.md row (AC-FE-32), parts tagged for --check-unchanged
        km3 = t / "kits3.md"
        km3.write_text("| Role | Headwear | Neck | Held | Pet | Transforms | Rig scale | Mount | Seat y | Aura | Eye line | Prop |\n"
                       "|---|---|---|---|---|---|---|---|---|---|---|---|\n"
                       "| V099 | none | nk-collar-red | none | none | torso translate(33 21) | 1.00 | none | - | au-swirl | 13.5 | none |\n"
                       "| W098 | none | nk-collar-red | none | none | torso translate(33 21) | 1.00 | mt-lan | 41 | none | 13 | none |\n")
        rows3 = kit_rows(km3)
        expect("12-column rows parse mount, seat, aura, eye line and prop", rows3["W098"]["mount"] == "mt-lan"
               and rows3["W098"]["seat"] == 41 and rows3["V099"]["aura"] == "au-swirl" and rows3["V099"]["eye"] == 13.5
               and rows3["V099"]["prop"] is None)
        build_row(t / "k.svg", t / "a1.svg", rows3["V099"], "VILLAGE")
        a1 = parse(t / "a1.svg")
        aura = [g for g in a1.iter(_q("g")) if g.get("data-part") == "aura"]
        expect("an aura row adds the two swirl bones to root, tagged aura, recoloured for the faction",
               sorted(g.get("id") for g in aura) == ["au_back", "au_front"] and a1.get("data-aura") == "au-swirl"
               and FACTION_PETAL["VILLAGE"] in ET.tostring(a1, encoding="unicode"))
        build_row(t / "k.svg", t / "a2.svg", rows3["V099"], "WEREWOLF")
        expect("the swirl is recoloured per faction", FACTION_PETAL["WEREWOLF"] in (t / "a2.svg").read_text()
               and FACTION_PETAL["VILLAGE"] not in (t / "a2.svg").read_text())
        build_row(t / "k.svg", t / "a3.svg", rows3["W098"], "INDEPENDENT")
        a3 = parse(t / "a3.svg")
        expect("a mount row seats the rider and tags every mount piece", a3.get("data-mount") == "mt-lan"
               and all(c.get("data-part") == "mount" for c in bone_of(a3, "root") if c.get("id", "").startswith("ln_"))
               and any(c.get("data-part") == "mount" and not c.get("id") for c in bone_of(a3, "root")))
        expect("the kit part on a mounted rider is kept, inside torso", len(hat_groups_kit(a3)) == 1)
        # visible item (run-ledger ruling 2026-12-24, Virgo "Yes, add a visible item"): a 13th column, non-covering
        km4 = t / "kits4.md"
        hdr = ("| Role | Headwear | Neck | Held | Pet | Transforms | Rig scale | Mount | Seat y | Aura | Eye line | Prop | Item |\n"
               "|---|---|---|---|---|---|---|---|---|---|---|---|---|\n")
        km4.write_text(hdr + "| V099 | none | none | none | pt-goat | root translate(20 61); item translate(32 34) | 1.00 | none | - | none "
                       "| 13 | none | hd-lantern |\n"
                       "| V098 | none | none | hd-lixi | none | fore_f translate(34 34); item translate(20 61) | 1.00 | none | - | none "
                       "| 13 | none | pt-goat |\n"
                       "| V097 | none | none | none | pt-goat | root translate(20 61); item translate(29 9) | 1.00 | none | - | none "
                       "| 13 | none | hw-blossompin |\n")
        r4 = kit_rows(km4)
        expect("13-column rows parse the item; 12-column rows have none", r4["V099"]["item"] == "hd-lantern"
               and rows3["V099"]["item"] is None and kit_rows(km)["V099"]["item"] is None)
        (t / "kb.svg").write_text(kit_rig.replace('<g id="arm_f"', '<g id="arm_b" data-pivot="31 23"><g id="fore_b" '
                                                  'data-pivot="31 29"><rect x="30" y="29" width="2" height="5"/></g></g><g id="arm_f"'))
        build_row(t / "kb.svg", t / "i1.svg", r4["V099"], "VILLAGE")
        i1 = parse(t / "i1.svg")
        held_b = [g for g in bone_of(i1, "fore_b").iter(_q("g")) if g.get("id") == "kit-hd-lantern"]
        expect("a hd- item goes in the back hand, behind the body (z 6), recorded as data-kit-item",
               len(held_b) == 1 and held_b[0].get("data-z") == ITEM_Z["fore_b"] and i1.get("data-kit-item") == "hd-lantern"
               and i1.get("data-kit-parts") == "none none none pt-goat")
        build_row(t / "k.svg", t / "i2.svg", r4["V098"], "VILLAGE")
        expect("a pt- item goes on root beside the feet", [g.get("id") for g in bone_of(parse(t / "i2.svg"), "root")
                                                           if (g.get("id") or "").startswith("kit-")] == ["kit-pt-goat"])
        build_row(t / "k.svg", t / "i3.svg", r4["V097"], "VILLAGE")
        pin = [g for g in bone_of(parse(t / "i3.svg"), "head") if g.get("id") == "kit-hw-blossompin"]
        expect("the blossom pin item goes behind the head (z 39, under the head's 40)", len(pin) == 1 and pin[0].get("data-z") == "39")
        expect("a row with no item writes no data-kit-item (pilot rigs rebuild unchanged)",
               parse(t / "a1.svg").get("data-kit-item") is None)
        for name, line in (("refuses an item outside the ruling's list", "| V096 | none | none | none | none | item translate(0 0) "
                            "| 1.00 | none | - | none | 13 | none | hd-fan |"),
                           ("refuses a pet item when the row already has a pet", "| V096 | none | none | none | pt-goat | root "
                            "translate(20 61); item translate(20 61) | 1.00 | none | - | none | 13 | none | pt-lantern |"),
                           ("refuses an item with no item transform", "| V096 | none | none | none | none | | 1.00 | none | - "
                            "| none | 13 | none | pt-goat |")):
            (t / "km5.md").write_text(hdr + line + "\n")
            try:
                build_row(t / "k.svg", t / f"x{len(name)}.svg", kit_rows(t / "km5.md")["V096"], "VILLAGE")
                expect(name, False)
            except ValueError:
                expect(name, True)
        # "Try harder" (Virgo, kit gate 3): a second item, and a lì xì or lantern hung at the waist
        km6 = t / "kits6.md"
        km6.write_text(hdr + "| V095 | none | none | none | pt-goat | root translate(20 61); item translate(32 34); item2 translate(35 33) | "
                       "1.00 | none | - | none | 13 | none | hd-lantern + hd-lixi@waist |\n"
                       "| V094 | none | none | none | pt-goat | root translate(20 61); item translate(32 34); item2 translate(35 33); "
                       "item3 translate(29 9) | 1.00 | none | - | none | 13 | none | hd-lantern + hd-lixi@waist + hw-blossompin |\n"
                       "| V093 | none | none | none | pt-goat | root translate(20 61); item translate(32 34); item2 translate(35 33) | "
                       "1.00 | none | - | none | 13 | none | hd-lantern + hd-lantern@waist |\n")
        r6 = kit_rows(km6)
        build_row(t / "kb.svg", t / "w1.svg", r6["V095"], "VILLAGE")
        w1 = parse(t / "w1.svg")
        waist = [g for g in bone_of(w1, "hips") if g.get("id") == "kit-hd-lixi"]
        expect("a second item at the waist goes on hips in front of the body (z 32), both recorded in data-kit-item",
               len(waist) == 1 and waist[0].get("data-z") == "32" and waist[0].get("transform") == "translate(35 33)"
               and w1.get("data-kit-item") == "hd-lantern + hd-lixi@waist"
               and len([g for g in bone_of(w1, "fore_b") if g.get("id") == "kit-hd-lantern"]) == 1)
        (t / "km7.md").write_text(hdr + "| V092 | none | none | none | pt-goat | root translate(20 61); item translate(32 34); item2 translate(18 44) | "
                                  "1.00 | none | - | none | 13 | none | hd-lixi + pt-lantern@float |\n"
                                  "| V091 | none | none | none | pt-lantern | root translate(20 61); item translate(18 44) | "
                                  "1.00 | none | - | none | 13 | none | pt-goat@float |\n")
        build_row(t / "kb.svg", t / "f1.svg", kit_rows(t / "km7.md")["V092"], "VILLAGE")
        fl = [g for g in bone_of(parse(t / "f1.svg"), "root") if g.get("id") == "kit-pt-lantern"]
        expect("the lantern companion floats beside a Goat pet (@float, on root)", len(fl) == 1 and fl[0].get("transform") == "translate(18 44)")
        try:
            build_row(t / "kb.svg", t / "f2.svg", kit_rows(t / "km7.md")["V091"], "VILLAGE")
            expect("refuses a floating Goat", False)
        except ValueError:
            expect("refuses a floating Goat", True)
        for rid_, name in (("V094", "refuses a third item"), ("V093", "refuses the same part twice")):
            try:
                build_row(t / "kb.svg", t / f"w{rid_}.svg", r6[rid_], "VILLAGE")
                expect(name, False)
            except ValueError:
                expect(name, True)
        (t / "pb.svg").write_text(kit_rig.replace('<g id="arm_f"', '<g id="arm_b" data-pivot="31 23"><g id="fore_b" data-pivot="31 29">'
                                                  '<g id="torch" data-pivot="31 34"><rect/></g></g></g><g id="arm_f"'))
        try:
            build_row(t / "pb.svg", t / "pb1.svg", r4["V099"], "VILLAGE")
            expect("refuses a back-hand item on a hand that holds a prop", False)
        except ValueError as e:
            expect("refuses a back-hand item on a hand that holds a prop", "torch" in str(e))
        expect("the Prop cell may name several bones, A + B (RV-cr-1-01)", prop_ids({"prop": "compass + maproll"}) == ["compass", "maproll"]
               and prop_ids({"prop": None}) == [] and prop_ids({"prop": "staff"}) == ["staff"])
        # ears through the hat (Virgo, 2026-12-25)
        ear_rig = kit_rig.replace('<circle cx="32" cy="14" r="6"/>', '<circle cx="32" cy="14" r="6"/><path data-z="39" d="M28 9 L29 5 L31 8 Z"/>'
                                  '<path data-z="42" d="M32 8 L34 4 L36 8 Z"/>')
        (t / "ear.svg").write_text(ear_rig)
        make_kit(t / "ear.svg", t / "e1.svg", parts[:1], 1.0)
        expect("ear positions count the head's own shapes only, not the hat's", [s.get("d") for s in ear_shapes(parse(t / "e1.svg"), [1, 2])]
               == ["M28 9 L29 5 L31 8 Z", "M32 8 L34 4 L36 8 Z"])
        w100 = REPO / "public/art/sprites/W100/W100.rig.svg"
        for hat, want in (([("head", KIT_DIR / "hw-khandong.svg", "translate(32.5 9.7)")], 1), ([("torso", KIT_DIR / "nk-collar-pink.svg", "translate(35 19)")], 0)):
            make_kit(w100, t / f"earhat{want}.svg", hat, 1.0)
            expect(f"a listed role's ears are drawn over its headwear, and only then ({want})",
                   sum(g.get("id") == EARS_ID for g in head_of(parse(t / f"earhat{want}.svg"))) == want)
        two = parse(t / "ear.svg")
        _add_ears(two, [1, 2])
        got = [g for g in head_of(two) if g.get("id") == EARS_ID][0]
        expect("both ears are copied in order, shape and class kept", [s.get("d") for s in got] == ["M28 9 L29 5 L31 8 Z", "M32 8 L34 4 L36 8 Z"]
               and got.get("data-z") == "50" and all(s.get("data-z") is None for s in got))
        try:
            ear_shapes(two, [9])
            expect("refuses an ear position the head does not have", False)
        except ValueError:
            expect("refuses an ear position the head does not have", True)
        # mounts (WI-20261223-02 Q-183, FR-218, A-807): the rider at 0.75, hips on the seat, the mount in root
        for mount, seat_y in (("mt-lan", 41), ("mt-kieu", 44)):
            out = t / f"{mount}.svg"
            make_mount(t / "k.svg", out, MOUNT_DIR / f"{mount}.svg", seat_y)
            m = parse(out)
            hips = [g for g in m.iter(_q("g")) if g.get("id") == "hips"][0].get("data-pivot").split()
            root = bone_of(m, "root")
            kids = [g.get("id") for g in root if g.tag == _q("g") and g.get("data-pivot")]
            expect(f"{mount}: hips on the seat y {seat_y}, rider scale and mount recorded",
                   abs(float(hips[1]) - seat_y) < 1e-6 and m.get("data-rider-scale") == "0.75" and m.get("data-mount") == mount)
            expect(f"{mount}: the mount's bones sit in root beside hips", "hips" in kids and any(k.startswith(("ln_", "kq_")) for k in kids))
        try:
            make_mount(t / "k.svg", t / "m2.svg", MOUNT_DIR / "mt-lan.svg", 41, rider_scale=0.7)
            expect("refuses a rider under 0.75", False)
        except ValueError:
            expect("refuses a rider under 0.75", True)
        code = main([str(t / "k.svg"), "--out", str(t / "m3.svg"), "--mount", str(MOUNT_DIR / "mt-kieu.svg"), "--seat-y", "44"])
        expect("--mount writes the rig", code == 0 and parse(t / "m3.svg").get("data-mount") == "mt-kieu")
        make_mount(t / "k.svg", t / "m4.svg", MOUNT_DIR / "mt-kieu.svg", 44)
        expect("two builds of a mounted rig are byte-identical", (t / "m3.svg").read_bytes() == (t / "m4.svg").read_bytes())
        rows_now, eyes = kit_rows(), {}
        for rid in ("W081", "V017"):
            build_row(REPO / f"public/art/sprites/{rid}/{rid}.rig.svg", t / f"{rid}.rig.svg", rows_now[rid], "VILLAGE")
            eyes[rid] = [g[0] for g in head_of(parse(t / f"{rid}.rig.svg")).iter(_q("g")) if g.get("data-part") == "mount"]
        expect("a rider's eye is drawn again over its own, two pixels long; a rider without one keeps its head", not eyes["V017"]
               and len(eyes["W081"]) == 1 and "c-eye" in eyes["W081"][0].get("class") and 2 <= .75 * float(eyes["W081"][0].get("width")) <= 2.3)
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
    ap.add_argument("--mount", type=Path)
    ap.add_argument("--seat-y", type=float)
    ap.add_argument("--rider-scale", type=float, default=MIN_RIDER)
    ap.add_argument("--self-test", action="store_true")
    a = ap.parse_args(argv)
    if a.self_test:
        return self_test()
    if not (a.rig and a.out) or sum(map(bool, (a.at, a.part, a.kit, a.mount))) != 1 or (a.mount and a.seat_y is None):
        ap.print_usage(sys.stderr)
        return 2
    try:
        if a.mount:
            make_mount(a.rig, a.out, a.mount, a.seat_y, a.rider_scale)
        elif a.kit:
            row = kit_rows(a.kits).get(a.kit)
            if row is None:
                raise ValueError(f"{a.kit} has no row in {a.kits}")
            build_row(a.rig, a.out, row, faction_of(a.kit))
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
