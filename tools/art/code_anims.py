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

New Year (WI-20261223-02):
  code_anims.py --celebrate <anim.json> [--rise PX | --seated] --out <anim.json>
adds the fifth clip, `celebrate` (FR-286, the design spec's table): 8 frames at 100 ms, crouch, rise, stretch, apex
with arms up, cheer, fall, land, settle; the whole figure rises by PX cell pixels (0 to 12; rig units are half, the
pack doubles them) and squashes toward its feet (root scale 0.94, 0.98). PX is min(12, headroom - 8) for the role,
4 at least (A-768); where 4 px does not fit, the kits.md row's rig scale comes down (0.90 floor; rig_animate refuses a
root scale under leg IK, so the clip cannot shrink alone). --seated (a mounted role, A-807) also folds the rider's legs in idle, run, victory and defeat (no leg
IK, fixed thigh and shin angles, not grounded) and makes `celebrate` arms only, so the mount stays planted.
"""
from __future__ import annotations

import argparse
import json
import math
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


ARMS = ("arm_f", "arm_b", "fore_f", "fore_b", "head")
CHEER = {  # one value per frame: crouch, rise, stretch, apex, cheer, fall, land, settle
    "arm_f": [10, -30, -60, -75, -68, -50, -15, 0],  # the front hand often holds a prop: a forward wave, not overhead
    "arm_b": [15, -30, -95, -120, -130, -85, -10, 5],
    "fore_f": [0, -10, -20, -20, 10, -10, 0, -5],
    "fore_b": [0, -10, -20, -10, -30, -10, 0, 5],
    "head": [5, 0, -5, -10, -6, -3, 4, 2],
}
RISE = [0, 0.25, 0.75, 1, 1, 0.5, 0, 0]
SEAT_THIGH, SEAT_SHIN = -80, 80  # thighs forward along the mount's back, shins hanging (A-807)
UP = [[0, 0], [0.5, 0], [0.75, 30], [1, 0]]      # a leg pair lifts in the second half
UP2 = [[0, 0], [0.25, 30], [0.5, 0], [1, 0]]     # the other pair in the first: one pair always stands
MOUNT_TRACKS = {  # the mount's own bones (hat_rig.py mount mode); quarter-offset so run cells i and i+4 differ
    "run": {"ln_l1": {"rotate": UP2}, "ln_l4": {"rotate": UP2}, "ln_l2": {"rotate": UP}, "ln_l3": {"rotate": UP},
            "ln_tail": {"rotate": [[0, -25], [0.5, 25], [1, -25]]}, "ln_head": {"rotate": [[0, 0], [0.25, -6], [0.75, 4], [1, 0]]},
            "kq_puff1": {"translate": [[0, [0, 0]], [0.375, [-8, 0]], [0.5, [-8, 0]], [0.875, [0, 0]], [1, [0, 0]]]},
            "kq_puff2": {"translate": [[0, [5, -2]], [0.25, [5, -2]], [0.5, [0, 0]], [0.75, [0, 0]], [1, [5, -2]]]},
            "kq_tassel": {"rotate": [[0, -30], [0.375, 30], [0.875, -30], [1, -30]]}},
    "idle": {"ln_tail": {"rotate": [[0, -6], [0.5, 6], [1, -6]]}, "ln_head": {"rotate": [[0, 0], [0.5, -3], [1, 0]]},
             "kq_tassel": {"rotate": [[0, -8], [0.5, 8], [1, -8]]}},
    "victory": {"ln_head": {"rotate": [[0, 0], [0.25, -8], [0.5, 0], [0.75, -8], [1, 0]]},
                "ln_tail": {"rotate": [[0, -15], [0.5, 15], [1, -15]]}, "kq_tassel": {"rotate": [[0, -15], [0.5, 15], [1, -15]]}},
}


AURA_TRACKS = {  # hat_rig.py's aura swirl: the back ring turns, the front pieces rock a little and stay low (FR-291)
    "idle": {"au_back": {"rotate": [[0, -6], [0.5, 6], [1, -6]]}, "au_front": {"rotate": [[0, -3], [0.5, 3], [1, -3]]}},
    "run": {"au_back": {"rotate": [[0, -12], [0.375, 12], [0.875, -12], [1, -12]]},
            "au_front": {"rotate": [[0, -6], [0.5, 6], [1, -6]]}},
    "victory": {"au_back": {"rotate": [[0, -10], [0.5, 10], [1, -10]]}, "au_front": {"rotate": [[0, -4], [0.5, 4], [1, -4]]}},
    "celebrate": {"au_back": {"rotate": [[0, -14], [0.5, 14], [1, -14]]}, "au_front": {"rotate": [[0, -5], [0.5, 5], [1, -5]]}},
}


def animate_extras(data: dict, present: set) -> None:
    """Tracks for the mount and aura bones the rig holds (hat_rig.py), in every clip that has a table."""
    for table in (MOUNT_TRACKS, AURA_TRACKS):
        for clip, tracks in table.items():
            if clip in data["clips"]:
                data["clips"][clip]["tracks"].update({b: trk for b, trk in tracks.items() if b in present})


def keys(values):
    return [[round(i / 8, 3), v] for i, v in enumerate(values)] + [[1, values[0]]]


CROUCH = [1.5, 0, 0, 0, 0, 0, 1.5, 0.5]  # rig units the hips sink with the knees bending: about the design's 0.94 squash


def celebrate(rise_px: float, mounted: bool = False, idle_ik: dict | None = None, foot_ground: float = 58.5) -> dict:
    """The jump moves the hips and the foot targets together, so the stance is idle's when grounded (feet on the
    ground line, head at idle's height) and the whole figure rises by rise_px cell pixels at the apex."""
    tracks = {b: {"rotate": keys(CHEER[b])} for b in ARMS}
    clip = {"frames": 8, "loop": True, "duration_ms": 100, "ease": "linear", "tracks": tracks}
    if mounted:
        return clip
    r = rise_px / 2  # rig units: the pack scales 64 px renders by 2
    tracks["hips"] = {"translate": keys([[0, round(1.5 + c - r * f, 3)] for c, f in zip(CROUCH, RISE)])}
    ik = json.loads(json.dumps(idle_ik or legs(33, 31, "target")))
    for chain in ik.values():  # grounded frames keep idle's target (clamped to the ground); airborne ones sit above it
        x, y = chain["target"][0][1]
        chain["target"] = keys([[x, y if f == 0 else round(foot_ground - r * f, 3)] for f in RISE])
    clip["ik"] = ik
    clip["grounded"] = True  # the ground alignment of the IK clips; the airborne frames lift the foot targets
    return clip


def seat(data: dict, rig_bones: dict | None = None) -> dict:
    out = json.loads(json.dumps(data))
    present = set(rig_bones or ())
    fixed = {f"thigh_{s}": SEAT_THIGH for s in "fb"} | {f"shin_{s}": SEAT_SHIN for s in "fb"} | {f"foot_{s}": 0 for s in "fb"}
    for k in ("idle", "run", "victory", "defeat"):  # FR-218: seated in all five clips (celebrate: arms only)
        clip = out["clips"][k]
        clip.pop("ik", None)
        clip["grounded"] = False
        clip["tracks"].update({b: {"rotate": [[0, v], [1, v]]} for b, v in fixed.items()})
    out["clips"]["defeat"]["tracks"].pop("hips", None)  # a seated rider slumps in the seat; it does not sink through it
    animate_extras(out, present)
    return out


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
        # New Year (WI-20261223-02 FR-286, A-768, A-807): celebrate and seated riders
        cl = celebrate(4, idle_ik=a["clips"]["idle"]["ik"])
        c = cl["tracks"]
        lift = [round((1.5 + cr - v[1][1]) / 2, 3) for cr, v in zip(CROUCH, c["hips"]["translate"][:8])]
        expect(f"celebrate: 8 frames, the rise follows the design table {lift}", cl["frames"] == 8
               and lift == [0, 0.25, 0.75, 1, 1, 0.5, 0, 0])
        tgt = [k[1][1] for k in cl["ik"]["leg_f"]["target"][:8]]
        expect("celebrate: grounded frames keep idle's foot target; airborne ones rise from the foot's ground position",
               tgt[0] == a["clips"]["idle"]["ik"]["leg_f"]["target"][0][1][1] and tgt[3] == 58.5 - 2 and tgt[6] == tgt[0])
        expect("celebrate: the hips sink 1.5 units in the crouch and the landing (the squash)",
               c["hips"]["translate"][0][1][1] - c["hips"]["translate"][2][1][1] > 1.5)
        expect("celebrate: the back arm up at the apex, every frame's pose different",
               c["arm_b"]["rotate"][3][1] <= -120 and len({json.dumps([c[b]["rotate"][i][1] for b in ARMS])
                                                          for i in range(8)}) == 8)
        m = celebrate(0, mounted=True)["tracks"]
        expect("mounted celebrate: arms only, no root track (the mount stays planted)", "root" not in m
               and m["arm_b"]["rotate"][3][1] <= -120)
        sat = seat(a)
        expect("seated: idle, run and victory have no leg IK and fixed folded legs",
               all("ik" not in sat["clips"][k] and sat["clips"][k]["tracks"]["thigh_f"]["rotate"] == [[0, SEAT_THIGH], [1, SEAT_THIGH]]
                   and sat["clips"][k]["tracks"]["shin_b"]["rotate"] == [[0, SEAT_SHIN], [1, SEAT_SHIN]]
                   and sat["clips"][k]["grounded"] is False for k in ("idle", "run", "victory")))
        expect("seated: defeat is seated too (FR-218, all five clips): no leg IK, folded legs, no hip drop through the seat",
               "ik" not in sat["clips"]["defeat"] and sat["clips"]["defeat"]["tracks"]["thigh_f"]["rotate"] == [[0, SEAT_THIGH], [1, SEAT_THIGH]]
               and "hips" not in sat["clips"]["defeat"]["tracks"] and sat["clips"]["defeat"]["tracks"]["torso"] == a["clips"]["defeat"]["tracks"]["torso"])
        expect("seated: the run keeps its arm and hip motion", sat["clips"]["run"]["tracks"]["arm_f"] == a["clips"]["run"]["tracks"]["arm_f"])
        expect("seated: the input is not changed", "ik" in a["clips"]["run"])
        anim_in = t / "in.anim.json"
        anim_in.write_text(json.dumps(a))
        code = main(["--celebrate", str(anim_in), "--rise", "8", "--out", str(t / "c.anim.json")])
        cj = json.loads((t / "c.anim.json").read_text()) if code == 0 else {}
        expect("--celebrate adds the fifth clip and keeps the four", code == 0 and sorted(cj["clips"]) ==
               ["celebrate", "defeat", "idle", "run", "victory"] and cj["clips"]["run"] == a["clips"]["run"])
        code = main(["--celebrate", str(anim_in), "--seated", "--out", str(t / "s.anim.json")])
        sj = json.loads((t / "s.anim.json").read_text()) if code == 0 else {}
        expect("--seated seats the rider and cheers from the mount", code == 0 and "ik" not in sj["clips"]["run"]
               and "root" not in sj["clips"]["celebrate"]["tracks"])
        expect("--seated keeps the legs folded in celebrate too (A-811)",
               sj["clips"]["celebrate"]["tracks"]["thigh_f"]["rotate"] == [[0, SEAT_THIGH], [1, SEAT_THIGH]]
               and "ik" not in sj["clips"]["celebrate"])
        mrig = t / "M.rig.svg"
        mrig.write_text(rig_text(extra_bones=("ln_l1", "ln_l2", "ln_l3", "ln_l4", "ln_tail", "ln_head")))
        mt = seat(a, bones(mrig))["clips"]
        run_l1 = [k[1] for k in mt["run"]["tracks"]["ln_l1"]["rotate"]]
        run_l2 = [k[1] for k in mt["run"]["tracks"]["ln_l2"]["rotate"]]
        expect("seated on a lân: its legs trot in a quarter-offset diagonal, one pair always down",
               run_l1 != run_l2 and "ln_tail" in mt["run"]["tracks"] and "ln_head" in mt["idle"]["tracks"])
        samples = [[next(v for tt, v in reversed(trk) if tt <= i / 8) for trk in (mt["run"]["tracks"]["ln_l1"]["rotate"],
                                                                              mt["run"]["tracks"]["ln_l2"]["rotate"])]
                   for i in range(8)]
        expect(f"at every run keyframe one leg pair stands (angle 0) {samples}", all(0 in pr for pr in samples))
        code = main(["--celebrate", str(anim_in), "--seated", "--rig", str(mrig), "--out", str(t / "m.anim.json")])
        expect("--seated --rig adds the mount's tracks", code == 0 and
               "ln_l1" in json.loads((t / "m.anim.json").read_text())["clips"]["run"]["tracks"])
        arig = t / "A.rig.svg"
        arig.write_text(rig_text(extra_bones=("au_back", "au_front")))
        code = main(["--celebrate", str(anim_in), "--rise", "4", "--rig", str(arig), "--out", str(t / "au.anim.json")])
        aj = json.loads((t / "au.anim.json").read_text()) if code == 0 else {"clips": {}}
        expect("an aura rig gets its swirl turning in idle, run, victory and celebrate",
               all("au_back" in aj["clips"].get(k, {}).get("tracks", {}) for k in ("idle", "run", "victory", "celebrate")))
        expect("the front swirl turns at most 6 degrees, so its pieces stay low", max(
            abs(v) for _, v in aj["clips"]["run"]["tracks"]["au_front"]["rotate"]) <= 6)
        expect("--rise outside 0 to 12 is refused", main(["--celebrate", str(anim_in), "--rise", "13", "--out", str(t / "x.json")]) == 1)
        repo = Path(__file__).resolve().parents[2]
        for rid in ROLE_SWING:  # the approved pilot anim files, committed under public/, come out identical
            base = repo / f"public/art/sprites/{rid}"
            rig, kept = base / f"{rid}.rig.svg", base / f"{rid}.anim.json"
            expect(f"{rid} matches its approved pilot anim file",
                   rig.is_file() and kept.is_file() and json.loads(kept.read_text()) == json.loads(json.dumps(anim(rid, rig))))
    print("self-test", "PASS" if ok else "FAIL")
    return 0 if ok else 1


def main(argv=None) -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("id", nargs="?")
    ap.add_argument("--rig", type=Path)
    ap.add_argument("--out", type=Path)
    ap.add_argument("--celebrate", type=Path, metavar="ANIM_JSON")
    ap.add_argument("--rise", type=float, default=4.0)
    ap.add_argument("--seated", action="store_true")
    ap.add_argument("--self-test", action="store_true")
    a = ap.parse_args(argv)
    if a.self_test:
        return self_test()
    if a.celebrate and a.out:
        if not 0 <= a.rise <= 12:
            print(f"error: rise {a.rise} outside 0 to 12 px", file=sys.stderr)
            return 1
        data = json.loads(a.celebrate.read_text(encoding="utf-8"))
        if a.seated:
            data = seat(data, bones(a.rig) if a.rig else None)
        ground = 58.5
        if a.rig and not a.seated:  # the foot pivot's height when its lowest edge (plus the outline) rests on the ground
            svg = ET.parse(a.rig).getroot()
            foot = next((g for g in svg.iter() if g.get("id") == "foot_f" and g.get("data-pivot")), None)
            if foot is not None:
                ys = [float(r.get("y")) + float(r.get("height")) for r in foot.iter() if r.get("y") and r.get("height")]
                gy = float(svg.get("data-ground") or (svg.get("data-anchor") or "32 61").split()[1])
                if ys:
                    ground = gy - (max(ys) - float(foot.get("data-pivot").split()[1])) - 0.5
        data["clips"]["celebrate"] = celebrate(0 if a.seated else a.rise, mounted=a.seated,
                                               idle_ik=data["clips"]["idle"].get("ik"), foot_ground=ground)
        if a.seated:  # the rider stays seated while it cheers (A-811)
            data["clips"]["celebrate"]["tracks"].update(
                {b: trk for b, trk in data["clips"]["idle"]["tracks"].items() if b.startswith(("thigh_", "shin_", "foot_"))})
        if a.rig:
            animate_extras(data, set(bones(a.rig)))
        a.out.parent.mkdir(parents=True, exist_ok=True)
        a.out.write_text(json.dumps(data, indent=1) + "\n", encoding="utf-8")
        print(a.out)
        return 0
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
