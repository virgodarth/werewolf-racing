#!/usr/bin/env python3
"""Checks for the Tết outfits (WI-20261225-01).

Usage:
  tet_gates.py --check IDS|all [--data art/themes/tet/outfits.json] [--work art/work/tet] [--sets art/work/tet-sets] [--report FILE.json]
  tet_gates.py --self-test

Every frame of the five clips is taken apart into its shapes (tet_batch.Posed), so each count below is in pixels of the
64 px render. An outfit covers clothing on purpose. It may cover these regions of the original and nothing else:
  torso, upper arms, forearms down to the wrist, thighs, shins and feet, and the shapes named in the role's `replaces`.
  face       no equipment over the face: the head's own pixels below the eye line (kit_batch.geometry). The face slot may
             touch it, but not the eyes. A sleeve may pass over it only where the original's raised arm is within 2 px.
  ears       Virgo's rule "don't hide ears", as theme_gates.py --check-ears measures it, for ears and for the demon's horns
  eye        a rider, drawn small, still shows its eye in every idle and run frame
  props      no equipment over a signature prop
  keep       ears, horns, hair, hats, tails, other worn pieces and every prop keep at least KEEP of the pixels the original
             shows, counted over the clip; the frames under it are reported
             (a role's `may_hide` lowers it for one named thing, with the reason in the data: a turban sits on hair)
  poke       the original torso, sleeve and trouser cloth shows at most POKE px through the outfit in any frame
  attached   without its pet the figure is one connected shape in every frame: nothing floats
  feet       each foot stands on the same pixels, at the same angle, planted in the same frames as the original's
  pet        the pet's lowest pixel is on the ground row whenever its gait says it stands, and never below it
  loop       every added track of a looping clip ends on the value it starts with
  timing     frame counts, durations, loop flags and events equal the normal anim's (celebrate: WI-20261223-02's clip)
  unchanged  every normal shape is still there, unedited, except `replaces`; the original re-renders to the shipped strips
  layers     the shapes put together again equal the rendered frame, so the preview page's slot switches are the real rig
  strips     check_sprites.py's rules on the packed set and theme_gates.py's signal colour rule
A mounted rider sits: feet and poke do not apply, and the mount's paws must stand on the ground row.
Exit 0 pass, 1 fail, 2 usage error. A pass is not proof that it looks right.
"""
from __future__ import annotations

import argparse
import contextlib
import io
import json
import shutil
import sys
import tempfile
import xml.etree.ElementTree as ET
from pathlib import Path

import numpy as np
from PIL import Image

sys.path.insert(0, str(Path(__file__).parent))
import check_sprites  # noqa: E402
import hat_rig  # noqa: E402
import kit_batch  # noqa: E402
import tet_batch  # noqa: E402
import tet_rig  # noqa: E402

CLIPS, CORE, NORMAL = tet_rig.CLIPS, tet_rig.theme_gates.CORE, tet_rig.NORMAL
KEEP, POKE = 0.75, 3
FADED = .6
COVERS = {"torso", "arm_f", "arm_b", "fore_f", "fore_b", "thigh_f", "thigh_b", "shin_f", "shin_b", "foot_f", "foot_b"}


def bones_map(p: tet_batch.Posed, frame: str) -> np.ndarray:
    top = np.full(p.rig.size[::-1], -1)
    for i, m in p.frames[frame]:
        top[m] = i
    return top


class Case:
    def __init__(self, rid: str, fit: tet_rig.Fitter, rig: ET.Element, anim: dict, base_anim: dict):
        self.rid, self.fit, self.rig, self.anim, self.base_anim = rid, fit, rig, anim, base_anim
        self.normal = ET.parse(fit.src).getroot()
        self.p, self.b = tet_batch.Posed(rig, anim), tet_batch.Posed(self.normal, base_anim)
        self.seated = bool(fit.spec.get("mount"))
        self.sizes: dict = {}

    @classmethod
    def of(cls, rid: str, data: dict, work: Path) -> "Case":
        spec = data["roles"][rid]
        rig = ET.parse(work / rid / "rig" / f"{rid}.rig.svg").getroot()
        read = lambda d: json.loads((work / rid / d / f"{rid}.anim.json").read_text(encoding="utf-8"))  # noqa: E731
        c = cls(rid, tet_rig.make(rid, data), rig, read("rig"), read("base"))
        flat = lambda r: [(e.tag, sorted(e.attrib.items()), (e.text or "").strip()) for e in r.iter() if isinstance(e.tag, str)]  # noqa: E731
        c.stale = flat(tet_rig.finish(c.fit, spec["style"])) != flat(rig)
        return c


def _head_local_y(p: tet_batch.Posed, frame: str) -> np.ndarray:
    inv = np.linalg.inv(p.poses[frame].world["head"])
    h, w = p.rig.size[::-1]
    ys, xs = np.mgrid[0:h, 0:w] + .5
    return inv[1, 0] * xs + inv[1, 1] * ys + inv[1, 2]


def _near(m: np.ndarray, n: int) -> np.ndarray:
    for _ in range(n):
        q = np.pad(m, 1)
        m = q[1:-1, 1:-1] | q[:-2, 1:-1] | q[2:, 1:-1] | q[1:-1, :-2] | q[1:-1, 2:]
    return m


def eye_slots(p: tet_batch.Posed) -> set[int]:
    return {i for i, m in enumerate(p.meta) if m["bone"] == "head" and not m["tet"] and
            any(k in m["cls"] for k in ("c-ink", "c-eye", "c-gem")) and p.rig.slots[i].geometry.bbox(np.eye(3))[1] < 30
            and (lambda b: b[2] - b[0] <= 2.6 and b[3] - b[1] <= 2.6)(p.rig.slots[i].geometry.bbox(np.eye(3)))}


def check_face(c: Case) -> list[str]:
    eye, errs = c.fit.eye(), []
    eyes = eye_slots(c.p)
    for f in c.p.frames:
        top = bones_map(c.p, f)
        bare = _bare(c, f)
        tet = np.array([m["tet"] if m["tet"] and m["part"] != "ears" else "" for m in c.p.meta] + [""], object)[top]
        own = np.array([m["bone"] == "head" and not m["mount"] for m in c.p.meta] + [False])[bare]
        guard = own & (_head_local_y(c.p, f) >= (eye - 32) * _scale(c) + _head_ref(c))
        hits = guard & (tet != "") & (tet != "face")
        arm = np.array([m["bone"] in ("arm_f", "arm_b", "fore_f", "fore_b") and not m["tet"] for m in c.p.meta] + [False])[bare]
        hits &= ~((tet == "outfit") & _near(arm, 2))
        if hits.any():
            errs.append(f"face {f}: {int(hits.sum())} px of {', '.join(sorted(set(tet[hits])))} over the face")
        e = np.isin(bare, list(eyes)) & (tet != "")
        e &= ~((tet == "outfit") & _near(arm, 2))
        if e.any():
            errs.append(f"face {f}: {int(e.sum())} px of {', '.join(sorted(set(tet[e])))} over the eye")
    return errs


def _scale(c: Case) -> float:
    return float(c.rig.get("data-rider-scale") or 1)


def _head_ref(c: Case) -> float:
    """Rig y 32 of the normal rig in this rig's own coordinates (a mounted rider is scaled about its seat)."""
    a = float(next(g for g in c.normal.iter() if g.get("id") == "head").get("data-pivot").split()[1])
    b = float(next(g for g in c.rig.iter() if g.get("id") == "head").get("data-pivot").split()[1])
    return b + (32 - a) * _scale(c)


def _main(c: Case, bone: str) -> int:
    own = [i for i, m in enumerate(c.p.meta) if m["bone"] == bone and not m["tet"] and not m["mount"]]
    area = lambda i: (lambda b: (b[2] - b[0]) * (b[3] - b[1]))(c.p.rig.slots[i].geometry.bbox(np.eye(3)))  # noqa: E731
    return max(own, key=area)


def _kept(c: Case) -> dict[str, set[int]]:
    """What must stay recognisable: each prop, tail and worn bone, and each head shape above the eye line."""
    replaced = set((c.rig.get("data-tet-replaces") or "").split())
    out: dict[str, set[int]] = {}
    for i, m in enumerate(c.p.meta):
        if m["tet"] or m["mount"]:
            continue
        for b in m["bones"]:
            if b not in CORE and not any(r.split("#")[0] == b for r in replaced):
                out.setdefault(b, set()).add(i)
                break
    skull = {i for i, m in enumerate(c.p.meta) if m["bone"] == "head" and not m["tet"] and not m["mount"]}
    out["head shapes"] = skull
    for i, m in enumerate(c.p.meta):  # bracers, armbands, epaulettes, paint: what the arm wears besides its own main shape
        if m["bone"] in ("arm_f", "arm_b", "fore_f", "fore_b") and not m["tet"] and not m["mount"] and "skin" not in m["cls"] \
                and i != _main(c, m["bone"]):
            out.setdefault("worn on the arm", set()).add(i)
    return out


def check_keep(c: Case) -> list[str]:
    errs = []
    allow = c.fit.spec.get("may_hide", {})
    copies = {i for i, m in enumerate(c.p.meta) if m["part"] == "ears"}  # the role's own ears, drawn again over a hat
    for name, ids in _kept(c).items():
        for clip in CLIPS:
            seen = left = 0
            low = []
            for i in range(8):
                f = f"{clip}-{i:02d}"
                a = np.isin(_seen(c, f), list(ids))
                b = np.isin(bones_map(c.p, f), list(ids | copies))
                seen, left = seen + int(a.sum()), left + int((a & b).sum())
                if a.sum() >= 6 and (a & b).sum() < KEEP * a.sum():
                    low.append(f"{i}")
            if seen < 8:  # a piece the original itself hardly shows
                continue
            c.sizes[f"{name} {clip}"] = round(left / seen, 2)
            if left < allow.get(name, [KEEP])[0] * seen:
                errs.append(f"keep {clip}: {name} shows {left} of {seen} px ({left / seen:.0%}), frames under {KEEP:.0%}: {', '.join(low)}")
    return errs


def _bare(c: Case, f: str) -> np.ndarray:
    """The front-most slot of each pixel in the same pose without the equipment."""
    top = np.full(c.p.rig.size[::-1], -1)
    for i, m in c.p.frames[f]:
        if not c.p.meta[i]["tet"]:
            top[m] = i
    return top


def _seen(c: Case, f: str) -> np.ndarray:
    """The slot the original shows at each pixel, in this rig's numbers; -1 for nothing or a shape the outfit replaces. A
    rider has no original in its pose: there it is the rig without the equipment."""
    if c.seated:
        return _bare(c, f)
    gone = set()
    for r in (c.rig.get("data-tet-replaces") or "").split():
        bone, n = r.split("#")
        gone.add([i for i, m in enumerate(c.b.meta) if m["bone"] == bone][int(n)])
    own = [i for i, m in enumerate(c.p.meta) if not m["tet"]]
    to = np.full(len(c.b.meta) + 1, -1)
    to[[i for i in range(len(c.b.meta)) if i not in gone]] = own
    return to[bones_map(c.b, f)]


def check_ears(c: Case) -> list[str]:
    """Virgo, 2026-12-25: "don't hide ears". theme_gates.py --check-ears' two rules, on the rows of ears.md or the role's own
    `ears` (I145's horns): 90% of each ear in every clip and half in every frame, and in idle and run no equipment stands
    behind its top half where the original shows the background."""
    gates, rows = tet_rig.theme_gates, hat_rig.ear_rows()
    at = c.fit.spec.get("ears") or rows.get(c.rid, [])
    if not at or not isinstance(at[0], int):
        return []
    shapes = list(tet_batch._shapes(c.rig))
    # the head's own shapes in the normal rig's order; a mount scales them but keeps their order
    head = [i for i, m in enumerate(c.p.meta) if m["bone"] == "head" and not m["tet"] and not m["mount"]]
    want = hat_rig.head_shapes(c.normal)
    if [shapes[i].get("d") for i in head] != [e.get("d") for e in want]:
        return ["ears: the head's shapes are not the original's"]
    errs = []
    for n in at:
        big = [i for i, m in enumerate(c.p.meta) if m["big"] == "ear"][at.index(n):][:1]  # a small rider's ear is drawn again, larger
        ear, shown, lost = [head[n], *big], {}, {}
        for f in c.p.frames:
            m = next((m for i, m in reversed(c.p.frames[f]) if i in ear), None)
            if m is None:
                continue
            full, bare = c.p.compose(f), c.p.compose(f, lambda q: not q["tet"])
            own = np.isin(_bare(c, f), ear) & (bare == full).all(-1)
            shown[f] = (int(own.sum()), int(np.isin(_bare(c, f), ear).sum()))
            if f.startswith(("idle", "run")):
                drawn = _near(m, 1)  # with its outline ring, as the ear renders alone
                top = drawn & (bare[..., 3] > 0)
                ys = np.nonzero(drawn.any(1))[0]
                top[(ys[0] + ys[-1]) // 2 + 1:] = False
                k = int((_near(top, 1) & (bare[..., 3] == 0) & (full[..., 3] > 0)).sum())
                if k > gates.EAR_TOUCH:
                    lost[f] = k
        errs += [f"ears {e}" for e in gates._ear_loss(f"shape {n}", shown)]
        if lost:
            errs.append(f"ears shape {n}: equipment stands behind its top half: " + ", ".join(f"{k} {v}" for k, v in lost.items()))
        c.sizes[f"ear {n}"] = round(sum(v[0] for v in shown.values()) / max(1, sum(v[1] for v in shown.values())), 2)
    return errs


def check_eye(c: Case) -> list[str]:
    """A rider is drawn small: where the original shows an eye, the rider shows one in every idle and run frame."""
    if not c.seated:
        return []
    ids = [i for i, m in enumerate(c.p.meta) if m["big"] == "eye"]
    blind = [f for f in c.p.frames if f.startswith(("idle", "run")) and not np.isin(bones_map(c.p, f), ids).any()] if ids else []
    return [f"eye: the rider shows none in {', '.join(blind)}"] if blind else []


def check_props(c: Case) -> list[str]:
    """NFR-152: no equipment over a signature prop: any bone that is neither core nor worn, as --check-occlusion names them."""
    errs = []
    props = {b for m in c.p.meta if not m["tet"] and not m["mount"] for b in m["bones"] if b not in CORE and b not in tet_rig.theme_gates.WORN}
    for q in sorted(props):
        ids, hit = [i for i, m in enumerate(c.p.meta) if q in m["bones"] and not m["tet"]], {}
        for f in c.p.frames:
            a, top = np.isin(_seen(c, f), ids), bones_map(c.p, f)
            over = a & (np.array([bool(m["tet"]) for m in c.p.meta] + [False])[top])
            if n := int(over.sum()):
                hit[f] = (n, sorted({c.p.meta[i]["tet"] for i in top[over]}))
        if hit:
            errs.append(f"props {q}: " + ", ".join(f"{f} {n} px of {'+'.join(w)}" for f, (n, w) in hit.items()))
    return errs


def prop_colour(c: Case) -> dict[str, float]:
    """How much of a prop's own colour still shows where the original shows it, per clip. A staff one pixel wide turns to
    outline over cloth: nothing covers it, yet it fades. Reported, not failed; the board names a prop under FADED."""
    out = {}
    if c.seated:
        return out
    for q in sorted({b for m in c.p.meta if not m["tet"] for b in m["bones"] if b not in CORE and b not in tet_rig.theme_gates.WORN}):
        ids = [i for i, m in enumerate(c.b.meta) if q in m["bones"]]
        for clip in CLIPS:
            had = left = 0
            for f in (f"{clip}-{i:02d}" for i in range(8)):
                a, b = c.b.compose(f), c.p.compose(f)
                line = [int(c.b.options.outline[k:k + 2], 16) for k in (1, 3, 5)]
                fill = np.isin(bones_map(c.b, f), ids) & (a[..., :3] != line).any(-1)
                had, left = had + int(fill.sum()), left + int((fill & (a == b).all(-1)).sum())
            if had >= 16:
                out[f"{q} {clip}"] = round(left / had, 2)
    return out


def check_covers(c: Case) -> list[str]:
    """The outfit slot itself: only over the allowed regions, apart from what `keep` tolerates of a moving sleeve or hem."""
    errs = []
    for f in c.p.frames:
        top = bones_map(c.p, f)
        bare = _bare(c, f)
        tet = np.array([m["part"] if m["tet"] == "outfit" else "" for m in c.p.meta] + [""], object)[top]
        head = np.array([m["bone"] == "head" for m in c.p.meta] + [False])[bare]
        bad = head & np.isin(tet, ["torso", "collar", "hem", "leg-thigh", "leg-shin", "boot"])
        if bad.any():
            errs.append(f"covers {f}: {int(bad.sum())} px of {', '.join(sorted(set(tet[bad])))} over the head")
    return errs


def check_poke(c: Case) -> list[str]:
    if c.seated:
        return []
    errs, main = [], set()
    kept = [e for e in tet_batch._shapes(c.fit.svg) if not e.get("data-tet-hide") and e.get("data-style") in (None, c.rig.get("data-tet-style"))]
    index = {id(e): i for i, e in enumerate(kept)}
    bones = ["torso", "arm_f", "arm_b", "thigh_f", "thigh_b"]
    bones = [b for b in bones if b[-1] not in c.fit.spec.get("bare_arm", "-") or not b.startswith("arm")]
    for b in bones:
        if b == "torso" and "body" in c.fit.spec:
            continue  # the sheet stays on show around the outfit
        e = c.fit.main(b)
        if id(e) in index:
            main.add(index[id(e)])
    for f in c.p.frames:
        n = int(np.isin(bones_map(c.p, f), list(main)).sum())
        if n > POKE:
            errs.append(f"poke {f}: {n} px of the original clothes show through")
    return errs


def _parts(mask: np.ndarray) -> list[int]:
    left, out = mask.copy(), []
    while left.any():
        seed = np.zeros_like(left)
        seed[tuple(np.argwhere(left)[0])] = True
        while True:
            q = np.pad(seed, 1)
            grow = np.zeros_like(seed)
            for dy in (0, 1, 2):
                for dx in (0, 1, 2):
                    grow |= q[dy:dy + seed.shape[0], dx:dx + seed.shape[1]]
            grow &= left
            if (grow == seed).all():
                break
            seed = grow
        out.append(int(seed.sum()))
        left &= ~seed
    return sorted(out, reverse=True)


def check_attached(c: Case) -> list[str]:
    errs = []
    for f in c.p.frames:
        n = _parts(c.p.compose(f, lambda m: m["tet"] != "pet")[..., 3] > 0)
        o = _parts(c.p.compose(f, lambda m: not m["tet"])[..., 3] > 0)
        if len(n) > len(o):
            errs.append(f"attached {f}: the figure falls into {len(n)} pieces of {n} px")
    return errs


def check_feet(c: Case) -> list[str]:
    errs = []
    if c.seated:
        for f in c.p.frames:
            m = np.any([m for i, m in c.p.frames[f] if c.p.meta[i]["mount"]], axis=0)
            if not m[59 if c.rig.get("data-ground") else 60].any() or m[61:].any():
                errs.append(f"feet {f}: no paw of the mount on the ground row, or one below it")
        return errs
    for f, a in c.p.poses.items():
        b = c.b.poses[f]
        for leg in ("leg_f", "leg_b"):
            x, y = a.contacts[leg], b.contacts[leg]
            if x["planted"] != y["planted"] or max(abs(x[k] - y[k]) for k in ("angle", "lowest_y", "toe_x", "heel_x")) > 1e-6:
                errs.append(f"feet {f}: {leg} is not where the original's is")
        foot = lambda p: np.any([m for i, m in p.frames[f] if p.meta[i]["bone"] in ("foot_f", "foot_b")], axis=0)  # noqa: E731
        if not np.array_equal(foot(c.p), foot(c.b)):
            errs.append(f"feet {f}: the soles cover other pixels than the original's")
        low = lambda p, keep: np.nonzero(p.compose(f, keep)[..., 3].any(1))[0][-1]  # noqa: E731
        replaced = {r.split("#")[0] for r in (c.rig.get("data-tet-replaces") or "").split()} - CORE
        if (n := low(c.p, lambda m: m["tet"] != "pet")) != (o := low(c.b, lambda m: m["bone"] not in replaced)):
            errs.append(f"feet {f}: lowest row {n}, the original's {o}")
    return errs


def check_pet(c: Case) -> list[str]:
    if not c.fit.pet:
        return []
    errs, stands = [], 0
    gait = tet_rig.PETS[c.fit.pet]["gait"]
    for f in c.p.frames:
        clip, i = f.rsplit("-", 1)
        img = c.p.compose(f, lambda m: m["tet"] == "pet")[..., 3] > 0
        low = int(np.nonzero(img.any(1))[0][-1])
        hop = -c.anim["clips"][clip]["tracks"]["tet_pet"]["translate"][int(i)][1][1]
        if low > 60 or (hop == 0 and gait != "swim" and low != 60):
            errs.append(f"pet {f}: lowest row {low}, hop {hop}, the ground row is 60")
        if clip == "run":
            stands += low == 60
    if gait != "swim" and not stands:
        errs.append("pet run: it never touches the ground")
    return errs


def check_loop(c: Case) -> list[str]:
    errs = []
    new = set(c.fit.tracks)
    for clip, v in c.anim["clips"].items():
        for b, chans in v["tracks"].items():
            if b in new and v["loop"]:
                errs += [f"loop {clip}: {b} {k} ends on {t[-1][1]}, starts on {t[0][1]}" for k, t in chans.items()
                         if isinstance(t, list) and t[0][1] != t[-1][1]]
        errs += [f"loop {clip}: {b} does not move" for b in new if b not in v["tracks"]]
    return errs


def check_timing(c: Case) -> list[str]:
    want = json.loads((NORMAL / c.rid / f"{c.rid}.anim.json").read_text(encoding="utf-8"))["clips"]
    want["celebrate"] = {"frames": 8, "loop": True, "duration_ms": 100, "ease": "linear"}
    errs = []
    for clip, w in want.items():
        got = c.anim["clips"][clip]
        errs += [f"timing {clip}: {k} is {got.get(k)}, the original's {w.get(k)}"
                 for k in ("frames", "loop", "duration_ms", "ease", "events", "stride_world_units") if got.get(k) != w.get(k)]
        if clip != "celebrate" and not c.seated:
            errs += [f"timing {clip}: the original track of {b} is changed" for b, t in w["tracks"].items() if got["tracks"].get(b) != t]
            if got.get("ik") != w.get("ik"):
                errs.append(f"timing {clip}: the legs' motion is changed")
    return errs


def check_unchanged(c: Case, strips: bool = True) -> list[str]:
    errs = []
    replaced = (c.rig.get("data-tet-replaces") or "").split()
    key = lambda e: (e.tag, tuple(sorted((k, v) for k, v in e.attrib.items() if k != "data-tet-hide")))  # noqa: E731
    normal = tet_rig.Fitter(c.rid, {}, NORMAL / c.rid / f"{c.rid}.rig.svg")
    gone = {id(normal.base[r.split("#")[0]][int(r.split("#")[1])]) for r in replaced}
    want = [key(e) for e in tet_batch._shapes(normal.svg) if id(e) not in gone]
    parent = {ch: p for p in c.rig.iter() for ch in p}
    got = [key(e) for e in tet_batch._shapes(c.rig) if (lambda m: not m["tet"] and not m["mount"])(tet_batch._meta(e, parent))]
    if want != got:
        errs.append(f"unchanged: {len(got)} normal shapes in the rig, want these {len(want)} unedited")
    if [r for r in replaced if r not in _declared(c, normal)]:
        errs.append("unchanged: the rig replaces shapes that `replaces` does not name")
    if strips and not c.seated:
        for clip in check_sprites.ANIMS:
            frames = [np.array(Image.fromarray(c.b.compose(f"{clip}-{i:02d}")).resize((128, 128), Image.Resampling.NEAREST)) for i in range(8)]
            with Image.open(NORMAL / c.rid / f"{clip}.webp") as im:
                if not np.array_equal(tet_batch.code_pack.pack_strips.pack(frames), np.array(im.convert("RGBA"))):
                    errs.append(f"unchanged {clip}: the original does not re-render to its shipped strip")
    return errs


def _declared(c: Case, normal: tet_rig.Fitter) -> set[str]:
    out = set()
    for r in c.fit.spec.get("replaces", []):
        b, _, n = r.partition("#")
        out |= {f"{b}#{i}" for i in range(len(normal.base[b])) if not n or i == int(n)}
    return out


def check_layers(c: Case, render: Path) -> list[str]:
    m = tet_rig.theme_gates._frame_map(render)
    bad = [f for f in c.p.frames if f not in m or not np.array_equal(np.array(Image.open(m[f]).convert("RGBA")), c.p.compose(f))]
    return [f"layers: {len(bad)} frames put together from the slots differ from the render, first {bad[0]}"] if bad else []


def check_strips(rid: str, set_dir: Path, work: Path) -> list[str]:
    errs = []
    with tempfile.TemporaryDirectory() as td:
        d = Path(td) / rid
        shutil.copytree(set_dir, d)
        for a in check_sprites.ANIMS:
            if (work / rid / f"{a}.png").is_file():
                shutil.copy(work / rid / f"{a}.png", d)
        res = check_sprites.check_role(d, check_sprites.load_concepts())
        errs += [f"strips ({k}) {v}" for k, v in res.fails]
        errs += [f"strips {e}" for e in tet_rig.theme_gates.colour_errs(d, NORMAL / rid)]
        n = sum((d / f"{a}.webp").stat().st_size for a in check_sprites.ANIMS)
        if n > tet_rig.theme_gates.ROLE_WEBP_CAP:
            errs.append(f"strips the four strips are {n} B, over {tet_rig.theme_gates.ROLE_WEBP_CAP}")
    return errs


RIG_CHECKS = (check_face, check_eye, check_ears, check_props, check_keep, check_covers, check_poke, check_attached, check_feet, check_pet, check_loop, check_timing, check_unchanged)


def run(rid: str, data: dict, work: Path, sets: Path) -> tuple[list[str], dict]:
    c = Case.of(rid, data, work)
    errs = ["stale: the rendered rig is not what tet_rig.py builds now; run tet_batch.py"] if c.stale else []
    for fn in RIG_CHECKS:
        errs += fn(c)
    if faint := {k: v for k, v in prop_colour(c).items() if v < FADED}:
        print(f"{rid} note: thin prop fades over the cloth, share of its colour left: {faint}")
    errs += check_layers(c, work / rid / "render") + check_strips(rid, sets / rid, work)
    return errs, c.sizes


def self_test() -> int:
    ok = True

    def expect(name, cond):
        nonlocal ok
        print(f"{'ok  ' if cond else 'FAIL'} {name}")
        ok &= bool(cond)

    data = tet_rig.load()
    with tempfile.TemporaryDirectory() as td:
        t = Path(td)

        def case(rid, change=lambda spec: None, rig=lambda svg: None, anim=lambda a: None):
            d = json.loads(json.dumps(data))
            change(d["roles"][rid])
            fit = tet_rig.make(rid, d)
            style = d["roles"][rid]["style"]
            _, a = tet_batch.quiet(tet_rig.write, fit, t / rid, style, 0)
            an = json.loads(a.read_text())
            base = json.loads(json.dumps(an))
            for cl in base["clips"].values():
                cl["tracks"] = {b: v for b, v in cl["tracks"].items() if b in tet_rig.code_anims.bones(fit.src)}
            svg = tet_rig.finish(fit, style)
            rig(svg), anim(an)
            return Case(rid, fit, svg, an, base)

        def fails(fn, word, *a, **k):
            errs = fn(case(*a, **k))
            return any(word in e for e in errs)

        good = {r: case(r) for r in ("V001", "V050")}
        for r, c in good.items():
            for fn in RIG_CHECKS:
                errs = fn(c)
                expect(f"{r} passes {fn.__name__} {errs[:2]}", not errs)
        find = lambda svg, part: [g for g in svg.iter() if g.get("data-part") == part]  # noqa: E731

        def shift(part, dx, dy):
            def go(svg):
                for g in find(svg, part):
                    g.set("transform", f"translate({dx} {dy})")
            return go
        expect("a pin moved onto the face fails face", fails(check_face, "over the face", "V001", rig=shift("pin", 5, 8)))
        expect("a pin on the eye fails face", fails(check_face, "over the eye", "V001", rig=shift("pin", 7, 5)))
        expect("a crest pulled back over the ear fails ears", fails(check_ears, "ears shape 1 shows", "W092", rig=shift("hood", -6, 0)))
        expect("a crest behind the ear fails ears", fails(check_ears, "behind its top half", "W092", rig=lambda s: (shift("hood", -6, -1)(s), [
            [e.set("data-z", "38") for e in g.iter() if e.get("data-z")] for g in find(s, "hood")])))
        expect("beads slid onto the flame fail props", fails(check_props, "flame", "I145", rig=lambda s: (shift("beads", 2, -1)(s), [
            [e.set("data-z", "70") for e in g] for g in find(s, "beads")])))
        expect("a hem slid up over the lantern's hand fails keep", fails(check_keep, "lantern", "V001", rig=lambda s: [
            [e.set("data-z", "70") for e in g.iter() if e.get("data-z")] for g in find(s, "hem")]))
        expect("a chest plate over the head fails covers", fails(check_covers, "over the head", "V001", rig=lambda s: (
            shift("torso", 0, -8)(s), [[e.set("data-z", "90") for e in g] for g in find(s, "torso")])))
        expect("trousers left out fail poke", fails(check_poke, "show through", "V029", rig=lambda s: [
            g.remove(e) for g in find(s, "leg-thigh") for e in list(g)]))
        expect("a pendant hung in the air fails attached", fails(check_attached, "pieces", "V001", rig=shift("jade", 16, -14)))
        expect("a boot wider than the foot fails feet", fails(check_feet, "other pixels", "V029", rig=lambda s: [
            e.set("width", "12") for g in find(s, "boot") for e in g if e.get("width")]))
        expect("a hem below the soles fails feet", fails(check_feet, "lowest row", "V001", rig=shift("hem", 0, 14)))
        expect("an original leg moved fails feet", fails(check_feet, "not where", "V001", anim=lambda a: a["clips"]["idle"]["ik"]["leg_f"].update(target=[[0, [38, 62]]])))
        expect("a pet under the ground fails pet", fails(check_pet, "lowest row", "V050", rig=shift("goat", 0, 1)))
        expect("a pet that floats while it stands fails pet", fails(check_pet, "lowest row", "V050", rig=shift("goat", 0, -2)))
        expect("a sash that jumps at the loop fails loop", fails(check_loop, "ends on", "V001", anim=lambda a: a["clips"]["run"]["tracks"]["tet_sash"]["rotate"][-1].__setitem__(1, 0)))
        expect("a quicker run fails timing", fails(check_timing, "duration_ms", "V001", anim=lambda a: a["clips"]["run"].update(duration_ms=70)))
        expect("a changed arm swing fails timing", fails(check_timing, "arm_f", "V001", anim=lambda a: a["clips"]["run"]["tracks"]["arm_f"]["rotate"][0].__setitem__(1, 20)))

        def edit(svg):
            next(e for e in tet_batch._shapes(svg) if (e.get("class") or "").startswith("c-scarf")).set("class", "c-tunic")
        expect("an edited original shape fails unchanged", fails(check_unchanged, "unedited", "V001", rig=edit))
        for pet in tet_rig.PETS:  # every companion on a rig: feet on the ground, clean loops
            c = case("V050", lambda s, pet=pet: s["slots"]["pet"].update(item=pet))
            errs = check_pet(c) + check_loop(c)
            moves = len({c.p.compose(f"run-{i:02d}", lambda m: m["tet"] == "pet").tobytes() for i in range(8)})
            expect(f"companion {pet}: on the ground, loops, {moves} different run frames {errs[:1]}", not errs and moves >= 2)
        at = {"head": [34, 18], "face": [37, 23], "neck": [36, 30], "back": [28, 32], "pet": [16, 2]}
        for slot, items in ({"outfit": tuple(tet_rig.Fitter.CUTS)} | tet_rig.ITEMS).items():  # FR-410: every item, every style
            bad = []
            for item in items:
                spec = json.loads(json.dumps(data["roles"]["V050"])) | {"slots": {}}
                spec |= {"outfit": {"item": item}} if slot == "outfit" else {"slots": {slot: {"item": item, "at": at.get(slot)}}}
                fit, looks = tet_rig.Fitter("V050", spec).fit(), set()
                for style in tet_rig.STYLES:
                    rig = tet_rig.finish(fit, style)
                    parsed, parent = tet_batch.forge.Rig(ET.tostring(rig, encoding="unicode")), {ch: p for p in rig.iter() for ch in p}
                    own = [i for i, e in enumerate(tet_batch._shapes(rig)) if tet_batch._meta(e, parent)["tet"] == slot]
                    looks.add(tuple((parsed.slots[i].paint["fill"], str(parsed.slots[i].element.attrib)) for i in own))
                if len(looks) != 3 or not all(looks):
                    bad.append(f"{item} {len(looks)}")
            expect(f"{slot}: {len(items)} items draw in Classic, Blossom and Jade {bad}", not bad)
        c = good["V001"]
        d = t / "render"
        rig, an = t / "V001.rig.svg", t / "V001.anim.json"
        rig.write_text(ET.tostring(c.rig, encoding="unicode")), an.write_text(json.dumps(c.anim))
        kit_batch.render(rig, an, d)
        expect("the slots put together equal the render", not check_layers(c, d))
        p = tet_rig.theme_gates._frame_map(d)["run-03"]
        im = np.array(Image.open(p).convert("RGBA"))
        im[30, 34] = (1, 2, 3, 255)
        Image.fromarray(im).save(p)
        expect("one changed pixel of the render fails layers", any("run-03" in e for e in check_layers(c, d)))
        fake = t / "sets" / "V001"
        with contextlib.redirect_stdout(io.StringIO()):
            tet_batch.build("V001", data, t / "w", t / "sets")
        expect(f"a packed set passes strips {check_strips('V001', fake, t / 'w')[:2]}", not check_strips("V001", fake, t / "w"))
        im = np.array(Image.open(fake / "run.webp").convert("RGBA"))
        im[60, 60] = (0xFF, 0xD2, 0x3F, 255)
        Image.fromarray(im).save(fake / "run.webp", lossless=True, exact=True)
        errs = check_strips("V001", fake, t / "w")
        expect("a signal yellow pixel fails strips, and so does the changed file", any("#FFD23F" in e for e in errs) and any("sha256" in e for e in errs))
    print("self-test", "PASS" if ok else "FAIL")
    return 0 if ok else 1


def main(argv=None) -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--check")
    ap.add_argument("--data", type=Path, default=tet_rig.DATA)
    ap.add_argument("--work", type=Path, default=tet_batch.WORK)
    ap.add_argument("--sets", type=Path, default=tet_batch.OUT)
    ap.add_argument("--report", type=Path)
    ap.add_argument("--self-test", action="store_true")
    a = ap.parse_args(argv)
    if a.self_test:
        return self_test()
    if not a.check:
        ap.print_usage(sys.stderr)
        return 2
    data, bad, rep = tet_rig.load(a.data), 0, {}
    for rid in (list(data["roles"]) if a.check == "all" else a.check.strip().split(",")):
        errs, sizes = run(rid, data, a.work, a.sets)
        rep[rid] = {"fails": errs, "shown": sizes}
        print(f"{rid}: {'pass' if not errs else f'{len(errs)} failures'}, least shown {min(sizes.items(), key=lambda kv: kv[1])}", flush=True)
        for e in errs:
            print(f"  {rid} {e}")
        bad += bool(errs)
    if a.report:
        a.report.write_text(json.dumps(rep, indent=1, ensure_ascii=False) + "\n", encoding="utf-8")
    return 1 if bad else 0


if __name__ == "__main__":
    sys.exit(main())
