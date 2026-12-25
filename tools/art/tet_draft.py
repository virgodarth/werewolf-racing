#!/usr/bin/env python3
"""Work out the positions of a Tết outfit's items, so that a person only chooses what a role wears (WI-20261225-01).

Usage:
  tet_draft.py --place IDS [--slots head,neck,pet] [--data art/themes/tet/outfits.json]
  tet_draft.py --self-test

For each role and slot named, or for every item without an `at`: starts from the rig's own measures (kit_batch.geometry) and
walks outward until tet_gates.py's face, ears, keep and headroom rules hold, then writes `at` (and a companion's `shift` per
clip) into the data file. A companion keeps CLEAR px from its runner in every frame and the figure's centre within the
strip rule. What finds no place is reported and left alone. The result is a first draft: look at it.
"""
from __future__ import annotations

import argparse
import fcntl
import json
import sys
import tempfile
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).parent))
import check_sprites  # noqa: E402
import kit_batch  # noqa: E402
import tet_batch  # noqa: E402
import tet_gates  # noqa: E402
import tet_rig  # noqa: E402

CLIPS = tet_rig.CLIPS
HIDDEN = .4
CLEAR, SPARE = 1, .2  # px between companion and runner; cell px kept inside the centre rule
HEAD_DY = {"turban": 3.2, "man": 3.6, "pin": .5, "hat": 2, "hood": 1.6}  # the piece's bottom below the skull top


def case(rid: str, data: dict, tmp: Path) -> tet_gates.Case:
    fit = tet_rig.make(rid, data)
    spec = data["roles"][rid]
    rig, anim = tet_batch.quiet(tet_rig.write, fit, tmp, spec["style"], 0)
    a = json.loads(anim.read_text(encoding="utf-8"))
    base = tet_batch.quiet(tet_rig.make_anim, fit, 0, tmp) if spec.get("mount") else json.loads(json.dumps(a))
    own = tet_rig.code_anims.bones(fit.src)
    for c in base["clips"].values():
        c["tracks"] = {b: t for b, t in c["tracks"].items() if b in own}
    return tet_gates.Case(rid, fit, tet_rig.finish(fit, spec["style"]), a, base)


def start(rid: str, slot: str, item: str) -> list[float]:
    g = kit_batch.geometry(rid)
    cx, top, x0, x1 = g["skull"]
    if slot == "head" and item == "hood" and (ears := tet_rig.hat_rig.ear_rows().get(rid)) and isinstance(ears[0], int):
        front = max(tet_rig.box(e)[2] for e in tet_rig.hat_rig.ear_shapes(tet_rig.Fitter(rid, {}).svg, ears))
        return [round(front + tet_rig.load()["roles"].get(rid, {}).get("slots", {}).get("head", {}).get("back", 4) + .2, 1), round(top + HEAD_DY[item], 1)]  # its back edge starts where the front ear ends
    if slot == "head":
        return [round((x0 + x1) / 2, 1) if item != "pin" else round(x0 + 4, 1), round(top + HEAD_DY[item], 1)]
    if slot == "back":  # a ribbon from the shoulder, a fan at the small of the back
        fit = tet_rig.Fitter(rid, {})
        x, y, *_ = tet_rig.box(fit.main("torso"))
        return [round(x + 1, 1), round(y + 2.5, 1)] if item == "silk" else [round(x + .5, 1), round(fit.pivot("hips")[1] + 1, 1)]
    if slot == "neck":
        return [round(g["head_pivot"][0] + 3, 1), round(g["head_pivot"][1] + .5, 1)]
    raise ValueError(f"{rid} {slot}: give its position by hand")


def ring(x: float, y: float, n: int = 5):
    """Offsets by growing distance, up before down and back before forward."""
    pts = [(dx / 2, dy / 2) for dx in range(-2 * n, 2 * n + 1) for dy in range(-2 * n, 2 * n + 1)]
    for dx, dy in sorted(pts, key=lambda p: (max(abs(p[0]), abs(p[1])), p[1] > 0, abs(p[0]) + abs(p[1]), p)):
        yield round(x + dx, 1), round(y + dy, 1)


def headroom(c: tet_gates.Case) -> list[str]:
    if c.seated:
        return []
    rows = lambda p, k: np.nonzero(np.any([p.compose(f"{k}-{i:02d}")[..., 3] > 0 for i in range(8)], 0).any(1))[0]  # noqa: E731
    return [f"headroom {k}" for k in CLIPS if (r := rows(c.p, k))[-1] - r[0] + 1 > kit_batch.SPAN]


def place_piece(rid: str, slot: str, data: dict, tmp: Path, tries: int = 60) -> str:
    it = data["roles"][rid]["slots"][slot]
    first, best = start(rid, slot, it["item"]), None
    for n, at in enumerate(ring(*first)):
        if n >= tries:
            break
        it["at"] = list(at)
        c = case(rid, data, tmp)
        errs = tet_gates.check_face(c) + tet_gates.check_ears(c) + headroom(c) + [e for e in tet_gates.check_keep(c) + tet_gates.check_props(c)]
        if not errs:
            return f"{slot} {it['item']} at {at}, {n} moves from the first guess"
        if best is None or len(errs) < best[0]:
            best = (len(errs), at, errs[0])
    it["at"] = list(best[1])
    return f"{slot} {it['item']} NO PLACE, best {best[1]}: {best[2][:150]}"


def spread(c: tet_gates.Case, clip: str, i: int) -> tuple[np.ndarray, np.ndarray]:
    k = f"{clip}-{i:02d}"
    return tuple(c.p.compose(k, lambda m, pet=pet: (m["tet"] == "pet") == pet)[..., 3] > 0 for pet in (True, False))


def walk(near: list[list[tuple[float, int]]]) -> tuple[list[int], float]:
    """One step per frame: the quietest path that hides little. near: per frame, (share hidden, step)."""
    best = {d: (30 * h + .15 * abs(d), [d], h) for h, d in near[0]}
    for frame in near[1:]:
        best = {d: min((c + 30 * h + .15 * abs(d) + abs(d - e) ** 1.5, [*path, d], max(w, h)) for e, (c, path, w) in best.items()) for h, d in frame}
    _, path, worst = min(best.values())
    return path, worst


def place_pet(rid: str, data: dict, tmp: Path) -> str:
    """The step per clip nearest to none that clears the runner and keeps the balance; a quiet walk, a step per frame,
    when none does. There the companion may go partly behind its runner, HIDDEN of it at most."""
    it = data["roles"][rid]["slots"]["pet"]
    it.pop("shift", None)
    c = case(rid, data, tmp)
    shift, notes = {}, []
    for clip in CLIPS:
        ok, near = [], []
        base = [c.b.compose(f"{'idle' if clip == 'celebrate' else clip}-{i:02d}") for i in range(8)]
        xs = np.nonzero(np.any([b[..., 3] > 0 for b in base], 0).any(0))[0]
        dx0 = 64 - (2 * xs[0] + 2 * xs[-1] + 2) / 2  # pack_strips' sideways place of the original
        for i in range(8):
            pet, body = spread(c, clip, i)
            fit, close = [], []
            for d in range(-12, 15):
                m = np.roll(pet, d, 1)
                cols = np.nonzero(pet.any(0))[0] + d
                if cols[0] * 2 + dx0 < 0 or cols[0] < 1 or cols[-1] > 62:
                    continue
                both = (m | body).sum(0)
                centre = (both * (2 * np.arange(64) + .5)).sum() / both.sum() + dx0
                if abs(centre - 64) <= check_sprites.CENTROID_TOL - SPARE:
                    if not (tet_gates._near(m, CLEAR) & body).any():
                        fit.append(d)
                    close.append(((m & body).sum() / m.sum(), d))
            ok.append(fit)
            near.append([(h, d) for h, d in close if h <= HIDDEN])
        both = sorted(set.intersection(*map(set, ok)), key=abs)
        if both:
            if both[0]:
                shift[clip] = both[0]
        elif all(near):
            shift[clip], worst = walk(near)
            notes.append(f"{clip} steps, {worst:.0%} behind at most")
        else:
            notes.append(f"{clip} NO PLACE in frames {[i + 1 for i, o in enumerate(near) if not o]}")
    if shift:
        it["shift"] = shift
    return f"pet {it['item']} at {it['at'][0]}, shift {shift} {' '.join(notes)}"


def save(data: dict, path: Path) -> None:
    """The layout a person edits: one line per slot or setting."""
    def dump(v, ind=0):
        if isinstance(v, dict) and v and (ind < 3 or (ind == 3 and any(isinstance(x, dict) for x in v.values()))):
            return "{\n" + ",\n".join(" " * (ind + 1) + json.dumps(k, ensure_ascii=False) + ": " + dump(x, ind + 1) for k, x in v.items()) + "\n" + " " * ind + "}"
        return json.dumps(v, ensure_ascii=False)
    path.write_text(dump(data) + "\n", encoding="utf-8")


def place(rid: str, data: dict, slots: set[str] | None) -> list[str]:
    out = []
    with tempfile.TemporaryDirectory() as td:
        items = data["roles"][rid]["slots"]
        todo = [s for s in ("head", "neck", "pet") if s in items and not (s == "neck" and items[s]["item"] == "guard")
                and (s in slots if slots is not None else "at" not in items[s])]
        if "back" in items and "at" not in items["back"]:
            items["back"]["at"] = start(rid, "back", items["back"]["item"])
        for slot in todo:  # every piece needs some position before the first drawing
            items[slot].setdefault("at", [14, 2] if slot == "pet" else start(rid, slot, items[slot]["item"]))
        for slot in todo:
            out.append(place_pet(rid, data, Path(td)) if slot == "pet" else place_piece(rid, slot, data, Path(td)))
    return out


def self_test() -> int:
    ok = True

    def expect(name, cond):
        nonlocal ok
        print(f"{'ok  ' if cond else 'FAIL'} {name}")
        ok &= bool(cond)
    data = tet_rig.load()
    spec = data["roles"]["V050"]["slots"]
    spec["head"]["at"], spec["pet"]["at"] = [38, 23], [26, 2]  # on the face, on the legs
    said = place("V050", data, {"head", "pet"})
    with tempfile.TemporaryDirectory() as td:
        c = case("V050", data, Path(td))
        expect(f"a pin on the face is moved off it: {said[0]}", not tet_gates.check_face(c) and not tet_gates.check_keep(c))
        gap = min(0 if (tet_gates._near(a, CLEAR) & b).any() else 1 for k in CLIPS if k != "defeat" for i in range(8) for a, b in [spread(c, k, i)])
        expect(f"a companion on the legs is moved clear in every frame but defeat's: {said[1]}", gap == 1)
        text = Path(td) / "o.json"
        save(tet_rig.load(), text)
        expect("save keeps the data", json.loads(text.read_text(encoding="utf-8")) == tet_rig.load())
    print("self-test", "PASS" if ok else "FAIL")
    return 0 if ok else 1


def main(argv=None) -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--place")
    ap.add_argument("--slots")
    ap.add_argument("--data", type=Path, default=tet_rig.DATA)
    ap.add_argument("--self-test", action="store_true")
    a = ap.parse_args(argv)
    if a.self_test:
        return self_test()
    if not a.place:
        ap.print_usage(sys.stderr)
        return 2
    bad = 0
    for rid in a.place.split(","):
        data = tet_rig.load(a.data)
        for line in place(rid, data, set(a.slots.split(",")) if a.slots else None):
            print(f"{rid}: {line}", flush=True)
            bad += "NO PLACE" in line
        with open(a.data.with_suffix(".lock"), "w") as lock:  # another worker may be saving its own role
            fcntl.flock(lock, fcntl.LOCK_EX)
            done = tet_rig.load(a.data)
            done["roles"][rid]["slots"] = data["roles"][rid]["slots"]
            save(done, a.data)
    return 1 if bad else 0


if __name__ == "__main__":
    sys.exit(main())
