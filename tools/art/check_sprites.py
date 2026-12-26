#!/usr/bin/env python3
"""Check WI-20261204-04 sprite sets against SB-WI-20261204-04-v2 AC-FE-02.

Usage:
  check_sprites.py <root>... [--batch k | --ids A,B] [--report FILE] [--totals]
                   [--gates] [--public-guard]
  check_sprites.py --concepts-only (--batch k | --ids A,B) [<root>...]
  check_sprites.py --portraits <root>
  check_sprites.py --self-test

A root holds one folder per role id (V001 ... N195). Failures print
"<role_id> <clause> <detail>" and exit 1; warnings print "WARN ..." and never
fail; usage errors exit 2. Clause letters follow AC-FE-02 (a) to (l).
"""
from __future__ import annotations

import argparse
import hashlib
import io
import json
import sys
from pathlib import Path

import numpy as np
from PIL import Image

REPO = Path(__file__).resolve().parents[2]
ROSTER = REPO / "docs/discovery/werewolf-chase/role-roster-195.json"
FALLBACK_ID = "PLACEHOLDER"  # FR-31 set, outside public/art/sprites (A-109)
EXAMPLE = REPO / "docs/discovery/werewolf-chase/design/reference/run-cycle-reference.png"
HANDOFF = REPO / "docs/discovery/werewolf-chase/handoff.md"
CONCEPTS = REPO / "art/concepts/visual-concepts.json"
BATCHES = REPO / "art/batches/batches.json"

ANIMS = ("idle", "run", "victory", "defeat")
CELL, FRAMES = 128, 8
CODE_DISCLOSURE = "code-drawn, no image model"
CELEBRATE_MAX = 4_000  # WI-20261223-02 A-802, NFR-104: the fifth clip, outside the four strips' bytes
BANNED = ("ultimate deluxe", "official", "chính thức")
ROLE_WARN_BYTES = 64_000            # A-88 per-role warning, Virgo 2026-12-08 at the pilot gate
TOTAL_LIMIT_BYTES = 124_800_000     # A-88 hard limit for 195 roles
ROLES_TOTAL = 195
CENTROID_TOL = 16                   # (e) Virgo 2026-12-08 at the pilot gate (A-97)
HEIGHT_TOL = 0.10                   # (f) provisional, A-97
IOU_MAX = 0.95                      # (g) provisional, A-97
WARN_DIST, PUBLIC_FAIL_DIST = 10, 4  # (k) provisional, A-97
PROMPT_SUFFIXES = (".txt", ".json", ".md", ".svg")  # .svg: the rig is a spec file (clause j)


# ---------- shared helpers ----------

def roster_ids() -> list[str]:
    return [r["id"] for r in json.loads(ROSTER.read_text(encoding="utf-8"))["roles"]]


def sha256(p: Path) -> str:
    return hashlib.sha256(p.read_bytes()).hexdigest()


def webp_lossless(p: Path) -> bool:
    """True when every image chunk of the RIFF WebP is VP8L (Pillow does not report lossy vs lossless)."""
    data = p.read_bytes()
    if data[:4] != b"RIFF" or data[8:12] != b"WEBP":
        return False
    kinds, i = set(), 12
    while i + 8 <= len(data):
        kind, size = data[i:i + 4], int.from_bytes(data[i + 4:i + 8], "little")
        kinds.add(kind)
        i += 8 + size + (size & 1)
    return b"VP8L" in kinds and b"VP8 " not in kinds


def load_rgba(p: Path) -> np.ndarray:
    with Image.open(p) as im:
        return np.array(im.convert("RGBA"))


def cells(strip: np.ndarray) -> list[np.ndarray]:
    return [strip[:, i * CELL:(i + 1) * CELL] for i in range(strip.shape[1] // CELL)]


def has_banned(text: str) -> str | None:
    low = text.lower()
    return next((w for w in BANNED if w in low), None)


def dhash(rgba: np.ndarray) -> int | None:
    """(k) recipe: bbox of alpha>0, over #808080, grey L, BOX to 9x8, 64-bit dHash."""
    a = rgba[..., 3]
    ys, xs = np.nonzero(a > 0)
    if ys.size == 0:
        return None
    crop = rgba[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
    im = Image.fromarray(crop, "RGBA")
    bg = Image.new("RGBA", im.size, (128, 128, 128, 255))
    grey = Image.alpha_composite(bg, im).convert("L").resize((9, 8), Image.Resampling.BOX)
    g = np.array(grey, dtype=np.int16)
    bits = (g[:, :8] > g[:, 1:]).flatten()
    return int("".join("1" if b else "0" for b in bits), 2)


def hamming(a: int, b: int) -> int:
    return bin(a ^ b).count("1")


_EXAMPLE_CACHE: list[tuple[str, int]] | None = None


# Example sheet rows (half, y0, y1), measured 2026-12-08: alpha >= 16 row scan per half, touching
# rows split at the thinnest line of their middle third. Pinned to the sheet's sha256 (A-101).
EXAMPLE_SHA256 = "fd48c883c1e55b4fd19958d31e41a379b8ad36b6d3c51db3d255bc61851a72fd"
EXAMPLE_ROWS = [(0, 9, 139), (0, 154, 285), (0, 299, 431), (0, 437, 563), (0, 577, 709), (0, 716, 820),
                (0, 825, 926), (0, 926, 1023), (1, 10, 139), (1, 154, 289), (1, 297, 425), (1, 432, 564),
                (1, 576, 703), (1, 703, 822), (1, 828, 922), (1, 922, 1024)]


def example_frames(sheet: np.ndarray | None = None) -> list[tuple[str, np.ndarray]]:
    """112 example frames, in memory only: 16 measured rows x 7 frames. Exit 2 if the sheet changed."""
    if sheet is None:
        if sha256(EXAMPLE) != EXAMPLE_SHA256:
            print("error: example sheet sha256 differs from the pinned value", file=sys.stderr)
            raise SystemExit(2)
        sheet = load_rgba(EXAMPLE)
    out = []
    for half, y0, y1 in EXAMPLE_ROWS:
        side = ("left", "right")[half]
        box = sheet[y0:y1, half * 768:(half + 1) * 768]
        cols = (box[..., 3] >= 16).any(0).astype(np.int8)
        edges = np.diff(np.concatenate([[0], cols, [0]]))
        starts, ends = np.nonzero(edges == 1)[0], np.nonzero(edges == -1)[0]
        name = f"{side}-y{y0}"
        if len(starts) == 7:
            spans = list(zip(starts, ends))
        else:
            x0, x1 = (starts[0], ends[-1]) if len(starts) else (0, 768)
            cuts = np.linspace(x0, x1, 8).round().astype(int)
            spans = list(zip(cuts[:-1], cuts[1:]))
            name += f" (sliced: {len(starts)} runs)"
        out += [(name, box[:, s:e]) for s, e in spans]
    if len(out) != 112:
        print(f"error: expected 112 example frames, got {len(out)}", file=sys.stderr)
        raise SystemExit(2)
    return out


def example_hashes() -> list[tuple[str, int]]:
    global _EXAMPLE_CACHE
    if _EXAMPLE_CACHE is None:
        _EXAMPLE_CACHE = [(n, h) for n, f in example_frames() if (h := dhash(f)) is not None]
        if len(_EXAMPLE_CACHE) != 112:
            print(f"error: expected 112 example frames, got {len(_EXAMPLE_CACHE)}", file=sys.stderr)
            raise SystemExit(2)
    return _EXAMPLE_CACHE


def nearest_example(h: int) -> tuple[int, str]:
    return min((hamming(h, eh), n) for n, eh in example_hashes())


# ---------- one role folder ----------

class Result:
    def __init__(self, rid: str):
        self.rid = rid
        self.fails: list[tuple[str, str]] = []
        self.warns: list[tuple[str, str]] = []
        self.webp_bytes = 0
        self.run_bytes = 0

    def fail(self, clause: str, detail: str):
        self.fails.append((clause, detail))

    def warn(self, clause: str, detail: str):
        self.warns.append((clause, detail))

    def clause_ok(self, c: str) -> bool:
        return not any(f[0] == c for f in self.fails)


def check_strip(res: Result, anim: str, strip: np.ndarray):
    h, w = strip.shape[:2]
    if (w, h) != (CELL * FRAMES, CELL):
        res.fail("b", f"{anim} is {w}x{h}, want {CELL * FRAMES}x{CELL}")
        return
    a = strip[..., 3]
    if (a[120:] > 0).any() or (a[:8] > 0).any():
        res.fail("c", f"{anim} has pixels on rows 0-7 or 120-127")
    if not (a[119] >= 128).any():
        res.fail("c", f"{anim} has no cell with alpha>=128 on row 119")
    if ((a >= 1) & (a <= 3)).any() or ((a >= 249) & (a <= 254)).any():
        res.fail("d", f"{anim} has alpha in 1-3 or 249-254")
    if (strip[..., :3][a == 0] != 0).any():
        res.fail("d", f"{anim} has colour under alpha 0")
    cs = cells(strip)
    heights = []
    for i, c in enumerate(cs):
        ca = c[..., 3].astype(np.float64)
        if ca.sum() == 0:
            res.fail("e", f"{anim} cell {i} is empty")
            heights.append(0)
            continue
        cx = (ca.sum(0) * np.arange(CELL)).sum() / ca.sum()
        if abs(cx - 64) > CENTROID_TOL:
            res.fail("e", f"{anim} cell {i} centroid x={cx:.1f}, want 64±{CENTROID_TOL}")
        rows = np.nonzero((c[..., 3] >= 128).any(1))[0]
        heights.append(int(rows[-1] - rows[0] + 1) if rows.size else 0)
    if anim in ("run", "idle"):
        med = float(np.median(heights))
        for i, hh in enumerate(heights):
            if med and abs(hh - med) > HEIGHT_TOL * med:
                res.fail("f", f"{anim} cell {i} height {hh}, median {med:.0f} (±{HEIGHT_TOL:.0%})")
    for i in range(len(cs)):
        for j in range(i + 1, len(cs)):
            if np.array_equal(cs[i], cs[j]):
                res.fail("g", f"{anim} cells {i} and {j} are identical")
    if anim == "run":
        for i in range(4):
            m1, m2 = cs[i][..., 3] >= 128, cs[i + 4][..., 3] >= 128
            union = (m1 | m2).sum()
            iou = (m1 & m2).sum() / union if union else 1.0
            if iou >= IOU_MAX:
                res.fail("g", f"run cells {i} and {i + 4} alpha IoU {iou:.3f} >= {IOU_MAX}")
    for i, c in enumerate(cs):
        hsh = dhash(c)
        if hsh is None:
            continue
        d, band = nearest_example(hsh)
        if d <= WARN_DIST:
            res.warn("k", f"{anim} cell {i} is {d} bits from example {band}")


def check_role(folder: Path, concepts: dict, warn_bytes: int = ROLE_WARN_BYTES, clause_j: bool = True) -> Result:
    res = Result(folder.name)
    strips = {}
    for anim in ANIMS:
        wp, pp = folder / f"{anim}.webp", folder / f"{anim}.png"
        if not (wp.is_file() and pp.is_file()):
            res.fail("a", f"{anim}.webp or {anim}.png missing")
            continue
        w, p = load_rgba(wp), load_rgba(pp)
        if w.shape != p.shape or not np.array_equal(w, p):
            res.fail("a", f"{anim}.webp and {anim}.png pixels differ")
        if not webp_lossless(wp):
            res.fail("a", f"{anim}.webp is not lossless WebP")
        res.webp_bytes += wp.stat().st_size
        if anim == "run":
            res.run_bytes = wp.stat().st_size
        strips[anim] = p
    for anim, s in strips.items():
        check_strip(res, anim, s)
    cel = folder / "celebrate.webp"  # the optional fifth clip (WI-20261223-02 FR-286): WebP only
    if cel.is_file():
        if not webp_lossless(cel):
            res.fail("a", "celebrate.webp is not lossless WebP")
        if (n := cel.stat().st_size) > CELEBRATE_MAX:
            res.fail("a", f"celebrate.webp is {n} bytes, over {CELEBRATE_MAX}")
        check_strip(res, "celebrate", load_rgba(cel))
    if res.webp_bytes > warn_bytes:
        res.warn("h", f"webp total {res.webp_bytes} bytes > {warn_bytes}")
    check_provenance(res, folder)
    if not clause_j:  # --fallback: the placeholder is no roster role and has no concept
        return res
    if res.rid not in concepts:
        res.fail("j", "no concept in art/concepts/visual-concepts.json")
    elif (w := has_banned(json.dumps(concepts[res.rid], ensure_ascii=False))):
        res.fail("j", f"concept contains banned word '{w}'")
    for f in prompt_files(folder):
        if (w := has_banned(f.read_text(encoding="utf-8", errors="replace"))):
            res.fail("j", f"{f.name} contains banned word '{w}'")
    return res


def prompt_files(folder: Path) -> list[Path]:
    return [f for f in sorted(folder.rglob("*")) if f.is_file() and f.suffix in PROMPT_SUFFIXES
            and f.name != "provenance.json"]


def check_provenance(res: Result, folder: Path):
    pf = folder / "provenance.json"
    if not pf.is_file():
        res.fail("i", "provenance.json missing")
        return
    try:
        prov = json.loads(pf.read_text(encoding="utf-8"))
    except ValueError as e:
        res.fail("i", f"provenance.json unreadable: {e}")
        return
    for k in ("route", "model", "prompts", "strips", "disclosure"):
        if k not in prov:
            res.fail("i", f"provenance lacks '{k}'")
    if prov.get("route") == "code" and prov.get("disclosure") != CODE_DISCLOSURE:
        res.fail("i", f"route code needs disclosure '{CODE_DISCLOSURE}'")
    items = prov.get("prompts") or []
    if not items:
        res.fail("i", "provenance lists no prompt or spec file")
    if not isinstance(items, list) or not all(isinstance(x, dict) for x in items):
        res.fail("i", "provenance 'prompts' is not a list of {file, sha256} entries")
        return
    if prov.get("route") == "code":
        listed = {x.get("file") for x in items}
        for need in (f"{res.rid}.rig.svg", f"{res.rid}.anim.json"):
            if need not in listed:
                res.fail("i", f"route code provenance does not list {need}")
    for item in items:
        f = folder / str(item.get("file", ""))
        if not f.is_file() or sha256(f) != item.get("sha256"):
            res.fail("i", f"prompt {item.get('file')} missing or sha256 differs")
    strips = prov.get("strips") or {}
    for name in [f"{a}.{e}" for a in ANIMS for e in ("webp", "png")] + ["celebrate.webp"]:
        f = folder / name
        if f.is_file() and strips.get(name) != sha256(f):
            res.fail("i", f"strip {name} sha256 differs from provenance")


# ---------- roots, batches, gates ----------

def load_json(p: Path, default):
    return json.loads(p.read_text(encoding="utf-8")) if p.is_file() else default


def load_concepts() -> dict:
    return {c["id"]: c for c in load_json(CONCEPTS, {"concepts": []})["concepts"]}


def role_folders(root: Path) -> list[Path]:
    """Every folder except the ones that hold no role set: a theme's layers (WI-20261223-02), the Tết suite and the stands."""
    return sorted(p for p in root.iterdir() if p.is_dir() and p.name not in ("bg", "anim", "props", "ui", "stands")) if root.is_dir() else []


def batch_of(batches: dict) -> dict[str, int]:
    return {rid: b["batch"] for b in batches.get("batches", []) for rid in b["ids"]}


def handoff_text() -> str:
    return HANDOFF.read_text(encoding="utf-8") if HANDOFF.is_file() else ""


def quote_ok(entry: dict, text: str) -> bool:
    return bool(entry.get("quote")) and entry["quote"] in text


def ruled(batches: dict, text: str) -> dict[str, bool]:
    return {e.get("id"): quote_ok(e, text) for e in batches.get("placeholder_by_ruling", [])}


def check_gates(folders: list[Path], batches: dict, text: str) -> list[str]:
    errs = []
    gates = batches.get("gates", [])
    prev = ""
    for g in gates:
        tag = g.get("batch", "?")
        if not all(g.get(k) not in (None, "") for k in ("batch", "date", "quote")):
            errs.append(f"gate {tag} l entry lacks batch id, date or quote")
        if not quote_ok(g, text):
            errs.append(f"gate {tag} l quote not found verbatim in handoff.md")
        if str(g.get("date", "")) <= prev:
            errs.append(f"gate {tag} l date {g.get('date')} is not after {prev}")
        prev = str(g.get("date", ""))
    have = {g.get("batch") for g in gates}
    member = batch_of(batches)
    for f in folders:
        k = member.get(f.name)
        if k is None:
            errs.append(f"{f.name} l in no batch of batches.json")
            continue
        missing = [x for x in ["pilot", *range(1, k + 1)] if x not in have]
        if missing:
            errs.append(f"{f.name} l batch {k} lacks gate entries {missing}")
    return errs


def public_guard(sprites: Path, portraits: Path) -> list[str]:
    errs = []
    imgs = []
    for f in role_folders(sprites):
        for anim in ANIMS:
            p = f / f"{anim}.png"
            if p.is_file():
                imgs += [(f"{f.name} {anim} cell {i}", c) for i, c in enumerate(cells(load_rgba(p)))]
    if portraits.is_dir():
        imgs += [(p.stem + " portrait", load_rgba(p)) for p in sorted(portraits.glob("*.png"))]
    for name, im in imgs:
        h = dhash(im)
        if h is not None:
            d, band = nearest_example(h)
            if d <= PUBLIC_FAIL_DIST:
                errs.append(f"{name} k public-guard: {d} bits from example {band}")
    return errs


# ---------- modes ----------

def check_concepts(ids: list[str], roots: list[Path]) -> list[str]:
    concepts = load_concepts()
    errs = []
    for rid in ids:
        c = concepts.get(rid)
        if not c:
            errs.append(f"{rid} j no concept")
            continue
        for k in ("id", "concept_en", "source"):
            if not c.get(k):
                errs.append(f"{rid} j concept lacks '{k}'")
        if len(str(c.get("concept_en", "")).split()) > 60:
            errs.append(f"{rid} j concept_en over 60 words")
        if (w := has_banned(json.dumps(c, ensure_ascii=False))):
            errs.append(f"{rid} j concept contains banned word '{w}'")
        for root in roots:
            folder = root / rid
            if folder.is_dir():
                for f in prompt_files(folder):
                    if (w := has_banned(f.read_text(encoding="utf-8", errors="replace"))):
                        errs.append(f"{rid} j {f.name} contains banned word '{w}'")
    return errs


def check_portraits(root: Path) -> list[str]:
    errs = []
    if not root.is_dir():
        return errs
    ids = set(roster_ids())
    stems = {p.stem for p in root.iterdir() if p.suffix in (".png", ".webp")}
    for s in sorted(stems):
        if s not in ids:
            errs.append(f"{s} portrait file name is not a roster id")
            continue
        wp, pp = root / f"{s}.webp", root / f"{s}.png"
        if not (wp.is_file() and pp.is_file()):
            errs.append(f"{s} portrait needs both .webp and .png")
            continue
        w, p = load_rgba(wp), load_rgba(pp)
        if p.shape[:2] != (256, 256):
            errs.append(f"{s} portrait is {p.shape[1]}x{p.shape[0]}, want 256x256")
        if w.shape != p.shape or not np.array_equal(w, p):
            errs.append(f"{s} portrait webp and png pixels differ")
    return errs


def write_report(path: Path, results: list[tuple[str, Result]]):
    clauses = list("abcdefghijk")
    lines = ["# Checker report", "",
             "Per-clause result for each role folder (pass, FAIL, warn). Generated by tools/art/check_sprites.py.", "",
             "| Role | Root | " + " | ".join(clauses) + " | WebP bytes | Details |",
             "|---|---|" + "---|" * len(clauses) + "---|---|"]
    for root, r in results:
        cols = []
        for c in clauses:
            cols.append("FAIL" if not r.clause_ok(c) else ("warn" if any(w[0] == c for w in r.warns) else "pass"))
        det = "; ".join(f"({c}) {d}" for c, d in r.fails + r.warns) or "-"
        lines.append(f"| {r.rid} | {root} | " + " | ".join(cols) + f" | {r.webp_bytes} | {det} |")
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text("\n".join(lines) + "\n", encoding="utf-8")


def main(argv=None) -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("roots", nargs="*", type=Path)
    g = ap.add_mutually_exclusive_group()
    g.add_argument("--batch", type=int)
    g.add_argument("--ids")
    ap.add_argument("--report", type=Path)
    ap.add_argument("--totals", action="store_true")
    ap.add_argument("--portraits", type=Path)
    ap.add_argument("--gates", action="store_true")
    ap.add_argument("--public-guard", action="store_true")
    ap.add_argument("--concepts-only", action="store_true")
    ap.add_argument("--self-test", action="store_true")
    ap.add_argument("--fallback", action="store_true",
                    help="check only <root>/PLACEHOLDER (FR-31): no roster-id check, no clause (j)")
    a = ap.parse_args(argv)

    if a.self_test:
        return self_test()
    batches = load_json(BATCHES, {})
    text = handoff_text()
    ids = None
    if a.batch is not None:
        bl = [b for b in batches.get("batches", []) if b["batch"] == a.batch]
        if not bl:
            print(f"error: batch {a.batch} not in batches.json", file=sys.stderr)
            return 2
        ids = bl[0]["ids"]
    elif a.ids:
        ids = [x.strip() for x in a.ids.split(",") if x.strip()]

    if a.portraits:
        errs = check_portraits(a.portraits)
        print("\n".join(errs) or f"{a.portraits}: portraits ok")
        return 1 if errs else 0
    if a.concepts_only:
        if ids is None:
            print("error: --concepts-only needs --batch or --ids", file=sys.stderr)
            return 2
        errs = check_concepts(ids, a.roots)
        print("\n".join(errs) or f"concepts ok for {len(ids)} roles")
        return 1 if errs else 0
    if not a.roots:
        ap.print_usage(sys.stderr)
        return 2
    if missing := [str(r) for r in a.roots if not r.is_dir()]:
        print(f"error: root not found: {', '.join(missing)}", file=sys.stderr)
        return 2

    if a.fallback:
        return check_fallback(a.roots)
    concepts = load_concepts()
    known = set(roster_ids())
    rule = ruled(batches, text)
    errs: list[str] = []
    role_fails: set[str] = set()  # --report still exits 0 on these: the report records them
    results: list[tuple[str, Result]] = []
    for root in a.roots:
        folders = role_folders(root)
        for f in folders:
            if f.name not in known:
                errs.append(f"{f.name} id folder is not a roster id")
                continue
            if ids is not None and f.name not in ids:
                errs.append(f"{f.name} batch not a member of the selected batch or ids")
                continue
            r = check_role(f, concepts)
            results.append((str(root), r))
            fails = [f"{r.rid} {c} {d}" for c, d in r.fails]
            errs += fails
            role_fails.update(fails)
            for c, d in r.warns:
                print(f"WARN {r.rid} {c} {d}")
        if ids is not None and a.batch is not None:
            present = {f.name for f in folders}
            for rid in ids:
                if rid not in present and not rule.get(rid):
                    errs.append(f"{rid} batch no set and no placeholder ruling quoted in handoff.md")
        if a.gates:
            errs += check_gates(folders, batches, text)
        if a.public_guard:
            errs += public_guard(root, REPO / "public/art/portraits")
        print(f"{root}: {len(folders)} role folders checked")
    if a.totals:
        passing = {r.rid for _, r in results if not r.fails}
        m_ids = sorted(k for k, ok in rule.items() if ok)
        n = len(passing - set(m_ids))
        total = sum(r.webp_bytes for _, r in results if r.rid in passing)
        run_total = sum(r.run_bytes for _, r in results if r.rid in passing)
        print(f"N={n} distinct characters passing every clause")
        print(f"M={len(m_ids)} placeholder roles by ruling: {', '.join(m_ids) or '-'}")
        print(f"N+M={n + len(m_ids)} of {ROLES_TOTAL}")
        print(f"webp total {total} bytes, run strips {run_total} bytes, {total / 6.25e6:.1f} s at 6.25 MB/s")
        if n + len(m_ids) != ROLES_TOTAL:
            errs.append(f"totals N+M is {n + len(m_ids)}, want {ROLES_TOTAL}")
        if total > TOTAL_LIMIT_BYTES:
            errs.append(f"totals webp {total} bytes over {TOTAL_LIMIT_BYTES}")
    if a.report:
        write_report(a.report, results)
        print(f"report: {a.report} ({len(results)} rows)")
        for e in errs:
            print(e)
        return 1 if any(e not in role_fails for e in errs) else 0
    for e in errs:
        print(e)
    return 1 if errs else 0


def check_fallback(roots: list[Path]) -> int:
    """WI-20261204-02 AC-FE-03 b: the placeholder set, every clause but the roster id and (j)."""
    errs = []
    for root in roots:
        folder = root / FALLBACK_ID
        if not folder.is_dir():
            errs.append(f"{FALLBACK_ID} folder missing under {root}")
            continue
        r = check_role(folder, {}, clause_j=False)
        errs += [f"{r.rid} {c} {d}" for c, d in r.fails]
        for c, d in r.warns:
            print(f"WARN {r.rid} {c} {d}")
        print(f"{root}: {FALLBACK_ID} checked")
    for e in errs:
        print(e)
    return 1 if errs else 0


# ---------- self-test (synthetic sets in memory, written to a temp dir) ----------

def synth_figure(seed: int, frame: int, h: int = 90, cx: int = 64) -> np.ndarray:
    """A plain blocky figure with legs that alternate, on the baseline."""
    c = np.zeros((CELL, CELL, 4), np.uint8)
    rng = np.random.default_rng(seed)
    col = rng.integers(40, 220, 3)
    top = 119 - h + 1
    c[top:top + h // 2, cx - 10:cx + 10, :3] = col
    c[top:top + h // 2, cx - 10:cx + 10, 3] = 255
    c[top:top + 12, cx - 6 + (frame % 4):cx + 6 + (frame % 4), :3] = 255 - col
    swing = [-14, -9, -3, 4, 14, 9, 3, -4][frame]
    near, far = cx + swing, cx - swing
    for x, shade, w in ((far, 0.6, 4), (near, 1.0, 9)):  # NEAR leg wider, so a swap changes the mask
        x0 = max(0, min(CELL - w, x - w // 2))
        c[top + h // 2:120, x0:x0 + w, :3] = (col * shade).astype(np.uint8)
        c[top + h // 2:120, x0:x0 + w, 3] = 255
    return c


def write_set(folder: Path, frames: dict[str, list[np.ndarray]] | None = None, route="image",
              model="test", disclosure="test", concept_ok=True, prompt_text="a test prompt"):
    folder.mkdir(parents=True, exist_ok=True)
    frames = frames or {a: [synth_figure(7, i) for i in range(FRAMES)] for a in ANIMS}
    (folder / "prompt.txt").write_text(prompt_text, encoding="utf-8")
    strips = {}
    for anim, fr in frames.items():
        s = np.concatenate(fr, axis=1)
        Image.fromarray(s, "RGBA").save(folder / f"{anim}.png")
        Image.fromarray(s, "RGBA").save(folder / f"{anim}.webp", lossless=True, exact=True)
        for ext in ("webp", "png"):
            strips[f"{anim}.{ext}"] = sha256(folder / f"{anim}.{ext}")
    specs = ["prompt.txt"]
    if route == "code":
        for name, body in ((f"{folder.name}.rig.svg", "<svg/>"), (f"{folder.name}.anim.json", "{}")):
            (folder / name).write_text(body, encoding="utf-8")
            specs.append(name)
    prov = {"role_id": folder.name, "route": route, "model": model, "disclosure": disclosure,
            "prompts": [{"file": f, "sha256": sha256(folder / f)} for f in specs], "strips": strips}
    (folder / "provenance.json").write_text(json.dumps(prov), encoding="utf-8")


def self_test() -> int:
    import tempfile
    global CONCEPTS, BATCHES, HANDOFF, EXAMPLE
    ok = True

    def expect(name: str, cond: bool):
        nonlocal ok
        print(f"{'ok  ' if cond else 'FAIL'} {name}")
        ok &= bool(cond)

    with tempfile.TemporaryDirectory() as td:
        t = Path(td)
        CONCEPTS = t / "concepts.json"
        CONCEPTS.write_text(json.dumps({"concepts": [
            {"id": i, "concept_en": "a test runner facing right", "source": ["name_en"]}
            for i in ("V001", "V002", "W076", "I131", "N172")]}), encoding="utf-8")
        concepts = load_concepts()

        def run(folder) -> Result:
            return check_role(folder, concepts)

        good = t / "good" / "V001"
        write_set(good)
        r = run(good)
        expect("TC-01 a valid set passes", not r.fails)

        def broken(name: str, mutate) -> Result:
            fr = {a: [synth_figure(7, i) for i in range(FRAMES)] for a in ANIMS}
            mutate(fr)
            d = t / name / "V001"
            write_set(d, fr)
            return run(d)

        r = broken("b6", lambda fr: fr.__setitem__("idle", fr["idle"][:6]))
        expect("TC-01 6-frame idle fails (b)", not r.clause_ok("b"))
        r = broken("b7", lambda fr: fr.__setitem__("run", fr["run"][:7]))
        expect("TC-02 896 px run fails (b) naming V001", not r.clause_ok("b") and r.rid == "V001")

        def px(row):
            def m(fr):
                fr["run"][2][row, 60, :] = 255
            return m
        expect("TC-03 opaque pixel on row 121 fails (c)", not broken("c1", px(121)).clause_ok("c"))
        expect("TC-03 pixel on row 5 fails (c)", not broken("c2", px(5)).clause_ok("c"))

        def lift(fr):
            fr["idle"] = [np.roll(c, -3, axis=0) for c in fr["idle"]]
        expect("TC-03 idle not reaching row 119 fails (c)", not broken("c3", lift).clause_ok("c"))

        def stray(fr):
            fr["run"][0][50, 64, 3] = 251
            fr["run"][1][10, 10] = (9, 9, 9, 2)
        expect("TC-04 stray alpha fails (d)", not broken("d1", stray).clause_ok("d"))

        def colour0(fr):
            fr["run"][0][20, 5] = (40, 0, 0, 0)
        expect("TC-04 colour under alpha 0 fails (d)", not broken("d2", colour0).clause_ok("d"))

        def ident(fr):
            fr["run"][3] = fr["run"][2].copy()
        expect("TC-05 identical run cells fail (g)", not broken("g1", ident).clause_ok("g"))

        def repeat_half(fr):
            fr["run"][5] = fr["run"][1].copy()
            fr["run"][5][30, 60, :3] ^= 1  # not identical, same silhouette
        expect("TC-05 run cell 5 repeating cell 1 fails (g)", not broken("g2", repeat_half).clause_ok("g"))

        def tall(fr):
            fr["idle"][4] = synth_figure(7, 4, h=104)
        expect("TC-05 idle cell 15% taller fails (f)", not broken("f1", tall).clause_ok("f"))

        def offc(fr):
            fr["run"][2] = synth_figure(7, 2, cx=90)
        expect("TC-05 centroid x=90 fails (e)", not broken("e1", offc).clause_ok("e"))

        def edge(fr):
            fr["run"][2] = synth_figure(7, 2, cx=49)
        expect("TC-05 centroid x=49 (inside 64 +/- 16) passes (e)", broken("e2", edge).clause_ok("e"))

        heavy = t / "heavy" / "V001"
        rng = np.random.default_rng(1)
        noisy = {}
        for anim in ANIMS:
            fr = []
            for i in range(FRAMES):
                c = synth_figure(7, i)
                m = c[..., 3] > 0
                c[..., :3][m] = rng.integers(0, 256, (int(m.sum()), 3))
                fr.append(c)
            noisy[anim] = fr
        write_set(heavy, noisy)
        rh = run(heavy)
        rh = check_role(heavy, concepts, warn_bytes=rh.webp_bytes - 1)
        expect(f"TC-06 a set over the per-role figure ({rh.webp_bytes} B) warns (h) and passes",
               any(w[0] == "h" for w in rh.warns) and not rh.fails)

        p1 = t / "i1" / "V001"
        write_set(p1)
        (p1 / "provenance.json").unlink()
        expect("TC-07 no provenance fails (i)", not run(p1).clause_ok("i"))
        p2 = t / "i2" / "V001"
        write_set(p2, route="code", model="none", disclosure="")
        expect("TC-07 route code without disclosure fails (i)", not run(p2).clause_ok("i"))
        p2b = t / "i2b" / "V001"
        write_set(p2b, route="code", model="none", disclosure=CODE_DISCLOSURE)
        expect("TC-07 route code with disclosure passes (i)", run(p2b).clause_ok("i"))
        p3 = t / "i3" / "V001"
        write_set(p3)
        prov = json.loads((p3 / "provenance.json").read_text())
        prov["strips"]["run.webp"] = "0" * 64
        (p3 / "provenance.json").write_text(json.dumps(prov))
        expect("TC-07 wrong run sha256 fails (i)", not run(p3).clause_ok("i"))
        p4 = t / "i4" / "V001"
        write_set(p4, route="code", model="none", disclosure=CODE_DISCLOSURE)
        prov = json.loads((p4 / "provenance.json").read_text())
        prov["prompts"] = [x for x in prov["prompts"] if not x["file"].endswith(".anim.json")]
        (p4 / "provenance.json").write_text(json.dumps(prov))
        expect("TC-07 route code without the anim file in provenance fails (i)", not run(p4).clause_ok("i"))
        prov["prompts"] = ["V001.rig.svg"]
        (p4 / "provenance.json").write_text(json.dumps(prov))
        expect("TC-07 malformed prompts entry fails (i) without a crash", not run(p4).clause_ok("i"))
        rg = t / "j2" / "V001"
        write_set(rg, route="code", model="none", disclosure=CODE_DISCLOSURE)
        (rg / "V001.rig.svg").write_text("<svg><!-- official --></svg>", encoding="utf-8")
        prov = json.loads((rg / "provenance.json").read_text())
        for x in prov["prompts"]:
            x["sha256"] = sha256(rg / x["file"])
        (rg / "provenance.json").write_text(json.dumps(prov))
        expect("TC-08 banned word in the rig fails (j)", not run(rg).clause_ok("j"))
        lz = t / "a2" / "V001"
        write_set(lz)
        Image.open(lz / "idle.png").save(lz / "idle.webp", quality=80)
        Image.open(lz / "idle.webp").convert("RGBA").save(lz / "idle.png")
        prov = json.loads((lz / "provenance.json").read_text())
        for ext in ("webp", "png"):
            prov["strips"][f"idle.{ext}"] = sha256(lz / f"idle.{ext}")
        (lz / "provenance.json").write_text(json.dumps(prov))
        expect("clause (a): lossy webp fails", any(d.endswith("is not lossless WebP") for c, d in run(lz).fails))

        CONCEPTS.write_text(json.dumps({"concepts": [
            {"id": "V001", "concept_en": "as in the official Ultimate Deluxe card", "source": ["name_en"]},
            {"id": "V002", "concept_en": "a runner", "source": ["name_en"]}]}), encoding="utf-8")
        jroot = t / "j"
        write_set(jroot / "V002", prompt_text="vai trò chính thức")
        errs = check_concepts(["V001", "V002"], [jroot])
        expect("TC-08 banned words fail (j) for both roles",
               any(e.startswith("V001 j") for e in errs) and any(e.startswith("V002 j") for e in errs))
        expect("TC-08 clean concept passes (j)", not check_concepts(["V002"], []))
        CONCEPTS.write_text(json.dumps({"concepts": [
            {"id": "V002", "concept_en": "word " * 61, "source": ["name_en"]}]}), encoding="utf-8")
        expect("TC-08 over 60 words fails (j)", bool(check_concepts(["V002"], [])))

        # (l) gates
        HANDOFF = t / "handoff.md"
        HANDOFF.write_text('Virgo: "pilot ok"\nVirgo: "batch 1 ok"\nVirgo: "W090 placeholder"\n', encoding="utf-8")
        text = handoff_text()
        ids = roster_ids()
        b = {"batches": [{"batch": 1, "ids": ids[:25]}, {"batch": 2, "ids": ids[25:50]}],
             "gates": [{"batch": "pilot", "date": "2026-12-09", "quote": "pilot ok"},
                       {"batch": 1, "date": "2026-12-10", "quote": "batch 1 ok"}],
             "placeholder_by_ruling": []}
        pub = t / "pub"
        write_set(pub / ids[0])
        expect("TC-10 gated batch 1 role passes (l)", not check_gates(role_folders(pub), b, text))
        (pub / "bg" / "s1").mkdir(parents=True)
        for d in ("anim", "props", "ui", "stands"):
            (pub / d).mkdir()
        (pub / "X999").mkdir()
        expect("a theme's bg/, anim/, props/, ui/ and stands/ are not role folders; any other folder still is",
               [f.name for f in role_folders(pub)] == [ids[0], "X999"])
        (pub / "X999").rmdir()
        write_set(pub / ids[30])
        e = check_gates(role_folders(pub), b, text)
        expect("TC-10 batch 2 role without gate 2 fails (l)", any(x.startswith(f"{ids[30]} l") for x in e))
        b2 = json.loads(json.dumps(b))
        b2["gates"][1]["quote"] = "not in the file"
        expect("TC-10 quote not in handoff fails (l)", check_gates(role_folders(pub)[:1], b2, text))
        b3 = json.loads(json.dumps(b))
        b3["gates"][1]["date"] = "2026-12-08"
        expect("TC-10 date not after previous fails (l)", check_gates(role_folders(pub)[:1], b3, text))
        write_set(pub / ids[100])
        e = check_gates([pub / ids[100]], b, text)
        expect("TC-10 role in no batch fails (l)", any("in no batch" in x for x in e))
        b4 = json.loads(json.dumps(b))
        b4["placeholder_by_ruling"] = [{"id": ids[30], "quote": "W090 placeholder", "date": "2026-12-11"}]
        expect("TC-10 ruled role counts once quote is in handoff", ruled(b4, text).get(ids[30]) is True)

        # (k) lookalike
        frames = example_frames()
        expect("TC-13 112 example frames found", len(frames) == 112)
        real, EXAMPLE = EXAMPLE, good / "idle.png"  # any other image: its sha256 differs from the pin
        try:
            example_frames()
            code = 0
        except SystemExit as ex:
            code = ex.code
        finally:
            EXAMPLE = real
        expect("TC-13 a sheet whose sha256 differs exits 2", code == 2)
        wname, wf = next((n, f) for n, f in frames if n.startswith("left-y299"))

        def in_cell(frame: np.ndarray, scale=1.0, dx=0) -> np.ndarray:
            im = Image.fromarray(frame, "RGBA")
            im = im.crop(im.getbbox())
            if im.height > 112:  # example rows run up to 135 px tall; fit the cell before the test's own change
                im = im.resize((max(1, im.width * 112 // im.height), 112), Image.Resampling.BOX)
            if scale != 1.0:
                im = im.resize((max(1, int(im.width * scale)), max(1, int(im.height * scale))), Image.Resampling.BOX)
            c = np.zeros((CELL, CELL, 4), np.uint8)
            f = np.array(im)[:, :CELL]
            c[:f.shape[0], dx:dx + f.shape[1]] = f[:, :CELL - dx]
            return c

        def hue_rot(cell: np.ndarray) -> np.ndarray:
            rgb = cell[..., :3].astype(np.float64)
            m = np.array([[0.299, 0.587, 0.114], [0.596, -0.274, -0.322], [0.211, -0.523, 0.312]])
            yiq = rgb @ m.T
            i, q = yiq[..., 1].copy(), yiq[..., 2].copy()
            yiq[..., 1], yiq[..., 2] = -q, i  # rotate chroma 90 degrees, keep luma
            out = np.clip(yiq @ np.linalg.inv(m).T, 0, 255).astype(np.uint8)
            return np.dstack([out, cell[..., 3]])

        for label, cell in (("shifted by 2 px", in_cell(wf, dx=2)), ("scaled to 80%", in_cell(wf, 0.8)),
                            ("hue rotated 90 degrees", hue_rot(in_cell(wf, dx=2)))):
            d, band = nearest_example(dhash(cell))
            expect(f"TC-13 example frame {label} warns (k), nearest {band}", d <= WARN_DIST and band.startswith("left-y299"))
        d, _ = nearest_example(dhash(synth_figure(3, 0)))
        expect(f"TC-13 distinct synthetic character does not warn ({d} bits)", d > WARN_DIST)
        gp = t / "guard"
        fr = {a: [synth_figure(7, i) for i in range(FRAMES)] for a in ANIMS}
        fr["run"][0] = in_cell(wf, dx=2)
        write_set(gp / "V001", fr)
        expect("TC-13 --public-guard fails on the shifted frame", bool(public_guard(gp, t / "none")))
        expect("TC-13 --public-guard passes a clean root", not public_guard(t / "good", t / "none"))

        # portraits (TC-12 shape)
        pr = t / "portraits"
        pr.mkdir()
        expect("TC-12 empty portrait folder passes", not check_portraits(pr))
        img = Image.new("RGBA", (256, 256), (10, 20, 30, 255))
        img.save(pr / "V001.png")
        img.save(pr / "V001.webp", lossless=True, exact=True)
        expect("TC-12 256 px portrait pair passes", not check_portraits(pr))
        Image.new("RGBA", (200, 256)).save(pr / "V002.png")
        Image.new("RGBA", (200, 256)).save(pr / "V002.webp", lossless=True)
        expect("TC-12 wrong portrait size fails", bool(check_portraits(pr)))

        # (a) pixels differ between webp and png
        pa = t / "a1" / "V001"
        write_set(pa)
        bad = Image.open(pa / "idle.png").convert("RGBA")
        arr = np.array(bad)
        arr[100, 64] = (1, 2, 3, 255)
        Image.fromarray(arr, "RGBA").save(pa / "idle.png")
        expect("clause (a): webp and png pixels differ fails", not check_role(pa, concepts).clause_ok("a"))

        # main(): --batch, --totals and exit codes, with concepts for every roster id
        CONCEPTS.write_text(json.dumps({"concepts": [
            {"id": i, "concept_en": "a test runner", "source": ["name_en"]} for i in ids]}), encoding="utf-8")
        BATCHES = t / "batches.json"
        BATCHES.write_text(json.dumps({**b, "placeholder_by_ruling": [
            {"id": ids[1], "quote": "W090 placeholder", "date": "2026-12-11"}]}), encoding="utf-8")
        broot = t / "batchroot"
        write_set(broot / ids[0])
        e1 = main([str(broot), "--batch", "1"])
        expect("--batch 1 with 23 roles missing exits 1", e1 == 1)
        for rid in ids[2:25]:
            write_set(broot / rid)
        expect("--batch 1 with every role made or ruled exits 0", main([str(broot), "--batch", "1"]) == 0)
        expect("--totals with 25 of 195 exits 1 (TC-06)", main([str(broot), "--totals"]) == 1)
        (broot / ids[2] / "provenance.json").unlink()
        import contextlib
        out = io.StringIO()
        with contextlib.redirect_stdout(out):
            main([str(broot), "--totals"])
        expect("TC-06 --totals leaves a failing role out of N", "N=23 " in out.getvalue())
        rep_file = t / "report.md"
        with contextlib.redirect_stdout(io.StringIO()):
            expect("--report exits 0 when a role fails but every folder has a row",
                   main([str(broot), "--report", str(rep_file)]) == 0)
            expect("--report keeps a --totals failure (exit 1)",
                   main([str(broot), "--report", str(rep_file), "--totals"]) == 1)
        # the fifth clip (WI-20261223-02 FR-286, A-802): celebrate.webp is optional, checked when present
        cel = t / "cel" / "V001"
        write_set(cel, route="code", model="none", disclosure=CODE_DISCLOSURE)
        jump = np.concatenate([synth_figure(5, i) for i in range(FRAMES)], axis=1)
        Image.fromarray(jump, "RGBA").save(cel / "celebrate.webp", lossless=True, exact=True)
        prov = json.loads((cel / "provenance.json").read_text())
        prov["strips"]["celebrate.webp"] = sha256(cel / "celebrate.webp")
        (cel / "provenance.json").write_text(json.dumps(prov))
        r = check_role(cel, concepts)
        expect(f"a good celebrate.webp passes {r.fails}", not r.fails)
        prov["strips"]["celebrate.webp"] = "0" * 64
        (cel / "provenance.json").write_text(json.dumps(prov))
        expect("a celebrate.webp whose sha256 differs from provenance fails",
               any("celebrate.webp" in f[1] for f in check_role(cel, concepts).fails))
        prov["strips"]["celebrate.webp"] = sha256(cel / "celebrate.webp")
        (cel / "provenance.json").write_text(json.dumps(prov))
        high = jump.copy()
        high[2, 10] = (200, 30, 40, 255)
        Image.fromarray(high, "RGBA").save(cel / "celebrate.webp", lossless=True, exact=True)
        prov["strips"]["celebrate.webp"] = sha256(cel / "celebrate.webp")
        (cel / "provenance.json").write_text(json.dumps(prov))
        expect("a celebrate frame on rows 0 to 7 fails", any("celebrate has pixels on rows 0-7" in f[1]
                                                            for f in check_role(cel, concepts).fails))
        noisy = np.zeros((CELL, CELL * FRAMES, 4), np.uint8)
        rng = np.random.default_rng(1)
        noisy[20:119, :, :3] = rng.integers(0, 255, (99, CELL * FRAMES, 3))
        noisy[20:120, :, 3] = 255
        Image.fromarray(noisy, "RGBA").save(cel / "celebrate.webp", lossless=True, exact=True)
        prov["strips"]["celebrate.webp"] = sha256(cel / "celebrate.webp")
        (cel / "provenance.json").write_text(json.dumps(prov))
        expect(f"a celebrate.webp over {CELEBRATE_MAX} B fails", any("celebrate.webp" in f[1] and "bytes" in f[1]
                                                                    for f in check_role(cel, concepts).fails))
        # --fallback (WI-20261204-02 AC-FE-03 b): PLACEHOLDER is no roster id and has no concept
        fb = t / "fallback"
        write_set(fb / "PLACEHOLDER", route="code", model="none", disclosure=CODE_DISCLOSURE)
        with contextlib.redirect_stdout(io.StringIO()):
            codes = [main([str(fb), "--fallback"]), main([str(fb)])]
            (fb / "PLACEHOLDER" / "provenance.json").unlink()
            codes += [main([str(fb), "--fallback"]), main([str(t / "batchroot"), "--fallback"])]
        expect("--fallback with a valid placeholder exits 0", codes[0] == 0)
        expect("a placeholder without --fallback fails the roster-id check", codes[1] == 1)
        expect("--fallback with a placeholder lacking provenance exits 1", codes[2] == 1)
        expect("--fallback with no PLACEHOLDER folder exits 1", codes[3] == 1)
        expect("no root exits 2 (usage)", main([]) == 2)
        expect("a root that does not exist exits 2 (usage)", main([str(t / "no-such-root")]) == 2)

    print("self-test", "PASS" if ok else "FAIL")
    return 0 if ok else 1


if __name__ == "__main__":
    sys.exit(main())
