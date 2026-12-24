#!/usr/bin/env python3
"""Convert a Claude Design export (2x PNG) to a staged New Year layer or animation WebP (WI-20261223-02 AC-FE-38, A-840).

Usage:
  layer_export.py --png <export.png> --asset NAME [--setting s1] --artboard ID --stage <LAYER_DIR> [--date YYYY-MM-DD]
  layer_export.py --self-test

The artboards are drawn at 2x the 1080p size on a 2 px grid (design spec 2.1), so the export is halved with nearest
sampling, exactly. A layer must then be its band's height (check_layers.HEIGHTS) and at most 4,096 px wide; a sheet
must be its cells' width times its frames, at the cell height. The WebP is written lossless, or with the first lossy
quality from 95 down to 60 that fits the asset's byte cap. Outputs, under <stage>:
  bg/<setting>/<name>.webp or anim/<name>.webp, and that folder's provenance.json gains or replaces the file's entry
  exports/<setting or anim>/<name>.png, the export itself, whose sha256 the entry records (check_layers.py --exports)
Exit 0 written, 1 refused (nothing written), 2 usage error.
"""
from __future__ import annotations

import argparse
import hashlib
import io
import json
import shutil
import sys
import tempfile
from datetime import date
from pathlib import Path

from PIL import Image

sys.path.insert(0, str(Path(__file__).parent))
import check_layers as cl  # noqa: E402

ROUTE = "Claude Design (ui-ux-designer-agent)"
PLATE = ("Virgo's AI-made Tết market plate sat on a separate reference artboard: a style reference only, not traced, "
         "not laid under the layer, not shipped (FR-265, A-751)")
# 1080p cell (w, h) and frames, design spec 2.1's sheet table; canopies are at most 120 x 105
SHEETS = {"crowd": ((72, 54), 6), "crowd-2": ((72, 54), 6), "crowd-3": ((72, 54), 6), "lion": ((120, 60), 8), "awning": ((72, 24), 4), "lantern": ((24, 33), 1),
          "branch-peach": ((120, 105), 1), "branch-mai": ((120, 105), 1), "branch-kumquat": ((120, 105), 1),
          "sun": ((54, 54), 1), "cloud-1": ((90, 27), 1), "cloud-2": ((90, 27), 1), "cloud-3": ((90, 27), 1)}
PART_OF = {"crowd": "crowd", "crowd-2": "crowd", "crowd-3": "crowd", "lion": "lion", "awning": "awnings", "lantern": "lanterns", "branch-peach": "branches",
           "branch-mai": "branches", "branch-kumquat": "branches", "sun": "sun", "cloud-1": "clouds", "cloud-2": "clouds",
           "cloud-3": "clouds"}


def sha(p: Path) -> str:
    return hashlib.sha256(p.read_bytes()).hexdigest()


def webp_within(im: Image.Image, cap: int) -> bytes:
    buf = io.BytesIO()
    im.save(buf, "WEBP", lossless=True, method=6, exact=True)
    if buf.tell() <= cap:
        return buf.getvalue()
    for q in range(95, 59, -5):
        buf = io.BytesIO()
        im.save(buf, "WEBP", quality=q, method=6, exact=True)
        if buf.tell() <= cap:
            return buf.getvalue()
    raise ValueError(f"over {cap} B even at quality 60")


def export(png: Path, name: str, setting: str, artboard: str, stage: Path, day: str) -> Path:
    layer = name in cl.HEIGHTS
    if not layer and name not in SHEETS:
        raise ValueError(f"unknown asset {name}")
    with Image.open(png) as raw:
        if raw.width % 2 or raw.height % 2:
            raise ValueError(f"the export is {raw.width} x {raw.height}: not drawn at 2x on a 2 px grid")
        im = raw.convert("RGBA").resize((raw.width // 2, raw.height // 2), Image.Resampling.NEAREST)
    if layer:
        if im.height != cl.HEIGHTS[name] or im.width > cl.MAX_W:
            raise ValueError(f"{name} is {im.width} x {im.height} at 1080p; its band is {cl.HEIGHTS[name]} tall, "
                             f"at most {cl.MAX_W} wide")
        folder, cap, sub = stage / "bg" / setting, cl.MAX_LAYER, setting
    else:
        (w, h), frames = SHEETS[name]
        if name.startswith("branch"):
            ok = im.width <= w and im.height <= h
        else:
            ok = im.size == (w * frames, h)
        if not ok:
            raise ValueError(f"{name} is {im.width} x {im.height} at 1080p; want {w * frames} x {h} ({frames} cells)")
        folder, cap, sub = stage / "anim", cl.PART_MAX[PART_OF[name]], "anim"
    data = webp_within(im, cap)
    folder.mkdir(parents=True, exist_ok=True)
    out = folder / f"{name}.webp"
    out.write_bytes(data)
    kept = stage / "exports" / sub / f"{name}.png"
    kept.parent.mkdir(parents=True, exist_ok=True)
    shutil.copyfile(png, kept)
    pf = folder / "provenance.json"
    entries = [e for e in (json.loads(pf.read_text(encoding="utf-8"))["files"] if pf.is_file() else []) if e["file"] != out.name]
    entries.append({"file": out.name, "route": ROUTE, "artboard": artboard, "export_sha256": sha(kept), "date": day,
                    "file_sha256": sha(out), "plate": PLATE})
    pf.write_text(json.dumps({"files": sorted(entries, key=lambda e: e["file"])}, indent=1) + "\n", encoding="utf-8")
    if not layer:
        parts_file = folder / "parts.json"
        parts = json.loads(parts_file.read_text(encoding="utf-8")) if parts_file.is_file() else {}
        part = parts.setdefault(PART_OF[name], [])
        if out.name not in part:
            part.append(out.name)
        parts_file.write_text(json.dumps(parts, indent=1, sort_keys=True) + "\n", encoding="utf-8")
    return out


def self_test() -> int:
    ok = True

    def expect(label, cond):
        nonlocal ok
        print(f"{'ok  ' if cond else 'FAIL'} {label}")
        ok &= bool(cond)

    with tempfile.TemporaryDirectory() as td:
        t = Path(td)
        stage = t / "stage"
        fence = Image.new("RGBA", (2400, 128), (0, 0, 0, 0))
        for x in range(0, 2400, 40):  # 2 px grid: every edge on an even pixel
            fence.paste((120, 80, 50, 255), (x, 20, x + 8, 128))
        fence.paste((140, 95, 60, 255), (0, 88, 2400, 96))
        fence.save(t / "fence.png")
        out = export(t / "fence.png", "fence", "s1", "s1-fence", stage, "2026-12-24")
        im = Image.open(out)
        expect(f"a 2x fence export becomes 1200 x 64 at 1080p {im.size}", im.size == (1200, 64))
        expect("halving is exact on the 2 px grid", Image.open(out).convert("RGBA").tobytes()
               == fence.resize((1200, 64), Image.Resampling.NEAREST).tobytes())
        prov = json.loads((stage / "bg/s1/provenance.json").read_text())["files"][0]
        expect("provenance names the route, artboard, export sha256, date and the plate note",
               prov["route"] == ROUTE and prov["artboard"] == "s1-fence" and prov["date"] == "2026-12-24"
               and prov["export_sha256"] == sha(stage / "exports/s1/fence.png") and "not traced" in prov["plate"]
               and prov["file_sha256"] == sha(out))
        export(t / "fence.png", "fence", "s1", "s1-fence-v2", stage, "2026-12-25")
        files = json.loads((stage / "bg/s1/provenance.json").read_text())["files"]
        expect("a new export replaces the file's entry", len(files) == 1 and files[0]["artboard"] == "s1-fence-v2")
        Image.new("RGBA", (2400, 130), (1, 1, 1, 255)).save(t / "tall.png")
        try:
            export(t / "tall.png", "fence", "s1", "x", stage, "2026-12-24")
            expect("a layer off its band height is refused", False)
        except ValueError:
            expect("a layer off its band height is refused", True)
        Image.new("RGBA", (2401, 128), (1, 1, 1, 255)).save(t / "odd.png")
        try:
            export(t / "odd.png", "fence", "s1", "x", stage, "2026-12-24")
            expect("an export not on the 2 px grid is refused", False)
        except ValueError:
            expect("an export not on the 2 px grid is refused", True)
        crowd = Image.new("RGBA", (144 * 6, 108), (0, 0, 0, 0))
        for i in range(6):
            crowd.paste((200, 30, 40, 255), (i * 144 + 40, 20 + 2 * (i % 2), i * 144 + 100, 108))
        crowd.save(t / "crowd.png")
        export(t / "crowd.png", "crowd", "s1", "anim-crowd", stage, "2026-12-24")
        expect("a 6-cell crowd sheet lands in anim/ and in parts.json under crowd",
               Image.open(stage / "anim/crowd.webp").size == (432, 54)
               and json.loads((stage / "anim/parts.json").read_text()) == {"crowd": ["crowd.webp"]})
        Image.new("RGBA", (144 * 5, 108), (0, 0, 0, 0)).save(t / "crowd5.png")
        try:
            export(t / "crowd5.png", "crowd", "s1", "x", stage, "2026-12-24")
            expect("a crowd sheet with 5 cells is refused", False)
        except ValueError:
            expect("a crowd sheet with 5 cells is refused", True)
        noisy = Image.frombytes("RGB", (4000, 128), bytes((i * 7919) % 251 for i in range(4000 * 128 * 3))).convert("RGBA")
        noisy.resize((2000, 64), Image.Resampling.NEAREST).resize((4000, 128), Image.Resampling.NEAREST).save(t / "noisy.png")
        out = export(t / "noisy.png", "fence", "s1", "x", stage, "2026-12-24")
        expect(f"a busy layer is written lossy within 250,000 B ({out.stat().st_size} B)", out.stat().st_size <= cl.MAX_LAYER)
    print("self-test", "PASS" if ok else "FAIL")
    return 0 if ok else 1


def main(argv=None) -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--png", type=Path)
    ap.add_argument("--asset")
    ap.add_argument("--setting", default="s1", choices=("s1", "s2", "s3", "s4", "s5"))
    ap.add_argument("--artboard")
    ap.add_argument("--stage", type=Path)
    ap.add_argument("--date", default=date.today().isoformat())
    ap.add_argument("--self-test", action="store_true")
    a = ap.parse_args(argv)
    if a.self_test:
        return self_test()
    if not (a.png and a.asset and a.artboard and a.stage):
        ap.print_usage(sys.stderr)
        return 2
    try:
        print(export(a.png, a.asset, a.setting, a.artboard, a.stage, a.date))
    except (ValueError, OSError) as e:
        print(f"{a.asset} {e}", file=sys.stderr)
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main())
