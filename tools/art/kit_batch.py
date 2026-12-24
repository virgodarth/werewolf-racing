#!/usr/bin/env python3
"""Build New Year kit sets from their kits.md rows (WI-20261223-02 T-FE-35, T-FE-37; FR-216, FR-286).

Usage:
  kit_batch.py --build IDS --work DIR --stage DIR [--kits art/themes/newyear/kits.md]
  kit_batch.py --self-test

For each id (comma-separated): hat_rig.build_row from the normal rig, code_anims' four clips of the normal rig, then `celebrate` at the
highest rise of min(12, headroom - 8) down to 4 cell px (A-768) whose frames fit cell rows 8 to 119 together; renders the
five clips with rig_animate.py --route pixel and packs the set with code_pack.py into <stage>/<id>. A role whose
celebrate does not fit at 4 px is not packed: its row's rig scale must come down (0.90 floor). Prints one line per
role: id, rise, and "packed" or the reason. Work files go to <work>/rigs/<id>/ and <work>/render/<id>/ (git-ignored).
"""
from __future__ import annotations

import argparse
import json
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

import numpy as np
from PIL import Image

sys.path.insert(0, str(Path(__file__).parent))
import code_anims  # noqa: E402
import code_pack  # noqa: E402
import hat_rig  # noqa: E402
import theme_gates  # noqa: E402

NORMAL = theme_gates.NORMAL
CLIPS = "idle,run,victory,defeat,celebrate"


def render(rig: Path, anim: Path, out: Path, clips: str = CLIPS) -> Path:
    if out.exists():
        shutil.rmtree(out)
    subprocess.run([sys.executable, str(theme_gates.RIG_ANIMATE), "--rig", str(rig), "--anim", str(anim), "--clips", clips,
                    "--output-dir", str(out), "--route", "pixel"], capture_output=True, text=True)  # QA "fail" exits 4: read the files
    if not (out / "clips.json").is_file():
        raise ValueError(f"rig_animate.py rendered nothing for {rig.name}")
    return out


SPAN = 56  # 64 px render rows a clip's frames may span together: pack_strips' cell rows 8 to 119 at scale 2


def span(out: Path, clip: str) -> int:
    """Rows (64 px render) spanned by the union of the clip's frames, as pack_strips stacks them; 0 when empty."""
    union = None
    for name, f in theme_gates._frame_map(out).items():
        if name.startswith(clip + "-"):
            a = np.array(Image.open(f).convert("RGBA"))[..., 3] > 3  # pack_strips cleans alpha 1 to 3 to 0
            union = a if union is None else union | a
    ys = np.nonzero(union.any(1))[0] if union is not None else []
    return int(ys[-1] - ys[0] + 1) if len(ys) else 0


def write_anim(rid: str, rig: Path, out: Path, rise: float) -> None:
    # the four clips from the normal rig (FR-290: the character moves as it always has); --rig adds mount and aura tracks
    out.write_text(json.dumps(code_anims.anim(rid, NORMAL / rid / f"{rid}.rig.svg"), indent=1) + "\n", encoding="utf-8")
    if code_anims.main(["--celebrate", str(out), "--rise", f"{rise:g}", "--rig", str(rig), "--out", str(out)]) != 0:
        raise ValueError(f"{rid}: code_anims.py --celebrate refused rise {rise}")


def build(rid: str, row: dict, work: Path, stage: Path | None) -> tuple[float | None, str]:
    if row.get("mount"):
        raise ValueError("a mounted row needs the seated clips (code_anims.py --seated): built by hand at kit gate 3")
    rigs = work / "rigs" / rid
    if rigs.exists():
        shutil.rmtree(rigs)
    rigs.mkdir(parents=True)
    rig, anim = rigs / f"{rid}.rig.svg", rigs / f"{rid}.anim.json"
    hat_rig.build_row(NORMAL / rid / f"{rid}.rig.svg", rig, row, hat_rig.faction_of(rid))
    write_anim(rid, rig, anim, 4)
    out = render(rig, anim, work / "render" / rid, "idle,run,victory,defeat")
    spans = {c: span(out, c) for c in ("idle", "run", "victory", "defeat")}
    if max(spans.values()) > SPAN:
        return None, f"a clip spans {spans} rows, over {SPAN}: lower the row's rig scale"
    rise = min(12, 2 * (SPAN - spans["idle"]))  # A-768: min(12, headroom - 8), headroom in cell px above the idle figure
    while rise >= 4:
        write_anim(rid, rig, anim, rise)
        if span(render(rig, anim, work / "render" / rid, "celebrate"), "celebrate") <= SPAN:  # cell rows 0 to 7 stay empty
            break
        rise -= 2
    if rise < 4:
        return None, f"celebrate does not fit at 4 px (idle spans {spans['idle']} rows): lower the row's rig scale"
    out = render(rig, anim, work / "render" / rid)
    if stage is not None:
        if (stage / rid).exists():
            shutil.rmtree(stage / rid)
        code_pack.pack_role(rid, out, stage / rid, "newyear", NORMAL / rid / f"{rid}.rig.svg")
    return rise, "packed" if stage is not None else "rendered"


def self_test() -> int:
    ok = True

    def t(name, cond):
        nonlocal ok
        print(f"{'ok  ' if cond else 'FAIL'} {name}")
        ok &= bool(cond)

    with tempfile.TemporaryDirectory() as td:
        r = Path(td)
        fm = r / "fm"
        (fm / "frames").mkdir(parents=True)
        a = np.zeros((64, 64, 4), np.uint8)
        a[10:20, 30:34] = 255
        Image.fromarray(a).save(fm / "frames" / "idle-00.png")
        b = a.copy()
        b[6, 31] = 255
        Image.fromarray(b).save(fm / "frames" / "idle-01.png")
        (fm / "clips.json").write_text(json.dumps({"frames": [{"name": "idle-00", "file": "frames/idle-00.png"},
                                                              {"name": "idle-01", "file": "frames/idle-01.png"}],
                                                   "clips": {"idle": {"frames": ["idle-00", "idle-01", "idle-00"]}}}))
        t("span is the union's rows over every frame of the clip", span(fm, "idle") == 14 and span(fm, "run") == 0)
        if theme_gates.RIG_ANIMATE.is_file():
            km = r / "kits.md"
            km.write_text("| Role | Headwear | Neck | Held | Pet | Transforms | Rig scale | Mount | Seat y | Aura | Eye line | Prop | Item |\n"
                          "| V028 | hw-khandong | none | none | none | head translate(31.5 9.8) scale(0.8); item translate(20 61) | 0.94 "
                          "| none | - | none | 14.5 | staff | pt-goat |\n")
            rise, how = build("V028", hat_rig.kit_rows(km)["V028"], r / "work", r / "stage")
            prov = json.loads((r / "stage" / "V028" / "provenance.json").read_text())
            t(f"--build packs a set with celebrate at a rise of 4 to 12 px ({rise}, {how})", how == "packed" and 4 <= rise <= 12
              and (r / "stage" / "V028" / "celebrate.webp").is_file() and prov["kit_item"] == "pt-goat"
              and prov["kit_parts"] == ["hw-khandong", "none", "none", "none"])
            cel = np.array(Image.open(r / "stage" / "V028" / "celebrate.webp").convert("RGBA"))[..., 3]
            t("the packed celebrate strip leaves cell rows 0 to 7 empty", not cel[:8].any() and cel.any())
            rise2, _ = build("V028", hat_rig.kit_rows(km)["V028"], r / "work", r / "stage2")
            t("two builds of one row are byte-identical", rise2 == rise and all(
                (r / "stage" / "V028" / f.name).read_bytes() == f.read_bytes() for f in (r / "stage2" / "V028").iterdir()))
        else:
            t("rig_animate.py is installed", False)
    print("self-test", "PASS" if ok else "FAIL")
    return 0 if ok else 1


def main(argv=None) -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--build", metavar="IDS")
    ap.add_argument("--work", type=Path)
    ap.add_argument("--stage", type=Path)
    ap.add_argument("--kits", type=Path, default=hat_rig.KITS)
    ap.add_argument("--self-test", action="store_true")
    a = ap.parse_args(argv)
    if a.self_test:
        return self_test()
    if not (a.build and a.work and a.stage):
        ap.print_usage(sys.stderr)
        return 2
    rows, bad = hat_rig.kit_rows(a.kits), 0
    for rid in a.build.split(","):
        try:
            if rid not in rows:
                raise ValueError(f"no row in {a.kits}")
            rise, how = build(rid, rows[rid], a.work, a.stage)
        except (ValueError, OSError) as e:
            rise, how = None, f"error: {e}"
        bad += rise is None
        print(f"{rid} rise {rise} {how}", flush=True)
    return 1 if bad else 0


if __name__ == "__main__":
    sys.exit(main())
