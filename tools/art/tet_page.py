#!/usr/bin/env python3
"""The Tết equipment pilot's review page, contact sheet and size table (WI-20261225-01, design stage).

Usage:
  tet_page.py --out DIR [--data art/themes/tet/pilot.json] [--work art/work/tet] [--sets art/themes/tet/pilot]
  tet_page.py --self-test

Writes DIR/tet-pilot.html (one offline file: the packed strips, and every shape's own pixels per frame, so the slot and
style switches redraw the real rig), DIR/contact-sheet.png and prints the packed bytes per role with their projection to 195.
Run tet_batch.py and tet_gates.py first.
"""
from __future__ import annotations

import argparse
import base64
import io
import json
import sys
import zlib
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw

sys.path.insert(0, str(Path(__file__).parent))
import check_sprites  # noqa: E402
import tet_batch  # noqa: E402
import tet_matrix  # noqa: E402
import tet_rig  # noqa: E402

CLIPS, CAP = tet_rig.CLIPS, 10_000_000  # NFR-103, the character folder of one theme
KEY = {"idle": 0, "run": 3, "victory": 2, "defeat": 7, "celebrate": 3}
NAMES = {"nhat-binh": "Áo Nhật Bình", "ao-tac": "Áo Tấc", "wide-leg": "Wide-leg áo dài", "pleats": "Pleated áo dài", "tu-than": "Áo tứ thân", "ao-the": "Áo the",
         "lion-mail": "Lion plate", "lion-scout": "Lion scout", "turban": "Khăn xếp", "man": "Mấn", "pin": "Peach hairpin", "hat": "Nón quai thao",
         "hood": "Lân crest", "shades": "Round glasses", "jade": "Jade pendant", "fur": "Faux-fur trim", "guard": "Lân pauldrons", "scarlet": "Red collar",
         "silk": "Flying silk", "fan": "Pleated fan", "court": "Wave brocade", "folk": "Four-panel ties", "split": "Short split tails", "knot": "Endless knot",
         "beads": "Agarwood beads", "mai": "Hoa mai", "hd-daobranch": "Hoa đào", "hd-banhtet": "Bánh tét", "lixi": "Lì xì", "goat": "Fire Goat",
         "buffalo": "Water buffalo", "cat": "Cat", "toad": "Money toad", "carp": "Golden carp"}  # the handoff's names
HTML = Path(__file__).with_suffix(".html")


def runs(mask: np.ndarray) -> list[int]:
    flat = np.concatenate([[0], np.hstack([mask, np.zeros((mask.shape[0], 1), bool)]).ravel(), [0]]).astype(np.int8)
    d = np.diff(flat)  # one spare column, so a run never wraps to the next row
    a, b = np.nonzero(d == 1)[0], np.nonzero(d == -1)[0]
    w = mask.shape[1] + 1
    return [v for s, e in zip(a, b) for v in (int(s // w * (w - 1) + s % w), int(e - s))]


def pack_layers(p: tet_batch.Posed) -> str:
    out = []
    for f in (f"{c}-{i:02d}" for c in CLIPS for i in range(8)):
        out.append(len(p.frames[f]))
        for s, m in p.frames[f]:
            r = runs(m)
            out += [s, len(r) // 2, *r]
    return base64.b64encode(zlib.compress(np.array(out, "<u2").tobytes(), 9)).decode()


def b64(im: np.ndarray) -> str:
    b = io.BytesIO()
    Image.fromarray(im, "RGBA").save(b, "WEBP", lossless=True, quality=100, method=6, exact=True)
    return base64.b64encode(b.getvalue()).decode()


def strip(p: Path) -> np.ndarray:
    return np.array(Image.open(p).convert("RGBA"))


def place(frames: list[np.ndarray], like: list[np.ndarray] | None) -> list[int]:
    """Where pack_strips puts the 64 px canvas in the cell, in cell pixels."""
    bounds = tet_batch.code_pack.pack_strips._bounds
    big = lambda fs: [np.repeat(np.repeat(f, 2, 0), 2, 1) for f in fs]  # noqa: E731
    _, y1, x0, x1 = bounds(big(frames))
    if like is not None:
        _, _, x0, x1 = bounds(big(like))
    return [int(round(64 - (x0 + x1 + 1) / 2)), int(119 - y1)]


def role(rid: str, data: dict, assign: dict, work: Path, sets: Path) -> dict:
    fit, spec = tet_rig.make(rid, data), data["roles"][rid]
    anim = lambda d: json.loads((work / rid / d / f"{rid}.anim.json").read_text(encoding="utf-8"))  # noqa: E731
    full = tet_batch.Posed(tet_rig.finish(fit, spec["style"], full=True), anim("rig"))
    worn = tet_batch.Posed(tet_rig.finish(fit, spec["style"]), anim("rig"))
    base = tet_batch.Posed(tet_rig.ET.parse(fit.src).getroot(), anim("base"))
    fr = lambda p, c: [p.compose(f"{c}-{i:02d}") for i in range(8)]  # noqa: E731
    pack = tet_batch.code_pack.pack_strips.pack
    big = lambda fs: [np.repeat(np.repeat(f, 2, 0), 2, 1) for f in fs]  # noqa: E731
    like = lambda c: None if spec.get("mount") else fr(base, "idle" if c == "celebrate" else c)  # noqa: E731
    slots = []
    for i, m in enumerate(full.meta):
        s = {"g": full.rig.slots[i].bone}
        s |= {"t": m["tet"]} if m["tet"] else {}
        s |= {"s": m["style"]} if m["style"] else {}
        s |= {"h": 1} if m["hide"] else {}
        s |= {"c": m["cls"][2:]} if m["cls"].startswith("t-") else {"f": full.rig.slots[i].paint["fill"] or full.rig.slots[i].paint["stroke"]}
        slots.append(s)
    used = {s["c"] for s in slots if "c" in s}
    a = assign[rid]
    items = {k: v | {"item": v["item"] and NAMES[v["item"]]} for k, v in a["slots"].items()}
    return {"name": a["name"], "name_vi": tet_matrix.roster()[rid]["name_vi"], "faction": a["faction"], "suite": a["suite"], "style": a["style"],
            "why": a["why"], "mount": a["mount"], "items": items, "outline": worn.options.outline, "slots": slots,
            "rise": float((work / rid / "rise.txt").read_text()), "colours": {s: {k: v for k, v in fit.colours(s).items() if k in used} for s in tet_rig.STYLES},
            "place": {c: place(fr(worn, c), like(c)) for c in CLIPS}, "layers": pack_layers(full),
            "eq": {c: base64.b64encode((sets / rid / f"{c}.webp").read_bytes()).decode() for c in CLIPS},
            "base": {c: base64.b64encode((tet_rig.NORMAL / rid / f"{c}.webp").read_bytes()).decode() for c in check_sprites.ANIMS}
            | {"celebrate": b64(pack(big(fr(base, "celebrate")), big(fr(base, "idle"))))}}


def page(roles: dict, anim: dict, other: dict, size: dict) -> str:
    data = {"clips": list(CLIPS), "slots": list(tet_rig.SLOTS), "ms": {c: anim["clips"][c]["duration_ms"] for c in CLIPS}, "roles": roles, "choices": other, "size": size}
    text = HTML.read_text(encoding="utf-8").replace("/*DATA*/", json.dumps(data, ensure_ascii=False, separators=(",", ":")).replace("</", "<\\/"))
    if w := check_sprites.has_banned(text):
        raise ValueError(f"the page says '{w}'")
    return text


def contact(roles: dict, out: Path) -> None:
    """One row a role: each clip's key frame, original then equipped, at 64 px and four times bigger."""
    big, gap, head = 256, 10, 44
    w, h = 20 + len(CLIPS) * (2 * big + gap + 14), head + big + 64 + 22
    sheet = Image.new("RGB", (w, 40 + h * len(roles)), (30, 26, 38))
    d = ImageDraw.Draw(sheet)
    font = lambda n: _font(n)  # noqa: E731
    d.text((20, 8), "Tết equipment pilot, 12 characters, for review. Each pair: original, equipped. Below: the same at 64 px.", fill=(243, 236, 223), font=font(20))
    for r, (rid, v) in enumerate(roles.items()):
        y = 40 + r * h
        items = ", ".join(i["item"] for i in v["items"].values() if i["item"]) + (", on the lân" if v["mount"] else "")
        d.text((20, y + 4), f"{rid} {v['name']}: {v['suite']}, {v['style']}: {items}", fill=(227, 169, 47), font=font(19))
        for c, clip in enumerate(CLIPS):
            x = 20 + c * (2 * big + gap + 14)
            d.text((x, y + 26), f"{clip}, frame {KEY[clip] + 1}", fill=(194, 182, 204), font=font(14))
            for k, which in enumerate(("base", "eq")):
                im = Image.open(io.BytesIO(base64.b64decode(v[which][clip]))).convert("RGBA").crop((KEY[clip] * 128, 0, KEY[clip] * 128 + 128, 128))
                for size, px, py in ((big, x + k * (big + 4), y + head), (64, x + k * (big + 4), y + head + big + 4)):
                    tile = Image.new("RGBA", (size, size), (127, 148, 112, 255))
                    tile.alpha_composite(im.resize((size, size), Image.Resampling.NEAREST))
                    sheet.paste(tile.convert("RGB"), (px, py))
    sheet.save(out, optimize=True)


def _font(size: int):
    from PIL import ImageFont
    try:  # Pillow's own font has no Vietnamese letters
        return ImageFont.truetype("/System/Library/Fonts/Supplemental/Arial.ttf", size)
    except OSError:
        return ImageFont.load_default(size)


def choices(data: dict, work: Path) -> dict:
    """The variants' packed strips, drawn beside the pilot's version on the page."""
    out = {}
    for name, v in data["variants"].items():
        d = tet_batch.variant_dirs(work, name)[1] / v["of"]
        out[name] = {"of": v["of"], "label": v["label"], "eq": {c: base64.b64encode((d / f"{c}.webp").read_bytes()).decode() for c in CLIPS}}
    return out


def sizes(ids: list[str], sets: Path, work: Path) -> tuple[str, dict]:
    """theme_gates.py's cap counts every file of a theme folder, so a set here is the WebP and PNG strips, rig, anim and
    provenance; the projections add that tool's 15%."""
    rows, web, png, tot = [], [], [], []
    for rid in ids:
        four = sum((sets / rid / f"{a}.webp").stat().st_size for a in check_sprites.ANIMS)
        cel = (sets / rid / "celebrate.webp").stat().st_size
        base = sum((tet_rig.NORMAL / rid / f"{a}.webp").stat().st_size for a in check_sprites.ANIMS)
        copies = sum((work / rid / f"{a}.png").stat().st_size for a in check_sprites.ANIMS)
        whole = sum(f.stat().st_size for f in (sets / rid).iterdir()) + copies
        rows.append(f"| {rid} | {base:,} | {four:,} | {cel:,} | {copies:,} | {whole:,} |")
        web.append(four + cel), png.append(copies), tot.append(whole)
    p195 = lambda v: round(sum(v) / len(v) * 195 * 1.15)  # noqa: E731
    size = {"with": p195(tot), "without": p195([t - c for t, c in zip(tot, png)]), "webp": p195(web), "cap": CAP}
    return "\n".join(["| Role | Original, 4 WebP (B) | Equipped, 4 WebP (B) | celebrate (B) | PNG copies (B) | Whole set (B) |", "|---|---|---|---|---|---|", *rows, "",
                      "Projected to 195 roles with 15% spare: " + ", ".join(f"{k} {v:,} B ({v / CAP:.0%} of the cap)" for k, v in
                      (("with PNG", size["with"]), ("without PNG", size["without"]), ("WebP download alone", size["webp"])))]), size


def self_test() -> int:
    ok = True

    def expect(name, cond):
        nonlocal ok
        print(f"{'ok  ' if cond else 'FAIL'} {name}")
        ok &= bool(cond)
    rng = np.random.default_rng(1)
    m = rng.random((64, 64)) > .5
    m[5, 60:], m[6, :4] = True, True
    back = np.zeros(4096, bool)
    r = runs(m)
    for s, n in zip(r[0::2], r[1::2]):
        back[s:s + n] = True
    expect("runs give the mask back", np.array_equal(back.reshape(64, 64), m))
    expect("a run never crosses a row", all(s // 64 == (s + n - 1) // 64 for s, n in zip(r[0::2], r[1::2])))
    expect("the page template holds one data slot and no banned word", HTML.read_text(encoding="utf-8").count("/*DATA*/") == 1 and not check_sprites.has_banned(HTML.read_text(encoding="utf-8")))
    expect("the page loads nothing from outside", "http" not in HTML.read_text(encoding="utf-8"))
    f = [np.zeros((64, 64, 4), np.uint8) for _ in range(8)]
    for i, a in enumerate(f):
        a[10:60, 20:30 + i] = 255
    x, y = place(f, None)
    got = tet_batch.code_pack.pack_strips.pack([np.repeat(np.repeat(a, 2, 0), 2, 1) for a in f])[:, :128]
    want = np.zeros((128, 128, 4), np.uint8)
    want[20 + y:120 + y, 40 + x:60 + x] = 255
    expect("place is pack_strips' own offset", np.array_equal(got, want))
    print("self-test", "PASS" if ok else "FAIL")
    return 0 if ok else 1


def main(argv=None) -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--out", type=Path)
    ap.add_argument("--data", type=Path, default=tet_rig.DATA)
    ap.add_argument("--work", type=Path, default=tet_batch.WORK)
    ap.add_argument("--sets", type=Path, default=tet_batch.OUT)
    ap.add_argument("--self-test", action="store_true")
    a = ap.parse_args(argv)
    if a.self_test:
        return self_test()
    if not a.out:
        ap.print_usage(sys.stderr)
        return 2
    data = tet_rig.load(a.data)
    assign = tet_matrix.assign(data)
    roles = {rid: role(rid, data, assign, a.work, a.sets) for rid in sorted(data["roles"])}
    anim = json.loads((a.work / next(iter(roles)) / "rig" / f"{next(iter(roles))}.anim.json").read_text(encoding="utf-8"))
    a.out.mkdir(parents=True, exist_ok=True)
    table, size = sizes(list(roles), a.sets, a.work)
    (a.out / "tet-pilot.html").write_text(page(roles, anim, choices(data, a.work), size), encoding="utf-8")
    contact(roles, a.out / "contact-sheet.png")
    print(table)
    return 0


if __name__ == "__main__":
    sys.exit(main())
