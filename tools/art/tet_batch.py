#!/usr/bin/env python3
"""Render and pack the Tết equipment pilot (WI-20261225-01, design stage).

Usage:
  tet_batch.py --build IDS|all [--data art/themes/tet/pilot.json] [--work art/work/tet] [--out art/themes/tet/pilot]
  tet_batch.py --variants        the other ways to draw a role that pilot.json offers Virgo, into <work>/variants/<name>/
  tet_batch.py --self-test

Per role: tet_rig.py's rig and anim in the role's assigned style, rig_animate.py --route pixel (kit_batch.render), then
code_pack.py with the normal figure's own place in the cell, so original and dressed frames lie exactly on each other.
`celebrate` is WI-20261223-02's clip with the highest rise, 12 cell px down to 0, that keeps rows 0 to 7 empty. A tall figure
is not shrunk to jump higher: it keeps the original's size and stands on its toes. The original is rendered with the same
rise, because the normal set has no celebrate strip. The work folder keeps both renders for tet_gates.py and tet_page.py.
Files and bytes are the same on every run. The output is a review set: it is not under public/ and no index lists it.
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

sys.path.insert(0, str(Path(__file__).parent))
import code_pack  # noqa: E402
import kit_batch  # noqa: E402
import tet_rig  # noqa: E402

REPO, CLIPS, forge = tet_rig.REPO, tet_rig.CLIPS, tet_rig.forge
WORK, OUT = REPO / "art/work/tet", REPO / "art/themes/tet/pilot"


def quiet(fn, *a, **k):
    with contextlib.redirect_stdout(io.StringIO()):
        return fn(*a, **k)


class Posed:
    """Every slot's own pixels in every frame of a rig, as rig_animate.py's pixel route sees them, kept apart so any set of
    slots can be composed. compose(all) equals the packed render; tet_gates.py proves it."""

    def __init__(self, rig: ET.Element, anim: dict, clips=CLIPS):
        self.shapes = [e for e in _shapes(rig)]
        self.rig = forge.Rig(ET.tostring(rig, encoding="unicode"))
        if len(self.shapes) != len(self.rig.slots):
            raise ValueError("the rig's shapes and rig_animate's slots do not line up")
        parent = {c: p for p in rig.iter() for c in p}
        self.meta = [_meta(e, parent) for e in self.shapes]
        self.options = forge.RouteOptions(outline=rig.get("data-outline"))
        r = forge.Renderer(self.rig, self.options)
        poser = forge.Poser(self.rig, clearance=r.clearance)
        an = forge.Animation(anim, self.rig)
        w, h = self.rig.size
        self.frames, self.poses = {}, {}
        for c in clips:
            clip = an.clips[c]
            for i, t in enumerate(clip.times()):
                f = poser.pose(clip, i, t)
                masks = []
                for s in forge.visible_slots(self.rig, f):
                    a = r._coverage(f, s)
                    if a is not None and (m := forge.core._slot_coverage(a, (w, h), 8, .5, s.name)).any():
                        masks.append((s.index, m))
                self.frames[f"{c}-{i:02d}"], self.poses[f"{c}-{i:02d}"] = masks, f

    def compose(self, frame: str, keep=lambda m: True) -> np.ndarray:
        w, h = self.rig.size
        e = [{"alpha": m, "group": self.rig.slots[i].bone or self.rig.slots[i].name,
              "fill": self.rig.slots[i].paint["fill"] or self.rig.slots[i].paint["stroke"]}
             for i, m in self.frames[frame] if keep(self.meta[i])]
        return forge.core.pixel_finish(e, (w, h), ss=1, outline_color=self.options.outline)[0] if e else np.zeros((h, w, 4), np.uint8)

    def mask(self, frame: str, keep) -> np.ndarray:
        """Pixels whose front-most slot is a kept one."""
        top = np.full(self.rig.size[::-1], -1)
        for i, m in self.frames[frame]:
            top[m] = i
        ok = np.array([bool(keep(m)) for m in self.meta] + [False])
        return ok[top]


def _shapes(el: ET.Element):
    for c in el:
        if not isinstance(c.tag, str) or c.tag.split("}")[-1] in ("style", "defs"):
            continue
        if c.tag.split("}")[-1] in tet_rig.theme_gates.SHAPES:
            yield c
        else:
            yield from _shapes(c)


def _meta(e: ET.Element, parent: dict) -> dict:
    m = {"tet": None, "part": None, "bone": None, "mount": False, "style": e.get("data-style"), "hide": bool(e.get("data-tet-hide")),
         "cls": e.get("class") or "", "bones": []}
    while e is not None:
        m["tet"] = m["tet"] or e.get("data-tet")
        m["part"] = m["part"] or (e.get("data-part") if e.get("data-part") != "mount" else None)
        m["mount"] |= e.get("data-part") == "mount"
        if e.get("data-pivot"):
            m["bones"].append(e.get("id"))
            m["bone"] = m["bone"] or e.get("id")
        e = parent.get(e)
    return m


def fits(out: Path, base: Path, clip: str) -> bool:
    """The dressed clip, standing where the original stands, stays in cell rows 8 to 119 (rows 0 to 55 above the feet)."""
    f = lambda p: np.any([np.array(kit_batch.Image.open(x).convert("RGBA"))[..., 3] > 0  # noqa: E731
                          for n, x in tet_rig.theme_gates._frame_map(p).items() if n.startswith(clip + "-")], axis=0)
    a, b = np.nonzero(f(out).any(1))[0], np.nonzero(f(base).any(1))[0]
    return a[0] >= b[-1] - 55 and a[-1] <= b[-1]


def build(rid: str, data: dict, work: Path, out: Path | None) -> tuple[float, str]:
    spec = data["roles"][rid]
    fit = tet_rig.make(rid, data)
    w = work / rid
    if w.exists():
        shutil.rmtree(w)
    normal = tet_rig.NORMAL / rid / f"{rid}.rig.svg"
    seated = bool(spec.get("mount"))
    rise = 0.0 if seated else min(12.0, 2 * (kit_batch.SPAN - 48))
    while True:
        rig, anim = quiet(tet_rig.write, fit, w / "rig", spec["style"], max(rise, 0))
        (w / "base").mkdir(parents=True, exist_ok=True)
        brig, banim = w / "base" / f"{rid}.rig.svg", w / "base" / f"{rid}.anim.json"
        shutil.copy(normal, brig)
        a = json.loads(anim.read_text(encoding="utf-8"))
        if seated:  # the original runs on its own feet: the mount belongs to the Tết look
            a = quiet(tet_rig.make_anim, fit, 0, w / "base")
        bones = tet_rig.code_anims.bones(normal)
        for c in a["clips"].values():
            c["tracks"] = {b: t for b, t in c["tracks"].items() if b in bones}
        banim.write_text(json.dumps(a, indent=1) + "\n", encoding="utf-8")
        both = lambda clips: (kit_batch.render(rig, anim, w / "render", clips), kit_batch.render(brig, banim, w / "render-base", clips))  # noqa: E731
        if not seated and not fits(*both("celebrate"), "celebrate"):
            if rise <= 0:
                raise ValueError(f"{rid}: celebrate leaves the cell without any rise")
            rise -= 2
            continue
        r, b = both(",".join(CLIPS))
        if not seated and (bad := [c for c in CLIPS if not fits(r, b, c)]):
            raise ValueError(f"{rid}: {', '.join(bad)} leave the cell")
        break
    (w / "rise.txt").write_text(f"{rise:g}\n")
    if out is not None:
        if (out / rid).exists():
            shutil.rmtree(out / rid)
        code_pack.pack_role(rid, r, out / rid, "tet", normal, like=None if seated else b)
        for a_ in code_pack.ANIMS:  # the repo keeps WebP only; the PNG twins are for the checker
            shutil.move(out / rid / f"{a_}.png", w / f"{a_}.png")
    return rise, "packed" if out is not None else "rendered"


def variant_dirs(work: Path, name: str) -> tuple[Path, Path]:
    return work / "variants" / name, work / "variants" / name / "sets"


def self_test() -> int:
    ok = True

    def expect(name, cond):
        nonlocal ok
        print(f"{'ok  ' if cond else 'FAIL'} {name}")
        ok &= bool(cond)
    data = tet_rig.load()
    with tempfile.TemporaryDirectory() as td:
        t = Path(td)
        for n in "ab":
            quiet(build, "V050", data, t / f"w{n}", t / n)
        files = sorted(p.name for p in (t / "a/V050").iterdir())
        expect(f"two builds give the same bytes in {len(files)} files", len(files) == 8 and all(
            (t / "a/V050" / f).read_bytes() == (t / "b/V050" / f).read_bytes() for f in files))
        data["roles"]["V050"]["slots"]["pet"]["at"][0] = 4
        try:
            quiet(build, "V050", data, t / "wc", t / "c")
            expect("a pet outside the cell is refused", False)
        except ValueError as e:
            expect("a pet outside the cell is refused", "cell" in str(e))
    print("self-test", "PASS" if ok else "FAIL")
    return 0 if ok else 1


def main(argv=None) -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--build")
    ap.add_argument("--data", type=Path, default=tet_rig.DATA)
    ap.add_argument("--work", type=Path, default=WORK)
    ap.add_argument("--out", type=Path, default=OUT)
    ap.add_argument("--variants", action="store_true")
    ap.add_argument("--self-test", action="store_true")
    a = ap.parse_args(argv)
    if a.self_test:
        return self_test()
    if not a.build and not a.variants:
        ap.print_usage(sys.stderr)
        return 2
    data = tet_rig.load(a.data)
    bad = 0
    jobs = [(rid, rid, data, a.work, a.out) for rid in (list(data["roles"]) if a.build == "all" else (a.build or "").split(",")) if rid]
    jobs += [(n, *tet_rig.variant(data, n), *variant_dirs(a.work, n)) for n in data["variants"] if a.variants]
    for name, *job in jobs:
        try:
            rise, what = build(*job)
            print(f"{name}: celebrate rise {rise:g} px, {what}", flush=True)
        except (ValueError, forge.CodeArtError) as e:
            print(f"{name}: {e}", flush=True)
            bad += 1
    return 1 if bad else 0


if __name__ == "__main__":
    sys.exit(main())
