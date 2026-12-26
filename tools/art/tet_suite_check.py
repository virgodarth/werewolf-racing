#!/usr/bin/env python3
"""Check the Tết suite's pictures (WI-20261224-01 AC-FE-14): what tet_suite/pack.py draws and packs.

Usage:
  tet_suite_check.py props|anim|ui|scenes|stands|all
  tet_suite_check.py --self-test

Fails: a file missing, extra in props/, ui/, stands/ or bg/screens/, not lossless WebP, or not its size in px; an empty cell
or strip; a scene that is not opaque; a byte limit passed (NFR-167); a record that is missing, stale (picture, or drawing
code changed since), of a stand-in or of another route (BR-67, FR-323); an opaque colour of props, passes, décor, stalls or
moving parts within CIEDE2000 10 of the signal yellow (NFR-169, R22: scenes and stands are outside that rule); câu đối text
that is not the approved one; the three passes missing from anim/parts.json; Christmas's folder over 7,100,000 B.
Not caught: letters drawn wrongly from the right text. Virgo reads them at the suite gate.
Exit 0 pass, 1 fail (one line per failure), 2 usage error.
"""
from __future__ import annotations

import hashlib
import json
import re
import shutil
import sys
import tempfile
from pathlib import Path

from PIL import Image

sys.path.insert(0, str(Path(__file__).parent))
import theme_gates as tg  # noqa: E402

REPO = Path(__file__).resolve().parents[2]
CODE = REPO / "tools/art/tet_suite"
ROUTE = "the designer's drawing code in the installed Chrome (tools/art/tet_suite)"
PHRASES = ("An khang thịnh vượng", "Vạn sự như ý")  # design spec, Virgo's words
NY, XMAS, NORMAL = "public/art/themes/newyear", "public/art/themes/christmas", "public/art/sprites"
# file: (width, height, columns, rows) in px; every cell holds a picture
SUITE = {
    "props": {f"{NY}/props/stalls.webp": (936, 132, 3, 1), f"{NY}/props/near.webp": (432, 54, 4, 1),
              f"{NY}/props/decor.webp": (648, 162, 4, 1), f"{NY}/props/drum.webp": (144, 102, 1, 1)},
    "anim": {f"{NY}/anim/dragon.webp": (3480, 75, 8, 1), f"{NY}/anim/sky-lantern.webp": (108, 54, 2, 1),
             f"{NY}/anim/kite.webp": (384, 90, 4, 1)},
    "ui": {f"{NY}/ui/setup.webp": (1920, 1080, 1, 1), f"{NY}/ui/screens.webp": (640, 450, 1, 3)},
    "scenes": {**{f"{NY}/bg/screens/{s}-{k}.webp": (w, h * n, 1, n) for s, n in (("street", 2), ("porch", 1), ("river", 1))
                  for k, w, h in (("wide", 800, 360), ("tall", 640, 1386))},
               f"{NY}/bg/screens/stalls.webp": (640, 1200, 1, 8), f"{NY}/bg/screens/parts.webp": (480, 60, 8, 1)},
    "stands": {f"{NY}/stands/lacquer.webp": (640, 810, 1, 3), f"{NY}/stands/banhchung.webp": (640, 810, 1, 3),
               f"{NY}/stands/dinh.webp": (1920, 2430, 1, 3), f"{XMAS}/stands/porch.webp": (640, 810, 1, 3),
               f"{NORMAL}/stands/plain.webp": (640, 810, 1, 3)},
}
FILE_MAX = {"dragon": 110_000, "parts": 60_000}
GROUP_FILE_MAX = {"scenes": 120_000, "stands": 30_000}
GROUP_MAX = {"props": 215_000, "anim": 150_000, "ui": 80_000, "scenes": 400_000}
XMAS_MAX = 7_100_000
PASSES = {"dragon": "dragon.webp", "skyLanterns": "sky-lantern.webp", "kites": "kite.webp"}


def sha(p: Path) -> str:
    return hashlib.sha256(p.read_bytes()).hexdigest()


def code_sha(code: Path = CODE) -> str:
    return hashlib.sha256(b"".join((code / f"{n}.js").read_bytes() for n in ("art", "stands", "scenes", "assets"))).hexdigest()


def is_scene(f: str) -> bool:
    return f.endswith(("-wide.webp", "-tall.webp"))


def check(group: str, root: Path = REPO, code: Path = CODE) -> list[str]:
    errs, total, files = [], 0, SUITE[group]
    for d in sorted({str(Path(f).parent) for f in files} - {f"{NY}/anim"}):  # anim/ also holds the market's sheets
        errs += [f"{d}/{p.name} is not a file of the suite" for p in sorted((root / d).glob("*"))
                 if f"{d}/{p.name}" not in files and p.name != "provenance.json"]
    signal = tg.lab(tg.SIGNAL)
    for f, (w, h, cols, rows) in files.items():
        p = root / f
        if not p.is_file():
            errs.append(f"{f} missing")
            continue
        size = p.stat().st_size
        total += size
        cap = FILE_MAX.get(p.stem, GROUP_FILE_MAX.get(group))
        if cap and size > cap:
            errs.append(f"{f} is {size} B, over {cap}")
        if b"VP8L" not in p.read_bytes()[:64]:
            errs.append(f"{f} is not lossless WebP")
        im = Image.open(p).convert("RGBA")
        if im.size != (w, h):
            errs.append(f"{f} is {im.width} x {im.height} px, not {w} x {h}")
            continue
        cw, ch = w // cols, h // rows
        for i in range(cols * rows):
            x, y = i % cols * cw, i // cols * ch
            if im.crop((x, y, x + cw, y + ch)).getchannel("A").getbbox() is None:
                errs.append(f"{f} cell {i} is empty")
        if is_scene(f):  # the street's two pictures cover the screen together
            whole = im.crop((0, 0, w, ch))
            for r in range(1, rows):
                whole.alpha_composite(im.crop((0, r * ch, w, r * ch + ch)))
            if whole.getchannel("A").getextrema()[0] < 255:
                errs.append(f"{f} is not opaque")
        elif group != "stands":
            near = sorted({c[:3] for _, c in im.getcolors(1 << 24) if c[3] == 255 and tg.de2000(tg.lab(c[:3]), signal) < 10})
            errs += [f"{f} colour #{r:02x}{g:02x}{b:02x} within CIEDE2000 10 of #FFD23F" for r, g, b in near]
        try:
            rec = {e["file"]: e for e in json.loads((p.parent / "provenance.json").read_text(encoding="utf-8"))["files"]}.get(p.name)
        except (OSError, ValueError, KeyError, TypeError) as e:
            errs.append(f"{p.parent.name}/provenance.json unreadable: {e}")
            continue
        if rec is None:
            errs.append(f"{f} has no provenance entry")
            continue
        errs += [f"{f} provenance lacks {k}" for k in ("artboard", "export_sha256", "date", "plate") if not rec.get(k)]
        if rec.get("route") != ROUTE:
            errs.append(f"{f} provenance route is {rec.get('route')!r}: a stand-in, or not drawn by the suite's code")
        if rec.get("file_sha256") != sha(p):
            errs.append(f"{f} file_sha256 differs")
        if rec.get("code_sha256") != code_sha(code):
            errs.append(f"{f} was drawn by other code than tet_suite/ holds: run pack.py {group}")
    if total > GROUP_MAX.get(group, 1 << 40):
        errs.append(f"{group} {total} B together, over {GROUP_MAX[group]}")
    text = re.search(r"const DOI=\[(.*?)\];", (code / "art.js").read_text(encoding="utf-8"))
    if not text or tuple(re.findall(r"'([^']*)'", text[1])) != PHRASES:
        errs.append(f"the câu đối in art.js are not {PHRASES}")
    if group == "anim":
        try:
            parts = json.loads((root / NY / "anim/parts.json").read_text(encoding="utf-8"))
        except (OSError, ValueError) as e:
            parts = {}
            errs.append(f"anim/parts.json unreadable: {e}")
        errs += [f"anim/parts.json {k} is {parts.get(k)}, not {[v]}" for k, v in PASSES.items() if parts.get(k) != [v]]
    if group == "stands" and (n := sum(f.stat().st_size for f in (root / XMAS).rglob("*") if f.is_file())) > XMAS_MAX:
        errs.append(f"{XMAS} is {n} B, over {XMAS_MAX}")
    print(f"{group}: {len(files)} files, {total} B")
    return errs


def self_test() -> int:
    import contextlib
    import io
    ok = True
    with tempfile.TemporaryDirectory() as td:
        root = Path(td)
        folders = {}
        for g in SUITE:
            for f, (w, h, cols, rows) in SUITE[g].items():
                p = root / f
                p.parent.mkdir(parents=True, exist_ok=True)
                Image.new("RGBA", (w, h), (60, 140, 70, 255)).save(p, lossless=True)
                folders.setdefault(p.parent, []).append(p)

        def record(d: Path, **over):
            (d / "provenance.json").write_text(json.dumps({"files": [
                {"file": p.name, "route": ROUTE, "artboard": "a", "export_sha256": "e", "date": "d", "plate": "p",
                 "file_sha256": sha(p), "code_sha256": code_sha(), **over} for p in folders[d] if p.is_file()]}))

        for d in folders:
            record(d)
        parts = root / NY / "anim/parts.json"
        parts.write_text(json.dumps({k: [v] for k, v in PASSES.items()}))

        def errs(g, code=CODE):
            with contextlib.redirect_stdout(io.StringIO()):
                return check(g, root, code)

        def expect(name, cond):
            nonlocal ok
            print(f"{'ok  ' if cond else 'FAIL'} {name}")
            ok &= bool(cond)

        for g in SUITE:
            expect(f"good {g} pass {errs(g)[:2]}", errs(g) == [])

        def case(name, g, f, needle, im=None, act=None, **over):
            p = root / f
            keep = p.read_bytes()
            if im is not None:
                im.save(p, "WEBP", lossless=True)
            if act:
                act(p)
            record(p.parent, **over)
            e = errs(g)
            expect(f"{name}: {[x for x in e if needle in x][:1]}", any(needle in x for x in e))
            p.write_bytes(keep)
            record(p.parent)

        near, drum = f"{NY}/props/near.webp", f"{NY}/props/drum.webp"
        case("a missing file", "props", near, "missing", act=lambda p: p.unlink())
        case("a wrong size", "props", near, "not 432 x 54", Image.new("RGBA", (433, 54), (1, 2, 3, 255)))
        gap = Image.new("RGBA", (432, 54), (60, 140, 70, 255))
        gap.paste((0, 0, 0, 0), (108, 0, 216, 54))
        case("an empty cell", "props", near, "cell 1 is empty", gap)
        case("the old cake yellow", "props", drum, "#e9b84e", Image.new("RGBA", (144, 102), (0xE9, 0xB8, 0x4E, 255)))
        case("a lossy file", "props", drum, "not lossless", act=lambda p: Image.new("RGB", (144, 102)).save(p, "WEBP", quality=80))
        noise = Image.effect_noise((640, 810), 90).convert("RGBA")
        case("a stand over 30,000 B", "stands", f"{NY}/stands/lacquer.webp", "over 30000", noise)
        case("a see-through scene", "scenes", f"{NY}/bg/screens/river-wide.webp", "not opaque", Image.new("RGBA", (800, 360), (9, 9, 9, 90)))
        case("a stand-in", "props", drum, "a stand-in", route="stand-in")
        case("a stale file record", "props", drum, "file_sha256 differs", file_sha256="0")
        case("other drawing code", "props", drum, "other code", code_sha256="0")
        case("a record without a date", "props", drum, "lacks date", date="")
        extra = root / NY / "props/extra.webp"
        extra.write_bytes(b"x")
        expect("an extra file", any("not a file of the suite" in e for e in errs("props")))
        extra.unlink()
        parts.write_text("{}")
        expect("a pass missing from parts.json", any("parts.json dragon" in e for e in errs("anim")))
        code = root / "code"
        shutil.copytree(CODE, code)
        art = (code / "art.js").read_text(encoding="utf-8")
        (code / "art.js").write_text(art.replace("thịnh", "thinh"), encoding="utf-8")
        expect("a câu đối letter without its mark", any("câu đối" in e for e in errs("props", code)))
        (root / XMAS / "big").write_bytes(b"x" * XMAS_MAX)
        expect("Christmas's folder over its limit", any("over 7100000" in e for e in errs("stands")))
    print("self-test", "PASS" if ok else "FAIL")
    return 0 if ok else 1


def main(argv: list[str]) -> int:
    if argv == ["--self-test"]:
        return self_test()
    if len(argv) != 1 or argv[0] not in (*SUITE, "all"):
        print(__doc__.split("\n\n")[1], file=sys.stderr)
        return 2
    errs = [e for g in (SUITE if argv[0] == "all" else argv) for e in check(g)]
    for e in errs:
        print(e)
    print("PASS" if not errs else f"FAIL {len(errs)}")
    return 1 if errs else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
