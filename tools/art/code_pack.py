#!/usr/bin/env python3
"""Pack a codeart2d rig render into one role's set folder (WI-20261204-04 AC-FE-10).

Usage:
  code_pack.py <id> <render dir> --out <set dir> [--theme <id> --source-rig <rig> [--sheet <sheet.webp>]]
  code_pack.py --self-test

Reads the render's clips.json and rig-report.json (from rig_animate.py --route pixel), packs each of the
four clips with pack_strips.py --scale 2, copies the rig and anim file beside the strips, and writes
provenance.json: route code, model none, the disclosure, the tool, native canvas 64, scale 2, nearest
sampling, spec and strip sha256 values, and plugin_qa as rig_animate reported it (A-99). Refuses an
existing set folder.

A theme set (WI-20261222-01 FR-178) adds three fields and changes no other: `theme`, `source_rig_sha256` (the
normal rig it was copied from) and, for an outfit role, `sheet_sha256` (the concept sheet it followed).
A render with a `celebrate` clip (WI-20261223-02 FR-286) also packs `celebrate.webp`, WebP only, listed in `strips`.
A New Year kit set (WI-20261223-02 FR-219) has no sheet and adds `kit_parts`, the four part ids (headwear, neck,
held, pet; "none" for a part left out) that hat_rig.py recorded as data-kit-parts on the rig, and `kit_item` when the
rig has the visible item (data-kit-item); a mounted set (hat_rig.py
mount mode) adds `mount` and `rider_scale` instead.
"""
from __future__ import annotations

import argparse
import hashlib
import json
import shutil
import sys
import tempfile
import xml.etree.ElementTree as ET
from pathlib import Path

import numpy as np
from PIL import Image

sys.path.insert(0, str(Path(__file__).parent))
import pack_strips  # noqa: E402

ANIMS = ("idle", "run", "victory", "defeat")
DISCLOSURE = "code-drawn, no image model"
TOOL = "agent-sprite-forge 0.6.0 codeart2d rig_animate.py --route pixel; tools/art/pack_strips.py --scale 2"


def sha(p: Path) -> str:
    return hashlib.sha256(p.read_bytes()).hexdigest()


def pack_role(rid: str, render: Path, out: Path, theme: str | None = None, source_rig: Path | None = None,
              sheet: Path | None = None, like: Path | None = None) -> dict:
    """like: the normal rig's render folder; the strips then keep the normal figure's place in the cell (WI-20261225-01).
    celebrate, which has no normal strip, keeps idle's place."""
    if (theme is None) != (source_rig is None) or (sheet is not None and theme is None):
        raise ValueError("--theme needs --source-rig, and --sheet needs --theme")
    if out.exists():
        raise ValueError(f"{out} exists")
    clips = json.loads((render / "clips.json").read_text(encoding="utf-8"))
    report = json.loads((render / "rig-report.json").read_text(encoding="utf-8"))
    files = {f["name"]: f["file"] for f in clips.get("frames", [])}
    specs = [render / i["path"] for i in report["qa"].get("inputs", [])]
    if sorted(p.name for p in specs) != sorted([f"{rid}.anim.json", f"{rid}.rig.svg"]) or not all(p.is_file() for p in specs):
        raise ValueError(f"{rid}: rig-report.json does not name {rid}.rig.svg and {rid}.anim.json")
    kit = mount = aura = item = None
    if theme == "newyear" and sheet is None:
        rig = next(p for p in specs if p.name.endswith(".rig.svg"))
        root = ET.parse(rig).getroot()
        kit, mount, aura = (root.get("data-kit-parts") or "").split(), root.get("data-mount"), root.get("data-aura")
        item = root.get("data-kit-item")
        if len(kit) != 4 and not mount:
            raise ValueError(f"{rig} names no four kit parts and no mount; a New Year set needs --sheet, a kit or a mount rig")
        rider = float(root.get("data-rider-scale")) if mount else None
    like_frames = None
    if like is not None:
        lc = json.loads((like / "clips.json").read_text(encoding="utf-8"))
        lf = {f["name"]: like / f["file"] for f in lc["frames"]}

        def like_frames(anim: str) -> list:
            return [np.array(Image.open(lf[n]).convert("RGBA").resize((128, 128), Image.Resampling.NEAREST)) for n in lc["clips"][anim]["frames"]]
    place = lambda anim: like_frames(anim) if like_frames else None  # noqa: E731
    out.parent.mkdir(parents=True, exist_ok=True)
    stage = Path(tempfile.mkdtemp(prefix=f".{out.name}.", dir=out.parent))  # same volume, so the rename below cannot cross filesystems
    try:
        for anim in ANIMS:
            names = clips["clips"][anim]["frames"]
            with tempfile.TemporaryDirectory() as td:
                for i, n in enumerate(names):
                    shutil.copy(render / files.get(n, f"frames/{n}.png"), Path(td) / f"{i:02d}.png")
                pack_strips.write(pack_strips.pack(pack_strips.load_frames(Path(td), 2), place(anim)), stage, anim)
        if "celebrate" in clips["clips"]:  # the fifth clip ships as WebP only (FR-286, A-802)
            names = clips["clips"]["celebrate"]["frames"]
            with tempfile.TemporaryDirectory() as td:
                for i, n in enumerate(names):
                    shutil.copy(render / files.get(n, f"frames/{n}.png"), Path(td) / f"{i:02d}.png")
                pack_strips.write(pack_strips.pack(pack_strips.load_frames(Path(td), 2), place("idle")), stage, "celebrate")
            (stage / "celebrate.png").unlink()
        for p in specs:
            shutil.copy(p, stage / p.name)
        prov = {
            "role_id": rid, "route": "code", "model": "none", "disclosure": DISCLOSURE, "tool": TOOL,
            "native_canvas_px": 64, "scale": 2, "sampling": "nearest",
            "plugin_qa": {"status": report["qa"]["status"],
                          "not_passed": [{k: c.get(k) for k in ("id", "status", "value", "threshold")}
                                         for c in report["qa"]["checks"] if c["status"] not in ("pass", "skipped")]},
            "prompts": [{"file": p.name, "sha256": sha(stage / p.name)} for p in specs],
            "strips": {f"{a}.{e}": sha(stage / f"{a}.{e}") for a in ANIMS for e in ("webp", "png")}
            | ({"celebrate.webp": sha(stage / "celebrate.webp")} if (stage / "celebrate.webp").is_file() else {}),
        }
        if theme:
            prov["theme"] = theme
            prov["source_rig_sha256"] = sha(source_rig)
            if sheet:
                prov["sheet_sha256"] = sha(sheet)
            if kit and len(kit) == 4:
                prov["kit_parts"] = kit
            if mount:
                prov["mount"], prov["rider_scale"] = mount, rider
            if aura:
                prov["aura"] = aura
            if item:
                prov["kit_item"] = item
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
        sheet = t / "sheet.webp"
        sheet.write_bytes(b"sheet")
        th = pack_role("V099", render, t / "sets" / "th" / "V099", "christmas", t / "V099.rig.svg", sheet)
        expect("theme set adds theme, source_rig_sha256 and sheet_sha256",
               th["theme"] == "christmas" and th["source_rig_sha256"] == sha(t / "V099.rig.svg")
               and th["sheet_sha256"] == sha(sheet))
        expect("theme set leaves every other field unchanged",
               {k: v for k, v in th.items() if k not in ("theme", "source_rig_sha256", "sheet_sha256")} == prov)
        hat = pack_role("V099", render, t / "sets" / "hat" / "V099", "christmas", t / "V099.rig.svg")
        expect("hat set has no sheet_sha256", "sheet_sha256" not in hat and hat["theme"] == "christmas")
        try:
            pack_role("V099", render, t / "sets" / "bad" / "V099", "christmas")
            expect("refuses --theme without --source-rig", False)
        except ValueError:
            expect("refuses --theme without --source-rig", True)
        # New Year (WI-20261223-02 FR-219): an outfit names its sheet, a kit role its four part ids from the rig
        out_k = t / "sets" / "ny-kit" / "V099"
        (t / "kit").mkdir()
        (t / "kit" / "V099.rig.svg").write_text('<svg xmlns="http://www.w3.org/2000/svg" data-kit-parts="hw-khanvan nk-coins none pt-goat"/>')
        (t / "kit" / "V099.anim.json").write_text("{}")
        (render / "rig-report.json").write_text(json.dumps({"qa": {"status": "pass", "checks": [], "inputs": [
            {"path": "../kit/V099.rig.svg"}, {"path": "../kit/V099.anim.json"}]}}))
        ny = pack_role("V099", render, out_k, "newyear", t / "V099.rig.svg")
        expect("New Year kit set: kit_parts are the rig's four ids", ny["kit_parts"] == ["hw-khanvan", "nk-coins", "none", "pt-goat"]
               and "sheet_sha256" not in ny and ny["theme"] == "newyear")
        nys = pack_role("V099", render, t / "sets" / "ny-out" / "V099", "newyear", t / "V099.rig.svg", sheet)
        expect("New Year outfit set: sheet_sha256, no kit_parts", nys["sheet_sha256"] == sha(sheet) and "kit_parts" not in nys)
        # the fifth clip (FR-286, A-802): celebrate.webp only, listed in strips
        frames2 = list(json.loads((render / "clips.json").read_text())["frames"])
        names = []
        for i in range(8):
            n = f"celebrate-{i:02d}"
            big = cs.synth_figure(5, i)
            Image.fromarray(big).resize((64, 64), Image.Resampling.NEAREST).save(render / f"frames/{n}.png")
            frames2.append({"name": n, "file": f"frames/{n}.png"})
            names.append(n)
        cj = json.loads((render / "clips.json").read_text())
        (render / "clips.json").write_text(json.dumps({"frames": frames2, "clips": {**cj["clips"], "celebrate": {"frames": names}}}))
        cel = pack_role("V099", render, t / "sets" / "ny-cel" / "V099", "newyear", t / "V099.rig.svg")
        cdir = t / "sets" / "ny-cel" / "V099"
        expect("celebrate packs to celebrate.webp only, in provenance strips",
               (cdir / "celebrate.webp").is_file() and not (cdir / "celebrate.png").exists()
               and cel["strips"]["celebrate.webp"] == sha(cdir / "celebrate.webp") and "celebrate.png" not in cel["strips"])
        expect("the four strips are unchanged by the fifth", {k: v for k, v in cel["strips"].items() if k != "celebrate.webp"}
               == ny["strips"])
        (t / "kit" / "V099.rig.svg").write_text('<svg xmlns="http://www.w3.org/2000/svg" data-mount="mt-lan" data-rider-scale="0.75"/>')
        mt = pack_role("V099", render, t / "sets" / "ny-mount" / "V099", "newyear", t / "V099.rig.svg")
        expect("a mounted New Year set records its mount and rider scale, no kit_parts",
               mt["mount"] == "mt-lan" and mt["rider_scale"] == 0.75 and "kit_parts" not in mt)
        (t / "kit" / "V099.rig.svg").write_text('<svg xmlns="http://www.w3.org/2000/svg" data-kit-parts="none nk-collar-red none none" data-aura="au-swirl"/>')
        au = pack_role("V099", render, t / "sets" / "ny-aura" / "V099", "newyear", t / "V099.rig.svg")
        expect("an aura set records the aura id beside its kit parts", au["aura"] == "au-swirl" and au["kit_parts"][1] == "nk-collar-red")
        expect("a set with no visible item has no kit_item", "kit_item" not in au and "kit_item" not in ny)
        (t / "kit" / "V099.rig.svg").write_text('<svg xmlns="http://www.w3.org/2000/svg" data-kit-parts="none none none pt-goat" '
                                                'data-kit-item="hd-lantern"/>')
        it = pack_role("V099", render, t / "sets" / "ny-item" / "V099", "newyear", t / "V099.rig.svg")
        expect("a set with the visible item records kit_item", it.get("kit_item") == "hd-lantern")
        (t / "kit" / "V099.rig.svg").write_text("<svg/>")
        try:
            pack_role("V099", render, t / "sets" / "ny-bad" / "V099", "newyear", t / "V099.rig.svg")
            expect("refuses a New Year kit set whose rig names no kit parts", False)
        except ValueError:
            expect("refuses a New Year kit set whose rig names no kit parts", True)
    print("self-test", "PASS" if ok else "FAIL")
    return 0 if ok else 1


def main(argv=None) -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("id", nargs="?")
    ap.add_argument("render", nargs="?", type=Path)
    ap.add_argument("--out", type=Path)
    ap.add_argument("--theme")
    ap.add_argument("--source-rig", type=Path)
    ap.add_argument("--sheet", type=Path)
    ap.add_argument("--self-test", action="store_true")
    a = ap.parse_args(argv)
    if a.self_test:
        return self_test()
    if not (a.id and a.render and a.out):
        ap.print_usage(sys.stderr)
        return 2
    try:
        prov = pack_role(a.id, a.render, a.out, a.theme, a.source_rig, a.sheet)
    except (ValueError, OSError, KeyError) as e:
        print(f"error: {e}", file=sys.stderr)
        return 1
    print(json.dumps({"set": str(a.out), "plugin_qa": prov["plugin_qa"]}))
    return 0


if __name__ == "__main__":
    sys.exit(main())
