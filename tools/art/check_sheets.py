#!/usr/bin/env python3
"""Approve and check Christmas concept sheets (WI-20261221-02 AC-FE-02).

Usage:
  check_sheets.py --preflight
  check_sheets.py --fit <take dir>
  check_sheets.py --ledger pilot|1..8|R
  check_sheets.py --approve <id> --take <take dir> --gate pilot|1..8|R
  check_sheets.py <sheets dir> --ids A,B | --batch pilot|1..8|R | --all
  check_sheets.py --totals
  check_sheets.py --guard <start commit>
  check_sheets.py --self-test

Failures print "<id> <detail>" and exit 1; usage errors exit 2. gates.json is written only by the
orchestrator from Virgo's own words; this tool only reads it. When several entries name a role, the
latest wins. --approve takes only the take that art/work/concept-sheets/boards/<gate>-picks.json
names (format: sheet_board.py).

A call that returned no picture keeps its take number: retry p1-t2 into p1-t2-r1, then p1-t2-r2,
with the same p1-t2-in inputs. Each retry's reservation counts towards the 6 per role.
"""
from __future__ import annotations

import argparse
import contextlib
import io
import json
import re
import shutil
import subprocess
import sys
import tempfile
from datetime import datetime, timezone
from pathlib import Path

from PIL import Image

sys.path.insert(0, str(Path(__file__).parent))
import check_sprites as cs  # noqa: E402
import sheet_prompt as sp  # noqa: E402

REPO = cs.REPO
SHEETS = REPO / "art/concept-sheets"
WORK = REPO / sp.WORK_REL
FORGE = Path.home() / ".claude/plugins/cache/agent-sprite-forge/agent-sprite-forge/0.6.0/skills/generate2dmedia/scripts"

PILOT = ("V001", "W076", "I131", "N172")  # FR-161
GATES = ("pilot", *map(str, range(1, 9)), "R")
SIZE = (1536, 1024)
MAX_BYTES, MAX_TOTAL = 500_000, 97_500_000  # NFR-69
MAX_WORK = 3_000_000_000  # NFR-72
ROUTE, DISCLOSURE = "codex-cli", "image model output"
FIELDS = ("role_id", "route", "model", "codex_cli_version", "reservation_id", "prompt_sha256", "reference_sha256",
          "raw_sha256", "file_sha256", "take", "gate", "date", "disclosure")  # FR-164
TAKE = re.compile(r"p[12]-t[1-3](-r\d+)?")
RETRY = re.compile(r"-r\d+$")


def run_cmd(argv: list[str]) -> subprocess.CompletedProcess:
    return subprocess.run(argv, cwd=REPO, capture_output=True, text=True)


# ---------- gates ----------

def picks_file(gate: str) -> Path:
    return WORK / f"boards/{gate}-picks.json"


def decisions(gates: list[dict]) -> dict[str, tuple[str, str]]:
    """Role id to its (decision, gate); the latest entry that names the role wins."""
    return {rid: (kind, str(g["gate"])) for g in gates for kind in ("approved", "rejected", "missing") for rid in g.get(kind, ())}


def rejected_at(gate: str, gates: list[dict]) -> list[str]:
    return [r for r, d in decisions([g for g in gates if str(g["gate"]) == gate]).items() if d[0] == "rejected"]


def load_gates(sheets: Path) -> list[dict]:
    gates = json.loads((sheets / "gates.json").read_text(encoding="utf-8"))["gates"]
    known, before = set(cs.roster_ids()), set()
    for g in gates:
        if str(g["gate"]) not in GATES:
            raise ValueError(f"gates.json: unknown gate {g['gate']!r}")
        ids = [*g["approved"], *g["rejected"], *g["missing"]]
        for rid in ids:
            if rid not in known:
                raise ValueError(f"gates.json: {rid} is not a roster id")
            if ids.count(rid) > 1:
                raise ValueError(f"gates.json: {rid} is listed twice in gate {g['gate']}")
    for gate in GATES:
        names = json.loads(picks_file(gate).read_text(encoding="utf-8")) if picks_file(gate).is_file() else {}
        for rid in rejected_at(gate, gates):
            row = names.get(rid, {})
            if rid in before or any(n and n.startswith("p2") for n in (row.get("pick"), *row.get("others", ()))):
                raise ValueError(f"gates.json: {rid} has no pass left at gate {gate}, so it goes in missing, not rejected")
            before.add(rid)
    return gates


def members(gate: str, gates: list[dict]) -> list[str]:
    if gate == "pilot":
        return list(PILOT)
    retakes = rejected_at({"1": "pilot", "R": "8"}.get(gate) or str(int(gate) - 1), gates)
    if gate == "R":
        return retakes
    batches = json.loads(cs.BATCHES.read_text(encoding="utf-8"))["batches"]
    return [i for b in batches if b["batch"] == int(gate) for i in b["ids"] if i not in PILOT] + retakes


# ---------- (a) approve, (g) fit ----------

def fit(raw: Path) -> tuple[bytes, int]:
    """The WebP bytes and quality of the first ladder step within the cap (A-534)."""
    with Image.open(raw) as im:
        if im.size != SIZE:
            raise ValueError(f"{raw} is {im.width} x {im.height}, not 1536 x 1024")
        rgb = im.convert("RGB")
    for q in range(90, 49, -5):
        buf = io.BytesIO()
        rgb.save(buf, "WEBP", quality=q, method=6)
        if buf.tell() <= MAX_BYTES:
            return buf.getvalue(), q
    raise ValueError(f"{raw} is {buf.tell()} bytes at quality 50, over {MAX_BYTES}")


def approve(rid: str, take: Path, gate: str) -> None:
    if decisions(load_gates(SHEETS)).get(rid) != ("approved", gate):
        raise ValueError(f"gates.json does not approve it at gate {gate}")
    take, home, out = take.resolve(), (WORK / rid).resolve(), SHEETS / rid
    if take.parent != home or not TAKE.fullmatch(take.name):
        raise ValueError(f"{take} is not one of its takes")
    pick = json.loads(picks_file(gate).read_text(encoding="utf-8")).get(rid, {}).get("pick")
    if take.name != pick:
        raise ValueError(f"the {gate} board showed {pick}, not {take.name}")
    if out.exists():
        raise ValueError(f"{out} exists")
    job = json.loads((take / "job.json").read_text(encoding="utf-8"))
    raw, inputs = take / "generated.png", home / f"{RETRY.sub('', take.name)}-in"
    if job["route"] != ROUTE or job["status"] != "done" or job["artifact"]["sha256"] != cs.sha256(raw):
        raise ValueError(f"{take.name}/job.json is not a done {ROUTE} call for this generated.png")
    data, _ = fit(raw)
    stage = Path(tempfile.mkdtemp(prefix=f".{rid}.", dir=SHEETS))
    try:
        (stage / "sheet.webp").write_bytes(data)
        prov = {
            "role_id": rid, "route": job["route"], "model": job["requestedModel"],
            "codex_cli_version": job["cliRun"]["versionText"], "reservation_id": job["ledger"]["reservationId"],
            "prompt_sha256": cs.sha256(inputs / "prompt.txt"),
            "reference_sha256": {n: cs.sha256(inputs / n) for n in ("ref-rig.png", "ref-idle.png")},
            "raw_sha256": cs.sha256(raw), "file_sha256": cs.sha256(stage / "sheet.webp"), "take": take.name,
            "gate": gate, "date": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%MZ"), "disclosure": DISCLOSURE,
        }
        (stage / "provenance.json").write_text(json.dumps(prov, indent=1) + "\n", encoding="utf-8")
        if errs := check_sheet(rid, stage, {rid: ("approved", gate)}):
            raise ValueError("; ".join(errs))
        shutil.copy(raw, home / "approved.png")
        stage.chmod(0o755)  # mkdtemp makes it 0700
        stage.rename(out)
    except BaseException:
        shutil.rmtree(stage, ignore_errors=True)
        raise
    # The provenance is on disk; the chosen take goes last (FR-166).
    folders = [p for p in home.iterdir() if p.is_dir() and TAKE.fullmatch(p.name.removesuffix("-in"))]
    for p in sorted(folders, key=lambda p: (p == take, p.name)):
        shutil.rmtree(p)


# ---------- (b) validate, (c) totals ----------

def check_sheet(rid: str, folder: Path, decided: dict) -> list[str]:
    sheet, pf = folder / "sheet.webp", folder / "provenance.json"
    if not sheet.is_file() or not pf.is_file():
        return [f"{rid} sheet.webp or provenance.json is missing"]
    errs = []
    with Image.open(sheet) as im:
        if im.format != "WEBP" or cs.webp_lossless(sheet):
            errs.append(f"{rid} format is not lossy WebP")
        if im.size != SIZE:
            errs.append(f"{rid} size is {im.width} x {im.height}, not 1536 x 1024")
    if (n := sheet.stat().st_size) > MAX_BYTES:
        errs.append(f"{rid} sheet is {n} bytes, over {MAX_BYTES}")
    prov = json.loads(pf.read_text(encoding="utf-8"))
    errs += [f"{rid} provenance lacks {f}" for f in FIELDS if not prov.get(f)]
    for field, want in (("role_id", rid), ("route", ROUTE), ("disclosure", DISCLOSURE), ("file_sha256", cs.sha256(sheet))):
        if prov.get(field) != want:
            errs.append(f"{rid} {field} is {prov.get(field)!r}, not {want!r}")
    if w := sp.banned(json.dumps(prov, ensure_ascii=False)):
        errs.append(f"{rid} provenance holds the banned words {w!r}")
    if decided.get(rid) != ("approved", str(prov.get("gate"))):
        errs.append(f"{rid} no gate in gates.json approves it as its provenance says")
    return errs


def validate(sheets: Path, ids: list[str] | None, batch: str | None) -> list[str]:
    gates = load_gates(sheets)
    decided = decisions(gates)
    errs = []
    if batch:
        ids = []
        for rid in members(batch, gates):
            kind = decided.get(rid, (None,))[0]
            if kind == "approved":
                ids.append(rid)
            elif kind:
                print(f"{rid} {kind}")
            else:
                errs.append(f"{rid} has no gate decision")
    elif ids is None:
        ids = sorted({p.name for p in sheets.iterdir() if p.is_dir()} | {r for r, d in decided.items() if d[0] == "approved"})
    for rid in ids:
        errs += check_sheet(rid, sheets / rid, decided)
    print(f"checked {len(ids)} sheets")
    return errs


def totals() -> list[str]:
    decided = decisions(load_gates(SHEETS))
    approved = [r for r, d in decided.items() if d[0] == "approved" and (SHEETS / r / "sheet.webp").is_file()]
    missing = sorted(r for r, d in decided.items() if d[0] == "missing")
    size = sum(p.stat().st_size for p in SHEETS.glob("*/sheet.webp"))
    print(f"approved {len(approved)}, missing {len(missing)}: {' '.join(missing) or 'none'}; {size} bytes")
    errs = []
    if len(approved) + len(missing) != cs.ROLES_TOTAL:
        errs.append(f"approved + missing is {len(approved) + len(missing)}, not {cs.ROLES_TOTAL}")
    if size > MAX_TOTAL:
        errs.append(f"{size} bytes in all, over {MAX_TOTAL}")
    return errs


# ---------- (d) guard, (e) preflight, (f) ledger ----------

def guard(start: str) -> list[str]:
    changed = set()
    for argv, skip in ((["git", "diff", "--name-only", "--no-renames", "-z", f"{start}..HEAD"], 0),
                       (["git", "status", "--porcelain", "--no-renames", "--untracked-files=all", "-z"], 3)):
        r = subprocess.run(argv, cwd=REPO, capture_output=True, text=True)
        if r.returncode:
            raise ValueError(r.stderr.strip())
        changed |= {line[skip:] for line in r.stdout.split("\0") if line}
    print(f"{len(changed)} changed paths since {start}")
    return [f"{p} changed outside art/, tools/art/ and docs/" for p in sorted(changed)
            if not p.startswith(("art/", "tools/art/", "docs/"))]


def preflight() -> list[str]:
    errs = []
    r = run_cmd([sys.executable, str(FORGE / "route_media.py"), "resolve", "--kind", "image", "--route", ROUTE, "--references", "2"])
    if r.returncode:
        errs.append(f"{'TOOL_UNAVAILABLE' if r.returncode == 3 else 'resolve failed'}: {(r.stdout + r.stderr).strip()}")
    version = run_cmd(["codex", "--version"]).stdout.strip()
    free, used = sp.free_bytes(), sum(p.stat().st_size for p in WORK.rglob("*") if p.is_file())
    print(f"{version}; {free / sp.GIB:.1f} GiB free; work folder {used} bytes")
    if free < sp.MIN_FREE:
        errs.append(f"only {free / sp.GIB:.1f} GiB free, 10 GiB needed")
    if used > MAX_WORK:
        errs.append(f"{sp.WORK_REL} is {used} bytes, over {MAX_WORK}")
    return errs


def check_ledger(gate: str) -> list[str]:
    errs = []
    for rid in members(gate, load_gates(SHEETS)):
        rows = sp.reservations(rid)
        for res, rr in rows.items():
            if not any(r["status"] in ("done", "failed") for r in rr):
                errs.append(f"{rid} reservation {res} has no done or failed row")
            if any(r.get("reservedUsd") != 0.0 for r in rr):
                errs.append(f"{rid} reservation {res} is not at $0")
        if len(rows) > sp.MAX_ROLE_TAKES:
            errs.append(f"{rid} has {len(rows)} reservations, over {sp.MAX_ROLE_TAKES}")
        print(f"{rid} {len(rows)} reservations: {' '.join(rows) or 'none'}")
    return errs


def self_test() -> int:
    global SHEETS, WORK, REPO, run_cmd, MAX_TOTAL, MAX_WORK
    saved = SHEETS, WORK, REPO, run_cmd, sp.LEDGER, sp.free_bytes
    ok = True

    def expect(name, cond):
        nonlocal ok
        print(f"{'ok  ' if cond else 'FAIL'} {name}")
        ok &= bool(cond)

    def run(*args) -> tuple[int, str]:
        buf = io.StringIO()
        with contextlib.redirect_stderr(buf), contextlib.redirect_stdout(buf):
            code = main([str(a) for a in args])
        return code, buf.getvalue()

    def gates(*entries):
        SHEETS.mkdir(parents=True, exist_ok=True)
        (SHEETS / "gates.json").write_text(json.dumps({"gates": [
            {"date": "2026-12-22", "quote": "test", "approved": [], "rejected": {}, "missing": [], **e} for e in entries]}))

    def picks(gate, **chosen):
        picks_file(gate).parent.mkdir(parents=True, exist_ok=True)
        picks_file(gate).write_text(json.dumps({r: {"pick": p, "others": {}} for r, p in chosen.items()}))

    def take(rid, name, size=(1536, 1024), im=None):
        d, i = WORK / rid / name, WORK / rid / f"{RETRY.sub('', name)}-in"
        d.mkdir(parents=True)
        i.mkdir(exist_ok=True)
        (im or Image.effect_noise(size, 20).convert("RGB")).save(d / "generated.png")
        (d / "job.json").write_text(json.dumps({
            "route": "codex-cli", "requestedModel": "codex-image_gen", "status": "done",
            "ledger": {"reservationId": f"res-{rid}-{name}"}, "cliRun": {"versionText": "codex-cli 0.165.0"},
            "artifact": {"path": "generated.png", "sha256": cs.sha256(d / "generated.png")}}))
        for f in ("prompt.txt", "ref-rig.png", "ref-idle.png"):
            (i / f).write_bytes(f"{rid}{f}".encode())
        return d

    with tempfile.TemporaryDirectory() as td:
        t = Path(td)
        SHEETS, WORK, sp.LEDGER = t / "sheets", t / "work", t / "ledger.jsonl"
        sp.free_bytes = lambda: 50 * sp.GIB
        try:
            # (h) membership and gate rules
            sizes = [len(members(str(k), [])) for k in range(1, 9)]
            expect(f"(h) batch sizes {sizes}", sizes == [21, 25, 25, 25, 25, 25, 25, 20])
            expect("(h) pilot is the four ids", members("pilot", []) == list(PILOT))
            g = [{"gate": "pilot", "rejected": {"N172": "keep the hood"}}, {"gate": 8, "rejected": {"V075": "x"}}]
            expect("(h) batch 1 adds the pilot's rejected role", members("1", g)[-1] == "N172" and len(members("1", g)) == 22)
            expect("(h) batch 2 does not", "N172" not in members("2", g))
            expect("(h) R is gate 8's rejected", members("R", g) == ["V075"])
            expect("(h) a later entry of the same gate wins", "N172" not in members("1", [*g, {"gate": "pilot", "missing": ["N172"]}]))
            gates({"gate": "pilot", "rejected": {"N172": "a"}}, {"gate": 1, "rejected": {"N172": "b"}})
            code, o = run(SHEETS, "--all")
            expect("(h) a second rejection in 'rejected' is refused", code == 1 and "N172" in o)
            gates({"gate": "pilot", "rejected": {"N172": "a"}}, {"gate": 1, "missing": ["N172"]})
            expect("(h) a second rejection in 'missing' passes", run(SHEETS, "--all")[0] == 0)
            gates({"gate": "pilot", "approved": ["N172"], "missing": ["N172"]})
            expect("(h) one id in two lists of a gate is refused", run(SHEETS, "--all")[0] == 1)
            picks("pilot", N172="p2-t1")
            gates({"gate": "pilot", "rejected": {"N172": "a"}})
            code, o = run(SHEETS, "--all")
            expect("(h) rejected with no pass left is refused in 'rejected'", code == 1 and "N172" in o)
            gates({"gate": "pilot", "missing": ["N172"]})
            expect("(h) rejected with no pass left is accepted in 'missing'", run(SHEETS, "--all")[0] == 0
                   and "N172" not in members("1", load_gates(SHEETS)))
            picks_file("pilot").unlink()

            # (a) approve
            gates()
            d1, d2 = take("V001", "p1-t1"), take("V001", "p1-t2-r1")
            (WORK / "V001/p1-t2").mkdir()  # the failed call's folder
            raw = cs.sha256(d2 / "generated.png")
            picks("pilot", V001="p1-t2-r1", W076="p1-t1", I131="p1-t1")
            code, o = run("--approve", "V001", "--take", d2, "--gate", "pilot")
            expect("(a) no gate entry: refused, no folder", code == 1 and "V001" in o and not (SHEETS / "V001").exists())
            gates({"gate": "pilot", "approved": ["W076"]})
            expect("(a) gate without the id: refused", run("--approve", "V001", "--take", d2, "--gate", "pilot")[0] == 1
                   and not (SHEETS / "V001").exists() and d1.exists())
            gates({"gate": "pilot", "approved": ["V001"]}, {"gate": "pilot", "missing": ["V001"]})
            expect("(a) a later entry that overrides the approval: refused",
                   run("--approve", "V001", "--take", d2, "--gate", "pilot")[0] == 1)
            gates({"gate": "pilot", "approved": ["V001", "W076", "I131"], "rejected": {"N172": "keep the hood"}})
            w = take("W076", "p1-t1")
            expect("(a) another role's take is refused", run("--approve", "V001", "--take", w, "--gate", "pilot")[0] == 1)
            code, o = run("--approve", "V001", "--take", d1, "--gate", "pilot")
            expect("(a) a take the picks file does not name is refused", code == 1 and "p1-t2-r1" in o and d1.exists()
                   and not (SHEETS / "V001").exists())
            pf = picks_file("pilot")
            pf.rename(pf.with_suffix(".x"))
            expect("(a) no picks file: refused", run("--approve", "V001", "--take", d2, "--gate", "pilot")[0] == 1)
            pf.with_suffix(".x").rename(pf)
            job = (d2 / "job.json").read_text()
            (d2 / "job.json").write_text(job.replace('codex-cli"', 'gemini"', 1))
            expect("(a) a take from another route is refused", run("--approve", "V001", "--take", d2, "--gate", "pilot")[0] == 1
                   and not (SHEETS / "V001").exists())
            (d2 / "job.json").write_text(job)
            code, o = run("--approve", "V001", "--take", d2, "--gate", "pilot")
            expect(f"(a) approve exits 0 {o.strip()}", code == 0)
            sheet, prov = SHEETS / "V001/sheet.webp", json.loads((SHEETS / "V001/provenance.json").read_text())
            expect("(a) sheet is a lossy 1536 x 1024 WebP within the cap", Image.open(sheet).size == SIZE
                   and not cs.webp_lossless(sheet) and sheet.stat().st_size <= MAX_BYTES)
            expect("(a) provenance has every field, from the chosen take", set(FIELDS) <= set(prov) and prov["take"] == "p1-t2-r1"
                   and prov["reservation_id"] == "res-V001-p1-t2-r1" and prov["raw_sha256"] == raw
                   and prov["file_sha256"] == cs.sha256(sheet) and prov["disclosure"] == "image model output")
            expect("(a) only approved.png, the raw take, remains; failed calls go too",
                   [p.name for p in (WORK / "V001").iterdir()] == ["approved.png"] and cs.sha256(WORK / "V001/approved.png") == raw)
            expect("(a) a second approve is refused", run("--approve", "V001", "--take", d2, "--gate", "pilot")[0] == 1)
            small = take("I131", "p1-t1", (1024, 1024))
            expect("(a) a take of another size is refused", run("--approve", "I131", "--take", small, "--gate", "pilot")[0] == 1
                   and not (SHEETS / "I131").exists() and small.exists())

            # (g) fit
            code, o = run("--fit", w)
            expect(f"(g) fit prints bytes and quality: {o.strip()}", code == 0 and "bytes" in o and "quality" in o)
            noisy = take("W076", "p1-t2", im=Image.effect_noise(SIZE, 250).convert("RGB"))
            code, o = run("--fit", noisy)
            expect(f"(g) a take that never fits exits 1: {o.strip()}", code == 1 and "500000" in o)
            expect("(g) a take of another size exits 1", run("--fit", small)[0] == 1)

            # (b) validate
            for args in (("--batch", "pilot"), ("--all",), ("--ids", "V001,W076")):
                code, o = run(SHEETS, *args)
                expect(f"(b) {args[0]}: an approved role with no sheet fails", code == 1 and "W076" in o and "V001" not in o)
            expect("(b) --ids passes a good sheet", run(SHEETS, "--ids", "V001")[0] == 0)
            expect("(b) --batch 1 with no gate fails", run(SHEETS, "--batch", "1")[0] == 1)
            pf = SHEETS / "V001/provenance.json"
            good_prov, good_sheet = pf.read_bytes(), sheet.read_bytes()

            def bad(name, needle, **change):
                pf.write_text(json.dumps({k: v for k, v in {**prov, **change}.items() if v is not None}))
                code, o = run(SHEETS, "--ids", "V001")
                expect(f"(b) {name}: {o.strip()}", code == 1 and "V001" in o and needle in o)
                pf.write_bytes(good_prov)

            bad("missing field", "reservation_id", reservation_id=None)
            bad("disclosure not exact", "disclosure", disclosure="Image model output.")
            bad("sha256 mismatch", "file_sha256", file_sha256="0" * 64)
            bad("another route", "route", route="gemini")
            bad("banned word", "banned", model="official model")
            bad("no approving gate", "gate", gate="3")
            bad("another role's provenance", "role_id", role_id="W076")

            def bad_sheet(name, needle, data):
                sheet.write_bytes(data)
                pf.write_text(json.dumps({**prov, "file_sha256": cs.sha256(sheet)}))
                code, o = run(SHEETS, "--ids", "V001")
                expect(f"(b) {name}: {o.strip()}", code == 1 and needle in o)
                sheet.write_bytes(good_sheet)
                pf.write_bytes(good_prov)

            def enc(im, fmt, **kw):
                b = io.BytesIO()
                im.save(b, fmt, **kw)
                return b.getvalue()

            bad_sheet("wrong size", "size", enc(Image.new("RGB", (1024, 1024)), "WEBP"))
            bad_sheet("PNG bytes", "format", enc(Image.new("RGB", SIZE), "PNG"))
            bad_sheet("lossless WebP", "format", enc(Image.new("RGB", SIZE), "WEBP", lossless=True))
            bad_sheet("over 500,000 bytes", "bytes", enc(Image.effect_noise(SIZE, 250).convert("RGB"), "WEBP", quality=95))
            shutil.copytree(SHEETS / "V001", SHEETS / "V002")
            code, o = run(SHEETS, "--all")
            expect("(b) --all fails a folder no gate approved", code == 1 and "V002" in o)
            shutil.rmtree(SHEETS / "V002")

            # (c) totals
            ids = cs.roster_ids()
            code, o = run("--totals")
            expect("(c) totals short of 195 exits 1", code == 1 and "approved 1," in o)
            gates({"gate": "pilot", "approved": ["V001"]}, {"gate": 8, "missing": ids[1:]})
            code, o = run("--totals")
            expect("(c) 1 approved + 194 missing exits 0 and names them", code == 0 and "missing 194" in o and ids[-1] in o
                   and str(sheet.stat().st_size) in o)
            cap, MAX_TOTAL = MAX_TOTAL, 10
            expect("(c) over the total cap exits 1", run("--totals")[0] == 1)
            MAX_TOTAL = cap

            # (d) guard, in a scratch repository
            REPO = t / "repo"
            REPO.mkdir()

            def git(*a):
                return subprocess.run(["git", "-c", "user.name=t", "-c", "user.email=t@t.invalid", "-c", "commit.gpgsign=false", *a],
                                      cwd=REPO, check=True, capture_output=True, text=True).stdout.strip()

            def put(rel):
                (REPO / rel).parent.mkdir(parents=True, exist_ok=True)
                (REPO / rel).write_text("x")

            git("init", "-q")
            put("src/a.ts")
            git("add", ".")
            git("commit", "-qm", "start")
            start = git("rev-parse", "HEAD")
            for rel in ("art/a b.png", "tools/art/x.py", "docs/é.md"):
                put(rel)
            expect("(d) changes under art, tools/art and docs pass", run("--guard", start)[0] == 0)
            for rel in ("public/new.png", "src/b.ts", "tools/other.py", "README.md"):
                put(rel)
                code, o = run("--guard", start)
                expect(f"(d) working-tree change {rel} fails", code == 1 and rel in o)
                (REPO / rel).unlink()
            git("rm", "-q", "src/a.ts")
            expect("(d) a staged deletion under src fails", run("--guard", start)[0] == 1)
            git("commit", "-qm", "drop")
            expect("(d) a committed change under src fails", run("--guard", start)[0] == 1)
            expect("(d) an unknown start commit exits 1", run("--guard", "nope")[0] == 1)

            # (e) preflight
            calls = []

            def fake(rc, out):
                def f(argv):
                    calls.append(argv)
                    return subprocess.CompletedProcess(argv, *((0, "codex-cli 0.165.0\n", "") if argv[0] == "codex" else (rc, out, "")))
                return f

            run_cmd = fake(0, '{"status":"ok","route":"local:codex-cli"}')
            code, o = run("--preflight")
            expect(f"(e) preflight prints version, free space, folder size: {o.strip()!r}",
                   code == 0 and "codex-cli 0.165.0" in o and "50.0 GiB free" in o and "work folder" in o)
            run_cmd = fake(3, '{"status":"no-route"}')
            calls.clear()
            code, o = run("--preflight")
            expect("(e) no image tool exits 1 and makes no image call", code == 1 and "TOOL_UNAVAILABLE" in o
                   and all("resolve" in c or c[0] == "codex" for c in calls))
            run_cmd = fake(0, "{}")
            sp.free_bytes = lambda: 9 * sp.GIB
            code, o = run("--preflight")
            expect("(e) 9 GiB free exits 1 and prints it", code == 1 and "9.0 GiB" in o)
            sp.free_bytes = lambda: 50 * sp.GIB
            expect("(e) the work folder cap is 3,000,000,000 bytes", MAX_WORK == 3_000_000_000)
            cap, MAX_WORK = MAX_WORK, 10
            expect("(e) work folder over the cap exits 1", run("--preflight")[0] == 1)
            MAX_WORK = cap

            # (f) ledger
            gates()

            def ledger(*rows):
                sp.LEDGER.write_text("".join(json.dumps({
                    "ts": f"2026-12-22T01:0{n}:00.000Z", "reservationId": i, "status": s, "reservedUsd": usd,
                    "jobDir": f"{sp.WORK_REL}/{rid}/p1-t1"}) + "\n" for n, (rid, i, s, usd) in enumerate(rows)))

            ledger(("V001", "r1", "reserved", 0.0), ("V001", "r1", "done", 0.0), ("W076", "r2", "reserved", 0.0),
                   ("W076", "r2", "failed", 0.0), ("V002", "r3", "reserved", 0.0))
            code, o = run("--ledger", "pilot")
            expect("(f) settled $0 rows pass and print ids", code == 0 and "r1" in o and "r2" in o and "r3" not in o)
            ledger(("V001", "r1", "reserved", 0.0))
            expect("(f) an open reservation exits 1", run("--ledger", "pilot")[0] == 1)
            ledger(("V001", "r1", "reserved", 0.0), ("V001", "r1", "unknown", 0.0))
            expect("(f) an unknown outcome exits 1", run("--ledger", "pilot")[0] == 1)
            ledger(("V001", "r1", "reserved", 0.2), ("V001", "r1", "done", 0.2))
            expect("(f) a paid row exits 1", run("--ledger", "pilot")[0] == 1)

            def many(n):
                sp.LEDGER.write_text("".join(json.dumps({
                    "ts": "2026-12-22T01:00:00.000Z", "reservationId": str(i), "status": s, "reservedUsd": 0.0,
                    "jobDir": f"{sp.WORK_REL}/V001/p1-t1" + (f"-r{i}" if i else "")}) + "\n"
                    for i in range(n) for s in ("reserved", "done")))
                return run("--ledger", "pilot")[0]

            expect("(f) six reservations pass, seven exit 1, -rN retries counted", (many(6), many(7)) == (0, 1))
            expect("no mode exits 2 (usage)", run()[0] == 2)
        finally:
            SHEETS, WORK, REPO, run_cmd, sp.LEDGER, sp.free_bytes = saved
    print("self-test", "PASS" if ok else "FAIL")
    return 0 if ok else 1


def main(argv=None) -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("sheets", nargs="?", type=Path)
    mode = ap.add_mutually_exclusive_group()
    mode.add_argument("--preflight", action="store_true")
    mode.add_argument("--fit", type=Path, metavar="TAKE_DIR")
    mode.add_argument("--ledger", choices=GATES, metavar="GATE")
    mode.add_argument("--approve", metavar="ID")
    mode.add_argument("--ids")
    mode.add_argument("--batch", choices=GATES, metavar="GATE")
    mode.add_argument("--all", action="store_true")
    mode.add_argument("--totals", action="store_true")
    mode.add_argument("--guard", metavar="START")
    mode.add_argument("--self-test", action="store_true")
    ap.add_argument("--take", type=Path)
    ap.add_argument("--gate", choices=GATES)
    a = ap.parse_args(argv)
    if a.self_test:
        return self_test()
    try:
        errs = []
        if a.preflight:
            errs = preflight()
        elif a.fit:
            data, q = fit(a.fit / "generated.png")
            print(f"{a.fit} {len(data)} bytes at quality {q}")
        elif a.ledger:
            errs = check_ledger(a.ledger)
        elif a.approve and a.take and a.gate:
            approve(a.approve, a.take, a.gate)
        elif a.totals:
            errs = totals()
        elif a.guard:
            errs = guard(a.guard)
        elif a.sheets and (a.ids or a.batch or a.all):
            errs = validate(a.sheets, a.ids.split(",") if a.ids else None, a.batch)
        else:
            ap.print_usage(sys.stderr)
            return 2
    except (ValueError, OSError, KeyError) as e:
        errs = [f"{a.approve or 'error:'} {e}"]
    for e in errs:
        print(e, file=sys.stderr)
    return 1 if errs else 0


if __name__ == "__main__":
    sys.exit(main())
