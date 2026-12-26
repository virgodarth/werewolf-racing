#!/usr/bin/env python3
"""The Tết outfits' review page, board pictures and size table (WI-20261225-01).

Usage:
  tet_page.py --out DIR [--data art/themes/tet/outfits.json] [--work art/work/tet] [--sets art/work/tet-sets]
  tet_page.py --board N --out DIR       one picture of a board: grouped by cut, one large example, odd cases marked
  tet_page.py --self-test

Writes DIR/tet-outfits.html: one offline file with all 195 characters, original beside outfit. It holds the packed strips and
every shape's own pixels per frame, so the slot and style switches redraw the real rig. A character with no entry in the data,
or with no built set, is shown beside its New Year kit. Run tet_batch.py and tet_gates.py first. The self-test opens a page in
a headless browser (Playwright, from this repository's or the main checkout's node_modules).
"""
from __future__ import annotations

import argparse
import base64
import io
import json
import multiprocessing
import subprocess
import sys
import tempfile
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
KITS = tet_rig.REPO / "public/art/themes/newyear"
NAMES = {"nhat-binh": "Áo Nhật Bình", "ao-tac": "Áo Tấc", "wide-leg": "Wide-leg áo dài", "pleats": "Pleated áo dài", "tu-than": "Áo tứ thân", "ao-the": "Áo the",
         "lion-mail": "Lion plate", "lion-scout": "Lion scout", "turban": "Khăn xếp", "man": "Mấn", "pin": "Peach hairpin", "hat": "Nón quai thao",
         "hood": "Lân crest", "shades": "Round glasses", "jade": "Jade pendant", "fur": "Faux-fur trim", "guard": "Lân pauldrons", "scarlet": "Red collar",
         "silk": "Flying silk", "fan": "Pleated fan", "court": "Wave brocade", "folk": "Four-panel ties", "split": "Short split tails", "knot": "Endless knot",
         "beads": "Agarwood beads", "chung": "Bánh chưng", "mai": "Hoa mai", "hd-daobranch": "Hoa đào", "hd-banhtet": "Bánh tét", "lixi": "Lì xì", "goat": "Fire Goat",
         "buffalo": "Water buffalo", "cat": "Cat", "toad": "Money toad", "carp": "Golden carp", "rat": "Rat", "tiger": "Tiger", "dragon": "Dragon", "snake": "Snake", "horse": "Horse", "monkey": "Monkey",
         "rooster": "Rooster", "dog": "Dog", "pig": "Pig", "prosperity": "Prosperity pig", "saola": "Saola"}  # the handoff's names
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


def strips(d: Path, clips) -> dict:
    return {c: base64.b64encode((d / f"{c}.webp").read_bytes()).decode() for c in clips}


def built(rid: str, data: dict, work: Path, sets: Path) -> bool:
    return rid in data["roles"] and all((sets / rid / f"{c}.webp").is_file() for c in CLIPS) and (work / rid / "rise.txt").is_file()


def kit(rid: str, data: dict) -> dict:
    """A character with no outfit to show: its approved New Year kit."""
    n, m = tet_matrix.roster()[rid], tet_matrix.judged(rid, data)
    return {"name": tet_matrix._name(n), "name_vi": n["name_vi"], "faction": n["faction"], "suite": "", "style": "", "kit": 1,
            "items": {s: {"state": m[s]["status"], "item": None, "why": m[s]["why"]} for s in tet_rig.SLOTS},
            "eq": strips(KITS / rid, CLIPS), "base": strips(tet_rig.NORMAL / rid, check_sprites.ANIMS)}  # no Normal celebrate: idle stands in


def any_role(job: tuple) -> tuple[str, dict]:
    rid, data, assign, work, sets = job
    return rid, role(rid, data, assign, work, sets) if built(rid, data, work, sets) else kit(rid, data)


def all_roles(ids: list[str], data: dict, work: Path, sets: Path, workers: int = 4) -> dict:
    assign = tet_matrix.assign(data)
    with multiprocessing.Pool(min(workers, len(ids))) as pool:
        return dict(pool.imap(any_role, [(r, data, assign, work, sets) for r in ids]))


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
    items = {k: v | {"item": v["item"] and item_name(v["item"], a["style"])} for k, v in a["slots"].items()}
    return {"name": a["name"], "name_vi": tet_matrix.roster()[rid]["name_vi"], "faction": a["faction"], "suite": a["suite"], "style": a["style"],
            "why": a["why"], "mount": a["mount"], "items": items, "outline": worn.options.outline, "slots": slots,
            "rise": float((work / rid / "rise.txt").read_text()), "colours": {s: {k: v for k, v in fit.colours(s).items() if k in used} for s in tet_rig.STYLES},
            "place": {c: place(fr(worn, c), like(c)) for c in CLIPS}, "layers": pack_layers(full),
            "eq": strips(sets / rid, CLIPS), "base": strips(tet_rig.NORMAL / rid, check_sprites.ANIMS) | {"celebrate": b64(pack(big(fr(base, "celebrate")), big(fr(base, "idle"))))}}


def page(roles: dict) -> str:
    ms = {c: v["duration_ms"] for c, v in json.loads((KITS / "V001/V001.anim.json").read_text(encoding="utf-8"))["clips"].items()}
    data = {"clips": list(CLIPS), "slots": list(tet_rig.SLOTS), "ms": ms, "roles": roles}
    text = HTML.read_text(encoding="utf-8").replace("/*DATA*/", json.dumps(data, ensure_ascii=False, separators=(",", ":")).replace("</", "<\\/"))
    if w := check_sprites.has_banned(text):
        raise ValueError(f"the page says '{w}'")
    return text


GRASS = (127, 148, 112, 255)


def item_name(item: str, style: str) -> str:
    # the jade and blossom styles draw that collar in their own colour
    return {"jade": "Teal collar", "blossom": "Rose collar"}.get(style, NAMES[item]) if item == "scarlet" else NAMES[item]


def _wrap(d, text: str, width: int, size: int, lines: int = 3) -> tuple[list[str], int]:
    """The text broken at spaces into at most `lines` lines no wider than `width`, smaller only when it has to be."""
    while True:
        rows = [""]
        for word in text.split():
            longer = f"{rows[-1]} {word}".strip()
            if d.textlength(longer, font=_font(size)) <= width:
                rows[-1] = longer
            else:
                rows.append(word)
        if size <= 9 or len(rows) <= lines and all(d.textlength(r, font=_font(size)) <= width for r in rows):
            return rows, size
        size -= 1


def board(n: int, data: dict, sets: Path, out: Path) -> Path:
    """Characters of one board grouped by cut. The first of a group is large, original beside outfit; the rest follow at cell
    size. A gold bar and a line of text mark an odd case: a relaxed limit or the entry's own `odd` note."""
    ids = (tet_matrix.BOARDS / f"{n}.txt").read_text(encoding="utf-8").strip().split(",")
    names, groups = tet_matrix.roster(), {}
    for rid in ids:
        spec = data["roles"].get(rid)
        done = spec and all((sets / rid / f"{c}.webp").is_file() for c in CLIPS)
        key = (NAMES[spec["outfit"]["item"]] + (", riding" if spec.get("mount") else "")) if done else "No outfit yet: these keep their New Year kit"
        groups.setdefault(key, []).append(rid)
    cell = lambda p, f, size: Image.open(p).convert("RGBA").crop((f * 128, 0, f * 128 + 128, 128)).resize((size, size), Image.Resampling.NEAREST)  # noqa: E731
    W, blocks = 2560, []

    def draw(rid: str, size: int, shots) -> Image.Image:
        spec, folder = data["roles"].get(rid), sets / rid if (sets / rid / "idle.webp").is_file() and rid in data["roles"] else KITS / rid
        w = len(shots) * (size + 4) - 4
        im = Image.new("RGB", (w, size + 92), (42, 36, 52))
        d = ImageDraw.Draw(im)
        for k, (which, clip, f) in enumerate(shots):
            tile = Image.new("RGBA", (size, size), GRASS)
            tile.alpha_composite(cell((tet_rig.NORMAL / rid if which == "base" else folder) / f"{clip}.webp", f, size))
            im.paste(tile.convert("RGB"), (k * (size + 4), 0))
        d.text((4, size + 3), f"{rid} {tet_matrix._name(names[rid])}", fill=(243, 236, 223), font=_font(17))
        if spec:
            items = [item_name(i["item"], spec["style"]) for i in spec["slots"].values()]
            line = f"{spec['style'].capitalize()}: " + ", ".join(items)
            _fit(d, (4, size + 24), line, w - 8, (194, 182, 204), 14)
            if odd := "; ".join([("Headwear covers more of the head than usual: " if k == "head shapes" else "") + v[1] for k, v in spec.get("may_hide", {}).items()] + ([spec["odd"]] if spec.get("odd") else [])):
                lines, pt = _wrap(d, odd, w - 14, 14)
                d.rectangle((0, size + 43, 4, size + 42 + 16 * len(lines)), fill=(227, 169, 47))
                for k, text in enumerate(lines):
                    d.text((9, size + 43 + 16 * k), text, fill=(227, 169, 47), font=_font(pt))
        return im
    big = (("base", "idle", 0), ("eq", "idle", 0), ("base", "run", 3), ("eq", "run", 3), ("eq", "victory", 2), ("eq", "defeat", 7), ("eq", "celebrate", 3))
    small = (("base", "idle", 0), ("eq", "idle", 0), ("eq", "run", 3), ("eq", "victory", 2))
    for key, members in groups.items():
        blocks.append((key, len(members), draw(members[0], 192, big), [draw(m, 128, small) for m in members[1:]]))
    lw, lh, sw, sh = blocks[0][2].width + 24, blocks[0][2].height + 14, len(small) * 132 + 20, 234
    beside, per = (W - 20 - lw) // sw, (W - 20) // sw  # small cards right of the large one, then full rows below
    rows = lambda rest: -(-max(0, len(rest) - beside) // per)  # noqa: E731
    sheet = Image.new("RGB", (W, 60 + sum(44 + lh + rows(rest) * sh for *_, rest in blocks)), (30, 26, 38))
    d, y = ImageDraw.Draw(sheet), 60
    d.text((20, 14), f"Tết outfits, board {n}: {len(ids)} characters. Large: original and outfit, standing and running, then victory, defeat and celebrate. "
           "Small: original, then outfit. Gold: a special case.", fill=(243, 236, 223), font=_font(20))
    for key, count, large, rest in blocks:
        d.text((20, y + 8), f"{key} ({count})", fill=(227, 169, 47), font=_font(24))
        y += 44
        sheet.paste(large, (20, y))
        for i, im in enumerate(rest[:beside]):
            sheet.paste(im, (20 + lw + i * sw, y))
        y += lh
        for i, im in enumerate(rest[beside:]):
            sheet.paste(im, (20 + i % per * sw, y + i // per * sh))
        y += rows(rest) * sh
    out.mkdir(parents=True, exist_ok=True)
    f = out / f"board-{n}.png"
    sheet.save(f, optimize=True)
    return f


def _fit(d, xy, text: str, width: int, fill, size: int) -> None:
    while size > 9 and d.textlength(text, font=_font(size)) > width:
        size -= 1
    d.text(xy, text, fill=fill, font=_font(size))


def _font(size: int):
    from PIL import ImageFont
    try:  # Pillow's own font has no Vietnamese letters
        return ImageFont.truetype("/System/Library/Fonts/Supplemental/Arial.ttf", size)
    except OSError:
        return ImageFont.load_default(size)


def sizes(ids: list[str], sets: Path) -> str:
    """theme_gates.py's cap counts every file of a theme folder, so a set here is the WebP strips, rig, anim and
    provenance (no PNG, Virgo 2026-12-25); the projections add that tool's 15%."""
    rows, web, tot = [], [], []
    for rid in ids:
        four = sum((sets / rid / f"{a}.webp").stat().st_size for a in check_sprites.ANIMS)
        cel = (sets / rid / "celebrate.webp").stat().st_size
        base = sum((tet_rig.NORMAL / rid / f"{a}.webp").stat().st_size for a in check_sprites.ANIMS)
        whole = sum(f.stat().st_size for f in (sets / rid).iterdir())
        rows.append(f"| {rid} | {base:,} | {four:,} | {cel:,} | {whole:,} |")
        web.append(four + cel), tot.append(whole)
    p195 = lambda v: round(sum(v) / len(v) * 195 * 1.15)  # noqa: E731
    return "\n".join(["| Role | Original, 4 WebP (B) | Equipped, 4 WebP (B) | celebrate (B) | Whole set (B) |", "|---|---|---|---|---|", *rows, "",
                      "Projected to 195 roles with 15% spare: " + ", ".join(f"{k} {v:,} B ({v / CAP:.0%} of the cap)" for k, v in
                      (("the outfit folders", p195(tot)), ("the WebP alone", p195(web))))])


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
    d = ImageDraw.Draw(Image.new("RGB", (8, 8)))
    note = "Headwear covers more of the head than usual: plain grey hair; its colour still frames the face"
    rows, pt = _wrap(d, note, 510, 14)
    expect("a long gold note is wrapped, whole and inside its card", " ".join(rows) == note and 1 < len(rows) <= 3 and all(d.textlength(r, font=_font(pt)) <= 510 for r in rows))
    expect("the collar is named by its colour", [item_name("scarlet", s) for s in ("classic", "blossom", "jade")] == ["Red collar", "Rose collar", "Teal collar"])
    expect("the page loads nothing from outside", "http" not in HTML.read_text(encoding="utf-8"))
    f = [np.zeros((64, 64, 4), np.uint8) for _ in range(8)]
    for i, a in enumerate(f):
        a[10:60, 20:30 + i] = 255
    x, y = place(f, None)
    got = tet_batch.code_pack.pack_strips.pack([np.repeat(np.repeat(a, 2, 0), 2, 1) for a in f])[:, :128]
    want = np.zeros((128, 128, 4), np.uint8)
    want[20 + y:120 + y, 40 + x:60 + x] = 255
    expect("place is pack_strips' own offset", np.array_equal(got, want))
    # a page of 195: V050 with its outfit, V029 with an entry but no set, the rest without an entry
    data = tet_rig.load()
    data["roles"] = {r: data["roles"][r] for r in ("V050", "V029")}
    with tempfile.TemporaryDirectory() as td:
        t = Path(td)
        tet_batch.quiet(tet_batch.build, "V050", data, t / "work", t / "sets")
        roles = all_roles(sorted(tet_matrix.roster()), data, t / "work", t / "sets")
        expect("195 characters, one outfit; no entry and no built set both show the kit", len(roles) == 195
               and [r for r, v in roles.items() if not v.get("kit")] == ["V050"])
        (t / "p.html").write_text(page(roles), encoding="utf-8")
        im = Image.open(board(1, data, t / "sets", t))
        expect(f"a board picture is drawn with outfits and kits {im.size}", im.size[0] == 2560)
        common = Path(subprocess.run(["git", "rev-parse", "--path-format=absolute", "--git-common-dir"], cwd=tet_rig.REPO, capture_output=True, text=True).stdout.strip()).parent
        home = next((d for d in (tet_rig.REPO, common) if (d / "node_modules/@playwright/test").is_dir()), None)
        expect("Playwright is installed (pnpm install)", home)
        if home:
            run = subprocess.run(["node", str(HTML.with_suffix(".check.mjs")), str(home), str(t / "p.html"), "V050"], capture_output=True, text=True)
            print(run.stdout + run.stderr[-600:], end="")
            expect("the page works in a browser", run.returncode == 0)
    print("self-test", "PASS" if ok else "FAIL")
    return 0 if ok else 1


def main(argv=None) -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--out", type=Path)
    ap.add_argument("--data", type=Path, default=tet_rig.DATA)
    ap.add_argument("--work", type=Path, default=tet_batch.WORK)
    ap.add_argument("--sets", type=Path, default=tet_batch.OUT)
    ap.add_argument("--board", type=int)
    ap.add_argument("--self-test", action="store_true")
    a = ap.parse_args(argv)
    if a.self_test:
        return self_test()
    if not a.out:
        ap.print_usage(sys.stderr)
        return 2
    data = tet_rig.load(a.data)
    if a.board:
        print(board(a.board, data, a.sets, a.out))
        return 0
    roles = all_roles(sorted(tet_matrix.roster()), data, a.work, a.sets)
    a.out.mkdir(parents=True, exist_ok=True)
    (a.out / "tet-outfits.html").write_text(page(roles), encoding="utf-8")
    done = [r for r, v in roles.items() if not v.get("kit")]
    print(f"{len(done)} outfits, {len(roles) - len(done)} kits")
    if done:
        print(sizes(done, a.sets))
    return 0


if __name__ == "__main__":
    sys.exit(main())
