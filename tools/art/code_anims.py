#!/usr/bin/env python3
"""Write a role's codeart2d rig_anim.v1 file from the shared motion template (WI-20261204-04 AC-FE-10, A-100).

Usage:
  code_anims.py <id> --rig <rig.svg> --out <anim.json>
  code_anims.py --self-test

Every role shares one timing table: four clips of 8 frames (idle, run, victory, defeat) over the 14 core
biped bones. Each role keeps its own drawn rig: the leg pivots are read from the rig, and every other bone
with a data-pivot is a secondary bone that swings (scarf, tail, coat tails, props). A role in ROLE_SWING
uses its entry exactly (the pilot roles, so their sets re-render the same); any other role swings each
secondary bone by DEFAULT_SWING degrees. Exit 1 names the role when the rig lacks a core bone.
A role that is not a biped gets a hand-written anim file instead (A-100).
"""
from __future__ import annotations

import argparse
import json
import sys
import xml.etree.ElementTree as ET  # rigs are our own hand-written files; stdlib expat fetches no external entities
from pathlib import Path

CORE = ("root", "hips", "torso", "head", "arm_f", "fore_f", "arm_b", "fore_b",
        "thigh_f", "shin_f", "foot_f", "thigh_b", "shin_b", "foot_b")
DEFAULT_SWING = 6
ROLE_SWING = {  # pilot roles, approved by Virgo at the pilot gate 2026-12-08: degrees per secondary bone
    "V001": {"scarf": 10, "skirt": 2},
    "W076": {"tail": 14},
    "I131": {"tails": 8, "ponytail": 10, "cane": 6},
    "N172": {"hood": 8, "doll": 6},
}


def bones(rig: Path) -> dict[str, tuple[float, float]]:
    out = {}
    for el in ET.parse(rig).getroot().iter():
        if el.tag.endswith("g") and el.get("id") and el.get("data-pivot"):
            x, y = (float(v) for v in el.get("data-pivot").split())
            out[el.get("id")] = (x, y)
    return out


def wave(amp, base=0.0):  # one period, peaks at 0.25 and 0.75, so frames t and 1-t differ
    return [[k, round(base + v, 3)] for k, v in zip([0, 0.25, 0.5, 0.75, 1], [0, amp, 0, -amp, 0])]


def wave2(amp, base=0.0):  # asymmetric: rises over 3/8, falls over 4/8; no two of 8 samples repeat with wave()
    return [[0, base], [0.375, round(base + amp, 3)], [0.875, round(base - amp, 3)], [1, base]]


def legs(fx, bx, kind):
    chain = lambda b: {"bones": [f"thigh_{b}", f"shin_{b}"], "end": f"foot_{b}", "pole": [1, 0]}
    if kind == "gait":
        return {"leg_f": {**chain("f"), "gait": {"phase": 0.0625, "stance": 0.5, "lift": 4, "roll": 15, "x": fx + 0.5}},
                "leg_b": {**chain("b"), "gait": {"phase": 0.5625, "stance": 0.5, "lift": 4, "roll": 15, "x": bx + 0.5}}}
    return {"leg_f": {**chain("f"), "target": [[0, [fx + 2, 62]]]},
            "leg_b": {**chain("b"), "target": [[0, [bx - 2, 62]]]}}


def anim(rid: str, rig: Path) -> dict:
    b = bones(rig)
    missing = [n for n in CORE if n not in b]
    if missing:
        raise ValueError(f"{rid} rig lacks core bones {missing}")
    fx, bx = b["thigh_f"][0], b["thigh_b"][0]
    fx, bx = (int(v) if float(v).is_integer() else v for v in (fx, bx))
    sec = ROLE_SWING.get(rid) or {n: DEFAULT_SWING for n in b if n not in CORE}
    sway = {n: {"rotate": wave(a)} for n, a in sec.items()}
    run_sec = {n: {"rotate": wave(a * 1.5, base=a)} for n, a in sec.items()}
    return {
        "schema": "codeart2d.rig_anim.v1", "rig": rig.name,
        "states": {"idle": "idle", "moving": "run"}, "entry_reference": "idle",
        "clips": {
            "idle": {"frames": 8, "loop": True, "duration_ms": 150, "ease": "linear",
                     "tracks": {"hips": {"translate": [[0, [0, 1.5]], [0.5, [0, 2.5]], [1, [0, 1.5]]]},
                                "head": {"rotate": wave(3)},
                                "arm_f": {"rotate": wave2(6, base=-4)}, "arm_b": {"rotate": wave2(-6, base=4)},
                                **sway},
                     "ik": legs(fx, bx, "target")},
            "run": {"frames": 8, "loop": True, "duration_ms": 80, "ease": "linear", "stride_world_units": 24,
                    "events": [{"t": 0, "name": "step_r"}, {"t": 0.5, "name": "step_l"}],
                    "tracks": {"hips": {"translate": [[0, [0, 3]], [0.125, [0, 2]], [0.25, [0, 1.5]], [0.375, [0, 2]],
                                                      [0.5, [0, 3]], [0.625, [0, 2]], [0.75, [0, 1.5]], [0.875, [0, 2]], [1, [0, 3]]]},
                               "torso": {"rotate": [[0, 7], [1, 7]]},
                               "head": {"rotate": [[0, -6], [0.25, -4], [0.5, -6], [0.75, -4], [1, -6]]},
                               "arm_f": {"rotate": [[0, 38], [0.5, -38], [1, 38]], "ease": "sine"},
                               "fore_f": {"rotate": [[0, -20], [0.5, -55], [1, -20]], "ease": "sine"},
                               "arm_b": {"rotate": [[0, -38], [0.5, 38], [1, -38]], "ease": "sine"},
                               "fore_b": {"rotate": [[0, -55], [0.5, -20], [1, -55]], "ease": "sine"},
                               **run_sec},
                    "ik": legs(fx, bx, "gait")},
            "victory": {"frames": 8, "loop": True, "duration_ms": 120, "ease": "linear",
                        "tracks": {"hips": {"translate": [[0, [0, 1.5]], [0.25, [0, 3]], [0.5, [0, 1.5]], [0.75, [0, 2.5]], [1, [0, 1.5]]]},
                                   "head": {"rotate": wave(4, base=-8)},
                                   "arm_f": {"rotate": wave2(15, base=-112)}, "fore_f": {"rotate": wave(-15, base=-10)},
                                   "arm_b": {"rotate": wave2(-15, base=-105)}, "fore_b": {"rotate": wave(15, base=-10)},
                                   **sway, **({"cane": {"rotate": wave(5, base=75)}} if "cane" in sec else {})},
                        "ik": legs(fx, bx, "target")},
            "defeat": {"frames": 8, "loop": False, "duration_ms": 120, "ease": "out",
                       "tracks": {"hips": {"translate": [[0, [0, 1.5]], [1, [0, 8]]]},
                                  "torso": {"rotate": [[0, 0], [1, 30]]},
                                  "head": {"rotate": [[0, 0], [1, 22]]},
                                  "arm_f": {"rotate": [[0, 0], [1, 25]]}, "fore_f": {"rotate": [[0, 0], [1, 10]]},
                                  "arm_b": {"rotate": [[0, 0], [1, 18]]},
                                  **{n: {"rotate": [[0, 0], [1, a]]} for n, a in sec.items()}},
                       "ik": legs(fx, bx, "target")},
        },
    }


def self_test() -> int:
    import tempfile
    ok = True

    def expect(name, cond):
        nonlocal ok
        print(f"{'ok  ' if cond else 'FAIL'} {name}")
        ok &= bool(cond)

    def rig_text(extra_bones=("tail",), drop=None):
        g = lambda n, x, y, inner="": "" if n == drop else f'<g id="{n}" data-pivot="{x} {y}"><rect x="{x}" y="{y}" width="2" height="2"/>{inner}</g>'
        legs_ = lambda s, x: g(f"thigh_{s}", x, 36, g(f"shin_{s}", x, 47, g(f"foot_{s}", x, 59)))
        arms = lambda s, x: g(f"arm_{s}", x, 23, g(f"fore_{s}", x, 29))
        extras = "".join(g(n, 26, 30) for n in extra_bones)
        torso = g("torso", 32, 36, arms("b", 31) + g("head", 33, 21) + arms("f", 34) + extras)
        return ('<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64">'
                + g("root", 32, 61, g("hips", 32, 36, legs_("b", 31) + torso + legs_("f", 33))) + "</svg>")

    with tempfile.TemporaryDirectory() as td:
        t = Path(td)
        (t / "X.rig.svg").write_text(rig_text())
        a = anim("V099", t / "X.rig.svg")
        expect("four clips of 8 frames", sorted(a["clips"]) == ["defeat", "idle", "run", "victory"]
               and all(c["frames"] == 8 for c in a["clips"].values()))
        expect("leg pivots read from the rig", a["clips"]["run"]["ik"]["leg_f"]["gait"]["x"] == 33.5
               and a["clips"]["idle"]["ik"]["leg_b"]["target"][0][1][0] == 29)
        expect("secondary bone swings by the default", a["clips"]["idle"]["tracks"]["tail"]["rotate"][1][1] == DEFAULT_SWING)
        expect("core bones never get a sway track", "thigh_f" not in a["clips"]["idle"]["tracks"])
        a1 = anim("W076", t / "X.rig.svg")
        expect("pilot role uses its own table", a1["clips"]["idle"]["tracks"]["tail"]["rotate"][1][1] == 14)
        (t / "Y.rig.svg").write_text(rig_text(drop="shin_b"))
        try:
            anim("V098", t / "Y.rig.svg")
            expect("missing core bone fails naming the role", False)
        except ValueError as e:
            expect("missing core bone fails naming the role", "V098" in str(e) and "shin_b" in str(e))
        out = t / "o" / "V099.anim.json"
        expect("main writes the file", main(["V099", "--rig", str(t / "X.rig.svg"), "--out", str(out)]) == 0
               and json.loads(out.read_text())["schema"] == "codeart2d.rig_anim.v1")
        expect("main exits 1 on a missing bone", main(["V098", "--rig", str(t / "Y.rig.svg"), "--out", str(out)]) == 1)
        repo = Path(__file__).resolve().parents[2]
        for rid in ROLE_SWING:  # the pilot anim files, when present locally, come out byte-identical
            rig, kept = repo / f"art/pilot/code/{rid}/{rid}.rig.svg", repo / f"art/pilot/code/{rid}/{rid}.anim.json"
            if rig.is_file() and kept.is_file():
                expect(f"{rid} matches its approved pilot anim file",
                       json.loads(kept.read_text()) == json.loads(json.dumps(anim(rid, rig))))
    print("self-test", "PASS" if ok else "FAIL")
    return 0 if ok else 1


def main(argv=None) -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("id", nargs="?")
    ap.add_argument("--rig", type=Path)
    ap.add_argument("--out", type=Path)
    ap.add_argument("--self-test", action="store_true")
    a = ap.parse_args(argv)
    if a.self_test:
        return self_test()
    if not (a.id and a.rig and a.out):
        ap.print_usage(sys.stderr)
        return 2
    try:
        data = anim(a.id, a.rig)
    except (ValueError, ET.ParseError, OSError) as e:
        print(f"error: {e}", file=sys.stderr)
        return 1
    a.out.parent.mkdir(parents=True, exist_ok=True)
    a.out.write_text(json.dumps(data, indent=1) + "\n", encoding="utf-8")
    print(a.out)
    return 0


if __name__ == "__main__":
    sys.exit(main())
