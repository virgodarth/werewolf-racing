#!/usr/bin/env python3
"""Pack a codeart2d rig render into one role's set folder (WI-20261204-04 AC-FE-10).

Usage:
  code_pack.py <id> <render dir> --out <set dir>
  code_pack.py --self-test

Reads the render's clips.json and rig-report.json (from rig_animate.py --route pixel), packs each of the
four clips with pack_strips.py --scale 2, copies the rig and anim file beside the strips, and writes
provenance.json: route code, model none, the disclosure, the tool, native canvas 64, scale 2, nearest
sampling, spec and strip sha256 values, and plugin_qa as rig_animate reported it (A-99). Refuses an
existing set folder.
"""
from __future__ import annotations

import argparse
import hashlib
import json
import shutil
import sys
import tempfile
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
import pack_strips  # noqa: E402

ANIMS = ("idle", "run", "victory", "defeat")
DISCLOSURE = "code-drawn, no image model"
TOOL = "agent-sprite-forge 0.6.0 codeart2d rig_animate.py --route pixel; tools/art/pack_strips.py --scale 2"


def sha(p: Path) -> str:
    return hashlib.sha256(p.read_bytes()).hexdigest()


def pack_role(rid: str, render: Path, out: Path) -> dict:
    if out.exists():
        raise ValueError(f"{out} exists")
    clips = json.loads((render / "clips.json").read_text(encoding="utf-8"))
    report = json.loads((render / "rig-report.json").read_text(encoding="utf-8"))
    files = {f["name"]: f["file"] for f in clips.get("frames", [])}
    specs = [render / i["path"] for i in report["qa"].get("inputs", [])]
    if sorted(p.name for p in specs) != sorted([f"{rid}.anim.json", f"{rid}.rig.svg"]) or not all(p.is_file() for p in specs):
        raise ValueError(f"{rid}: rig-report.json does not name {rid}.rig.svg and {rid}.anim.json")
    out.parent.mkdir(parents=True, exist_ok=True)
    stage = Path(tempfile.mkdtemp(prefix=f".{out.name}.", dir=out.parent))  # same volume, so the rename below cannot cross filesystems
    try:
        for anim in ANIMS:
            names = clips["clips"][anim]["frames"]
            with tempfile.TemporaryDirectory() as td:
                for i, n in enumerate(names):
                    shutil.copy(render / files.get(n, f"frames/{n}.png"), Path(td) / f"{i:02d}.png")
                pack_strips.write(pack_strips.pack(pack_strips.load_frames(Path(td), 2)), stage, anim)
        for p in specs:
            shutil.copy(p, stage / p.name)
        prov = {
            "role_id": rid, "route": "code", "model": "none", "disclosure": DISCLOSURE, "tool": TOOL,
            "native_canvas_px": 64, "scale": 2, "sampling": "nearest",
            "plugin_qa": {"status": report["qa"]["status"],
                          "not_passed": [{k: c.get(k) for k in ("id", "status", "value", "threshold")}
                                         for c in report["qa"]["checks"] if c["status"] not in ("pass", "skipped")]},
            "prompts": [{"file": p.name, "sha256": sha(stage / p.name)} for p in specs],
            "strips": {f"{a}.{e}": sha(stage / f"{a}.{e}") for a in ANIMS for e in ("webp", "png")},
        }
        (stage / "provenance.json").write_text(json.dumps(prov, indent=1) + "\n", encoding="utf-8")
        stage.rename(out)
    except BaseException:
        shutil.rmtree(stage, ignore_errors=True)
        raise
    return prov


def self_test() -> int:
    from PIL import Image
    import check_sprites as cs

    ok = True

    def expect(name, cond):
        nonlocal ok
        print(f"{'ok  ' if cond else 'FAIL'} {name}")
        ok &= bool(cond)

    with tempfile.TemporaryDirectory() as td:
        t = Path(td)
        render = t / "render"
        (render / "frames").mkdir(parents=True)
        (t / "V099.rig.svg").write_text("<svg/>")
        (t / "V099.anim.json").write_text("{}")
        frames, clips = [], {}
        for anim in ANIMS:
            names = []
            for i in range(8):
                n = f"{anim}-{i:02d}"
                big = cs.synth_figure(7, i)  # 128 px figure on the baseline; halve it like a 64 px render
                Image.fromarray(big).resize((64, 64), Image.Resampling.NEAREST).save(render / f"frames/{n}.png")
                frames.append({"name": n, "file": f"frames/{n}.png"})
                names.append(n)
            clips[anim] = {"frames": names}
        (render / "clips.json").write_text(json.dumps({"frames": frames, "clips": clips}))
        checks = [{"id": "l_corners", "status": "fail", "value": 13, "threshold": 10},
                  {"id": "margins", "status": "pass", "value": 0, "threshold": 1}]
        (render / "rig-report.json").write_text(json.dumps({"qa": {"status": "fail", "checks": checks, "inputs": [
            {"path": "../V099.rig.svg"}, {"path": "../V099.anim.json"}]}}))
        out = t / "sets" / "V099"
        prov = pack_role("V099", render, out)
        expect("four strips written", all((out / f"{a}.{e}").is_file() for a in ANIMS for e in ("webp", "png")))
        expect("rig and anim copied beside the strips", (out / "V099.rig.svg").is_file() and (out / "V099.anim.json").is_file())
        expect("provenance: route code, model none, disclosure",
               prov["route"] == "code" and prov["model"] == "none" and prov["disclosure"] == DISCLOSURE)
        expect("plugin_qa keeps only the failed check", [c["id"] for c in prov["plugin_qa"]["not_passed"]] == ["l_corners"])
        res = cs.Result("V099")
        cs.check_provenance(res, out)
        for a in ANIMS:
            cs.check_strip(res, a, cs.load_rgba(out / f"{a}.png"))
        expect("checker clauses (b) to (g) and (i) pass: " + str(res.fails), not res.fails)
        try:
            pack_role("V099", render, out)
            expect("refuses an existing set folder", False)
        except ValueError:
            expect("refuses an existing set folder", True)
        expect("no stage folder left behind", sorted(p.name for p in (t / "sets").iterdir()) == ["V099"])
        try:
            pack_role("V098", render, t / "sets" / "V098")
            expect("refuses another role's render folder", False)
        except ValueError as e:
            expect("refuses another role's render folder", "V098.rig.svg" in str(e))
    print("self-test", "PASS" if ok else "FAIL")
    return 0 if ok else 1


def main(argv=None) -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("id", nargs="?")
    ap.add_argument("render", nargs="?", type=Path)
    ap.add_argument("--out", type=Path)
    ap.add_argument("--self-test", action="store_true")
    a = ap.parse_args(argv)
    if a.self_test:
        return self_test()
    if not (a.id and a.render and a.out):
        ap.print_usage(sys.stderr)
        return 2
    try:
        prov = pack_role(a.id, a.render, a.out)
    except (ValueError, OSError, KeyError) as e:
        print(f"error: {e}", file=sys.stderr)
        return 1
    print(json.dumps({"set": str(a.out), "plugin_qa": prov["plugin_qa"]}))
    return 0


if __name__ == "__main__":
    sys.exit(main())
