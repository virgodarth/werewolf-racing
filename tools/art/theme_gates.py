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
  --expect kits|mounts|auras|celebrate <dir>...
  --check-unchanged <dir>       FR-290: the rig minus kit, mount and aura pieces and the scale wrappers equals the normal
                                rig, its bones under one uniform scale; an added back piece fails (FR-292)
  --check-auras <dir>           FR-291: exactly Q-200 (a)'s 21 roles carry the swirl; its front pieces stay low
  --check-occlusion <dir> [--kits kits.md]
                                NFR-152: renders each set with and without its kit; 0 kit pixels over the face (the head
                                below the row's eye line) or any prop of the rig, no two parts overlapping over 10%;
                                the row's Prop names every prop ("A + B"); a failed render fails the set
  --check-visible <dir> [--kits kits.md]
                                ruling 2026-12-24: one item (kit part, visible item, mount, aura) with a median idle
                                area of MIN_VISIBLE (30) px or more at 64 px; a row with under 2 parts has the Item
  --check-ears <dir> [--ears ears.md]
                                Virgo 2026-12-25, "don't hide ears": every ear ears.md lists shows at least 90% of its
                                pixels over the 40 frames, and its top half stands clear of the hat in idle and run; a wolf, or a role described with ears, needs a row
  --check ... [--since COMMIT] [--sets DIR]
                                outfits (WI-20261225-01): an `outfit N` gate row marks a folder that holds a full outfit. It holds
                                no PNG; 39 at least are approved; nothing without such a row changed since COMMIT; each equals its
                                fresh build in DIR. The kit-only checks (kits, unchanged, auras, occlusion, visible, ears) skip
                                these folders: tet_gates.py covers them
  --outfit-list <file> [--gates gates.md]
                                writes the approved outfit ids on one line, comma-separated
  --celebrate-list <dir> [--verify] [--gates gates.md]
                                writes <dir>/celebrate.json from the celebrate gate rows ("celebrate N"); --verify compares

Any other theme with an art/themes/<id>/gates.md (WI-20261227-02), the form of that file as New Year's:
  --theme <id> --check [<theme dir> <gates.md>]
                                folders = index.json ids = gate-row ids; quotes in handoff.md; the cap row exists and is kept;
                                the strip colour rule; every strip 1024 x 128; no folder but role ids, bg, anim, props, ui and
                                stands; a celebrate row for each role with a celebrate clip, and celebrate.json as those rows
                                give it. No role list, hats, mounts or concept sheets are asked for. The two
                                paths default to public/art/themes/<id> and art/themes/<id>/gates.md, for the first two too

Revision 3: every role is a kit role (195); the 15 leaders (delta §2) ride; Q-200 (a)'s 21 roles carry the aura.
--check, --check-kits and --check-sheets also apply the strip colour rule (NFR-107): no opaque colour within
CIEDE2000 10 of #FFD23F, in any of the five WebP strips, that the role's normal strips do not already use.
Every mode that takes a folder of sets fails when it is missing or holds none, and prints how many sets it read.

Outfit roles are the 75 of WI-20261221-02's closing report ("The 75 approved roles"); hat roles are its 120
("The 120 roles not made"). gates.md holds one Markdown table row per gate:
| Gate | Date | Approved ids | Dropped ids | Virgo's words |, ids comma-separated, words quoted verbatim from handoff.md.
Exit 0 pass, 1 fail (one line per failure), 2 usage error.
"""
from __future__ import annotations

import argparse
import hashlib
import subprocess
import json
import math
import re
import shutil
import sys
import tempfile
import xml.etree.ElementTree as ET
from pathlib import Path

import numpy as np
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


LEADERS = ("I131", "I133", "I141", "I142", "I144", "I149", "W079", "W081", "W082", "W084", "W085",  # lân (delta §2)
           "N178", "N180", "V004", "V017")  # kiệu
AURA_ROLES = ("I132", "I136", "I139", "I145", "I148", "N171", "N174", "N177", "N182", "N185", "N188", "V001", "V005",
              "V008", "V011", "V014", "V018", "W080", "W087", "W090", "W093")  # Q-200 (a)
RIG_ANIMATE = (Path.home() / ".claude/plugins/cache/agent-sprite-forge/agent-sprite-forge/0.6.0/skills/codeart2d/scripts"
               / "rig_animate.py")
CLIPS5 = (*ANIMS, "celebrate")
FRONT_MIN_Y = 56.0  # rig y: an aura piece in front of the body stays within 12 px of y = 120 even turned 6 degrees
SHAPES = ("rect", "path", "circle", "ellipse", "polygon", "polyline", "line")
# Rig bones that are worn or part of the body. Kit over clothes is allowed (A-854); any other bone beyond the core ones is
# a prop and must be named in kits.md's Prop column, wherever it hangs (RV-cr-1-01).
WORN = frozenset("""tail tailf tail_b tail_f ear hair ponytail braid curls bun wig mane smoke icicles spines void
    mantle robe skirt cloak cape coat coattail tails scarf scarftail scarf_tail hood veil nightcap cap gown dress kilt cassock
    rags hem shirttail sash bandana tatter strip shardcape fringe collar""".split())
CORE = frozenset(("root", "hips", "torso", "head", "arm_f", "fore_f", "arm_b", "fore_b", "thigh_f", "shin_f", "foot_f",
                  "thigh_b", "shin_b", "foot_b"))
EAR_TOUCH = 1  # px of kit that may touch an ear's top half in one frame: the band's line in the notch between two ears. The
# first W100, whose crown stood behind both ears, had 2 or 3 in almost every frame
EAR_MIN, EAR_FRAME = 0.90, 0.50  # share of each ear's own pixels that must show in each clip, and in any single frame
MIN_SHOWN = 4  # px of the 64 px render: Normal shows 1 or 2 px of V025's thread, which a 0.98 rig scale rounds away
# Overlaps Virgo saw on the kit redraw board and accepted, 2026-12-25 (handoff.md, "WI-20261223-02, kit redraw board").
# (role, part): the most px a frame it had that day; one more px fails.
ACCEPTED = {
    # "Fine as they are (Recommended)": the fan's edge beside the blade
    ("V063", "shovel"): 2,
    # "Fine as they are (Recommended)": the scroll's rim at the raised paw in victory, where Normal draws the paw's own line
    ("W077", "face"): 2, ("W083", "face"): 2, ("W089", "face"): 2, ("W107", "face"): 2, ("W113", "face"): 4,
    # "Fine as they are (Recommended)": the bánh chưng in the hand in front of the staff; the fan's rim under the jaw. Every
    # move of 1 or 2 px was tried and none clears the check
    ("V028", "staff"): 5, ("W123", "face"): 4,
    # "Keep the current ones (Recommended)": the fan's rim under the jaw; moved 2 px back it clears the jaw but shows more
    ("W099", "face"): 4, ("W105", "face"): 4, ("W111", "face"): 3,
}
MIN_OUTFITS = 39  # A-928: with fewer approved outfits every kit stays
MIN_VISIBLE = 30  # px of the 64 px render (120 px of a 128 px strip cell): a "clearly visible" item (ruling 2026-12-24)


def ny_lists() -> dict[str, list[str]]:
    """Revision 3: every role is a kit role; the 15 leaders ride; Q-200 (a)'s 21 roles carry the aura."""
    roster = [r["id"] for r in json.loads(ROSTER.read_text(encoding="utf-8"))["roles"]]
    return {"outfits": [], "kits": roster, "mounts": list(LEADERS), "auras": list(AURA_ROLES), "celebrate": roster}


def rig_of(p: Path) -> ET.Element | None:
    try:
        return ET.parse(p / f"{p.name}.rig.svg").getroot()
    except (OSError, ET.ParseError):
        return None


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


def colours(strip: Path) -> set[tuple[int, int, int]]:
    return {c[1][:3] for c in Image.open(strip).convert("RGBA").getcolors(1 << 24) if c[1][3] > 0}


def colour_errs(set_dir: Path, normal_dir: Path, clips: tuple = CLIPS5) -> list[str]:
    own = set().union(*(colours(normal_dir / f"{a}.webp") for a in ANIMS))
    sig, errs = lab(SIGNAL), []
    for a in clips:
        if not (set_dir / f"{a}.webp").is_file():
            errs.append(f"{set_dir.name} {a}.webp missing, its colours are not checked")
            continue
        near = sorted(c for c in colours(set_dir / f"{a}.webp") - own if de2000(lab(c), sig) < 10)
        errs += [f"{set_dir.name} {a}.webp colour #{r:02x}{g:02x}{b:02x} within CIEDE2000 10 of #FFD23F" for r, g, b in near]
    return errs


def caps(gates: Path) -> tuple[int, int] | None:
    for line in gates.read_text(encoding="utf-8").splitlines():
        cells = [c.strip() for c in line.strip().strip("|").split("|")]
        if len(cells) == 5 and cells[0] == "cap" and (f := re.search(r"folder (\d+)", cells[2])):
            r = re.search(r"role (\d+)", cells[2])
            return int(f.group(1)), int(r.group(1)) if r else ROLE_WEBP_CAP
    return None


def check_kits(d: Path, kits_md: Path, normal: Path, kits: list[str], skip: frozenset = frozenset()) -> list[str]:
    rows, errs = hat_rig.kit_rows(kits_md), []
    for p in folders(d, skip):
        if p.name not in kits:
            continue
        row = rows.get(p.name)
        if row is None:
            errs.append(f"{p.name} kit set has no row in {kits_md.name}")
            continue
        if provenance(p).get("kit_parts") != row["parts"]:
            errs.append(f"{p.name} kit_parts {provenance(p).get('kit_parts')} differ from the row {row['parts']}")
        if provenance(p).get("kit_item") != row["item"]:
            errs.append(f"{p.name} kit_item {provenance(p).get('kit_item')} differs from the row's Item {row['item']}")
        with tempfile.TemporaryDirectory() as td:
            again = Path(td) / f"{p.name}.rig.svg"
            try:
                hat_rig.build_row(normal / p.name / f"{p.name}.rig.svg", again, row, hat_rig.faction_of(p.name))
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
        root = rig_of(p)
        has = root is not None and root.get("data-mount")
        if p.name in mounts and not has:
            errs.append(f"{p.name} is a leader with no mount (FR-218)")
        if has and p.name not in mounts:
            errs.append(f"{p.name} has a mount but is not a leader (FR-218)")
        if not has or p.name not in mounts:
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
        for k in ("idle", "run", "victory", "defeat", "celebrate"):  # FR-218: seated in all five clips
            clip = clips.get(k, {})
            if clip.get("ik"):
                errs.append(f"{p.name} {k} keeps leg IK; a seated rider has none (A-807)")
            for b in ("thigh_f", "thigh_b", "shin_f", "shin_b"):
                values = {json.dumps(v) for _, v in clip.get("tracks", {}).get(b, {}).get("rotate", [[0, None]])}
                if len(values) != 1 or values == {"null"}:
                    errs.append(f"{p.name} {k} {b}: the rider's legs move or are not set (A-807)")
        for a in CLIPS5:
            if not (p / f"{a}.webp").is_file():
                errs.append(f"{p.name} {a}.webp missing")
                continue
            im = Image.open(p / f"{a}.webp").convert("RGBA")
            for c in range(im.width // 128):
                box = im.crop((c * 128, 0, c * 128 + 128, 128)).getchannel("A").getbbox()
                if not box or box[3] != 120:  # feet on y = 120: the lowest opaque row is 119, as in every normal set
                    errs.append(f"{p.name} {a}.webp cell {c} bottom edge {box[3] if box else None}, want 120 (FR-218)")
    print(f"{n} mounted sets checked")
    return errs


def pilot_report(report: Path, d: Path, lists: dict[str, list[str]]) -> list[str]:
    """FR-221 revision 3: (195 x mean kit bytes + 15 x extra bytes of a mounted set + aura roles x extra bytes of an
    aura set + 195 x mean celebrate strip bytes) x 1.15; set bytes leave celebrate.webp out."""
    sets, cel, kind = {}, {}, {}
    for p in folders(d):
        files = [f for f in p.rglob("*") if f.is_file()]
        sets[p.name] = sum(f.stat().st_size for f in files if f.name != "celebrate.webp")
        cel[p.name] = (p / "celebrate.webp").stat().st_size if (p / "celebrate.webp").is_file() else None
        root = rig_of(p)
        kind[p.name] = "mounted" if root is not None and root.get("data-mount") else (
            "aura" if root is not None and root.get("data-aura") else "kit")
    text = report.read_text(encoding="utf-8") if report.is_file() else ""
    lines = text.splitlines()
    errs = []
    for i, n in sets.items():
        m = re.search(rf"^\| {i} \|[^|]*\| (\d+) \| (\d+|-) \|", text, re.M)
        if not m or int(m.group(1)) != n:
            errs.append(f"{i} report gives {m.group(1) if m else 'no row'}, the set holds {n} B without celebrate")
        elif str(cel[i] if cel[i] is not None else "-") != m.group(2):
            errs.append(f"{i} report gives celebrate {m.group(2)}, the file holds {cel[i]} B")
    kit = [n for i, n in sets.items() if kind[i] == "kit"]
    mounted = [n for i, n in sets.items() if kind[i] == "mounted"]
    aura = [n for i, n in sets.items() if kind[i] == "aura"]
    cels = [c for c in cel.values() if c is not None]
    if not (kit and mounted and aura and cels):
        errs.append("no projection: needs a kit set, a mounted set, an aura set and a celebrate clip")
    else:
        mean = lambda xs: sum(xs) / len(xs)  # noqa: E731
        want = round((195 * mean(kit) + len(lists["mounts"]) * (mean(mounted) - mean(kit))
                      + len(lists["auras"]) * (mean(aura) - mean(kit)) + 195 * mean(cels)) * 1.15)
        m = re.search(r"Projection: (\d+) B", text)
        if not m or int(m.group(1)) != want:
            errs.append(f"projection {m.group(1) if m else 'missing'}, recount gives {want} B")
        first = next((k for k, line in enumerate(lines) if re.match(r"\| [VWIN]\d{3} \|", line) or "Projection:" in line), 0)
        if want > WARN_BYTES and not any("warning" in line.lower() for line in lines[:first]):
            errs.append(f"projection {want} B is over {WARN_BYTES}: the report needs a warning first")
    if "frame-rate-pilot-v2.md" not in text:
        errs.append("the report does not link frame-rate-pilot-v2.md")
    return errs


# ---------- revision 3: unchanged characters, auras, celebrate list, occlusion ----------

_N = r"(-?\d+(?:\.\d+)?)"
WRAP = re.compile(rf"translate\({_N} {_N}\) scale\({_N}\) translate\({_N} {_N}\)")  # hat_rig.scale_rig's own form, nothing else


def _wrapper(el: ET.Element) -> tuple[float, float, float] | None:
    """A scale_rig wrapper as (f, tx, ty): it draws p at f p + (tx, ty). None for any other element."""
    m = WRAP.fullmatch(el.get("transform") or "")
    if not m or el.tag != f"{SVG}g" or set(el.attrib) - {"transform", "_w"}:
        return None
    ax, ay, f, bx, by = map(float, m.groups())
    return f, ax + f * bx, ay + f * by


def _strip_added(el: ET.Element) -> list[str]:
    """Remove kit groups, mount and aura pieces and comments; unwrap scale_rig's wrappers, noting on what they held (`_w`)
    the scale and offset they gave it, for check_unchanged to compare. Any other wrapper stays and shows as a difference.
    Returns ids of unknown additions."""
    unknown = []
    for child in list(el):
        if not isinstance(child.tag, str):
            el.remove(child)
            continue
        cid = child.get("id") or ""
        if re.fullmatch(r"kit-ears|kit-(hw|nk|hd|pt)-[a-z-]+", cid) or child.get("data-part") in ("mount", "aura"):
            el.remove(child)
            continue
        if (w := _wrapper(child)) is not None:
            i = list(el).index(child)
            el.remove(child)
            f, tx, ty = map(float, (child.get("_w") or "1 0 0").split())  # an outer wrapper already taken off (a rider's)
            for k, grand in enumerate(list(child)):
                if isinstance(grand.tag, str):
                    grand.set("_w", f"{f * w[0]:.6f} {tx + f * w[1]:.6f} {ty + f * w[2]:.6f}")
                el.insert(i + k, grand)
            unknown += _strip_added(el)  # the unwrapped children are visited again from the start
            return unknown
        unknown += _strip_added(child)
    return unknown


def check_unchanged(d: Path, normal: Path, skip: frozenset = frozenset()) -> list[str]:
    """FR-290: the New Year rig minus kit, mount and aura and the scale wrappers equals the normal rig, its bones moved
    by one uniform scale about one point (the rig scale times a leader's rider scale); FR-292 bans back pieces."""
    errs = []
    for p in folders(d, skip):
        ny, nm = rig_of(p), (ET.parse(normal / p.name / f"{p.name}.rig.svg").getroot()
                             if (normal / p.name / f"{p.name}.rig.svg").is_file() else None)
        if ny is None or nm is None:
            errs.append(f"{p.name} rig missing")
            continue
        s = float(ny.get("data-rig-scale") or 1) * float(ny.get("data-rider-scale") or 1)
        _strip_added(ny)
        _strip_added(nm)
        pivots, diffs, drawn = [], [], []
        known = {e.get("id") for e in nm.iter() if e.get("id")}
        for parent in list(ny.iter()):
            for child in list(parent):
                cid = child.get("id")
                if cid and cid not in known:
                    kind = "back piece (FR-292)" if re.search(r"wing|banner|back|ribbon|cape", cid) else "added element"
                    diffs.append(f"/{cid}: {kind}")
                    parent.remove(child)

        def walk(a: ET.Element, b: ET.Element, path: str, wrap: str = "1 0 0") -> None:
            wrap = b.get("_w") or wrap
            if b.tag.split("}")[-1] in SHAPES:
                drawn.append((path, tuple(map(float, wrap.split()))))
            if a.tag != b.tag:
                diffs.append(f"{path}: {b.tag.split('}')[-1]} where the normal rig has {a.tag.split('}')[-1]}")
                return
            aa = {k: v for k, v in a.attrib.items() if k != "data-pivot"}
            ba = {k: v for k, v in b.attrib.items() if k not in ("data-pivot", "_w")}
            if a is not nm and aa != ba:
                diffs.append(f"{path}: attributes differ")
            if a.get("data-pivot") is not None:
                pivots.append(([float(v) for v in a.get("data-pivot").split()], [float(v) for v in (b.get("data-pivot") or "0 0").split()]))
            ka, kb = list(a), list(b)
            for x, y in zip(ka, kb):
                walk(x, y, f"{path}/{x.get('id') or x.tag.split('}')[-1]}", wrap)
            for y in kb[len(ka):]:
                yid = y.get("id") or y.tag.split("}")[-1]
                kind = "back piece (FR-292)" if re.search(r"wing|banner|back|ribbon|cape", yid) else "added element"
                diffs.append(f"{path}/{yid}: {kind}")
            if len(kb) < len(ka):
                diffs.append(f"{path}: {len(ka) - len(kb)} elements missing")

        walk(nm, ny, "")
        for k in ("viewBox", "width", "height", "data-anchor"):
            if nm.get(k) != ny.get(k):
                diffs.append(f"root {k} differs")
        if abs(s - 1) < 1e-9:
            bad = [p0 for p0, p1 in pivots if max(abs(p0[0] - p1[0]), abs(p0[1] - p1[1])) > 1e-3]
        else:
            centres = [((p1[0] - s * p0[0]) / (1 - s), (p1[1] - s * p0[1]) / (1 - s)) for p0, p1 in pivots]
            cx, cy = centres[0]
            bad = [c for c in centres if max(abs(c[0] - cx), abs(c[1] - cy)) > 0.05]
        if bad:
            diffs.append(f"{len(bad)} bone pivots are not the normal ones under one scale {s:.4f}")
        (x0, y0), (x1, y1) = pivots[0]
        want = (s, x1 - s * x0, y1 - s * y0)  # every shape is drawn under the bones' own scale and offset (RV-cr-1-06)
        diffs += [f"{q}: drawn at scale {f:g} offset {tx:.2f} {ty:.2f}, the bones are at {want[0]:g} {want[1]:.2f} {want[2]:.2f}"
                  for q, (f, tx, ty) in drawn
                  if abs(f - want[0]) > 1e-3 or max(abs(tx - want[1]), abs(ty - want[2])) > 0.05]
        errs += [f"{p.name} {x}" for x in diffs]
    return errs


def _shape_ys(el: ET.Element) -> list[float]:
    ys = []
    for e in el.iter():
        f = lambda k: float(e.get(k) or 0)  # noqa: E731
        t = e.tag.split("}")[-1]
        if t == "rect":
            ys += [f("y"), f("y") + f("height")]
        elif t == "circle":
            ys += [f("cy") - f("r"), f("cy") + f("r")]
        elif t == "ellipse":
            ys += [f("cy") - f("ry"), f("cy") + f("ry")]
        elif t == "path":
            n = [float(v) for v in re.findall(r"-?\d+\.?\d*", e.get("d") or "")]
            ys += n[1::2]
    return ys


def check_auras(d: Path, auras: list[str], skip: frozenset = frozenset()) -> list[str]:
    """FR-291: exactly the aura roles carry the swirl; its front pieces stay low, behind or below everything else."""
    errs = []
    for p in folders(d, skip):
        root = rig_of(p)
        if root is None:
            continue
        has = root.get("data-aura")
        if p.name in auras and not has:
            errs.append(f"{p.name} is an aura role (Q-200) with no aura")
        if has and p.name not in auras:
            errs.append(f"{p.name} has an aura but is not an aura role (Q-200)")
        if not has:
            continue
        front = [g for g in root.iter(f"{SVG}g") if g.get("id") == "au_front"]
        if not front or (min(_shape_ys(front[0])) < FRONT_MIN_Y):
            errs.append(f"{p.name} front aura pieces reach rig y {min(_shape_ys(front[0])) if front else None}, "
                        f"above {FRONT_MIN_Y} (more than 12 px above y = 120 when turned)")
        pieces = [y for g in root.iter() if g.get("data-part") == "aura" for y in _shape_ys(g)]
        if pieces and min(pieces) < 40:
            errs.append(f"{p.name} aura reaches rig y {min(pieces)}, up toward the face")
    return errs


def celebrate_ids(gates: Path) -> list[str]:
    """The ids of the celebrate gate rows (Gate cell 'celebrate N'), less their dropped ids (A-821)."""
    rows = [r for r in gate_rows(gates) if r["gate"].lower().startswith("celebrate")]
    return sorted({i for r in rows for i in r["ids"]} - {i for r in rows for i in r["dropped"]})


def celebrate_list(gates: Path, d: Path, verify: bool) -> list[str]:
    """celebrate.json: celebrate_ids, written, or compared with `verify`."""
    ids = celebrate_ids(gates)
    path = d / "celebrate.json"
    if verify:
        try:
            have = json.loads(path.read_text(encoding="utf-8"))
        except (OSError, ValueError):
            have = None
        return [] if have == ids else [f"{path} holds {have}, the celebrate rows give {ids}"]
    path.write_text(json.dumps(ids) + "\n", encoding="utf-8")
    print(f"{path}: {len(ids)} roles")
    return []


def _render(rig: ET.Element, anim: Path, clips: tuple, out: Path, like: dict | None = None) -> dict[str, Path]:
    """The render's logical frames. {} only for a variant with no shapes; a failed render, or one whose frames differ from
    `like` (the full render's), raises, so it can never read as empty pixels (RV-cr-1-04)."""
    if not any(e.tag.split("}")[-1] in SHAPES for e in rig.iter() if isinstance(e.tag, str)):
        return {}
    rig_file = out.with_suffix(".rig.svg")
    rig_file.write_text(ET.tostring(rig, encoding="unicode"), encoding="utf-8")
    run = subprocess.run([sys.executable, str(RIG_ANIMATE), "--rig", str(rig_file), "--anim", str(anim), "--clips", ",".join(clips),
                          "--output-dir", str(out), "--route", "pixel"], capture_output=True, text=True)
    if run.returncode not in (0, 4):  # 4: published, its own QA status is fail (expected of a lone part)
        raise ValueError(f"render '{out.name}' failed, exit {run.returncode}: {run.stderr.strip()[-300:]}")
    frames = _frame_map(out)
    if not frames or (like is not None and frames.keys() != like.keys()):
        raise ValueError(f"render '{out.name}' has {len(frames)} frames, the full render {len(like or ())}")
    return frames


def _anim_for(anim: Path, rig: ET.Element, out: Path) -> Path:
    """The anim less the tracks of bones the rig lacks (a mount's or an aura's), so the Normal rig can hold the set's poses."""
    data = json.loads(anim.read_text(encoding="utf-8"))
    bones = {g.get("id") for g in rig.iter(f"{SVG}g") if g.get("data-pivot") is not None}
    for clip in data["clips"].values():
        clip["tracks"] = {b: v for b, v in clip["tracks"].items() if b in bones}
    out.write_text(json.dumps(data), encoding="utf-8")
    return out


def _own_bones(rig: ET.Element) -> list[ET.Element]:
    """The role's own bones beyond the core ones: not a mount's or an aura's."""
    added = {e for g in rig.iter() if g.get("data-part") in ("mount", "aura") for e in g.iter()}
    return [g for g in rig.iter(f"{SVG}g") if g.get("data-pivot") is not None and g.get("id") not in CORE and g not in added]


def _zs(rig: ET.Element, gid: str) -> list[float]:
    """The draw order of every shape under the group: data-z, inherited from the groups above it, 0 by default."""
    out = []

    def walk(el: ET.Element, z: float, inside: bool) -> None:
        z, inside = float(el.get("data-z") or z), inside or el.get("id") == gid
        if inside and el.tag.split("}")[-1] in SHAPES:
            out.append(z)
        for c in el:
            walk(c, z, inside)
    walk(rig, 0.0, False)
    return out


def _prop_pixels(prop: np.ndarray, render: np.ndarray, outline: tuple) -> np.ndarray:
    """The prop's own pixels that show in a render: its fill, or its outline where no fill shows. Not eroded: a spear is
    1 or 2 px of fill between outlines (RV-cr-1-02)."""
    shown = (prop[..., 3] > 0) & (prop == render).all(-1)
    fill = shown & (prop[..., :3] != outline).any(-1)
    return fill if fill.any() else shown


def _frame_map(out: Path) -> dict[str, Path]:
    """Logical frame name (clip-NN) to its file: rig_animate stores identical frames once (clips.json maps them)."""
    try:
        cj = json.loads((out / "clips.json").read_text(encoding="utf-8"))
    except (OSError, ValueError):
        return {}
    files = {f["name"]: out / f["file"] for f in cj.get("frames", [])}
    return {f"{c}-{i:02d}": files[n] for c, v in cj.get("clips", {}).items() for i, n in enumerate(v.get("frames", []))}


def _load(m: dict[str, Path], name: str, like: np.ndarray) -> np.ndarray:
    return np.array(Image.open(m[name]).convert("RGBA")) if name in m else np.zeros_like(like)


def _items(rig: ET.Element) -> dict:
    """The role's Tết items as keep-functions: each kit- group (parts and the visible item), the mount, the aura."""
    items = {g.get("id"): (lambda e, k=g.get("id"): e.get("id") == k) for g in rig.iter(f"{SVG}g")
             if (g.get("id") or "").startswith("kit-") and g.get("id") != hat_rig.EARS_ID}
    for k in ("mount", "aura"):
        if any(e.get("data-part") == k for e in rig.iter()):
            items[k] = lambda e, k=k: e.get("data-part") == k
    return items


def visible_areas(p: Path, clips: tuple = ("idle",)) -> dict[str, list[int]]:
    """Per item, per logical frame: its own pixels that show in the full render (64 px), so covered parts count less."""
    rig, anim = rig_of(p), p / f"{p.name}.anim.json"
    out = {}
    with tempfile.TemporaryDirectory() as td:
        t = Path(td)
        full = _render(rig, anim, clips, t / "full")
        for i, (k, keep) in enumerate(_items(rig).items()):
            alone = _render(_keep_only(rig, keep), anim, clips, t / f"p{i}", full)
            areas = []
            for name in sorted(full):
                a = _load(full, name, None)
                px = _load(alone, name, a)
                areas.append(int(((px[..., 3] > 0) & (a == px).all(-1)).sum()))
            out[k] = areas
    return out


def check_visible(d: Path, kits_md: Path, skip: frozenset = frozenset()) -> list[str]:
    """Visible item (ruling 2026-12-24): each set has an item (kit part, the visible item, mount or aura) whose median
    idle area is at least MIN_VISIBLE px; a row left with fewer than 2 parts (mount and aura count) has the Item column."""
    rows, errs = hat_rig.kit_rows(kits_md), []
    for p in folders(d, skip):
        row, rig = rows.get(p.name), rig_of(p)
        if row is None or rig is None:
            errs.append(f"{p.name} needs a kits.md row and a rig")
            continue
        n = sum(x != "none" for x in row["parts"]) + bool(row["mount"]) + bool(row["aura"])
        if n < 2 and not row["item"]:
            errs.append(f"{p.name} has {n} part(s) after the leave-out rule and no Item: it needs the visible item")
        try:
            med = {k: int(np.median(v)) for k, v in visible_areas(p).items()}
        except ValueError as e:
            errs.append(f"{p.name} {e}")
            continue
        if not any(v >= MIN_VISIBLE for v in med.values()):
            errs.append(f"{p.name} no clearly visible item: median idle px {med}, want one at {MIN_VISIBLE} or more")
        print(f"{p.name}: median idle px {med}")
    return errs


def _keep_only(rig: ET.Element, keep) -> ET.Element:
    """A copy of the rig with every shape removed except those under an element for which keep(el) is true."""
    copy = ET.fromstring(ET.tostring(rig, encoding="unicode"))

    def walk(el: ET.Element, kept: bool) -> None:
        for child in list(el):
            k = kept or keep(child)
            if child.tag.split("}")[-1] in SHAPES and not k:
                el.remove(child)
            else:
                walk(child, k)
    walk(copy, False)
    return copy


def _bare(rig: ET.Element) -> ET.Element:
    """A copy of the rig without its kit groups."""
    copy = ET.fromstring(ET.tostring(rig, encoding="unicode"))
    for parent in list(copy.iter()):
        for g in [g for g in parent if (g.get("id") or "").startswith("kit-")]:
            parent.remove(g)
    return copy


def _ear_row_errs(rid: str, cell: str, note: str, worn: bool) -> list[str]:
    """What an ears.md row must be, read from the Normal rig, not from the row: hat_rig.py draws from the same file, so a
    wrong row would be wrong in the drawing and in the check (RV-cr-3-02)."""
    errs, at = [], [int(x) for x in cell.removeprefix("hidden ").split(",")] if cell != "none" and not cell.startswith("bone ") else []
    if (cell.startswith("hidden ") or len(at) != 2) and note in ("", "-"):
        errs.append(f"{rid} row `{cell}` is not two ears, and its note gives no reason")
    if worn and cell == "none":
        errs.append(f"{rid} wears Tết headwear, so `none` is not enough: name the shape as `hidden N`")
    boxes = []
    for s in hat_rig.head_shapes(ET.parse(NORMAL / rid / f"{rid}.rig.svg").getroot()):
        p = hat_rig.pts(s)
        boxes.append((min(x for x, _ in p), min(y for _, y in p), max(x for x, _ in p), max(y for _, y in p)))
    if at and max(at) >= len(boxes):
        return [*errs, f"{rid}: the head has {len(boxes)} shapes, ears.md names {at}"]
    left, top, right, low = skull = max(boxes, key=lambda b: (b[2] - b[0]) * (b[3] - b[1]))
    for i in at:
        x0, y0, x1, y1 = boxes[i]
        middle = ((x0 + x1) / 2 - left) / (right - left)
        if boxes[i] == skull or (y1 - top) / (low - top) > 0.45 or not (middle <= 0.2 or (middle <= 0.65 and y0 <= top - 1)):
            errs.append(f"{rid} shape {i} is not an ear: it does not stand on top of the head or sit high at its back")
    if worn:
        errs += [f"{rid} shape {i} stands above the head under Tết headwear, and the row does not name it"
                 for i, b in enumerate(boxes) if b != skull and b[1] <= top - 1 and i not in at]
    return errs


def _ear_loss(name: str, shown: dict[str, tuple[int, int]]) -> list[str]:
    """shown: frame to (pixels of the ear that show, pixels that show without the kit)."""
    errs = []
    for clip in dict.fromkeys(k.rsplit("-", 1)[0] for k in shown):
        have, want = (sum(v[j] for k, v in shown.items() if k.rsplit("-", 1)[0] == clip) for j in (0, 1))
        if want and have / want < EAR_MIN:
            errs.append(f"{name} shows {have} of {want} px in {clip} ({have / want:.0%}), under {EAR_MIN:.0%}")
    if low := [f"{k} {h} of {w}" for k, (h, w) in shown.items() if h < EAR_FRAME * w]:
        errs.append(f"{name} shows under half in one frame: " + ", ".join(low))
    return errs


def check_ears(d: Path, ears_md: Path, clips: tuple = CLIPS5, skip: frozenset = frozenset()) -> list[str]:
    """Virgo, 2026-12-25: "don't hide ears". Each listed ear shows at least EAR_MIN of the pixels it shows without the kit,
    in every clip, and EAR_FRAME of them in every frame; without the kit the rig is Normal's (--check-unchanged). A role whose rig describes a wolf or ears
    needs an ears.md row, and the row itself is checked (_ear_row_errs). In idle and run the top half of each ear
    also keeps the background it borders without the kit: a crown behind it turns the ear into part of the hat.
    An ear with a bone of its own hangs down (V012), so only the EAR_MIN rule applies to it."""
    cells, errs = hat_rig.ear_cells(ears_md), []
    for p in folders(d, skip):
        rig = rig_of(p)
        if rig is None:
            errs.append(f"{p.name} rig missing")
            continue
        if p.name not in cells:
            words = re.search(r"<!--(.*?)-->", (NORMAL / p.name / f"{p.name}.rig.svg").read_text(encoding="utf-8"), re.S)
            if p.name[0] == "W" or (words and re.search(r"\bears?\b|\bwolf|\bcub\b", words.group(1), re.I)):
                errs.append(f"{p.name} is a wolf or its description names ears, and it has no row in {ears_md.name}")
            continue
        cell, note = cells[p.name]
        worn = any((g.get("id") or "").startswith("kit-hw-") for g in hat_rig.head_of(rig).iter(f"{SVG}g"))
        wrong = _ear_row_errs(p.name, cell, note, worn)
        errs += wrong
        if wrong or cell == "none":
            continue
        hidden, hangs = cell.startswith("hidden "), cell.startswith("bone ")  # V012's floppy ear hangs from its root under the
        # hat: no top half stands up
        bare, anim, outline = _bare(rig), p / f"{p.name}.anim.json", tuple(int(rig.get("data-outline")[k:k + 2], 16) for k in (1, 3, 5))
        try:
            if hangs:
                marked = [g for g in bare.iter(f"{SVG}g") if g.get("id") == cell.removeprefix("bone ")]
            else:
                marked = hat_rig.ear_shapes(bare, [int(x) for x in cell.removeprefix("hidden ").split(",")])
            for i, e in enumerate(marked):
                e.set("data-ear", str(i))
            with tempfile.TemporaryDirectory() as td:
                t = Path(td)
                full = _render(rig, anim, clips, t / "full")
                nokit = _render(bare, anim, clips, t / "bare", full)
                alone = [_render(_keep_only(bare, lambda e, i=i: e.get("data-ear") == str(i)), anim, clips, t / f"e{i}", full)
                         for i in range(len(marked))]
                for i, ear in enumerate(alone):
                    shown, lost = {}, {}
                    for name in full:
                        a, b, x = (_load(m, name, None) for m in (full, nokit, ear))
                        own = _prop_pixels(x, b, outline) & (x[..., :3] != outline).any(-1)
                        shown[name] = (int((own & (a == b).all(-1)).sum()), int(own.sum()))
                        ys = np.nonzero((x[..., 3] > 0).any(1))[0]
                        if not hangs and name.startswith(("idle-", "run-")) and len(ys):
                            top = (x[..., 3] > 0) & (b[..., 3] > 0)
                            top[(ys[0] + ys[-1]) // 2 + 1:] = False
                            beside = np.zeros_like(top)
                            beside[1:] |= top[:-1]
                            beside[:-1] |= top[1:]
                            beside[:, 1:] |= top[:, :-1]
                            beside[:, :-1] |= top[:, 1:]
                            if n := int((beside & (b[..., 3] == 0) & (a[..., 3] > 0)).sum()):
                                lost[name] = n  # kept only over EAR_TOUCH, below
                    have, want = (sum(v[j] for v in shown.values()) for j in (0, 1))
                    print(f"{p.name}: ear {i + 1} of {len(alone)} shows {have} of {want} px")
                    if hidden:
                        if want:
                            errs.append(f"{p.name} ear {i + 1} shows {want} px without the kit, so it is not hidden")
                        continue
                    if lost := {k: n for k, n in lost.items() if n > EAR_TOUCH}:
                        errs.append(f"{p.name} ear {i + 1}: the kit stands behind its top half: " + ", ".join(f"{k} {n}" for k, n in lost.items()))
                    if not want:
                        errs.append(f"{p.name} ear {i + 1} never shows, even without the kit: list it as `hidden N` with a reason")
                    errs += _ear_loss(f"{p.name} ear {i + 1}", shown)
        except ValueError as e:
            errs.append(f"{p.name} {e}")
    return errs


def _accepted(rid: str, part: str, px: int) -> bool:
    return px <= ACCEPTED.get((rid, part), 0)


def check_occlusion(d: Path, kits_md: Path, clips: tuple = CLIPS5, skip: frozenset = frozenset()) -> list[str]:
    """NFR-152: per frame, 0 kit pixels over the face (the head below the eye line) or over any prop of the rig, and no
    two kit parts covering more than 10% of the smaller one's pixels; kit over clothes is allowed (A-854). The row's Prop
    must name every bone that is neither core nor WORN. A prop that Normal shows in a frame must have a guarded pixel there.
    shortcut: what is drawn without a bone of its own cannot be named and is not measured: V071's key, and head pieces under
    Tết headwear such as N177's pushed-up mask and N192's gear. Look at those by eye, or give them a bone when redrawn."""
    rows, errs = hat_rig.kit_rows(kits_md), []
    for p in folders(d, skip):
        row, rig, anim = rows.get(p.name), rig_of(p), p / f"{p.name}.anim.json"
        if row is None or rig is None or not anim.is_file():
            errs.append(f"{p.name} needs a kits.md row, a rig and an anim file")
            continue
        kits = [k for k in _items(rig) if k.startswith("kit-")]  # the ears drawn over a hat are the role's own
        bare = _keep_only(rig, lambda e: not (e.get("id") or "").startswith("kit-"))
        for g in [g for g in bare.iter(f"{SVG}g") if (g.get("id") or "").startswith("kit-")]:
            for parent in bare.iter():
                if g in list(parent):
                    parent.remove(g)
        props = hat_rig.prop_ids(row)
        hung = [g.get("id") for g in _own_bones(rig) if g.get("id") not in WORN]
        if gone := [q for q in props if q not in hung]:
            errs.append(f"{p.name} Prop names {', '.join(gone)}, which its rig does not have")
        if unlisted := [q for q in hung if q not in props]:
            errs.append(f"{p.name} rig has {', '.join(unlisted)}, not in the row's Prop: name it, or list it in WORN if it is worn")
        head_only = _keep_only(rig, lambda e: e.get("id") == "head")  # the head's own shapes; its kit is cut below
        for g in [g for g in head_only.iter(f"{SVG}g") if (g.get("id") or "").startswith("kit-")]:
            for parent in head_only.iter():
                if g in list(parent):
                    parent.remove(g)
        guard = _keep_only(rig, lambda e: False)  # the face box alone: the head's bounds below the eye line
        head = next(g for g in guard.iter(f"{SVG}g") if g.get("id") == "head")
        src_head = next(g for g in rig.iter(f"{SVG}g") if g.get("id") == "head")
        ctx = head  # the innermost scale wrapper of the head's own shapes, so the face box scales with them
        while True:
            wraps = [c for c in ctx if c.tag == f"{SVG}g" and c.get("data-pivot") is None and not (c.get("id") or "")
                     and "scale(" in (c.get("transform") or "")]
            if not wraps:
                break
            ctx = wraps[0]
        own = [e for e in src_head.iter() if e.tag.split("}")[-1] in SHAPES
               and not any((a.get("id") or "").startswith("kit-") for a in src_head.iter(f"{SVG}g") if e in list(a.iter()))]
        xs = []
        for e in own:
            f = lambda k: float(e.get(k) or 0)  # noqa: E731
            t = e.tag.split("}")[-1]
            xs += ([f("x"), f("x") + f("width")] if t == "rect" else [f("cx") - f("r") - f("rx"), f("cx") + f("r") + f("rx")]
                   if t in ("circle", "ellipse") else [float(v) for v in re.findall(r"-?\d+\.?\d*", e.get("d") or "")][0::2])
        ys = [y for e in own for y in _shape_ys(e)]
        ET.SubElement(ctx, f"{SVG}rect", {"x": f"{min(xs):.2f}", "y": f"{row['eye']:.2f}", "width": f"{max(xs) - min(xs):.2f}",
                                         "height": f"{max(ys) - row['eye']:.2f}", "fill": "#ff00ff", "data-z": "99"})
        parts = {k: _keep_only(rig, lambda e, k=k: e.get("id") == k) for k in kits}
        normal_rig = ET.parse(NORMAL / p.name / f"{p.name}.rig.svg").getroot()
        outline = tuple(int((rig.get("data-outline") or "#000000")[k:k + 2], 16) for k in (1, 3, 5))
        with tempfile.TemporaryDirectory() as td:
            t = Path(td)
            try:
                full = _render(rig, anim, clips, t / "full")
                nokit, box, heads = (_render(v, anim, clips, t / n, full) for n, v in (("bare", bare), ("box", guard), ("head", head_only)))
                alone = {k: _render(v, anim, clips, t / f"p{i}", full) for i, (k, v) in enumerate(parts.items())}
                prop_px = {q: _render(_keep_only(rig, lambda e, q=q: e.get("id") == q), anim, clips, t / f"q{i}", full)
                           for i, q in enumerate(props)}
                n_anim = _anim_for(anim, normal_rig, t / "normal.anim.json")  # the Normal rig in this set's own poses
                n_full = _render(normal_rig, n_anim, clips, t / "n-full", full) if props else {}
                n_prop = {q: _render(_keep_only(normal_rig, lambda e, q=q: e.get("id") == q), n_anim, clips, t / f"n{i}", full)
                          for i, q in enumerate(props)}
            except ValueError as e:
                errs.append(f"{p.name} {e}")
                continue
            # only a part drawn above some of the prop can cover it; one drawn below can only shift a line pixel beside it
            above = {q: [k for k in kits if max(_zs(rig, k)) >= min(_zs(rig, q), default=math.inf)] for q in props}
            over_head = [k for k in kits if max(_zs(rig, k)) >= min(_zs(head_only, "head"))]
            overlap, over, blind = 0, {q: {} for q in ("face", *props)}, {q: [] for q in props}
            for name in sorted(full):  # every logical frame: a part that holds still is stored once
                a = _load(full, name, None)
                load = lambda m: _load(m, name, a)  # noqa: E731
                b = load(nokit)
                part_px = {k: load(v) for k, v in alone.items()}
                # a part covers what changes inside its own silhouette, whatever colour it changes to: where two shapes
                # meet the pixel route paints a line, so V071's scroll turned its key into line pixels, not scroll red
                kit = {k: (a != b).any(-1) & (px[..., 3] > 0) for k, px in part_px.items()}
                shows = lambda ks: np.any([kit[k] for k in ks] or [np.zeros(a.shape[:2], bool)], axis=0)  # noqa: E731
                if n := int((shows(over_head) & (load(box)[..., 3] > 0) & _prop_pixels(load(heads), b, outline)).sum()):
                    over["face"][name] = n
                for q in props:
                    guarded = _prop_pixels(load(prop_px[q]), b, outline)
                    if n := int((shows(above[q]) & guarded).sum()):
                        over[q][name] = n
                    if not guarded.any() and _prop_pixels(load(n_prop[q]), load(n_full), outline).sum() >= MIN_SHOWN:
                        blind[q].append(name)
                masks = {k: v[..., 3] > 0 for k, v in part_px.items()}
                names = list(masks)
                for i in range(len(names)):
                    for j in range(i + 1, len(names)):
                        small = min(masks[names[i]].sum(), masks[names[j]].sum())
                        if small and (masks[names[i]] & masks[names[j]]).sum() / small > 0.10:
                            overlap += 1
                            errs.append(f"{p.name} {name}: {names[i]} and {names[j]} overlap more than 10%")
            for q, hit in over.items():
                if hit:
                    line = (f"{p.name} {sum(hit.values())} kit pixels over the {'face' if q == 'face' else f'prop {q}'}: "
                            + ", ".join(f"{k} {n}" for k, n in hit.items()))
                    if _accepted(p.name, q, max(hit.values())):
                        print(f"accepted touch: {line}")
                    else:
                        errs.append(line)
            for q in props:
                if blind[q] and row.get("mount"):  # is it the lân or kiệu Virgo approved, and nothing else, that hides it?
                    for parent in bare.iter():
                        for g in [g for g in parent if g.get("data-part") == "mount"]:
                            parent.remove(g)
                    off = _render(bare, _anim_for(anim, bare, t / "off.anim.json"), clips, t / f"off-{q}", full)
                    hidden = [k for k in blind[q] if _prop_pixels(_load(prop_px[q], k, None), _load(off, k, None), outline).any()]
                    print(f"{p.name}: the mount hides the prop {q} in {', '.join(hidden) or 'no frame'}; the rider's size loses it in "
                          f"{', '.join(k for k in blind[q] if k not in hidden) or 'no frame'}")  # 0.75, "OK as drawn", kit gate 3
                    blind[q] = []
                if blind[q]:
                    errs.append(f"{p.name} shows nothing of the prop {q} that Normal shows, so nothing is guarded: {', '.join(blind[q])}")
            print(f"{p.name}: {len(kits)} kit parts, {sum(over['face'].values())} pixels over the face, "
                  f"{sum(sum(v.values()) for q, v in over.items() if q != 'face')} over {len(props)} props, {overlap} overlapping frames")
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


def folders(d: Path, skip: frozenset = frozenset()) -> list[Path]:
    """Role folders only: a theme's bg/, anim/, props/ and ui/ are outside the role checks and the character cap; stands/ is
    outside the role checks."""
    return sorted(p for p in d.iterdir() if p.is_dir() and ID.fullmatch(p.name) and p.name not in skip) if d.is_dir() else []


def gate_rows(gates: Path) -> list[dict]:
    rows = []
    for line in gates.read_text(encoding="utf-8").splitlines():
        cells = [c.strip() for c in line.strip().strip("|").split("|")]
        if not line.lstrip().startswith("|") or len(cells) != 5 or cells[0] in ("Gate", "") or set(cells[0]) <= set("-: "):
            continue
        rows.append({"gate": cells[0], "date": cells[1], "ids": ID.findall(cells[2]), "dropped": ID.findall(cells[3]),
                     "quote": cells[4].strip().strip('"').strip("“”")})
    return rows


def outfit_ids(gates: Path) -> list[str]:
    """Roles whose folder holds an approved outfit (WI-20261225-01): the ids of the `outfit N` rows, less what a later one drops."""
    ids: set[str] = set()
    for r in gate_rows(gates):
        if r["gate"].lower().startswith("outfit"):
            ids = (ids | set(r["ids"])) - set(r["dropped"])
    return sorted(ids)


def is_outfit(p: Path) -> bool:
    rig = rig_of(p)
    return rig is not None and rig.get("data-tet-outfit") is not None


def outfit_skip(d: Path, gates: Path) -> frozenset:
    """What the kit-only checks leave to tet_gates.py: a folder that has an outfit row and holds an outfit. A row without
    the outfit, or an outfit without a row, is still checked as a kit, and --check names it."""
    ids = set(outfit_ids(gates))
    return frozenset(p.name for p in folders(d) if p.name in ids and is_outfit(p))


def check_outfits(theme: Path, gates: Path, since: str | None = None, sets: Path | None = None) -> list[str]:
    ids, errs = outfit_ids(gates), []
    if ids and len(ids) < MIN_OUTFITS:
        errs.append(f"{len(ids)} outfits approved, under {MIN_OUTFITS}: every kit stays (FR-406)")
    for p in folders(theme):
        if is_outfit(p) != (p.name in ids):
            errs.append(f"{p.name} " + ("has an outfit row but holds a kit" if p.name in ids else "holds an outfit without an outfit row"))
        if p.name in ids and (pngs := sorted(f.name for f in p.glob("*.png"))):
            errs.append(f"{p.name} outfit folder holds {', '.join(pngs)}; outfits ship WebP only (NFR-201)")
    if since:
        git = lambda *a: subprocess.run(["git", "-C", str(theme), *a], capture_output=True, text=True)  # noqa: E731
        diff, new = git("diff", "--name-only", "--relative", since, "--", "."), git("ls-files", "--others", "--exclude-standard", "--", ".")
        if diff.returncode or new.returncode:
            return [*errs, f"--since {since}: {(diff.stderr or new.stderr).strip()}"]
        for name in sorted({x.split("/")[0] for x in (diff.stdout + new.stdout).splitlines()} - set(ids)):
            errs.append(f"{name} changed since {since} and has no outfit row (FR-406)")
    if sets:
        read = lambda p: {f.name: f.read_bytes() for f in p.iterdir()} if p.is_dir() else None  # noqa: E731
        for i in ids:
            a, b = read(theme / i), read(sets / i)
            if b is None or a != b:
                errs.append(f"{i} " + ("has no fresh build in" if b is None else "differs from its fresh build in") + f" {sets}")
    print(f"{len(ids)} outfits approved")
    return errs


def added_errs(theme: Path, gates: Path, normal: Path) -> list[str]:
    """What --check adds for a theme after Christmas and New Year; its celebrate clips are optional."""
    errs = [f"{d.name}/ is neither a role id nor bg, anim, props, ui or stands" for d in sorted(theme.iterdir())
            if d.is_dir() and not ID.fullmatch(d.name) and d.name not in ("bg", "anim", "props", "ui", "stands")] if theme.is_dir() else []
    clips, approved = {p.name for p in folders(theme) if (p / "celebrate.webp").is_file()}, set(celebrate_ids(gates))
    errs += [f"{i} celebrate.webp has no celebrate row in {gates.name}" for i in sorted(clips - approved)]
    errs += [f"{i} has a celebrate row in {gates.name} but no celebrate.webp" for i in sorted(approved - clips)]
    if approved or (theme / "celebrate.json").exists():
        errs += celebrate_list(gates, theme, True)
    for p in folders(theme):
        if not (normal / p.name).is_dir():
            errs.append(f"{p.name} is no role: it has no set in {normal}")
            continue
        bad = []
        for f in sorted(p.glob("*.webp")):
            try:
                with Image.open(f) as im:
                    im.load()
                    if im.size != (1024, 128):
                        bad.append(f"{p.name} {f.name} is {im.size[0]}x{im.size[1]}, want 1024x128")
            except (OSError, ValueError, SyntaxError) as e:
                bad.append(f"{p.name} {f.name} unreadable: {e}")
        errs += bad or colour_errs(p, normal / p.name, CLIPS5 if p.name in clips else ANIMS)
    return errs


def check(theme: Path, gates: Path, handoff: Path = HANDOFF, newyear: bool = False, since: str | None = None,
          sets: Path | None = None, added: bool = False, normal: Path = NORMAL) -> list[str]:
    """`added`: a theme after Christmas and New Year (added_errs)."""
    errs = []
    folder_cap, role_cap = FOLDER_CAP, ROLE_WEBP_CAP
    if added and not folders(theme):  # nothing to check is a failure, not a pass
        errs.append(f"{theme} is missing or holds no role set")
    if newyear or added:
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
    gated = set()  # character rows in order, less what a later gate drops; a celebrate row approves a clip only (RV-cr-1-07)
    for r in rows:
        if not r["gate"].lower().startswith("celebrate"):
            gated = (gated | set(r["ids"])) - set(r["dropped"])
    for name, s in (("index.json", set(listed)), ("gates.md", gated)):
        for i in sorted(present - s):
            errs.append(f"{i} folder not listed in {name}")
        for i in sorted(s - present):
            errs.append(f"{i} listed in {name} but no folder")
    text = handoff.read_text(encoding="utf-8") if handoff.is_file() else ""
    for r in rows:
        if not r["quote"] or r["quote"] not in text:
            errs.append(f"gate {r['gate']} quote not found in {handoff.name}: {r['quote']!r}")
    total = sum(f.stat().st_size for f in theme.rglob("*") if f.is_file() and f.relative_to(theme).parts[0] not in ("bg", "anim", "props", "ui"))  # stands/ counts (WI-20261224-01 R18)
    if total > folder_cap:
        errs.append(f"folder {total} bytes over {folder_cap}")
    for p in folders(theme):
        w = sum((p / f"{a}.webp").stat().st_size for a in ANIMS if (p / f"{a}.webp").is_file())
        if w > role_cap:
            errs.append(f"{p.name} webp strips {w} bytes over {role_cap}")
        if newyear:
            errs += colour_errs(p, NORMAL / p.name)
    return errs + (check_outfits(theme, gates, since, sets) if newyear else []) + (added_errs(theme, gates, normal) if added else [])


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
    test = {"mounts": lambda p: (r := rig_of(p)) is not None and r.get("data-mount"),
            "auras": lambda p: (r := rig_of(p)) is not None and r.get("data-aura"),
            "celebrate": lambda p: (p / "celebrate.webp").is_file()}.get(kind, lambda p: True)
    have = {p.name for d in dirs for p in folders(d) if test(p)}
    if not have & set(lists[kind]):
        return [f"no {kind} set in {', '.join(map(str, dirs))}"]
    return [f"{i} no {kind} set and not dropped in gates.md" for i in lists[kind] if i not in have and i not in dropped]


KIT_COMMIT = "d1a7972c60a90c91c1f5617682b107031b639212"  # on main: the last commit with every role still in its kit


def kit_set(rid: str, dst: Path) -> None:
    """For the self-tests: the kit's rig and anim as shipped, from git, because the theme folder now holds the outfit."""
    dst.mkdir(parents=True)
    for f in (f"{rid}.rig.svg", f"{rid}.anim.json"):
        (dst / f).write_bytes(subprocess.run(["git", "show", f"{KIT_COMMIT}:public/art/themes/newyear/{rid}/{f}"],
                                             cwd=REPO, capture_output=True, check=True).stdout)


def self_test() -> int:
    global RIG_ANIMATE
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
        gc = r / "gates-c.md"
        gc.write_text(head + '| 1 | 2026-12-23 | V001 | - | "Approve all eight" |\n| celebrate 1 | 2026-12-23 | V001, V046 | - | "Approve all eight" |\n')
        t("--check: a celebrate row alone does not approve a character set (RV-cr-1-07)",
          any("V046 folder not listed in gates.md" in e for e in check(theme, gc, handoff)))
        gc.write_text(head + '| 1 | 2026-12-23 | V001, V046 | - | "Approve all eight" |\n| 2 | 2026-12-24 | - | V046 | "Approve all eight" |\n')
        t("--check: an id a later gate drops is no longer approved", any("V046 folder not listed in gates.md" in e for e in check(theme, gc, handoff)))
        gc.write_text(gc.read_text() + '| 3 | 2026-12-25 | V046 | - | "Approve all eight" |\n')
        t("--check: a redraw approved after its drop is approved again", check(theme, gc, handoff) == [])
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
        t("CIEDE2000 reference pair (Sharma 2005, pair 1) = 2.0425",
          abs(de2000(lab((50, 2.6772, -79.7751), raw=True), lab((50, 0, -82.7485), raw=True)) - 2.0425) < 1e-3)
        t("#FFD23F is 0 from itself; #C9A227 (kit gold) is over 10", de2000(lab(SIGNAL), lab(SIGNAL)) < 1e-9
          and de2000(lab((0xC9, 0xA2, 0x27)), lab(SIGNAL)) > 10)
        # strip colour rule
        nd, sd = r / "normal" / "V099", r / "ny" / "V099"
        for d_ in (nd, sd):
            d_.mkdir(parents=True)
        def strip(path, colours):  # the lossless WebP is what ships (RV-cr-1-20)
            im = Image.new("RGBA", (1024, 128), (0, 0, 0, 0))
            for k, c in enumerate(colours):
                im.putpixel((10 + k, 100), (*c, 255))
            im.save(path, lossless=True)
        for a in ANIMS:
            strip(nd / f"{a}.webp", [(250, 205, 60), (10, 10, 10)])
        for a in CLIPS5:
            strip(sd / f"{a}.webp", [(250, 205, 60), (10, 10, 10), (179, 18, 46)])
        t("colour rule: the role's own near-yellow and a new crimson pass", colour_errs(sd, nd) == [])
        strip(sd / "run.webp", [(255, 214, 70)])
        t("colour rule: a new colour within 10 of #FFD23F fails", any("run.webp" in e for e in colour_errs(sd, nd)))
        strip(sd / "run.webp", [(10, 10, 10)])
        strip(sd / "celebrate.webp", [(255, 214, 70)])
        t("colour rule: celebrate is read too (RV-cr-1-20)", any("celebrate.webp" in e for e in colour_errs(sd, nd)))
        (sd / "celebrate.webp").unlink()
        t("colour rule: a missing strip fails, it is not skipped", any("celebrate.webp missing" in e for e in colour_errs(sd, nd)))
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
        (nyt / "x.bin").unlink()
        # any other theme (WI-20261227-02 AC-FE-06), through the command line, in a made-up repository
        global REPO
        repo, REPO = REPO, r / "repo"
        made, mg, mn = REPO / "public/art/themes/made", REPO / "art/themes/made/gates.md", r / "made-normal"
        mg.parent.mkdir(parents=True)
        for rid in ("V001", "V046"):
            for d_ in (made / rid, mn / rid):
                d_.mkdir(parents=True)
                for a in ANIMS:
                    strip(d_ / f"{a}.webp", [(10, 10, 10)])
        def made_gates(cap="folder 9000000", quote="Approve all eight"):
            mg.write_text(head + f'| cap | 2026-12-28 | {cap} | - | "Approve all eight" |\n| 1 | 2026-12-28 | V001, V046 | - | "{quote}" |\n')
        def made_errs():
            return check(made, mg, handoff, added=True, normal=mn)
        def code(*argv):
            try:
                return main(["--handoff", str(handoff), *argv])
            except SystemExit as e:
                return e.code
        made_gates()
        (made / "index.json").write_text('["V001", "V046"]')
        t("a new theme passes with folders, index.json, gate rows, words and cap; no celebrate clip is asked for", made_errs() == [])
        t("--theme <new id> --check alone finds the theme's folder and gates.md", code("--theme", "made", "--check") == 0)
        (made / "index.json").write_text('["V001"]')
        t("a new theme: a folder not in index.json fails, by the command too", any("V046 folder not listed in index.json" in e for e in made_errs())
          and code("--theme", "made", "--check") == 1)
        (made / "index.json").write_text('["V001", "V046", "W076"]')
        t("a new theme: a listed id with no folder fails", any("W076 listed in index.json but no folder" in e for e in made_errs()))
        (made / "index.json").write_text('["V001", "V046"]')
        made_gates(quote="Approve them all")
        t("a new theme: words not in handoff.md fail", any("quote not found" in e for e in made_errs()))
        made_gates(cap="none")
        t("a new theme: no size limit row fails", any("has no cap row" in e for e in made_errs()))
        made_gates(cap="folder 100")
        t("a new theme: over its folder limit fails", any("over 100" in e for e in made_errs()))
        made_gates(cap="folder 9000000; role 10")
        t("a new theme: a role over its limit fails", any("V001 webp strips" in e for e in made_errs()))
        made_gates()
        strip(made / "V001" / "celebrate.webp", [(255, 214, 70)])
        t("a new theme: a colour near the yellow fails, in a celebrate clip too", any("V001 celebrate.webp colour" in e for e in made_errs()))
        strip(made / "V001" / "celebrate.webp", [(10, 10, 10)])
        t("a new theme: a celebrate clip with no celebrate row fails", any("V001 celebrate.webp has no celebrate row" in e for e in made_errs()))
        mg.write_text(mg.read_text() + '| celebrate 1 | 2026-12-28 | V001 | - | "Approve all eight" |\n')
        t("a new theme: a celebrate row with no celebrate.json fails", any("celebrate.json holds None" in e for e in made_errs()))
        (made / "celebrate.json").write_text('["V001", "V009"]')
        t("a new theme: a celebrate.json that names more than the rows fails", any("celebrate.json holds" in e for e in made_errs()))
        (made / "celebrate.json").write_text('["V001"]')
        t("a new theme: clip, row and celebrate.json agree: passes", made_errs() == [])
        (made / "V001" / "celebrate.webp").unlink()
        t("a new theme: a celebrate row without its clip fails", made_errs() == ["V001 has a celebrate row in gates.md but no celebrate.webp"])
        made_gates()
        (made / "celebrate.json").write_text("[]")
        for d in ("bg", "anim", "props", "ui", "stands"):
            (made / d).mkdir()
        t("a new theme: an empty celebrate.json and the five picture folders are legal", made_errs() == [])
        for d in ("X001", "V03", "v003", "junk"):
            (made / d).mkdir()
            t(f"a new theme: the folder {d} fails", made_errs() == [f"{d}/ is neither a role id nor bg, anim, props, ui or stands"])
            (made / d).rmdir()
        Image.new("RGBA", (640, 128)).save(made / "V046" / "run.webp", lossless=True)
        t("a new theme: a strip of the wrong size fails", made_errs() == ["V046 run.webp is 640x128, want 1024x128"])
        whole = (made / "V046" / "idle.webp").read_bytes()
        for what, broken in (("text", b"not a picture"), ("half a file", whole[:len(whole) // 2])):
            (made / "V046" / "run.webp").write_bytes(broken)
            t(f"a new theme: a broken strip ({what}) is one line that names it", len(made_errs()) == 1 and made_errs()[0].startswith("V046 run.webp unreadable: "))
        strip(made / "V046" / "run.webp", [(10, 10, 10)])
        shutil.copytree(made / "V046", made / "W999")
        t("a new theme: a folder of a role that is not in the game is named", any(e.startswith("W999 is no role") for e in made_errs()))
        shutil.rmtree(made / "W999")
        (made / "V046" / "defeat.webp").unlink()
        t("a new theme: a missing strip fails", any("V046 defeat.webp missing" in e for e in made_errs()))
        t("a new theme: an empty or missing folder fails", any("holds no role set" in e for e in check(r / "none", mg, handoff, added=True)))
        t("an id with no gates.md is refused", code("--theme", "nope", "--check") == 2)
        t("a new theme has no hats, sheets, kits or role list to check", all(code("--theme", "made", *m) == 2 for m in
          (("--check-hats", str(made)), ("--check-sheets", str(made)), ("--check-kits", str(made)), ("--expect", "hats", str(made)))))
        REPO = repo
        (nyt / "bg" / "s1").mkdir(parents=True)
        (nyt / "bg" / "index.json").write_text("[]")
        (nyt / "bg" / "s1" / "far.webp").write_bytes(b"x" * 11)
        t("--check of New Year: bg/ is not a role folder and its layers are outside the character cap",
          check(nyt, gy, handoff, newyear=True) == [])
        for d in ("props", "ui", "stands"):
            (nyt / d).mkdir()
            (nyt / d / "a.webp").write_bytes(b"x" * 6)
        t("--check of New Year: props/ and ui/ are outside the character cap, stands/ is inside it",
          check(nyt, gy, handoff, newyear=True) == [])
        (nyt / "stands" / "a.webp").write_bytes(b"x" * 11)
        t("--check of New Year: a stand over the cap fails", any("over 10" in e for e in check(nyt, gy, handoff, newyear=True)))
        (nyt / "stands" / "a.webp").unlink()
        # revision 3: every role is a kit role; leaders ride, Q-200 (a)'s 21 roles carry the aura
        import hat_rig
        t("New Year lists v3: 195 kit roles, the 15 leaders, the 21 aura roles of Q-200 (a)",
          len(ny["kits"]) == 195 and sorted(ny["mounts"]) == sorted(LEADERS) and sorted(ny["auras"]) == sorted(AURA_ROLES))
        km = r / "kits3.md"
        km.write_text("| Role | Headwear | Neck | Held | Pet | Transforms | Rig scale | Mount | Seat y | Aura | Eye line | Prop |\n"
                      "|---|---|---|---|---|---|---|---|---|---|---|---|\n"
                      "| V001 | none | nk-collar-red | none | none | torso translate(35 21.5) | 1.00 | none | - | au-swirl | 13.5 | lantern |\n"
                      "| I149 | none | nk-collar-navy | none | none | torso translate(35.5 20) | 1.00 | mt-lan | 41 | none | 13 | sceptre |\n"
                      "| V028 | hw-khandong | none | none | none | head translate(31.5 9.8) scale(0.8) "
                      "| 0.94 | none | - | none | 14.5 | staff |\n")
        rows3 = hat_rig.kit_rows(km)
        v3 = r / "v3"
        for rid_ in ("V001", "I149", "V028"):
            (v3 / rid_).mkdir(parents=True)
            hat_rig.build_row(NORMAL / rid_ / f"{rid_}.rig.svg", v3 / rid_ / f"{rid_}.rig.svg", rows3[rid_], hat_rig.faction_of(rid_))
            (v3 / rid_ / "provenance.json").write_text(json.dumps({"kit_parts": rows3[rid_]["parts"]}))
            for a in CLIPS5:
                shutil.copy(NORMAL / rid_ / f"{'idle' if a == 'celebrate' else a}.webp", v3 / rid_ / f"{a}.webp")
        t(f"--check-kits passes kit, aura and mounted sets built from their rows {check_kits(v3, km, NORMAL, ny['kits'])}",
          check_kits(v3, km, NORMAL, ny["kits"]) == [])
        (v3 / "V028" / "provenance.json").write_text(json.dumps({"kit_parts": ["hw-nonla", "none", "none", "none"]}))
        t("--check-kits fails kit_parts that differ from the row", any("kit_parts" in e for e in check_kits(v3, km, NORMAL, ny["kits"])))
        (v3 / "V028" / "provenance.json").write_text(json.dumps({"kit_parts": rows3["V028"]["parts"]}))
        rig = (v3 / "V028" / "V028.rig.svg").read_text()
        (v3 / "V028" / "V028.rig.svg").write_text(rig.replace("translate(31.5 9.8)", "translate(31.5 9.9)"))
        t("--check-kits fails a rig that differs from a rebuild of its row", any("rebuild" in e for e in check_kits(v3, km, NORMAL, ny["kits"])))
        (v3 / "V028" / "V028.rig.svg").write_text(rig)
        # unchanged (FR-290)
        t(f"--check-unchanged passes kit, aura (scale 1) and mounted (0.75) and scaled (0.94) sets {check_unchanged(v3, NORMAL)}",
          check_unchanged(v3, NORMAL) == [])
        body = (v3 / "V028" / "V028.rig.svg").read_text()
        (v3 / "V028" / "V028.rig.svg").write_text(body.replace('class="c-skin', 'class="c-gold', 1))
        t("--check-unchanged fails a changed body slot", any("V028" in e for e in check_unchanged(v3, NORMAL)))
        at = body.index("scale(0.94)", body.index('id="head"'))  # one head shape's own scale wrapper (RV-cr-1-06)
        for bad in ("scale(0.5)", "scale(0.94 1.2)"):
            (v3 / "V028" / "V028.rig.svg").write_text(body[:at] + bad + body[at + len("scale(0.94)"):])
            t(f"--check-unchanged fails a head shape wrapped in {bad}", check_unchanged(v3, NORMAL) != [])
        (v3 / "V028" / "V028.rig.svg").write_text(body.replace('<g id="head"', '<g id="bk-wings"><rect x="1" y="1" width="2" height="2"/></g><g id="head"', 1))
        t("--check-unchanged fails an added back piece (FR-292)", any("back piece" in e for e in check_unchanged(v3, NORMAL)))
        (v3 / "V028" / "V028.rig.svg").write_text(re.sub(r'(<g id="head" data-pivot="[\d.]+ )([\d.]+)',
                                                          lambda m: m.group(1) + f"{float(m.group(2)) + 1:g}", body, count=1))
        t("--check-unchanged fails a bone moved out of the uniform scale", any("pivot" in e for e in check_unchanged(v3, NORMAL)))
        (v3 / "V028" / "V028.rig.svg").write_text(body)
        # auras (FR-291)
        t(f"--check-auras passes the aura role and the roles without one {check_auras(v3, ny['auras'])}", check_auras(v3, ny["auras"]) == [])
        aura = (v3 / "V001" / "V001.rig.svg").read_text()
        (v3 / "V001" / "V001.rig.svg").write_text(aura.replace('cy="58"', 'cy="50"', 1))
        t("--check-auras fails a front aura piece more than 12 px above y = 120", any("front" in e for e in check_auras(v3, ny["auras"])))
        (v3 / "V001" / "V001.rig.svg").write_text(aura)
        t("--check-auras fails an aura role without its aura",
          any("V028" in e and "no aura" in e for e in check_auras(v3, ny["auras"] + ["V028"])))
        t("--check-auras fails an aura on a role Q-200 does not name", any("not an aura role" in e for e in check_auras(v3, ["W080"])))
        # mounts: leaders only, seated in all four clips
        md = r / "mounts" / "I149"
        md.mkdir(parents=True)
        (md / "I149.rig.svg").write_text('<svg xmlns="http://www.w3.org/2000/svg" data-rider-scale="0.75" data-mount="mt-lan"/>')
        def mount_strip(bottom):
            im = Image.new("RGBA", (1024, 128), (0, 0, 0, 0))
            for c in range(8):
                for y in range(60, bottom + 1):
                    im.putpixel((c * 128 + 60, y), (20, 120, 80, 255))
            return im
        seated = {"clips": {k: {"tracks": {b: {"rotate": [[0, v], [1, v]]} for b, v in
                                          (("thigh_f", -80), ("thigh_b", -80), ("shin_f", 80), ("shin_b", 80))}}
                            for k in ("idle", "run", "victory", "defeat", "celebrate")}}
        (md / "I149.anim.json").write_text(json.dumps(seated))
        for a in CLIPS5:
            mount_strip(119).save(md / f"{a}.webp", lossless=True)
        t("--check-mounts passes a seated leader, rider 0.75, bottom edge on y = 120", check_mounts(r / "mounts", ny["mounts"]) == [])
        (md / "I149.rig.svg").write_text('<svg xmlns="http://www.w3.org/2000/svg" data-rider-scale="0.70" data-mount="mt-lan"/>')
        t("--check-mounts fails rider scale 0.70", any("rider" in e for e in check_mounts(r / "mounts", ny["mounts"])))
        (md / "I149.rig.svg").write_text('<svg xmlns="http://www.w3.org/2000/svg" data-rider-scale="0.80" data-mount="mt-lan"/>')
        for clip in ("run", "defeat", "celebrate"):
            moving = json.loads(json.dumps(seated))
            moving["clips"][clip]["tracks"]["thigh_f"]["rotate"] = [[0, -80], [0.5, -60], [1, -80]]
            (md / "I149.anim.json").write_text(json.dumps(moving))
            t(f"--check-mounts fails a rider whose legs move in {clip} (A-811)", any("legs" in e for e in check_mounts(r / "mounts", ny["mounts"])))
        moving = json.loads(json.dumps(seated))
        moving["clips"]["run"]["ik"] = {"leg_f": {}}
        (md / "I149.anim.json").write_text(json.dumps(moving))
        t("--check-mounts fails a rider whose run keeps leg IK", any("IK" in e for e in check_mounts(r / "mounts", ny["mounts"])))
        (md / "I149.anim.json").write_text(json.dumps(seated))
        for a in ("run", "celebrate"):  # celebrate too (RV-cr-1-20)
            mount_strip(120).save(md / f"{a}.webp", lossless=True)
            t(f"--check-mounts fails a mount that reaches below y = 120 in {a}",
              any(f"{a}.webp" in e for e in check_mounts(r / "mounts", ny["mounts"])))
            mount_strip(119).save(md / f"{a}.webp", lossless=True)
        # a missing or empty folder is a failure, never "0 sets, PASS" (RV-cr-1-03)
        (r / "nothing").mkdir()
        for mode in ("--check-kits", "--check-unchanged", "--check-mounts", "--check-auras", "--check-occlusion", "--check-visible", "--check-ears"):
            t(f"{mode} fails a missing and an empty folder", all(main(["--theme", "newyear", mode, str(r / x)]) == 1
                                                                 for x in ("missing", "nothing")))
        t("--check-mounts fails a mount on a role that is not a leader", any("not a leader" in e for e in check_mounts(r / "mounts", ["I131"])))
        (md / "I149.rig.svg").write_text('<svg xmlns="http://www.w3.org/2000/svg"/>')
        t("--check-mounts fails a leader with no mount", any("no mount" in e for e in check_mounts(r / "mounts", ny["mounts"])))
        # celebrate.json from the celebrate gate rows (A-821)
        cg = r / "cg.md"
        cg.write_text(head + '| celebrate 1 | 2026-12-25 | W080, V001 | - | "Approve all eight" |\n'
                      '| celebrate 2 | 2026-12-27 | I156, V020 | V020 | "Approve all eight" |\n')
        cd = r / "cel"
        cd.mkdir()
        t("--celebrate-list writes the approved ids, sorted, dropped ones out", celebrate_list(cg, cd, False) == []
          and json.loads((cd / "celebrate.json").read_text()) == ["I156", "V001", "W080"])
        t("--celebrate-list --verify passes an up-to-date file", celebrate_list(cg, cd, True) == [])
        (cd / "celebrate.json").write_text('["V001"]')
        t("--celebrate-list --verify fails a file that differs from the gate rows", celebrate_list(cg, cd, True) != [])
        t("AC-FE-36's argument order '--celebrate-list --verify DIR' runs the check",
          main(["--theme", "newyear", "--celebrate-list", "--verify", str(cd), "--gates", str(cg)]) == 1)
        # expect
        gk = r / "gk.md"
        gk.write_text(head)
        t("--expect kits names all 195 roles", len(expect("kits", [v3], ny, gk)) == 192)
        t("--expect mounts counts only sets with a mount", len(expect("mounts", [v3], ny, gk)) == 14)
        t("--expect auras counts only sets with the aura", len(expect("auras", [v3], ny, gk)) == 20)
        (v3 / "V028" / "celebrate.webp").unlink()
        t("--expect celebrate counts only sets with celebrate.webp", len(expect("celebrate", [v3], ny, gk)) == 193)
        # pilot report, revision 3 projection (FR-221)
        pd = r / "pilot"
        sizes = {"V001": (120, 20), "I149": (300, 30), "V020": (50, 10), "W076": (70, 12)}
        for rid_, (n, c) in sizes.items():
            (pd / rid_).mkdir(parents=True)
            (pd / rid_ / "idle.webp").write_bytes(b"x" * n)
            (pd / rid_ / "celebrate.webp").write_bytes(b"x" * c)
        (pd / "V001" / "V001.rig.svg").write_text('<svg xmlns="http://www.w3.org/2000/svg" data-aura="au-swirl"/>')
        (pd / "I149" / "I149.rig.svg").write_text('<svg xmlns="http://www.w3.org/2000/svg" data-mount="mt-lan"/>')
        for rid_ in ("V020", "W076"):
            (pd / rid_ / f"{rid_}.rig.svg").write_text('<svg xmlns="http://www.w3.org/2000/svg"/>')
        def size(rid_):  # set bytes without celebrate: the strips plus the rig file
            return sizes[rid_][0] + (pd / rid_ / f"{rid_}.rig.svg").stat().st_size
        kit_mean = (size("V020") + size("W076")) / 2
        want = round((195 * kit_mean + 15 * (size("I149") - kit_mean) + 21 * (size("V001") - kit_mean) + 195 * 18) * 1.15)
        rep = r / "pilot-report.md"
        rows = "".join(f"| {i} | {k} | {size(i)} | {sizes[i][1]} |\n" for i, k in (("V001", "aura"), ("I149", "mounted"),
                                                                              ("V020", "kit"), ("W076", "kit")))
        rep.write_text(rows + f"Projection: {want} B\n[frame rate](perf/frame-rate-pilot-v2.md)\n")
        t(f"--pilot-report passes the revision 3 projection ({want} B) {pilot_report(rep, pd, ny)}", pilot_report(rep, pd, ny) == [])
        rep.write_text(rows.replace(f"| {sizes['W076'][1]} |", "| 13 |") + f"Projection: {want} B\n[frame rate](perf/frame-rate-pilot-v2.md)\n")
        t("--pilot-report fails a celebrate figure that differs", any("W076" in e for e in pilot_report(rep, pd, ny)))
        rep.write_text(rows + f"Projection: {want} B\n[frame rate](perf/frame-rate-pilot.md)\n")
        t("--pilot-report fails without the frame-rate-pilot-v2.md link", any("v2" in e for e in pilot_report(rep, pd, ny)))
        (pd / "I149" / "I149.rig.svg").write_text('<svg xmlns="http://www.w3.org/2000/svg"/>')
        t("--pilot-report fails with no mounted set to project from", any("mounted" in e for e in pilot_report(rep, pd, ny)))
        # occlusion (NFR-152): renders V028 with its kit; a hat over the eyes fails, two parts on one spot fail
        if RIG_ANIMATE.is_file():
            oc = r / "occ" / "V028"
            oc.mkdir(parents=True)
            shutil.copy(NORMAL / "V028" / "V028.anim.json", oc / "V028.anim.json")
            hat_rig.build_row(NORMAL / "V028" / "V028.rig.svg", oc / "V028.rig.svg", rows3["V028"], "VILLAGE")
            e = check_occlusion(r / "occ", km, ("idle",))
            t(f"--check-occlusion passes a hat on the head {e}", e == [])
            bad = km.read_text().replace("head translate(31.5 9.8) scale(0.8)", "head translate(36 16) scale(0.9)")
            km2 = r / "kits4.md"
            km2.write_text(bad)
            (oc / "V028.rig.svg").unlink()
            hat_rig.build_row(NORMAL / "V028" / "V028.rig.svg", oc / "V028.rig.svg", hat_rig.kit_rows(km2)["V028"], "VILLAGE")
            t("--check-occlusion fails a hat over the face", any("face" in e for e in check_occlusion(r / "occ", km2, ("idle",))))
            km2.write_text(km.read_text().replace("| V028 | hw-khandong | none |", "| V028 | hw-khandong | nk-collar-red |").replace(
                "head translate(31.5 9.8) scale(0.8) |", "head translate(31.5 9.8) scale(0.8); torso translate(31.5 9.4) |"))
            (oc / "V028.rig.svg").unlink()
            hat_rig.build_row(NORMAL / "V028" / "V028.rig.svg", oc / "V028.rig.svg", hat_rig.kit_rows(km2)["V028"], "VILLAGE")
            t("--check-occlusion fails two kit parts on one spot", any("overlap" in e for e in check_occlusion(r / "occ", km2, ("idle",))))
            # props wherever they hang, thin props, and renders that fail (RV-cr-1-01, 02, 04)
            po = r / "props"
            hdr = ("| Role | Headwear | Neck | Held | Pet | Transforms | Rig scale | Mount | Seat y | Aura | Eye line | Prop | Item |\n"
                   "|---|---|---|---|---|---|---|---|---|---|---|---|---|\n")

            def prop_set(rid_, line, change=lambda s: s):
                shutil.rmtree(po, ignore_errors=True)
                (po / rid_).mkdir(parents=True)
                (r / "kp.md").write_text(hdr + line + "\n")
                shutil.copy(NORMAL / rid_ / f"{rid_}.anim.json", po / rid_ / f"{rid_}.anim.json")
                rf = po / rid_ / f"{rid_}.rig.svg"
                hat_rig.build_row(NORMAL / rid_ / f"{rid_}.rig.svg", rf, hat_rig.kit_rows(r / "kp.md")[rid_], hat_rig.faction_of(rid_))
                rf.write_text(change(rf.read_text()))
            v072 = ("| V072 | none | none | hd-lixi | none | fore_f translate(34.02 34.25) | 1.00 | none | - | none | 14.8 | {} | none |")
            prop_set("V072", v072.format("none"))
            e = check_occlusion(po, r / "kp.md", ("defeat",))
            t(f"--check-occlusion fails a row that does not list the rig's gourd {e}", any("gourd" in x and "Prop" in x for x in e))
            prop_set("V072", v072.format("gourd"))
            e = check_occlusion(po, r / "kp.md", ("defeat",))
            t(f"--check-occlusion fails V072's lì xì over the gourd at its hip in defeat {e}", any("over the prop gourd" in x for x in e))
            prop_set("V058", "| V058 | none | none | hd-banhchung | none | fore_f translate(34.02 34.25) | 0.98 | none | - | none | 14.5 | bell | none |")
            e = check_occlusion(po, r / "kp.md", ("defeat",))
            t(f"--check-occlusion counts a bell pixel the bánh chưng turns into a line, not only into its own colour {e}",
              any("defeat-04" in x for x in e))
            prop_set("W076", "| W076 | none | none | hd-lixi | none | fore_f translate(33 38) | 0.96 | none | - | none | 11.5 | none | none |")
            e = check_occlusion(po, r / "kp.md", ("victory",))
            t(f"--check-occlusion fails a lì xì over a thin snout's tip, 3 px in one frame {e}", any("over the face: victory-07 3" in x for x in e))
            prop_set("W077", "| W077 | none | none | hd-scroll | none | fore_f translate(33 35.75) | 1.00 | none | - | none | 12 | none | none |")
            t("an accepted touch is for one role and part, up to its pixels", _accepted("W077", "face", 1) and not _accepted("W077", "face", 9)
              and not _accepted("W076", "face", 1))
            shutil.rmtree(po, ignore_errors=True)
            kit_set("I144", po / "I144")
            e = check_occlusion(po, NY_KITS, ("celebrate",))
            t(f"a leader's cane that only its lân hides is noted, not failed {e}", e == [])
            shutil.rmtree(po)
            kit_set("V017", po / "V017")
            e = check_occlusion(po, NY_KITS, ("run",))
            t(f"a leader's pendant lost to the rider's 0.75 size is noted, not failed {e}", e == [])
            v046 = "| V046 | none | nk-collar-red | none | none | torso translate(35 28) | 1.00 | none | - | none | 14.2 | spear | none |"
            prop_set("V046", v046)
            e = check_occlusion(po, r / "kp.md", ("idle",))
            t(f"--check-occlusion passes a collar behind V046's thin spear {e}", e == [])
            prop_set("V046", v046, lambda s: s.replace('data-z="38"', 'data-z="70"'))
            e = check_occlusion(po, r / "kp.md", ("idle",))
            t(f"--check-occlusion fails a part drawn across V046's thin spear {e}", any("over the prop spear" in x for x in e))
            prop_set("V046", v046, lambda s: re.sub(r'(<g id="spear"[^>]*>).*?</g>', r"\1</g>", s, flags=re.S))
            e = check_occlusion(po, r / "kp.md", ("idle",))
            t(f"--check-occlusion fails a named prop with nothing to guard where Normal shows it {e}", any("nothing of the prop spear" in x for x in e))
            real, stub = RIG_ANIMATE, r / "stub.py"
            stub.write_text(f"import subprocess, sys\nif any(a.endswith('head.rig.svg') for a in sys.argv):\n    sys.exit('error: boom')\n"
                            f"sys.exit(subprocess.run([sys.executable, {str(real)!r}, *sys.argv[1:]]).returncode)\n")
            prop_set("V046", v046)
            RIG_ANIMATE = stub
            e = check_occlusion(po, r / "kp.md", ("idle",))
            RIG_ANIMATE = real
            t(f"--check-occlusion fails when one variant's render fails, with its error {e}", any("boom" in x for x in e))
            t("a variant with no shapes is not rendered and reads as empty",
              _render(_keep_only(rig_of(po / "V046"), lambda e: False), po / "V046" / "V046.anim.json", ("idle",), r / "none") == {})
            # ears through the hat, with planted faults
            w100 = "| W100 | hw-khandong | none | none | none | head translate(32.8 10.7) scale(1 0.55) | 1.00 | none | - | none | 12 | none | none |"
            em = r / "ears.md"
            em.write_text("| W100 | 3, 4 | - |\n")
            prop_set("W100", w100)
            t(f"--check-ears passes both ears drawn over the hat {check_ears(po, em, ('idle',))}", check_ears(po, em, ("idle",)) == [])
            prop_set("W100", w100, lambda s: s.replace('id="kit-ears" data-z="50"', 'id="kit-ears" data-z="48"'))
            e = check_ears(po, em, ("idle",))
            t(f"--check-ears fails ears under the hat {e}", len(e) == 2)
            prop_set("W100", w100, lambda s: re.sub(r'(<g id="kit-ears"[^>]*>)<path[^>]*/>', r"\1", s, count=1))
            e = check_ears(po, em, ("idle",))
            t(f"--check-ears fails when only one ear is missing {e}", len(e) == 1 and "ear 1" in e[0])
            prop_set("W100", w100.replace("scale(1 0.55)", "scale(1)"))
            e = check_ears(po, em, ("idle", "run"))
            t(f"--check-ears fails a crown behind the ears' top half, though every ear pixel shows {e}",
              len(e) == 2 and all("top half" in x for x in e))
            em.write_text("| W101 | 1, 2 | - |\n")
            e = check_ears(po, em, ("idle",))
            t(f"--check-ears fails a wolf with no row {e}", any("no row" in x for x in e))
            # wrong rows, on W100 with its ears under the hat (RV-cr-3-02)
            prop_set("W100", w100, lambda s: s.replace('id="kit-ears" data-z="50"', 'id="kit-ears" data-z="48"'))
            for what, row, why in (("a position the head does not have", "9, 10 | -", "head has"), ("the nose and cheek patches", "1, 2 | -", "not an ear"),
                                   ("one ear and no reason", "3 | -", "no reason"), ("one ear with a made-up reason", "3 | only one is drawn", "shape 4 stands above"),
                                   ("`none` with a made-up reason", "none | its own hood covers them", "not enough"),
                                   ("ears called hidden that show in Normal", "hidden 3, 4 | never show", "not hidden")):
                em.write_text(f"| W100 | {row} |\n")
                e = check_ears(po, em, ("idle",))
                t(f"--check-ears fails a row naming {what} {e}", any(why in x for x in e))
            forty = {f"{c}-{k:02d}": (10, 10) for c in CLIPS5 for k in range(8)}
            t("an ear that shows in full passes, and 1 px less in a frame too", _ear_loss("x", forty) == [] and _ear_loss("x", forty | {"run-03": (9, 10)}) == [])
            gone = forty | {f"celebrate-{k:02d}": (0, 10) for k in range(3)}
            e = _ear_loss("x", gone)
            t(f"an ear gone in 3 celebrate frames fails, though 92% shows over the 40 frames {e}", any("in celebrate" in x for x in e) and len(e) == 2)
            e = _ear_loss("x", forty | {"run-03": (4, 10)})
            t(f"an ear under half in one frame fails, though its clip shows 92% {e}", len(e) == 1 and "run-03" in e[0])
            # frames: rig_animate stores identical frames once; every logical frame resolves through clips.json
            fm = r / "fm"
            (fm / "frames").mkdir(parents=True)
            (fm / "clips.json").write_text(json.dumps({"frames": [{"name": "idle-00", "file": "frames/idle-00.png"}],
                                                       "clips": {"idle": {"frames": ["idle-00"] * 8}}}))
            t("_frame_map resolves 8 logical idle frames stored once", _frame_map(fm) == {
                f"idle-{i:02d}": fm / "frames" / "idle-00.png" for i in range(8)})
            # visible item (ruling 2026-12-24): at least one item of MIN_VISIBLE px; under 2 parts needs the Item column
            vis = r / "vis"
            (vis / "V028").mkdir(parents=True)
            shutil.copy(NORMAL / "V028" / "V028.anim.json", vis / "V028" / "V028.anim.json")
            hat_rig.build_row(NORMAL / "V028" / "V028.rig.svg", vis / "V028" / "V028.rig.svg", rows3["V028"], "VILLAGE")
            e = check_visible(vis, km)
            t(f"--check-visible fails one part and no item (fewer than 2 parts) {e}", any("needs the visible item" in x for x in e)
              and not any("clearly visible" in x for x in e))
            km6 = r / "kits6.md"
            km6.write_text(km.read_text().replace("| Prop |", "| Prop | Item |").replace("|---|\n", "|---|---|\n", 1)
                           .replace("head translate(31.5 9.8) scale(0.8) ", "head translate(31.5 9.8) scale(0.8); item translate(20 61) ")
                           .replace("| 14.5 | staff |", "| 14.5 | staff | pt-goat |"))
            (vis / "V028" / "V028.rig.svg").unlink()
            hat_rig.build_row(NORMAL / "V028" / "V028.rig.svg", vis / "V028" / "V028.rig.svg", hat_rig.kit_rows(km6)["V028"], "VILLAGE")
            areas = visible_areas(vis / "V028")
            t(f"the Goat item shows in all 8 idle frames, stored once each or not {areas.get('kit-pt-goat')}",
              len(areas.get("kit-pt-goat", [])) == 8 and min(areas["kit-pt-goat"]) >= MIN_VISIBLE)
            t(f"--check-visible passes headwear plus the Goat item {check_visible(vis, km6)}", check_visible(vis, km6) == [])
            km7 = r / "kits7.md"
            km7.write_text(km6.read_text().replace("| V028 | hw-khandong | none |", "| V028 | none | nk-collar-red |").replace(
                "head translate(31.5 9.8) scale(0.8); item translate(20 61)", "torso translate(33 21)").replace("| staff | pt-goat |", "| staff | none |"))
            (vis / "V028" / "V028.rig.svg").unlink()
            hat_rig.build_row(NORMAL / "V028" / "V028.rig.svg", vis / "V028" / "V028.rig.svg", hat_rig.kit_rows(km7)["V028"], "VILLAGE")
            e = check_visible(vis, km7)
            t(f"--check-visible fails a set with no item of {MIN_VISIBLE} px {e}", any("clearly visible" in x for x in e))
        else:
            t("rig_animate.py is installed for --check-occlusion", False)
    # outfits (WI-20261225-01): 40 roles in a git repository, 39 of them outfits, one still a kit
    with tempfile.TemporaryDirectory() as td:
        r = Path(td)
        ids = [f"V{n:03d}" for n in range(1, 41)]
        theme, fresh, gates = r / "newyear", r / "fresh", r / "gates.md"
        svg = lambda extra: f'<svg xmlns="http://www.w3.org/2000/svg" {extra}><g id="head" data-pivot="0 0"><rect/></g></svg>'  # noqa: E731
        for i in ids:
            (theme / i).mkdir(parents=True)
            (theme / i / f"{i}.rig.svg").write_text(svg(""))
        git = lambda *a: subprocess.run(["git", "-C", str(r), "-c", "user.name=t", "-c", "user.email=t@t", *a], capture_output=True, text=True, check=True)  # noqa: E731
        git("init", "-q")
        git("add", "-A")
        git("commit", "-qm", "kits")
        for d in (theme, fresh):
            for i in ids[:39]:
                (d / i).mkdir(parents=True, exist_ok=True)
                (d / i / f"{i}.rig.svg").write_text(svg('data-tet-outfit="ao-tac"'))
        row = lambda x: "| outfit 1 | 2027-01-08 | " + ", ".join(x) + ' | - | "all" |\n'  # noqa: E731
        gates.write_text(row(ids[:39]))
        run = lambda **k: check_outfits(theme, gates, **({"since": "HEAD", "sets": fresh} | k))  # noqa: E731
        t(f"outfits: 39 placed, one kit untouched, passes {run()[:2]}", run() == [])
        t("outfits: only the kit is left to the kit-only checks", [p.name for p in folders(theme, outfit_skip(theme, gates))] == ["V040"])
        gates.write_text(row(ids[:38]))
        e = run()
        t(f"outfits: 38 approved ids fail, and so does the outfit without a row {e[:3]}", any("38 outfits approved" in x for x in e)
          and any("V039 holds an outfit without" in x for x in e) and any("V039 changed since" in x for x in e))
        t("outfits: an outfit without a row is not skipped by the kit checks", "V039" not in outfit_skip(theme, gates))
        gates.write_text(row(ids))
        t("outfits: a row whose folder holds a kit fails, and the kit is still checked",
          any("V040 has an outfit row but holds a kit" in x for x in run()) and "V040" not in outfit_skip(theme, gates))
        gates.write_text(row(ids[:39]) + '| outfit 2 | 2027-01-14 | - | V039 | "no" |\n')
        t("outfits: a dropped id is no longer approved", len(outfit_ids(gates)) == 38)
        gates.write_text(row(ids[:39]))
        (theme / "V001" / "run.png").write_bytes(b"x")
        t("outfits: a PNG in an outfit folder fails", any("V001 outfit folder holds run.png" in x for x in run()))
        (theme / "V001" / "run.png").unlink()
        (theme / "V040" / "new.txt").write_text("x")
        t("outfits: a new file in a kit folder fails --since", any("V040 changed since HEAD" in x for x in run()))
        (theme / "V040" / "new.txt").unlink()
        (theme / "index.json").write_text("[]")
        t("outfits: a changed list fails --since", any("index.json changed since" in x for x in run()))
        (theme / "index.json").unlink()
        (fresh / "V002" / "V002.rig.svg").write_text(svg('data-tet-outfit="other"'))
        shutil.rmtree(fresh / "V003")
        e = run()
        t("outfits: a placed set that differs from its fresh build, or has none, fails --sets",
          any("V002 differs" in x for x in e) and any("V003 has no fresh build" in x for x in e))
        t("outfits: an unknown commit is a failure, not a pass", any("--since nope" in x for x in run(since="nope", sets=None)))
        out = r / "approved.txt"
        t("--outfit-list writes the approved ids on one line", main(["--theme", "newyear", "--gates", str(gates), "--outfit-list", str(out)]) == 0
          and out.read_text() == ",".join(ids[:39]) + "\n")
        gates.write_text("")
        t("--outfit-list without a row fails; no outfit at all passes the count", main(["--theme", "newyear", "--gates", str(gates), "--outfit-list", str(out)]) == 1
          and not any("under 39" in x for x in check_outfits(theme, gates)))
    print("self-test", "PASS" if ok else "FAIL")
    return 0 if ok else 1


def main(argv=None) -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--check", nargs="*", type=Path, metavar="THEME_DIR GATES_MD")
    ap.add_argument("--check-sheets", type=Path)
    ap.add_argument("--check-hats", type=Path)
    ap.add_argument("--expect", nargs="+", metavar="KIND DIR")
    ap.add_argument("--check-kits", type=Path)
    ap.add_argument("--kits", type=Path, default=NY_KITS)
    ap.add_argument("--check-mounts", type=Path)
    ap.add_argument("--pilot-report", nargs=2, type=Path, metavar=("REPORT_MD", "DIR"))
    ap.add_argument("--check-unchanged", type=Path)
    ap.add_argument("--check-auras", type=Path)
    ap.add_argument("--check-occlusion", type=Path)
    ap.add_argument("--check-visible", type=Path)
    ap.add_argument("--check-ears", type=Path)
    ap.add_argument("--ears", type=Path, default=hat_rig.EARS)
    ap.add_argument("--celebrate-list", type=Path, metavar="DIR")
    ap.add_argument("--verify", action="store_true")
    ap.add_argument("--since", metavar="COMMIT")
    ap.add_argument("--sets", type=Path, metavar="DIR")
    ap.add_argument("--outfit-list", type=Path, metavar="FILE")
    ap.add_argument("--theme", default="christmas", help="any id with an art/themes/<id>/gates.md")
    ap.add_argument("--gates", type=Path)
    ap.add_argument("--handoff", type=Path, default=HANDOFF, help="handoff.md holding the gate quotes (default: this checkout's)")
    ap.add_argument("--self-test", action="store_true")
    argv = list(sys.argv[1:] if argv is None else argv)
    for i in range(len(argv) - 1):  # AC-FE-36 writes "--celebrate-list --verify DIR"; --verify takes no value
        if argv[i] == "--celebrate-list" and argv[i + 1] == "--verify":
            argv[i], argv[i + 1] = argv[i + 1], argv[i]
    a = ap.parse_args(argv)
    if a.self_test:
        return self_test()
    own_gates = REPO / "art/themes" / a.theme / "gates.md"
    if not own_gates.is_file():
        ap.error(f"--theme {a.theme}: no {own_gates}")
    if a.check is not None and len(a.check) not in (0, 2):
        ap.error("--check takes a theme dir and a gates.md, or neither")
    if a.check == []:
        a.check = [REPO / "public/art/themes" / a.theme, a.gates or own_gates]
    if a.theme not in ("christmas", "newyear"):
        if not a.check:
            ap.error(f"--theme {a.theme} has --check only")
        print(f"{len(folders(a.check[0]))} role sets")
        errs = check(*a.check, handoff=a.handoff, added=True)
        print("\n".join([*errs, f"FAIL {len(errs)}" if errs else "PASS"]))
        return 1 if errs else 0
    ny = a.theme == "newyear"
    lists = ny_lists() if ny else role_lists()
    gates = a.gates or (NY_GATES if ny else GATES)
    sets = next((d for d in (a.check_sheets, a.check_hats, a.check_kits, a.check_mounts, a.check_unchanged, a.check_auras,
                             a.check_occlusion, a.check_visible, a.check_ears, a.pilot_report and a.pilot_report[1]) if d), None)
    if sets and not folders(sets):  # nothing to check is a failure, not a pass (RV-cr-1-03)
        print(f"{sets} is missing or holds no role set\nFAIL 1")
        return 1
    if sets:
        print(f"{len(folders(sets))} role sets")
    skip = outfit_skip(sets, gates) if ny and sets else frozenset()
    if skip:
        print(f"{len(skip)} of them outfits, left to tet_gates.py by the kit-only checks")
    if a.check:
        errs = check(*a.check, handoff=a.handoff, newyear=ny, since=a.since, sets=a.sets)
    elif a.outfit_list and ny:
        ids = outfit_ids(gates)
        errs = [] if ids else [f"{gates.name} has no outfit row"]
        if ids:
            a.outfit_list.write_text(",".join(ids) + "\n", encoding="utf-8")
    elif a.check_sheets:
        errs = check_sheets(a.check_sheets, lists["outfits"], NY_SHEETS if ny else SHEETS)
        if ny:
            errs += [e for p in folders(a.check_sheets) if p.name in lists["outfits"] for e in colour_errs(p, NORMAL / p.name)]
    elif a.check_hats and not ny:
        errs = check_hats(a.check_hats, lists["hats"])
    elif a.check_kits and ny:
        errs = check_kits(a.check_kits, a.kits, NORMAL, lists["kits"], skip=skip)
    elif a.check_mounts and ny:
        errs = check_mounts(a.check_mounts, lists["mounts"])
    elif a.pilot_report and ny:
        errs = pilot_report(*a.pilot_report, lists)
    elif a.check_unchanged and ny:
        errs = check_unchanged(a.check_unchanged, NORMAL, skip=skip)
    elif a.check_auras and ny:
        errs = check_auras(a.check_auras, lists["auras"], skip=skip)
    elif a.check_occlusion and ny:
        errs = check_occlusion(a.check_occlusion, a.kits, skip=skip)
    elif a.check_visible and ny:
        errs = check_visible(a.check_visible, a.kits, skip=skip)
    elif a.check_ears and ny:
        errs = check_ears(a.check_ears, a.ears, skip=skip)
    elif a.celebrate_list and ny:
        errs = celebrate_list(gates, a.celebrate_list, a.verify)
    elif a.expect and a.expect[0] in (("kits", "mounts", "auras", "celebrate") if ny else ("outfits", "hats")) and len(a.expect) > 1:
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
