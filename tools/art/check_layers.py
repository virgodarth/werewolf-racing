#!/usr/bin/env python3
"""Check the New Year market layers and animation sheets (WI-20261223-02 AC-FE-38, AC-FE-39).

Usage:
  check_layers.py <bg dir> <anim dir> [--tag-band 0.99] [--exports DIR] [--max-layer N] [--max-layers N] [--max-sheets N] [--max-all N]
  check_layers.py --self-test

<bg dir> holds index.json (a JSON array of the listed settings, e.g. ["s1"]) and one folder per listed setting:
s1 and s5 hold far-sky.webp, far-roofs.webp, mid.webp, fence.webp, near.webp; s2 to s4 hold far.webp instead of the
sky and roofs pair. Each setting folder also holds anchors.json and provenance.json. <anim dir> holds the animation
files, parts.json and provenance.json. Files are at 1080p: 1.5 x the design spec's stage px.

anchors.json (FAQ Q-13), stage px, x within the setting's tile, y on the stage:
  {"tileWidth": W, "sun": [{"x", "y"}], "cloud": [...], "lantern": [...], "branch": [{"x", "y", "kind"}],
   "awning": [...], "crowd": [{"x", "y", "variant"}], "lionLane": [{"y"}]}
with the sun's foot at y 96 to 107 (clear of the FinalStretch panel by x, above the mid roofs), clouds y 52 to 100, and the
street 53 px (35.3 stage px) lower than design spec 2.1: lanterns 113.3 to 145.3, branches 107.3 to 203.3 (kind peach, mai
or kumquat), awnings 135.3 to 147.3, crowd feet on y 201.3 and the lion lane on y 205.3.

anim/parts.json under the run-ledger keys crowd, lanterns, branches, awnings, sun, clouds, lion; every .webp of the
folder is in one part (petals, sparkles and lì xì are code-drawn, A-822).

provenance.json: {"files": [{"file", "route", "artboard", "export_sha256", "date", "file_sha256", "plate", ...}]}, one
entry per .webp (FR-264 revision 3.1): route the Claude Design route, the artboard id, the exported PNG's sha256 (checked
against the PNG under --exports DIR/<setting or anim>/<name>.png), the date, and "plate" saying the plate was a style
reference only and not traced (BR-52). layer_export.py writes these entries.

Fails: a layer over 4,096 px wide, not its band height, or over 250,000 B; layers over 2,500,000 B, sheets over
1,000,000 B, all over 3,500,000 B (the --max figures when the gate changes them); a part over its §4a byte line;
a fence whose lowest opaque row is not its last (the track line, 1080p y 325); left and right edges that do not tile;
far-roofs with under 60% of its width clear in stage y 48 to 148 (A-762); anchors missing a kind or out of band;
provenance missing a file or a field; a layer or sheet whose 64-bit difference hash is within 10 bits of the plate's
or the mockup's (A-797); an empty index.json,
a folder under <bg dir> it does not list, a file that is no layer of its setting, a part key missing or empty, a missing
plate or mockup. Not caught: a strip or sprite cropped from the plate or mockup. The hash only finds the whole picture
squeezed into a layer. A sliding crop was tried (RV-cr-1-09): real crops scored 7 to 17 bits and the hand-made S1 layers
0 to 16, so it cannot tell them apart; the provenance entry and Virgo's gate cover that case.
Without --exports it says EXPORTS NOT CHECKED. It reports, per setting, the share of opaque pixels in the tag band (stage y 100 to 216.7,
the far layers, mid and fence) outside the luminance band 0.157 to 0.175 that defeats the tag rim and plate (NFR-134); with
--tag-band it fails a setting under that share.
Exit 0 pass, 1 fail (one line per failure), 2 usage error.
"""
from __future__ import annotations

import argparse
import hashlib
import io
import json
import os
import re
import sys
import tempfile
from pathlib import Path

from PIL import Image

sys.path.insert(0, str(Path(__file__).parent))
import sheet_prompt as sp  # noqa: E402

# the plate and mockup as committed in 383bac2 (ruling: never the untracked docs/delivery copy)
REF = sp.REPO / "docs/discovery/werewolf-chase/design/wi-20261223-02/reference"
REFERENCES = ("virgo-tet-market-plate.webp", "virgo-tet-market-mockup.webp")
# 1080p bands with the track top at 325 (run-ledger ruling 2026-12-25T14:13Z, five equal 119 px lanes): far 72 to 263,
# mid 161 to 325 (its art reaches the track behind the fence, fence-gap ruling), fence 261 to 325, near 928 to 984
HEIGHTS = {"far-sky": 191, "far-roofs": 191, "far": 191, "mid": 164, "fence": 64, "near": 56}
MID_OPAQUE_FROM = 144  # mid rows 144 to 163 (1080p y 305 to 325, behind the fence below its rail) are opaque
ROOF_CLEAR_ROWS = 151  # far-roofs rows 0 to 150: stage y 48 to 148.7, the sky band kept clear over 60% of the width (A-762)
TAG_BAND = (100, 216.7)  # stage y where tags sit over the scenery: down to the track top at 1080p y 325
PAIR, SINGLE = ("far-sky", "far-roofs", "mid", "fence", "near"), ("far", "mid", "fence", "near")
MAX_W, MAX_LAYER, MAX_LAYERS, MAX_SHEETS, MAX_ALL = 4096, 250_000, 2_500_000, 1_000_000, 3_500_000  # NFR-130, NFR-131
PART_MAX = {"crowd": 300_000, "lanterns": 40_000, "branches": 150_000, "awnings": 60_000, "sun": 60_000, "clouds": 60_000,
            "lion": 150_000}  # §4a; run-ledger keys; petals, sparkles and lì xì are code-drawn (A-822)
SUITE_PARTS = ("dragon", "skyLanterns", "kites")  # WI-20261224-01: tet_suite_check.py checks their files, limits and records
SUN_CLOUDS_MAX = 60_000  # sun and clouds share one line
BANDS = {"sun": (96, 107), "cloud": (52, 100), "lantern": (113.3, 145.3), "branch": (107.3, 203.3), "awning": (135.3, 147.3),
         "crowd": (201.3, 201.3), "lionLane": (205.3, 205.3)}  # stage px; design spec 2.1's street bands plus 53 / 1.5
PROV_FIELDS = ("route", "artboard", "export_sha256", "date", "file_sha256", "plate")  # FR-264 revision 3.1
TILE_STEP = 40      # mean absolute RGBA step between the last and first column, out of 255
CLEAR_SHARE = 0.60  # A-762
HASH_MIN = 10       # A-797
LUM_BAND = (0.157, 0.175)


def dhash(im: Image.Image) -> int:
    g = im.convert("L").resize((9, 8), Image.Resampling.LANCZOS)
    px = list(g.get_flattened_data())
    return sum(1 << i for i in range(64) if px[(i // 8) * 9 + i % 8] > px[(i // 8) * 9 + i % 8 + 1])


def lum(r: int, g: int, b: int) -> float:
    lin = [(v / 255 / 12.92) if v / 255 <= 0.04045 else ((v / 255 + 0.055) / 1.055) ** 2.4 for v in (r, g, b)]
    return 0.2126 * lin[0] + 0.7152 * lin[1] + 0.0722 * lin[2]


def sha(p: Path) -> str:
    return hashlib.sha256(p.read_bytes()).hexdigest()


def ref_hashes() -> dict[str, int]:
    return {n: dhash(Image.open(REF / n)) for n in REFERENCES if (REF / n).is_file()}


def check_provenance(folder: Path, exports: Path | None = None, skip: frozenset = frozenset()) -> list[str]:
    pf = folder / "provenance.json"
    try:
        entries = {e.get("file"): e for e in json.loads(pf.read_text(encoding="utf-8"))["files"]}
    except (OSError, ValueError, KeyError, TypeError) as e:
        return [f"{folder.name}/provenance.json unreadable: {e}"]
    errs = []
    for f in sorted(folder.glob("*.webp")):
        if f.name in skip:
            continue
        e = entries.get(f.name)
        if e is None:
            errs.append(f"{folder.name}/{f.name} has no provenance entry")
            continue
        errs += [f"{folder.name}/{f.name} provenance lacks {k}" for k in PROV_FIELDS if not e.get(k)]
        if e.get("export_sha256") and not re.fullmatch(r"[0-9a-f]{64}", str(e["export_sha256"])):
            errs.append(f"{folder.name}/{f.name} export_sha256 is not a sha256")
        if e.get("file_sha256") and e["file_sha256"] != sha(f):
            errs.append(f"{folder.name}/{f.name} file_sha256 differs")
        if not all(w in str(e.get("plate", "")) for w in ("style reference only", "not traced")):
            errs.append(f"{folder.name}/{f.name} provenance does not say the plate was a style reference only and not traced")
        if "Claude Design" not in str(e.get("route", "")):
            errs.append(f"{folder.name}/{f.name} provenance route is not Claude Design (A-840)")
        if exports is not None:
            png = exports / folder.name / f"{f.stem}.png"
            if not png.is_file() or sha(png) != e.get("export_sha256"):
                errs.append(f"{folder.name}/{f.name} export_sha256 does not match {png}")
    return errs


def check_anchors(folder: Path, tile_stage: float) -> list[str]:
    try:
        a = json.loads((folder / "anchors.json").read_text(encoding="utf-8"))
    except (OSError, ValueError) as e:
        return [f"{folder.name}/anchors.json unreadable: {e}"]
    errs = []
    if abs(float(a.get("tileWidth", -1)) - tile_stage) > 1:
        errs.append(f"{folder.name}/anchors.json tileWidth {a.get('tileWidth')}, the layers' tile is {tile_stage:.0f}")
    for kind, (lo, hi) in BANDS.items():
        items = a.get(kind)
        if not isinstance(items, list) or not items:
            errs.append(f"{folder.name}/anchors.json has no {kind}")
            continue
        for i, p in enumerate(items):
            y = p.get("y")
            if not isinstance(y, (int, float)) or not lo <= y <= hi:
                errs.append(f"{folder.name}/anchors.json {kind}[{i}] y {y} outside {lo} to {hi}")
            if kind != "lionLane" and not (isinstance(p.get("x"), (int, float)) and 0 <= p["x"] <= tile_stage):
                errs.append(f"{folder.name}/anchors.json {kind}[{i}] x {p.get('x')} outside the tile")
            if kind == "branch" and p.get("kind") not in ("peach", "mai", "kumquat"):
                errs.append(f"{folder.name}/anchors.json branch[{i}] kind {p.get('kind')!r}")
    return errs


def tag_share(ims: dict[str, Image.Image]) -> float:
    """Share of opaque tag-band pixels (TAG_BAND) outside the luminance band that defeats the rim."""
    tops = {"far-sky": 48, "far-roofs": 48, "far": 48}  # stage px; mid and fence stand wholly inside the band
    px = [p for n, im in ims.items() if n != "near"
          for p in im.crop((0, round(max(0, TAG_BAND[0] - tops.get(n, TAG_BAND[0])) * 1.5), im.width, im.height)).get_flattened_data()
          if p[3] >= 128]
    if not px:
        return 1.0
    bad = sum(1 for r, g, b, _ in px if LUM_BAND[0] <= lum(r, g, b) <= LUM_BAND[1])
    return 1 - bad / len(px)


def check(bg: Path, anim: Path, tag_band: float | None, caps: dict, exports: Path | None = None) -> list[str]:
    refs = ref_hashes()
    errs = [f"reference {n} missing in {REF}: the plate rule cannot run" for n in REFERENCES if n not in refs]
    try:
        listed = json.loads((bg / "index.json").read_text(encoding="utf-8"))
        assert isinstance(listed, list) and all(s in ("s1", "s2", "s3", "s4", "s5") for s in listed)
    except (OSError, ValueError, AssertionError):
        return [*errs, f"{bg}/index.json is not a JSON array of settings s1 to s5"]
    if not listed:
        errs.append(f"{bg}/index.json lists no setting")
    errs += [f"bg/{d.name} is not in index.json" for d in sorted(bg.iterdir()) if d.is_dir() and d.name not in (*listed, "screens")]  # screens/: tet_suite_check.py
    if exports is None:
        print("EXPORTS NOT CHECKED: export_sha256 is only read, not compared; pass --exports DIR")
    layer_total = 0
    for s in listed:
        folder = bg / s
        names = PAIR if s in ("s1", "s5") else SINGLE
        ims = {}
        errs += [f"{s}/{f.name} is not a layer of the setting" for f in sorted(folder.glob("*.webp")) if f.stem not in names]
        for n in names:
            f = folder / f"{n}.webp"
            if not f.is_file():
                errs.append(f"{s}/{n}.webp missing")
                continue
            size = f.stat().st_size
            layer_total += size
            im = Image.open(f).convert("RGBA")
            ims[n] = im
            if im.width > MAX_W:
                errs.append(f"{s}/{n}.webp is {im.width} px wide, over {MAX_W}")
            if im.height != HEIGHTS[n]:
                errs.append(f"{s}/{n}.webp is {im.height} px tall, its band is {HEIGHTS[n]}")
            if size > caps["layer"]:
                errs.append(f"{s}/{n}.webp is {size} B, over {caps['layer']}")
            left = im.crop((0, 0, 1, im.height)).get_flattened_data()
            right = im.crop((im.width - 1, 0, im.width, im.height)).get_flattened_data()
            step = sum(abs(p - q) for a, b in zip(left, right) for p, q in zip(a, b)) / (4 * im.height)
            if step > TILE_STEP:
                errs.append(f"{s}/{n}.webp left and right edges do not tile (mean step {step:.0f})")
            for rn, h in refs.items():
                if (d := bin(dhash(im) ^ h).count("1")) < HASH_MIN:
                    errs.append(f"{s}/{n}.webp is {d} bits from {rn} (A-797)")
        if (mid := ims.get("mid")) is not None and mid.height == HEIGHTS["mid"]:
            band = mid.getchannel("A").crop((0, MID_OPAQUE_FROM, mid.width, mid.height))
            if band.getextrema()[0] < 255:
                errs.append(f"{s}/mid.webp is not opaque in rows {MID_OPAQUE_FROM} to {mid.height - 1} behind the fence (run-ledger ruling)")
        if (fence := ims.get("fence")) is not None:
            box = fence.getchannel("A").getbbox()
            if not box or box[3] != fence.height:
                errs.append(f"{s}/fence.webp bottom edge is off the track line (lowest opaque row {box[3] - 1 if box else None})")
        if (roofs := ims.get("far-roofs")) is not None:
            a = roofs.getchannel("A").crop((0, 0, roofs.width, ROOF_CLEAR_ROWS))
            cols = [max(a.crop((x, 0, x + 1, a.height)).get_flattened_data()) == 0 for x in range(a.width)]
            if (share := sum(cols) / len(cols)) < CLEAR_SHARE:
                errs.append(f"{s}/far-roofs.webp clear over {share:.0%} of its width in y 48 to 148, under 60% (A-762)")
        widths = {im.width for im in ims.values()}
        errs += check_anchors(folder, max(widths) / 1.5 if widths else 0)
        errs += check_provenance(folder, exports)
        if "mid" in ims and "fence" in ims:
            share = tag_share(ims)
            print(f"{s} tag-band share {share:.2%}")
            if tag_band is not None and share < tag_band:
                errs.append(f"{s} tag-band share {share:.2%}, under {tag_band:.0%} (NFR-134)")
    sheet_total = 0
    try:
        parts = json.loads((anim / "parts.json").read_text(encoding="utf-8"))
    except (OSError, ValueError) as e:
        parts = {}
        errs.append(f"anim/parts.json unreadable: {e}")
    errs += [f"anim/parts.json has no {k}" for k in PART_MAX if k not in parts]
    errs += [f"anim part {k} names no file" for k in PART_MAX if k in parts and not parts[k]]
    named = {f for files in parts.values() for f in files}
    for f in sorted(anim.glob("*.webp")):
        sheet_total += f.stat().st_size
        if f.name not in named:
            errs.append(f"anim/{f.name} is in no part of parts.json")
        for rn, h in refs.items():
            if (d := bin(dhash(Image.open(f).convert("RGBA")) ^ h).count("1")) < HASH_MIN:
                errs.append(f"anim/{f.name} is {d} bits from {rn} (A-797)")
    for part, files in parts.items():
        if part in SUITE_PARTS:
            continue
        if part not in PART_MAX:
            errs.append(f"anim/parts.json names unknown part {part!r}")
            continue
        missing = [f for f in files if not (anim / f).is_file()]
        errs += [f"anim/{f} listed in parts.json but missing" for f in missing]
        n = sum((anim / f).stat().st_size for f in files if (anim / f).is_file())
        if n > PART_MAX[part]:
            errs.append(f"anim part {part} is {n} B, over its line {PART_MAX[part]}")
    sc = sum((anim / f).stat().st_size for k in ("sun", "clouds") for f in parts.get(k, ()) if (anim / f).is_file())
    if sc > SUN_CLOUDS_MAX:
        errs.append(f"anim parts sun and clouds are {sc} B together, over {SUN_CLOUDS_MAX}")
    if anim.is_dir():
        suite = frozenset(f for k in SUITE_PARTS for f in parts.get(k, ()))
        errs += check_provenance(anim, exports, suite)  # check_provenance adds the folder name (exports/anim/<name>.png)
    print(f"layers {layer_total} B, sheets {sheet_total} B, all {layer_total + sheet_total} B")
    for label, n, cap in (("layers", layer_total, caps["layers"]), ("sheets", sheet_total, caps["sheets"]),
                          ("all", layer_total + sheet_total, caps["all"])):
        if n > cap:
            errs.append(f"{label} {n} B, over {cap}")
    return errs


def self_test() -> int:
    global REF
    ok = True

    def expect(name, cond):
        nonlocal ok
        print(f"{'ok  ' if cond else 'FAIL'} {name}")
        ok &= bool(cond)

    caps = {"layer": MAX_LAYER, "layers": MAX_LAYERS, "sheets": MAX_SHEETS, "all": MAX_ALL}
    plate_note = "the plate sat on a separate reference artboard: a style reference only, not traced (FR-265)"
    with tempfile.TemporaryDirectory() as td:
        t = Path(td)
        bg, anim = t / "bg", t / "anim"
        s1 = bg / "s1"
        s1.mkdir(parents=True)
        anim.mkdir()
        (bg / "index.json").write_text('["s1"]')
        W = 1200

        def layer(name, im=None):
            h = HEIGHTS[name]
            if im is None:
                im = Image.new("RGBA", (W, h), (0, 0, 0, 0))
                top = ROOF_CLEAR_ROWS + 2 if name == "far-roofs" else h // 2
                for x in range(0, W, 40):  # a pattern that repeats every 40 px, so the tile is seamless
                    im.paste((150 + x % 80, 90, 60, 255), (x + 10, top, x + 30, h))
                if name in ("far-sky", "near", "far"):
                    im.paste((230, 170, 150, 255), (0, 0, W, h // 2))
                if name == "mid":  # the house fronts reach the track, opaque behind the fence
                    im.paste((150, 100, 70, 255), (0, MID_OPAQUE_FROM - 30, W, h))
            im.save(s1 / f"{name}.webp", lossless=True)

        for n in PAIR:
            layer(n)

        def provenance(folder):
            (folder / "provenance.json").write_text(json.dumps({"files": [
                {"file": f.name, "route": "Claude Design (ui-ux-designer-agent)", "artboard": f"s1-{f.stem}",
                 "export_sha256": "a" * 64, "date": "2026-12-24", "file_sha256": sha(f), "plate": plate_note}
                for f in sorted(folder.glob("*.webp"))]}))

        anchors = {"tileWidth": W / 1.5, "sun": [{"x": 400, "y": 104}], "cloud": [{"x": 100, "y": 60}],
                   "lantern": [{"x": 50, "y": 125.3}], "branch": [{"x": 300, "y": 155.3, "kind": "mai"}],
                   "awning": [{"x": 200, "y": 140.3}], "crowd": [{"x": 120, "y": 201.3, "variant": 0}],
                   "lionLane": [{"y": 205.3}]}
        (s1 / "anchors.json").write_text(json.dumps(anchors))
        provenance(s1)
        Image.new("RGBA", (96 * 6, 72), (200, 40, 40, 255)).save(anim / "crowd.webp", lossless=True)
        Image.new("RGBA", (24, 33), (210, 40, 50, 255)).save(anim / "lantern.webp", lossless=True)
        parts = {k: [] for k in PART_MAX} | {"crowd": ["crowd.webp"], "lanterns": ["lantern.webp"]}
        for k in ("branches", "awnings", "sun", "clouds", "lion"):
            Image.new("RGBA", (24, 33), (200, 60, 50, 255)).save(anim / f"{k}.webp", lossless=True)
            parts[k] = [f"{k}.webp"]
        (anim / "parts.json").write_text(json.dumps(parts))
        provenance(anim)

        def errs(tag=None, c=caps, exports=None):
            import contextlib
            with contextlib.redirect_stdout(io.StringIO()):
                return check(bg, anim, tag, c, exports)

        expect(f"a good S1 and two sheets pass {errs()}", errs() == [])

        def case(name, needle, setup, undo, **kw):
            setup()
            e = errs(**kw)
            expect(f"{name}: {[x for x in e if needle in x][:1]}", any(needle in x for x in e))
            undo()

        keep = {f.name: f.read_bytes() for f in s1.iterdir()}
        restore = lambda: [(s1 / n).write_bytes(b) for n, b in keep.items()]  # noqa: E731
        case("a layer of the wrong height", "px tall", lambda: (Image.new("RGBA", (W, 60), (1, 1, 1, 255)).save(s1 / "near.webp", lossless=True), provenance(s1)), restore)
        case("a layer over 4,096 px", "over 4096", lambda: (layer("near", Image.new("RGBA", (4100, 56), (90, 140, 60, 255))), provenance(s1)), restore)
        case("a layer over 250,000 B", "B, over", lambda: (layer("near", Image.frombytes("RGB", (3000, 56), os.urandom(3000 * 56 * 3)).convert("RGBA")), provenance(s1)), restore)
        fence = Image.new("RGBA", (W, 64), (0, 0, 0, 0))
        fence.paste((120, 80, 50, 255), (0, 10, W, 50))
        case("a fence off the track line", "off the track line", lambda: (layer("fence", fence), provenance(s1)), restore)
        seam = Image.new("RGBA", (W, 56), (40, 140, 60, 255))
        seam.paste((240, 200, 220, 255), (W - 30, 0, W, 56))
        case("edges that do not tile", "do not tile", lambda: (layer("near", seam), provenance(s1)), restore)
        roofs = Image.new("RGBA", (W, HEIGHTS["far-roofs"]), (150, 70, 50, 255))
        case("far roofs filling the sky", "under 60%", lambda: (layer("far-roofs", roofs), provenance(s1)), restore)
        for n in ("far-sky", "far-roofs"):
            case(f"a {n} still 138 px tall", f"{n}.webp is 138 px tall", lambda n=n: (layer(n, Image.open(io.BytesIO(keep[f"{n}.webp"]))
                 .convert("RGBA").crop((0, 53, W, 191))), provenance(s1)), restore)
        high = Image.new("RGBA", (W, HEIGHTS["far-roofs"]), (0, 0, 0, 0))
        high.paste((150, 70, 50, 255), (0, 100, W, HEIGHTS["far-roofs"]))  # clear to the old row 98, not to 151
        case("far roofs left at their old place", "under 60%", lambda: (layer("far-roofs", high), provenance(s1)), restore)
        keep_a = (s1 / "anchors.json").read_text()
        for kind, y in (("sun", 76), ("crowd", 166), ("lionLane", 170), ("lantern", 101), ("awning", 112), ("branch", 90)):
            case(f"the {kind} still on its old y", f"{kind}[0] y {y}", lambda kind=kind, y=y: (s1 / "anchors.json").write_text(json.dumps(
                {**anchors, kind: [{**anchors[kind][0], "y": y}]})), lambda: (s1 / "anchors.json").write_text(keep_a))
        case("anchors missing a kind", "has no lionLane", lambda: (s1 / "anchors.json").write_text(json.dumps(
            {k: v for k, v in anchors.items() if k != "lionLane"})), lambda: (s1 / "anchors.json").write_text(keep_a))
        case("an anchor out of band", "lantern[0] y 200", lambda: (s1 / "anchors.json").write_text(json.dumps(
            {**anchors, "lantern": [{"x": 50, "y": 200}]})), lambda: (s1 / "anchors.json").write_text(keep_a))
        gap = Image.new("RGBA", (W, HEIGHTS["mid"]), (150, 100, 70, 255))
        gap.paste((0, 0, 0, 0), (0, MID_OPAQUE_FROM + 4, 40, MID_OPAQUE_FROM + 8))
        case("a mid layer with a hole behind the fence", "not opaque", lambda: (layer("mid", gap), provenance(s1)), restore)
        case("provenance from another route", "not Claude Design", lambda: (s1 / "provenance.json").write_text(
            (s1 / "provenance.json").read_text().replace("Claude Design (ui-ux-designer-agent)", "codex-cli")),
             lambda: provenance(s1))
        ex = t / "exports"
        (ex / "s1").mkdir(parents=True)
        case("an export whose sha256 differs from provenance", "export_sha256", lambda: None, lambda: None, exports=ex)
        keep_p = (s1 / "provenance.json").read_text()
        case("provenance without the plate note", "style reference only", lambda: (s1 / "provenance.json").write_text(
            keep_p.replace("not traced", "used")), lambda: (s1 / "provenance.json").write_text(keep_p))
        case("provenance without a date", "lacks date", lambda: (s1 / "provenance.json").write_text(
            keep_p.replace('"date": "2026-12-24"', '"date": ""')), lambda: (s1 / "provenance.json").write_text(keep_p))
        keep_parts = (anim / "parts.json").read_text()
        case("a sheet in no part", "in no part", lambda: (anim / "parts.json").write_text(json.dumps({**parts, "crowd": []})),
             lambda: (anim / "parts.json").write_text(keep_parts))
        case("a missing part key (RV-cr-1-08)", "has no lion", lambda: (anim / "parts.json").write_text(json.dumps(
            {k: v for k, v in parts.items() if k != "lion"})), lambda: (anim / "parts.json").write_text(keep_parts))
        case("a part with no file", "part lion names no file", lambda: (anim / "parts.json").write_text(json.dumps({**parts, "lion": []})),
             lambda: (anim / "parts.json").write_text(keep_parts))
        case("an unknown part key", "unknown part 'boat'", lambda: (anim / "parts.json").write_text(json.dumps({**parts, "boat": []})),
             lambda: (anim / "parts.json").write_text(keep_parts))
        (bg / "screens").mkdir()
        Image.new("RGBA", (24, 33), (200, 60, 50, 255)).save(anim / "dragon.webp", lossless=True)
        (anim / "parts.json").write_text(json.dumps({**parts, "dragon": ["dragon.webp"]}))
        expect(f"bg/screens and a pass of the Tết suite are left to tet_suite_check.py {errs()}", errs() == [])
        (anim / "parts.json").write_text(keep_parts)
        expect("the same sheet in no part still fails", any("in no part" in e for e in errs()) and any("no provenance" in e for e in errs()))
        (anim / "dragon.webp").unlink()
        case("an unlisted setting folder", "bg/s2 is not in index.json", lambda: (bg / "s2").mkdir(), lambda: (bg / "s2").rmdir())
        case("a file that is not a layer of the setting", "s1/extra.webp is not a layer", lambda: (Image.new("RGBA", (9, 9)).save(
            s1 / "extra.webp"), provenance(s1)), lambda: ((s1 / "extra.webp").unlink(), restore()))
        keep_prov = (s1 / "provenance.json").read_text()
        case("an export_sha256 that is no sha256 (RV-cr-1-10)", "is not a sha256", lambda: (s1 / "provenance.json").write_text(
            keep_prov.replace("a" * 64, "exported")), lambda: (s1 / "provenance.json").write_text(keep_prov))
        case("a part over its line", "lanterns is", lambda: (Image.effect_noise((400, 400), 90).convert("RGBA").save(
            anim / "lantern.webp", lossless=True), provenance(anim)), lambda: None)
        Image.new("RGBA", (24, 33), (210, 40, 50, 255)).save(anim / "lantern.webp", lossless=True)
        provenance(anim)
        case("totals over the gate's figure", "layers", lambda: None, lambda: None, c={**caps, "layers": 10})
        grey = Image.new("RGBA", (W, HEIGHTS["mid"]), (0, 0, 0, 0))
        grey.paste((112, 112, 112, 255), (0, 42, W, HEIGHTS["mid"]))  # luminance 0.162: in the band the rim cannot beat
        case("a tag band under 99%", "tag-band share", lambda: (layer("mid", grey), provenance(s1)), restore, tag=0.99)
        dull = Image.new("RGBA", (W, HEIGHTS["far-sky"]), (112, 112, 112, 255))
        case("a sky in the rim's band", "tag-band share", lambda: (layer("far-sky", dull), provenance(s1)), restore, tag=0.99)
        expect("the plate hash rule finds the plate itself", (REF / REFERENCES[0]).is_file()
               and bin(dhash(Image.open(REF / REFERENCES[0])) ^ ref_hashes()[REFERENCES[0]]).count("1") == 0)
        plate = Image.open(REF / REFERENCES[0]).convert("RGBA").resize((W, HEIGHTS["far-sky"]))
        case("a layer that is the plate resized", "bits from virgo-tet-market-plate", lambda: (layer("far-sky", plate),
                                                                                         provenance(s1)), restore)
        kept_ref, REF = REF, t / "no-reference"
        expect("a missing plate or mockup fails, the rule is not skipped", sum("reference" in e and "missing" in e for e in errs()) == 2)
        REF = kept_ref
        import contextlib
        for ex_dir, want in ((None, True), (ex, False)):
            out = io.StringIO()
            with contextlib.redirect_stdout(out):
                check(bg, anim, None, caps, ex_dir)
            expect(f"the run says whether exports were checked (exports {ex_dir is not None})", ("EXPORTS NOT CHECKED" in out.getvalue()) == want)
        (bg / "index.json").write_text("[]")
        expect("an empty index.json fails (RV-cr-1-08)", any("lists no setting" in e for e in errs()))
        (bg / "index.json").write_text('["s9"]')
        expect("a bad index.json fails", any("index.json" in e for e in errs()))
    print("self-test", "PASS" if ok else "FAIL")
    return 0 if ok else 1


def main(argv=None) -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("bg", nargs="?", type=Path)
    ap.add_argument("anim", nargs="?", type=Path)
    ap.add_argument("--tag-band", type=float)
    ap.add_argument("--exports", type=Path)
    ap.add_argument("--max-layer", type=int, default=MAX_LAYER)
    ap.add_argument("--max-layers", type=int, default=MAX_LAYERS)
    ap.add_argument("--max-sheets", type=int, default=MAX_SHEETS)
    ap.add_argument("--max-all", type=int, default=MAX_ALL)
    ap.add_argument("--self-test", action="store_true")
    a = ap.parse_args(argv)
    if a.self_test:
        return self_test()
    if not (a.bg and a.anim):
        ap.print_usage(sys.stderr)
        return 2
    errs = check(a.bg, a.anim, a.tag_band,
                 {"layer": a.max_layer, "layers": a.max_layers, "sheets": a.max_sheets, "all": a.max_all}, a.exports)
    for e in errs:
        print(e)
    print("PASS" if not errs else f"FAIL {len(errs)}")
    return 1 if errs else 0


if __name__ == "__main__":
    sys.exit(main())
