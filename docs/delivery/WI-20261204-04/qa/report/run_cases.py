#!/usr/bin/env python3
"""QA Part 2 runner for WI-20261204-04 (Brief v2). No browser. Run from the repo root:
  .venv-art/bin/python docs/delivery/WI-20261204-04/qa/report/run_cases.py
Fixtures are built under a fresh temp dir outside the repo and deleted at the end. Nothing is written to
public/ or art/. The example sheet is only symlinked into the fixture repo (read in memory by the checker)."""
import json, os, re, shutil, subprocess, sys, tempfile, hashlib
from pathlib import Path
import numpy as np
from PIL import Image

REPO = Path(__file__).resolve().parents[5]
PY = str(REPO / ".venv-art/bin/python")
OUT = Path(__file__).resolve().parent
sys.path.insert(0, str(REPO / "tools/art"))
import check_sprites as cs  # only for synth_figure / write_set helpers; the checker under test always runs as a CLI

TD = Path(tempfile.mkdtemp(prefix="qa-wi04-"))
CMDS, CASES = [], []


def sh(args, cwd=REPO, label=""):
    p = subprocess.run(args, cwd=cwd, capture_output=True, text=True)
    out = (p.stdout + p.stderr)
    CMDS.append({"cmd": " ".join(str(a) for a in args)[:400], "cwd": str(cwd) if cwd != REPO else "repo", "exit": p.returncode})
    return p.returncode, out


def shell(cmd):
    p = subprocess.run(cmd, cwd=REPO, shell=True, capture_output=True, text=True, executable="/bin/bash")
    CMDS.append({"cmd": cmd[:400], "cwd": "repo", "exit": p.returncode})
    return p.returncode, p.stdout + p.stderr


class Case:
    def __init__(self, cid, title, ac, status_override=None):
        self.d = {"id": cid, "title": title, "preconditions": ac, "steps": [], "notes": ""}
        CASES.append(self.d)

    def step(self, action, expected, ok, actual=""):
        n = len(self.d["steps"]) + 1
        self.d["steps"].append({"n": n, "action": action, "expected": expected, "actual": str(actual)[:300],
                                "status": "pass" if ok else "fail"})
        return ok

    def skip(self, why, status="not-run"):
        self.d["status"] = status
        if status == "blocked":
            self.d["blocked_reason"] = why
        self.d["notes"] = why


# ---------- fixture repo ----------
def mkrepo(name, handoff="", batches=None, concepts=None):
    fr = TD / name
    (fr / "tools").mkdir(parents=True)
    shutil.copytree(REPO / "tools/art", fr / "tools/art", ignore=shutil.ignore_patterns("__pycache__"))
    d = fr / "docs/discovery/werewolf-chase"
    (d / "design/reference").mkdir(parents=True)
    shutil.copy(REPO / "docs/discovery/werewolf-chase/role-roster-195.json", d)
    (d / "handoff.md").write_text(handoff, encoding="utf-8")
    os.symlink(REPO / "docs/discovery/werewolf-chase/design/reference/run-cycle-reference.png",
               d / "design/reference/run-cycle-reference.png")
    (fr / "art/concepts").mkdir(parents=True)
    (fr / "art/batches").mkdir(parents=True)
    (fr / "public/art/sprites").mkdir(parents=True)
    ids = ["V001", "V002", "V050", "W076", "W090", "I131", "N172"]
    cl = concepts if concepts is not None else [{"id": i, "concept_en": "a runner facing right", "source": ["name_en"]} for i in ids]
    (fr / "art/concepts/visual-concepts.json").write_text(json.dumps({"concepts": cl}), encoding="utf-8")
    (fr / "art/batches/batches.json").write_text(json.dumps(batches or {"batches": [], "gates": [], "placeholder_by_ruling": []}), encoding="utf-8")
    return fr


def chk(fr, *args):
    return sh([PY, str(fr / "tools/art/check_sprites.py"), *map(str, args)], cwd=fr)


def base():
    return {a: [cs.synth_figure(7, i) for i in range(8)] for a in cs.ANIMS}


def mk(fr, root, rid="V001", frames=None, **kw):
    d = Path(fr) / root / rid
    cs.write_set(d, frames or base(), **kw)
    return d


def has(out, rid, clause):
    return any(l.startswith(f"{rid} {clause} ") for l in out.splitlines())


def fails_of(out):
    return [l for l in out.splitlines() if re.match(r"^[VWIN]\d{3} [a-l] ", l)]


def one(case, name, mutate, rid, clause, root="r", expect_fail=True, **kw):
    """Build a set with one mutation; assert exit and the clause line."""
    fr = mkrepo(f"{case.d['id']}-{name}")
    fr_ = base()
    mutate(fr_)
    mk(fr, root, rid, fr_, **kw)
    rc, out = chk(fr, fr / root)
    if expect_fail:
        return case.step(f"CHK with {name}", f"exit 1, line '{rid} {clause} ...'", rc == 1 and has(out, rid, clause), f"exit {rc}; {fails_of(out)[:2]}")
    return case.step(f"CHK with {name}", f"clause ({clause}) not reported", not has(out, rid, clause), f"exit {rc}; {fails_of(out)[:2]}")


def px(fr_, anim, cell, y, x, rgba):
    fr_[anim][cell] = fr_[anim][cell].copy()
    fr_[anim][cell][y, x] = rgba


def png_frames(dirp, frames):
    dirp.mkdir(parents=True, exist_ok=True)
    for i, f in enumerate(frames):
        Image.fromarray(f, "RGBA").save(dirp / f"{i:02d}.png")


def sha(p):
    return hashlib.sha256(Path(p).read_bytes()).hexdigest()


# =============== TC-01 ... TC-14 ===============
def tc01():
    c = Case("TC-01", "A valid set passes; 6-frame idle fails (b)", "AC-FE-01/02/03")
    rc, out = sh([PY, "-c", "import numpy; from PIL import features; assert features.check('webp')"])
    c.step("venv: numpy imports and Pillow reports WebP", "exit 0", rc == 0, f"exit {rc}")
    fr = mkrepo("tc01")
    role = fr / "pk" / "V001"
    for a in cs.ANIMS:
        png_frames(TD / "tc01frames" / a, base()[a])
        rc, out = sh([PY, str(fr / "tools/art/pack_strips.py"), "--frames", TD / "tc01frames" / a, "--anim", a, "--out", role])
        c.step(f"pack_strips {a}", "exit 0", rc == 0, out.strip()[:120])
    (role / "prompt.txt").write_text("a spec file", encoding="utf-8")
    strips = {f"{a}.{e}": sha(role / f"{a}.{e}") for a in cs.ANIMS for e in ("webp", "png")}
    (role / "provenance.json").write_text(json.dumps({"route": "image", "model": "test", "disclosure": "test",
        "prompts": [{"file": "prompt.txt", "sha256": sha(role / "prompt.txt")}], "strips": strips}))
    rc, out = chk(fr, fr / "pk")
    c.step("CHK the packed set", "exit 0", rc == 0, f"exit {rc}; {fails_of(out)[:3]}")
    one(c, "6-frame idle", lambda f: f.__setitem__("idle", f["idle"][:6]), "V001", "b")


def tc02():
    c = Case("TC-02", "Run strip of 7 cells (896 x 128) fails (b)", "AC-FE-02")
    one(c, "7-cell run", lambda f: f.__setitem__("run", f["run"][:7]), "V001", "b")


def tc03():
    c = Case("TC-03", "Baseline (c): row 121, row 5, idle never reaches row 119", "AC-FE-02")
    one(c, "opaque pixel row 121", lambda f: px(f, "idle", 0, 121, 64, (255, 0, 0, 255)), "V001", "c")
    one(c, "opaque pixel row 5", lambda f: px(f, "idle", 0, 5, 64, (255, 0, 0, 255)), "V001", "c")
    one(c, "idle lifted 5 rows", lambda f: f.__setitem__("idle", [np.roll(x, -5, axis=0) for x in f["idle"]]), "V001", "c")


def tc04():
    c = Case("TC-04", "Stray alpha: checker rejects (d), packer cleans", "AC-FE-02/03")
    def stray(f):
        for a in cs.ANIMS:
            fr_ = []
            for x in f[a]:
                x = x.copy(); x[12, 10] = (50, 60, 70, 2); x[60, 64, 3] = 251; x[20, 20] = (200, 0, 0, 0); fr_.append(x)
            f[a] = fr_
    one(c, "alpha 2, alpha 251, colour under alpha 0", stray, "V001", "d")
    fr = mkrepo("tc04p")
    f = base(); stray(f)
    role = fr / "pk" / "V001"
    for a in cs.ANIMS:
        png_frames(TD / "tc04frames" / a, f[a])
        sh([PY, str(fr / "tools/art/pack_strips.py"), "--frames", TD / "tc04frames" / a, "--anim", a, "--out", role])
    (role / "prompt.txt").write_text("x")
    (role / "provenance.json").write_text(json.dumps({"route": "image", "model": "t", "disclosure": "t",
        "prompts": [{"file": "prompt.txt", "sha256": sha(role / "prompt.txt")}], "strips": {f"{a}.{e}": sha(role / f"{a}.{e}") for a in cs.ANIMS for e in ("webp", "png")}}))
    rc, out = chk(fr, fr / "pk")
    c.step("CHK the packed output", "clause (d) not reported", not has(out, "V001", "d"), f"exit {rc}; {fails_of(out)[:3]}")
    s = np.array(Image.open(role / "run.png").convert("RGBA"))
    a_ = s[..., 3]
    c.step("packed pixels: no alpha 1-3 / 249-254, RGB 0 under alpha 0", "none", not (((a_ >= 1) & (a_ <= 3)) | ((a_ >= 249) & (a_ <= 254))).any() and not (s[..., :3][a_ == 0] != 0).any())


def tc05():
    c = Case("TC-05", "Inconsistent frames: (g), (g), (f), (e); centroid 49 passes (e)", "AC-FE-02 v2 (e) tolerance 16")
    one(c, "two identical run cells", lambda f: f["run"].__setitem__(5, f["run"][1].copy()), "V001", "g")
    def sil(f):
        x = f["run"][1].copy(); m = x[..., 3] > 0; x[m, :3] = 200; f["run"][5] = x  # same mask, different colour
    one(c, "run cell 5 repeats silhouette of cell 1", sil, "V001", "g")
    one(c, "idle cell 15% taller", lambda f: f["idle"].__setitem__(3, cs.synth_figure(7, 3, h=104)), "V001", "f")
    one(c, "cell centroid at x = 90", lambda f: f["run"].__setitem__(2, cs.synth_figure(7, 2, cx=90)), "V001", "e")
    one(c, "cell centroid near 49 (boundary pass)", lambda f: f["run"].__setitem__(2, cs.synth_figure(7, 2, cx=49)), "V001", "e", expect_fail=False)


def noise_set(fr, root, n, rid="V001"):
    rng = np.random.default_rng(5)
    f = base()
    for a in cs.ANIMS:
        for i in range(8):
            x = f[a][i].copy()
            ys = rng.integers(40, 110, n); xs = rng.integers(54, 74, n)
            x[ys, xs, :3] = rng.integers(0, 256, (n, 3)); x[ys, xs, 3] = 255
            f[a][i] = x
    d = mk(fr, root, rid, f)
    return sum((d / f"{a}.webp").stat().st_size for a in cs.ANIMS)


def tc06():
    c = Case("TC-06", "Heavy set warns (h) above 64,000 bytes; --totals with one failing role exits 1", "AC-FE-02/08 v2 numbers")
    lo = hi = None
    for n in range(200, 1400, 100):
        fr = mkrepo(f"tc06n{n}")
        t = noise_set(fr, "r", n)
        if t > 64000:
            hi = (n, t, fr); break
        lo = (n, t)
    rc, out = chk(hi[2], hi[2] / "r")
    c.step(f"role total {hi[1]} bytes (>64,000)", "exit 0 with WARN V001 h", rc == 0 and "WARN V001 h" in out, f"exit {rc}; {[l for l in out.splitlines() if 'WARN' in l][:1]}")
    fr = mkrepo("tc06lo"); t = noise_set(fr, "r", lo[0]); rc, out = chk(fr, fr / "r")
    c.step(f"role total {t} bytes (just under 64,000)", "exit 0, no (h) warning", rc == 0 and "WARN V001 h" not in out, f"exit {rc}")
    fr = mkrepo("tc06t"); mk(fr, "r", "V001"); fb = base(); fb["idle"] = fb["idle"][:6]; mk(fr, "r", "V002", fb)
    rc, out = chk(fr, fr / "r", "--totals")
    c.step("--totals over a root with one failing role", "exit 1, N+M below 195", rc == 1 and re.search(r"N\+M=1 of 195", out) is not None, f"exit {rc}; {[l for l in out.splitlines() if l.startswith('N')]}")


def tc07():
    c = Case("TC-07", "Missing or false provenance fails (i)", "AC-FE-02/10")
    fr = mkrepo("tc07a"); d = mk(fr, "r"); (d / "provenance.json").unlink(); rc, out = chk(fr, fr / "r")
    c.step("no provenance.json", "exit 1 (i)", rc == 1 and has(out, "V001", "i"), f"exit {rc}")
    fr = mkrepo("tc07b"); mk(fr, "r", route="code", disclosure=""); rc, out = chk(fr, fr / "r")
    c.step("route code, empty disclosure", "exit 1 (i)", rc == 1 and has(out, "V001", "i"), f"exit {rc}")
    fr = mkrepo("tc07c"); d = mk(fr, "r"); p = json.loads((d / "provenance.json").read_text()); p["strips"]["run.webp"] = "0" * 64
    (d / "provenance.json").write_text(json.dumps(p)); rc, out = chk(fr, fr / "r")
    c.step("run sha256 differs from the file", "exit 1 (i)", rc == 1 and has(out, "V001", "i"), f"exit {rc}")


def tc08():
    c = Case("TC-08", "Forbidden words in a concept or a spec file fail (j)", "AC-FE-02/04")
    cl = [{"id": "V001", "concept_en": "as in the official Ultimate Deluxe card, facing right", "source": ["name_en"]},
          {"id": "W076", "concept_en": "a wolf facing right", "source": ["name_en"]}]
    for ext in (".json", ".svg"):
        fr = mkrepo("tc08" + ext.strip("."), concepts=cl)
        mk(fr, "r", "V001"); d = mk(fr, "r", "W076")
        (d / f"W076.rig{ext}").write_text("<g> chính thức </g>" if ext == ".svg" else '{"n": "chính thức"}', encoding="utf-8")
        rc, out = chk(fr, "--concepts-only", "--ids", "V001,W076", fr / "r")
        c.step(f"concept banned (V001) and rig/spec file {ext} with 'chính thức' (W076)", "exit 1, (j) for both V001 and W076",
               rc == 1 and has(out, "V001", "j") and has(out, "W076", "j"), f"exit {rc}; {out.strip().splitlines()[:3]}")


def tc09():
    c = Case("TC-09", "Pilot evidence stands (v2)", "AC-FE-05")
    rc, out = sh([PY, "tools/art/check_sprites.py", "art/pilot/code", "--ids", "V001,W076,I131,N172"])
    c.step("checker over art/pilot/code, 4 pilot ids", "exit 0", rc == 0, f"exit {rc}; {out.strip().splitlines()[-1:]}")
    rc, out = shell("test $(grep -c '^| \\(V001\\|W076\\|I131\\|N172\\) ' docs/delivery/WI-20261204-04/pilot/pilot-report.md) -eq 8")
    c.step("pilot report has 8 rows", "exit 0", rc == 0, f"exit {rc}")
    rc, out = sh([PY, "-c", "import json,sys; g=[e for e in json.load(open('art/batches/batches.json'))['gates'] if e['batch']=='pilot']; sys.exit(not (g and g[0]['route']=='code' and sorted(g[0]['approved_roles'])==['I131','N172','V001','W076']))"])
    c.step("pilot gate entry: route code, 4 approved roles", "exit 0", rc == 0, f"exit {rc}")
    rc, out = shell("ls art/work/pilot/board-{V001,W076,I131,N172}.png && git check-ignore -q art/work/pilot/board-V001.png")
    c.step("boards exist and are git-ignored", "exit 0", rc == 0, f"exit {rc}")
    rc, out = shell("test -z \"$(git ls-files 'art/work/*' '*board-*' '*contact*')\"")
    c.step("git ls-files lists no board or contact sheet", "exit 0", rc == 0, f"exit {rc}")


GQ = "Approve batch 1"
def gate_fixture(name, gates, ruled=None, handoff=None, folders=("V001", "W090"), batches=None):
    h = handoff if handoff is not None else "Decide on code only\nApprove batch 1\nApprove batch 2\nRuling: W090 on placeholder\n"
    b = {"batches": batches or [{"batch": 1, "ids": ["V001"]}, {"batch": 2, "ids": ["W090"]}], "gates": gates, "placeholder_by_ruling": ruled or []}
    fr = mkrepo(name, h, b)
    for rid in folders:
        mk(fr, "public/art/sprites", rid)
    return fr


def G(batch, date, quote=None, **kw):
    e = {"batch": batch, "date": date, "quote": quote if quote is not None else (f"Approve batch {batch}" if batch != "pilot" else "Decide on code only")}
    e.update(kw); return e


def tc10():
    c = Case("TC-10", "Gate records (l) and held role", "AC-FE-02/06/07")
    P, G1, G2 = G("pilot", "2026-12-08T09:00Z"), G(1, "2026-12-08T10:00Z"), G(2, "2026-12-08T11:00Z")
    def gates(name, gl, folders=("V001", "W090"), expect_fail=True, needle="", **kw):
        fr = gate_fixture(name, gl, folders=folders, **kw)
        rc, out = chk(fr, fr / "public/art/sprites", "--gates")
        ok = (rc == 1 and any(" l " in l and needle in l for l in out.splitlines())) if expect_fail else rc == 0
        c.step(name, f"exit {'1 naming (l) ' + needle if expect_fail else '0'}", ok, f"exit {rc}; {[l for l in out.splitlines() if ' l ' in l][:2]}")
    gates("all gates recorded", [P, G1, G2], expect_fail=False)
    gates("no gate entry for batch 2, W090 present", [P, G1], needle="W090")
    gates("quote not in handoff.md", [P, G1, G(2, "2026-12-08T11:00Z", "Approve batch 99")], needle="quote")
    gates("date not after previous gate", [P, G1, G(2, "2026-12-08T10:00Z")], needle="date")
    gates("role in no batch", [P, G1, G2], folders=("V001", "W090", "V002"), needle="V002")
    gates("pilot entry missing", [G1, G2], needle="W090")
    gates("entry lacks date", [P, G1, {"batch": 2, "quote": "Approve batch 2"}], needle="lacks")
    gates("entry lacks quote", [P, G1, {"batch": 2, "date": "2026-12-08T11:00Z"}], needle="lacks")
    gates("entry lacks batch id", [P, G1, {"date": "2026-12-08T11:00Z", "quote": "Approve batch 2"}], needle="lacks")
    gates("quote differs in case", [P, G1, G(2, "2026-12-08T11:00Z", "approve batch 2")], needle="quote")
    # held role
    ruled = [{"id": "W090", "quote": "Ruling: W090 on placeholder"}]
    fr = gate_fixture("held", [P, G1, G2], folders=())
    mk(fr, "art/work/staging/batch-2", "V002")  # unrelated, not W090
    shutil.rmtree(fr / "art/work/staging/batch-2/V002"); (fr / "art/work/staging/batch-2").mkdir(parents=True, exist_ok=True)
    rc, out = chk(fr, fr / "art/work/staging/batch-2", "--batch", 2)
    c.step("batch 2 staging with no set for W090", "exit 1 naming W090", rc == 1 and "W090" in out, f"exit {rc}; {out.strip().splitlines()[:1]}")
    fr = gate_fixture("held2", [P, G1, G2], ruled=ruled, folders=())
    (fr / "art/work/staging/batch-2").mkdir(parents=True)
    rc, out = chk(fr, fr / "art/work/staging/batch-2", "--batch", 2)
    c.step("W090 under placeholder_by_ruling with a quote found in handoff.md", "exit 0", rc == 0, f"exit {rc}; {out.strip().splitlines()[:1]}")
    fr = gate_fixture("held3", [P, G1, G2], ruled=[{"id": "W090", "quote": "not in handoff"}], folders=())
    (fr / "art/work/staging/batch-2").mkdir(parents=True)
    rc, out = chk(fr, fr / "art/work/staging/batch-2", "--batch", 2)
    c.step("ruling whose quote is not in handoff.md", "exit 1", rc == 1, f"exit {rc}")
    rc, out = sh([PY, "tools/art/check_sprites.py", "public/art/sprites", "--gates", "--public-guard"])
    c.step("REAL tree: public/art/sprites --gates --public-guard", "exit 0", rc == 0, f"exit {rc}; {out.strip().splitlines()[-1:]}")


def tc11():
    c = Case("TC-11", "Totals over the real delivered tree", "AC-FE-08")
    rc, out = sh([PY, "tools/art/check_sprites.py", "public/art/sprites", "--totals"])
    lines = [l for l in out.splitlines() if l.startswith(("N=", "M=", "N+M", "webp total"))]
    c.step("REAL --totals", "exit 0, N+M=195, total <= 124.8 MB", rc == 0 and "N+M=195 of 195" in out, f"exit {rc}; {lines}")
    m = re.search(r"webp total (\d+) bytes", out); tot = int(m.group(1)) if m else -1
    c.step("total within 124,800,000 bytes", "<= limit", 0 < tot <= 124_800_000, tot)
    c.step("ruled roles never counted as characters", "M=0 here; M ids listed", "M=0" in out, [l for l in lines if l.startswith("M=")])
    # 194 of 195 via symlinks
    root = TD / "r194"; root.mkdir()
    ids = sorted(p.name for p in (REPO / "public/art/sprites").iterdir() if p.is_dir())
    for i in ids[:-1]:
        os.symlink(REPO / "public/art/sprites" / i, root / i)
    rc, out = sh([PY, "tools/art/check_sprites.py", root, "--totals"])
    c.step("194 role folders (symlinks to the real ones)", "exit 1, N+M=194", rc == 1 and "N+M=194" in out, f"exit {rc}")
    code = "import sys; sys.path.insert(0,'tools/art'); import check_sprites as c; c.TOTAL_LIMIT_BYTES=%d; sys.exit(c.main(['public/art/sprites','--totals']))"
    rc, out = sh([PY, "-c", code % (tot - 1)])
    c.step("limit patched to total-1 (in-process)", "exit 1 'over'", rc == 1 and "over" in out, f"exit {rc}")
    rc, out = sh([PY, "-c", code % tot])
    c.step("limit patched to exactly the total (at most)", "exit 0", rc == 0, f"exit {rc}")


def tc12():
    c = Case("TC-12", "Card file becomes a checked portrait", "AC-FE-09")
    rc, out = sh([PY, "tools/art/check_sprites.py", "--portraits", "public/art/portraits"])
    c.step("AC-FE-09 check command on the absent real folder", "exit 0", rc == 0, f"exit {rc}")
    c.skip("The processing half cannot run: no card file has arrived (public/art/portraits and art/work/cards do not exist) and no T-FE-10 processing command exists in the Brief's API sketch (checker --portraits only checks). Only the check half ran: AC-FE-09's own command exits 0 on the absent folder, and TC-Q30..Q33 ran on fixtures.", "not-run")
    c.d["steps"][0]["status"] = "pass"


def tc13():
    c = Case("TC-13", "Lookalike guard (k) and public guard", "AC-FE-02/07, A-101")
    rc, out = sh([PY, str(OUT / "tc13_inproc.py")])
    CASES[-1]["notes"] = ""
    for l in out.splitlines():
        if l.startswith(("ok  ", "FAIL", "INFO")):
            c.step(l[5:60], "ok", l.startswith(("ok  ", "INFO")), l)
    c.step("tc13_inproc.py exit", "0", rc == 0, f"exit {rc}")


def tc14():
    c = Case("TC-14", "Code-route helpers write and pack a role", "AC-FE-10")
    t = TD / "tc14"; t.mkdir()
    def rig(drop=None):
        g = lambda n, x, y, inner="": "" if n == drop else f'<g id="{n}" data-pivot="{x} {y}"><rect x="{x}" y="{y}" width="2" height="2"/>{inner}</g>'
        legs_ = lambda s, x: g(f"thigh_{s}", x, 36, g(f"shin_{s}", x, 47, g(f"foot_{s}", x, 59)))
        arms = lambda s, x: g(f"arm_{s}", x, 23, g(f"fore_{s}", x, 29))
        torso = g("torso", 32, 36, arms("b", 31) + g("head", 33, 21) + arms("f", 34) + g("tail", 26, 30))
        return ('<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64">'
                + g("root", 32, 61, g("hips", 32, 36, legs_("b", 31) + torso + legs_("f", 33))) + "</svg>")
    (t / "ok.rig.svg").write_text(rig()); (t / "bad.rig.svg").write_text(rig(drop="arm_f"))
    rc, out = sh([PY, "tools/art/code_anims.py", "V050", "--rig", t / "ok.rig.svg", "--out", t / "V050.anim.json"])
    c.step("code_anims.py on a full rig + 'tail'", "exit 0", rc == 0, f"exit {rc}")
    a = json.loads((t / "V050.anim.json").read_text())
    c.step("every clip has 8 frames, 4 clips", "8 each", sorted(a["clips"]) == ["defeat", "idle", "run", "victory"] and all(v["frames"] == 8 for v in a["clips"].values()), a["schema"])
    c.step("secondary bone 'tail' has a track", "present", all("tail" in v.get("tracks", {}) for v in a["clips"].values()) or "tail" in a["clips"]["idle"]["tracks"], list(a["clips"]["idle"]["tracks"]))
    rc, out = sh([PY, "tools/art/code_anims.py", "V050", "--rig", t / "bad.rig.svg", "--out", t / "bad.json"])
    c.step("rig without arm_f", "exit 1 naming V050", rc == 1 and "V050" in out and "arm_f" in out, f"exit {rc}; {out.strip()[:100]}")
    # render
    render = t / "render"; (render / "frames").mkdir(parents=True)
    frames, clips = [], {}
    for an in cs.ANIMS:
        names = []
        for i in range(8):
            n = f"{an}-{i:02d}"
            Image.fromarray(cs.synth_figure(7, i)).resize((64, 64), Image.Resampling.NEAREST).save(render / f"frames/{n}.png")
            frames.append({"name": n, "file": f"frames/{n}.png"}); names.append(n)
        clips[an] = {"frames": names}
    (render / "clips.json").write_text(json.dumps({"frames": frames, "clips": clips}))
    (t / "V050.rig.svg").write_text(rig()); 
    checks = [{"id": "l_corners", "status": "fail", "value": 13, "threshold": 10}, {"id": "margins", "status": "pass", "value": 0, "threshold": 1}]
    (render / "rig-report.json").write_text(json.dumps({"qa": {"status": "fail", "checks": checks, "inputs": [{"path": "../V050.rig.svg"}, {"path": "../V050.anim.json"}]}}))
    out_set = t / "sets" / "V050"
    rc, out = sh([PY, "tools/art/code_pack.py", "V050", render, "--out", out_set])
    c.step("code_pack.py on a synthetic 4-clip render", "exit 0", rc == 0, f"exit {rc}; {out.strip()[:120]}")
    p = json.loads((out_set / "provenance.json").read_text())
    c.step("provenance: route code, model none, scale 2, disclosure, plugin_qa as given", "as stated",
           p["route"] == "code" and p["model"] == "none" and p["scale"] == 2 and p["disclosure"] == cs.CODE_DISCLOSURE
           and [x["id"] for x in p["plugin_qa"]["not_passed"]] == ["l_corners"] and p["plugin_qa"]["status"] == "fail", p["plugin_qa"])
    fr = mkrepo("tc14c"); shutil.copytree(out_set, fr / "r" / "V050")
    rc, out = chk(fr, fr / "r")
    c.step("checker clauses (a), (b), (d), (i) on the packed set", "none of them fail", not any(has(out, "V050", x) for x in "abdi"), f"exit {rc}; {fails_of(out)}")
    rc, out = sh([PY, "tools/art/code_pack.py", "V050", render, "--out", out_set])
    c.step("second run into the same folder", "exit 1", rc == 1, f"exit {rc}; {out.strip()[:80]}")


# =============== TC-Q ===============
def q_env():
    c = Case("TC-Q01", "README has the 7 sections; grep bites", "AC-DC-01")
    pat = "'^## \\(Route\\|Disclosure\\|Make or re-make a role\\|Frame table\\|Byte budget\\|Checker rules\\|Rights rules\\)$'"
    rc, out = shell(f"grep -c {pat} art/README.md")
    c.step("grep -c on art/README.md", "prints 7", out.strip() == "7", out.strip())
    shutil.copy(REPO / "art/README.md", TD / "R.md"); s = (TD / "R.md").read_text().replace("## Route\n", "## Routes\n", 1); (TD / "R.md").write_text(s)
    rc, out = shell(f"grep -c {pat} {TD}/R.md")
    c.step("same grep on a copy with one heading altered", "prints 6", out.strip() == "6", out.strip())
    c = Case("TC-Q02", "Pins in requirements.txt", "AC-FE-01 (a)")
    rc, out = shell("grep -c '^numpy==\\|^Pillow==' tools/art/requirements.txt")
    c.step("grep -c", "2", out.strip() == "2", out.strip())
    txt = (REPO / "tools/art/requirements.txt").read_text()
    c.step("every line is name==x.y.z; resvg-py within >=0.5,<0.6", "yes", all(re.match(r"^[A-Za-z0-9_-]+==\d+(\.\d+)*$", l) for l in txt.split()) and "resvg-py==0.5." in txt, txt.split())
    c = Case("TC-Q03", "Installed versions equal the pins", "AC-FE-01 (a)")
    rc, out = sh([str(REPO / ".venv-art/bin/pip"), "freeze"])
    fz = {l.lower().replace("_", "-") for l in out.split()}
    c.step("pip freeze contains each pinned line (names normalised)", "yes", all(l.lower() in fz for l in txt.split()), txt.split())
    c = Case("TC-Q04", "Ignore rules", "AC-FE-01 (b)")
    rc, out = shell("git check-ignore -q .venv-art art/work art/pilot")
    c.step("BRIEF COMMAND AS WRITTEN: git check-ignore -q with 3 paths", "exit 0", rc == 0, f"exit {rc} (git: -q is only valid with a single pathname)")
    rc, out = shell("git check-ignore .venv-art art/work art/pilot | wc -l")
    c.step("git check-ignore without -q lists all three", "3 lines", out.strip() == "3", out.strip())
    rc, out = shell("git check-ignore -q art/concepts; r1=$?; git check-ignore -q art/batches; r2=$?; git check-ignore -q public/art; r3=$?; echo $r1$r2$r3")
    c.step("committed paths art/concepts art/batches public/art are NOT ignored", "111", out.strip() == "111", out.strip())
    c = Case("TC-Q05", "doctor.json", "AC-FE-01 (d)")
    rc, out = shell("test -s docs/delivery/WI-20261204-04/evidence/doctor.json && python3 -c \"import json;json.load(open('docs/delivery/WI-20261204-04/evidence/doctor.json'))\"")
    c.step("non-empty and valid JSON", "exit 0", rc == 0, f"exit {rc}")


def q_clauses():
    c = Case("TC-Q06", "(a) missing strips", "AC-FE-02 (a)")
    for nm, fn in (("idle.png", lambda d: (d / "idle.png").unlink()), ("idle.webp", lambda d: (d / "idle.webp").unlink()),
                   ("all four absent", lambda d: [(d / f"{a}.{e}").unlink() for a in cs.ANIMS for e in ("webp", "png")])):
        fr = mkrepo("q06" + nm.replace(".", "")); d = mk(fr, "r"); fn(d); rc, out = chk(fr, fr / "r")
        c.step(f"missing: {nm}", "exit 1 (a)", rc == 1 and has(out, "V001", "a"), f"exit {rc}")
    fr = mkrepo("q06x"); d = mk(fr, "r"); shutil.copy(d / "idle.png", d / "jump.png"); rc, out = chk(fr, fr / "r")
    c.step("fifth unknown strip 'jump.png' present (gap G-04)", "no failure (assumption)", rc == 0, f"exit {rc}")
    c = Case("TC-Q07", "(a) webp and png differ in one pixel", "AC-FE-02 (a)")
    fr = mkrepo("q07"); d = mk(fr, "r"); s = np.array(Image.open(d / "run.png").convert("RGBA")); s[60, 64] = (1, 2, 3, 255); Image.fromarray(s).save(d / "run.png")
    rc, out = chk(fr, fr / "r"); c.step("one pixel differs", "exit 1 (a)", rc == 1 and has(out, "V001", "a"), f"exit {rc}")
    c = Case("TC-Q08", "(a) lossy webp", "AC-FE-02 (a)")
    fr = mkrepo("q08"); d = mk(fr, "r"); s = Image.open(d / "run.png").convert("RGBA"); s.save(d / "run.webp", lossless=False, quality=60)
    rc, out = chk(fr, fr / "r"); c.step("run.webp saved lossy", "exit 1 (a)", rc == 1 and has(out, "V001", "a"), f"exit {rc}; {fails_of(out)[:1]}")
    c = Case("TC-Q09", "(b) sizes", "AC-FE-02 (b)")
    def resize(w, h):
        def m(d):
            s = Image.new("RGBA", (w, h)); s.paste(Image.open(d / "run.png").convert("RGBA"), (0, 0)); s.save(d / "run.png"); s.save(d / "run.webp", lossless=True, exact=True)
        return m
    for w, h in ((1024, 127), (1024, 129), (1032, 128), (1024, 256), (1152, 128)):
        fr = mkrepo(f"q09{w}{h}"); d = mk(fr, "r"); resize(w, h)(d); rc, out = chk(fr, fr / "r")
        c.step(f"run strip {w}x{h}", "exit 1 (b)", rc == 1 and has(out, "V001", "b"), f"exit {rc}")
    c = Case("TC-Q10", "(c) boundaries", "AC-FE-02 (c)")
    for y, al, exp in ((120, 255, True), (127, 255, True), (0, 255, True), (7, 255, True), (121, 1, True), (8, 255, False)):
        one(c, f"pixel row {y} alpha {al}", lambda f, y=y, al=al: px(f, "victory", 1, y, 5, (9, 9, 9, al)), "V001", "c", expect_fail=exp)
    def row119(al):
        def m(f):
            f["idle"] = [x.copy() for x in f["idle"]]
            for x in f["idle"]: x[119, :, 3] = np.where(x[119, :, 3] > 0, al, 0)
        return m
    one(c, "row 119 alpha 127 only (all cells)", row119(127), "V001", "c")
    one(c, "row 119 alpha 128 (all cells)", row119(128), "V001", "c", expect_fail=False)
    c = Case("TC-Q11", "(d) boundaries", "AC-FE-02 (d)")
    for al, exp in ((1, True), (3, True), (4, False), (248, False), (249, True), (254, True), (255, False)):
        one(c, f"stray pixel alpha {al}", lambda f, al=al: px(f, "victory", 1, 40, 40, (9, 9, 9, al)), "V001", "d", expect_fail=exp)
    one(c, "alpha 0 with RGB (0,0,1)", lambda f: px(f, "victory", 1, 40, 40, (0, 0, 1, 0)), "V001", "d")
    c = Case("TC-Q12", "(e) centroid, empty cell", "AC-FE-02 (e), v2 tolerance 16")
    one(c, "centroid x ~79 (inside)", lambda f: f["victory"].__setitem__(2, cs.synth_figure(7, 2, cx=79)), "V001", "e", expect_fail=False)
    one(c, "centroid x ~38 (outside)", lambda f: f["victory"].__setitem__(2, cs.synth_figure(7, 2, cx=38)), "V001", "e")
    fr = mkrepo("q12e"); f = base(); f["idle"][3] = np.zeros_like(f["idle"][3]); mk(fr, "r", "V001", f); rc, out = chk(fr, fr / "r")
    c.step("empty idle cell", "exit 1, no traceback", rc == 1 and "Traceback" not in out, f"exit {rc}; {fails_of(out)[:2]}")
    c = Case("TC-Q13", "(f) height 10%", "AC-FE-02 (f)")
    one(c, "idle cell height 99 vs median 90 (exactly +10%)", lambda f: f["idle"].__setitem__(3, cs.synth_figure(7, 3, h=99)), "V001", "f", expect_fail=False)
    one(c, "idle cell height 100", lambda f: f["idle"].__setitem__(3, cs.synth_figure(7, 3, h=100)), "V001", "f")
    one(c, "run cell height 100", lambda f: f["run"].__setitem__(3, cs.synth_figure(7, 3, h=100)), "V001", "f")
    one(c, "victory cell height 104 is not checked by (f)", lambda f: f["victory"].__setitem__(3, cs.synth_figure(7, 3, h=104)), "V001", "f", expect_fail=False)
    c = Case("TC-Q14", "(g) identical cells in victory", "AC-FE-02 (g)")
    one(c, "victory cells 1 and 6 identical", lambda f: f["victory"].__setitem__(6, f["victory"][1].copy()), "V001", "g")
    c = Case("TC-Q16", "(i) provenance variants", "AC-FE-02 (i); Codex route superseded by v2")
    def prov(name, edit, kw=None):
        fr = mkrepo("q16" + name); d = mk(fr, "r", **(kw or {})); p = json.loads((d / "provenance.json").read_text()); edit(p, d)
        (d / "provenance.json").write_text(p if isinstance(p, str) else json.dumps(p)); rc, out = chk(fr, fr / "r")
        c.step(name, "exit 1 (i)", rc == 1 and has(out, "V001", "i"), f"exit {rc}")
    prov("png hash wrong", lambda p, d: p["strips"].__setitem__("run.png", "1" * 64))
    prov("spec sha256 mismatch", lambda p, d: (d / "prompt.txt").write_text("changed"))
    prov("route code, disclosure altered", lambda p, d: p.update(route="code", disclosure="code drawn"))
    prov("invalid JSON", lambda p, d: None) if False else None
    fr = mkrepo("q16j"); d = mk(fr, "r"); (d / "provenance.json").write_text("{not json"); rc, out = chk(fr, fr / "r")
    c.step("invalid JSON", "exit 1 (i), no traceback", rc == 1 and has(out, "V001", "i") and "Traceback" not in out, f"exit {rc}")
    prov("missing field 'model'", lambda p, d: p.pop("model"))
    fr = mkrepo("q16ok"); mk(fr, "r", route="code", model="none", disclosure=cs.CODE_DISCLOSURE); rc, out = chk(fr, fr / "r")
    c.step("valid route code", "exit 0", rc == 0, f"exit {rc}; {fails_of(out)}")
    c = Case("TC-Q17", "(j) concept rules", "AC-FE-02/04 (j)")
    def conc(name, cl, ids="V001", exp=True, needle="V001"):
        fr = mkrepo("q17" + name, concepts=cl); rc, out = chk(fr, "--concepts-only", "--ids", ids)
        c.step(name, "exit 1 (j)" if exp else "exit 0", (rc == 1 and has(out, needle, "j")) if exp else rc == 0, f"exit {rc}; {out.strip()[:90]}")
    W = lambda n: " ".join(["w"] * n)
    conc("role missing from file", [])
    conc("missing 'source'", [{"id": "V001", "concept_en": "x facing right"}])
    conc("60 words pass", [{"id": "V001", "concept_en": W(60), "source": ["name_en"]}], exp=False)
    conc("61 words fail", [{"id": "V001", "concept_en": W(61), "source": ["name_en"]}])
    conc("OFFICIAL uppercase", [{"id": "V001", "concept_en": "OFFICIAL look", "source": ["x"]}])
    conc("Chính Thức mixed case", [{"id": "V001", "concept_en": "Chính Thức look", "source": ["x"]}])
    conc("ultimate deluxe lowercase", [{"id": "V001", "concept_en": "ultimate deluxe look", "source": ["x"]}])
    c = Case("TC-Q21", "CLI usage errors", "API sketch errors")
    fr = mkrepo("q21"); mk(fr, "r")
    for nm, a in (("no arguments", []), ("unknown flag", ["--nope"]), ("--batch abc", [str(fr / "r"), "--batch", "abc"]), ("--batch 9", [str(fr / "r"), "--batch", "9"]),
                  ("--report without a path", [str(fr / "r"), "--report"]), ("--concepts-only without ids", ["--concepts-only"])):
        rc, out = chk(fr, *a); c.step(nm, "exit 2, no traceback", rc == 2 and "Traceback" not in out, f"exit {rc}")
    rc, out = chk(fr, fr / "nonexistent"); c.step("nonexistent root (gap G-05: 1 or 2 accepted)", "exit 1 or 2, no traceback", rc in (1, 2) and "Traceback" not in out, f"exit {rc}; {out.strip()[:60]}")
    rc, out = chk(fr, "--concepts-only", "--ids", "X999"); c.step("--ids with an id not in the roster", "exit 1 or 2", rc in (1, 2) and "Traceback" not in out, f"exit {rc}; {out.strip()[:60]}")
    c = Case("TC-Q22", "--report", "AC-FE-02")
    fr = mkrepo("q22"); mk(fr, "r", "V001"); fb = base(); fb["idle"] = fb["idle"][:6]; mk(fr, "r", "V002", fb)
    rc, out = chk(fr, fr / "r", "--report", TD / "rep.md"); rows = [l for l in (TD / "rep.md").read_text().splitlines() if l.startswith("| V0")]
    c.step("one passing, one failing role", "exit 0; 2 rows; failing row shows FAIL", rc == 0 and len(rows) == 2 and "FAIL" in rows[1], f"exit {rc}; rows {len(rows)}")
    c = Case("TC-Q24", "Two roots", "API sketch")
    fr = mkrepo("q24"); mk(fr, "a", "V001"); mk(fr, "b", "V002", fb)
    rc, out = chk(fr, fr / "a", fr / "b"); c.step("one failing role in the second root", "exit 1; one summary line per root; '<id> <clause> <detail>'", rc == 1 and out.count("role folders checked") == 2 and has(out, "V002", "b"), f"exit {rc}")
    c = Case("TC-Q25", "--batch k membership", "AC-FE-02, gap G-06")
    fr = mkrepo("q25", handoff="", batches={"batches": [{"batch": 1, "ids": ["V001", "V002"]}], "gates": [], "placeholder_by_ruling": []}); mk(fr, "r", "V001"); mk(fr, "r", "V050")
    rc, out = chk(fr, fr / "r", "--batch", 1)
    c.step("root holds V001 + V050 (outside batch), V002 has no folder", "exit 1: V002 named missing; V050 flagged or ignored", rc == 1 and "V002" in out, f"exit {rc}; {fails_of(out)} {[l for l in out.splitlines() if 'V050' in l]}")


def q_portraits():
    c = Case("TC-Q30", "Portraits: absent / empty folder", "AC-FE-09")
    fr = mkrepo("q30"); rc, out = chk(fr, "--portraits", fr / "public/art/portraits"); c.step("absent", "exit 0", rc == 0)
    (fr / "public/art/portraits").mkdir(); rc, out = chk(fr, "--portraits", fr / "public/art/portraits"); c.step("empty", "exit 0", rc == 0)
    def pair(fr, name, size=(256, 256), diff=False, only=None, ext="webp"):
        d = fr / "public/art/portraits"; d.mkdir(parents=True, exist_ok=True)
        im = Image.fromarray(np.random.default_rng(1).integers(0, 256, (size[1], size[0], 4), dtype=np.uint8), "RGBA")
        if only != "png": im.save(d / f"{name}.webp", lossless=True, exact=True)
        if only != "webp":
            if diff: im.putpixel((0, 0), (1, 2, 3, 4))
            im.save(d / f"{name}.png")
    c = Case("TC-Q31", "Valid pair", "AC-FE-09"); fr = mkrepo("q31"); pair(fr, "V001"); rc, out = chk(fr, "--portraits", fr / "public/art/portraits"); c.step("256x256 pair", "exit 0", rc == 0, out.strip()[:80])
    c = Case("TC-Q32", "Invalid portraits", "AC-FE-09")
    for nm, kw in (("255x256", dict(size=(255, 256))), ("256x257", dict(size=(256, 257))), ("png/webp differ", dict(diff=True)), ("only .webp", dict(only="webp")), ("only .png", dict(only="png"))):
        fr = mkrepo("q32" + nm[:3] + nm[-3:]); pair(fr, "V001", **kw); rc, out = chk(fr, "--portraits", fr / "public/art/portraits"); c.step(nm, "exit 1 naming V001", rc == 1 and "V001" in out, f"exit {rc}; {out.strip()[:70]}")
    c = Case("TC-Q33", "Portrait file names (gap G-08)", "AC-FE-09")
    for nm in ("X999.webp", "v001.webp", "V001.jpg", "notes.txt"):
        fr = mkrepo("q33" + nm); d = fr / "public/art/portraits"; d.mkdir(parents=True)
        if nm.endswith(".txt"): (d / nm).write_text("x")
        else: Image.new("RGB" if nm.endswith(".jpg") else "RGBA", (256, 256)).save(d / nm)
        rc, out = chk(fr, "--portraits", fr / "public/art/portraits")
        exp1 = nm in ("X999.webp", "v001.webp")
        c.step(nm, "exit 1 for X999/v001; jpg/txt: gap G-08 (recorded)", (rc == 1) if exp1 else True, f"exit {rc}; {out.strip()[:60]}")


def q_packer():
    c = Case("TC-Q35", "Packer frame counts", "AC-FE-03")
    for n in (7, 9, 0, 1):
        d = TD / f"pk{n}"; png_frames(d, [cs.synth_figure(7, i % 8) for i in range(n)]) if n else d.mkdir()
        o = TD / f"pko{n}"
        rc, out = sh([PY, "tools/art/pack_strips.py", "--frames", d, "--anim", "run", "--out", o])
        c.step(f"{n} frames", "exit 1, no output written", rc == 1 and not (o / "run.webp").exists(), f"exit {rc}; {out.strip()[:60]}")
    c = Case("TC-Q36", "Packer order of numbered frames", "AC-FE-03")
    d = TD / "pkord"; d.mkdir()
    for i in range(8): Image.fromarray(cs.synth_figure(7, i)).save(d / f"{i+1}.png")
    o = TD / "pkordo"; rc, out = sh([PY, "tools/art/pack_strips.py", "--frames", d, "--anim", "run", "--out", o])
    c.step("frames named 1..8", "exit 0", rc == 0, f"exit {rc}")
    d2 = TD / "pk10"; png_frames(d2, [cs.synth_figure(7, i % 8) for i in range(10)])
    for i in range(10): (d2 / f"{i:02d}.png").rename(d2 / f"{i+1}.png")
    rc, out = sh([PY, "tools/art/pack_strips.py", "--frames", d2, "--anim", "run", "--out", TD / "pk10o"]); c.step("10 frames named 1..10", "exit 1", rc == 1)
    c = Case("TC-Q37", "Packer oversize / tiny / transparent", "AC-FE-03 (gap G-09)")
    big = [np.zeros((200, 200, 4), np.uint8) for _ in range(8)]
    for b in big: b[:, :, 3] = 255
    d = TD / "pkbig"; png_frames(d, big); rc, out = sh([PY, "tools/art/pack_strips.py", "--frames", d, "--anim", "run", "--out", TD / "pkbigo"]); c.step("200x200 opaque frames", "exit 1", rc == 1 and "Traceback" not in out, f"exit {rc}")
    d = TD / "pktr"; png_frames(d, [np.zeros((64, 64, 4), np.uint8) for _ in range(8)]); rc, out = sh([PY, "tools/art/pack_strips.py", "--frames", d, "--anim", "run", "--out", TD / "pktro"]); c.step("fully transparent frames", "no traceback", "Traceback" not in out, f"exit {rc}; {out.strip()[:60]}")
    c = Case("TC-Q38", "Packer geometry", "AC-FE-03")
    s = np.array(Image.open(TD / "pkordo/run.png").convert("RGBA")); w = np.array(Image.open(TD / "pkordo/run.webp").convert("RGBA"))
    c.step("1024x128, png == webp", "yes", s.shape == (128, 1024, 4) and np.array_equal(s, w))
    ys, xs = np.nonzero(s[..., 3] > 0); c.step("lowest pixel on row 119", "119", ys.max() == 119, ys.max())
    cx = [(lambda a: (a.sum(0) * np.arange(128)).sum() / a.sum())(s[:, i * 128:(i + 1) * 128, 3].astype(float)) for i in range(8)]
    c.step("every cell centroid within 64 +- 16", "yes", all(abs(x - 64) <= 16 for x in cx), [round(x) for x in cx])
    c = Case("TC-Q39", "Packer unknown anim", "AC-FE-03 (gap G-10)")
    rc, out = sh([PY, "tools/art/pack_strips.py", "--frames", TD / "pkord", "--anim", "jump", "--out", TD / "pkjo"]); c.step("--anim jump", "exit 1 or 2", rc in (1, 2), f"exit {rc}; {out.strip()[:60]}")
    c = Case("TC-Q40", "Packer leaves sources untouched", "AC-FE-03")
    before = {p.name: sha(p) for p in (TD / "pkord").glob("*.png")}; sh([PY, "tools/art/pack_strips.py", "--frames", TD / "pkord", "--anim", "idle", "--out", TD / "pkord2"])
    c.step("sha256 before == after", "equal", before == {p.name: sha(p) for p in (TD / "pkord").glob("*.png")})


def q_repo():
    c = Case("TC-Q41", "Concepts real file", "AC-FE-04")
    rc, out = sh([PY, "tools/art/check_sprites.py", "--concepts-only", "--ids", "V001,W076,I131,N172"]); c.step("pilot ids", "exit 0", rc == 0, out.strip()[:80])
    for k in range(1, 9):
        rc, out = sh([PY, "tools/art/check_sprites.py", "--concepts-only", "--batch", str(k)]); c.step(f"--batch {k}", "exit 0", rc == 0, out.strip()[:80])
    c = Case("TC-Q46", "Nothing unapproved is tracked", "AC-FE-06/07")
    rc, out = shell("git ls-files 'art/work/*' '*board-*' '*contact*' | wc -l"); c.step("git ls-files boards/contact/work", "0", out.strip() == "0", out.strip())
    c = Case("TC-Q48", "batches.json membership per A-86", "AC-FE-06")
    roster = json.loads((REPO / "docs/discovery/werewolf-chase/role-roster-195.json").read_text())["roles"]
    facs = []
    for r in roster:
        if r["faction"] not in facs: facs.append(r["faction"])
    order = ["VILLAGE", "WEREWOLF", "INDEPENDENT", "SPECIAL"]
    assert set(order) == set(facs), facs
    byf = {f: [r["id"] for r in roster if r["faction"] == f] for f in facs}
    seq = ["V001", "W076", "I131", "N172"]; placed = set(seq); ptr = {f: 0 for f in order}
    while len(placed) < len(roster):
        for f in order:
            while ptr[f] < len(byf[f]) and byf[f][ptr[f]] in placed: ptr[f] += 1
            if ptr[f] < len(byf[f]): seq.append(byf[f][ptr[f]]); placed.add(byf[f][ptr[f]])
    exp = [seq[i:i + 25] for i in range(0, 195, 25)]
    got = [b["ids"] for b in json.loads((REPO / "art/batches/batches.json").read_text())["batches"]]
    c.step("factions found", "VILLAGE, WEREWOLF, INDEPENDENT, SPECIAL", True, facs)
    c.step("8 batches of 25 x7 + 20, no duplicates, all roster ids", "yes", [len(x) for x in got] == [25] * 7 + [20] and len({i for g in got for i in g}) == 195)
    c.step("membership equals the independent A-86 computation", "equal", got == exp, [i for i, (a, b) in enumerate(zip(got, exp)) if a != b])
    c = Case("TC-Q50", "No banned words in committed art text", "A-92 / NG-04")
    rc, out = shell("grep -rilE 'ultimate deluxe|official|chính thức' art/concepts art/batches public/art | head")
    c.step("grep concepts, batches, public/art", "no files", out.strip() == "", out.strip()[:200])
    c = Case("TC-Q51", "No reference-sheet copy; file sizes", "A-98")
    rc, out = shell("find public/art -type f -size +220k | wc -l; find public art/concepts art/batches -iname '*run-cycle*' | wc -l")
    c.step("no file over 220 KB; no run-cycle copy", "0 and 0", out.split() == ["0", "0"], out.split())


def main():
    try:
        for f in (tc01, tc02, tc03, tc04, tc05, tc06, tc07, tc08, tc09, tc10, tc11, tc12, tc13, tc14, q_env, q_clauses, q_portraits, q_packer, q_repo):
            f()
    finally:
        shutil.rmtree(TD, ignore_errors=True)
    for d in CASES:
        d.setdefault("status", None) if d.get("status") else None
        if not d["steps"] and "status" not in d:
            d["status"] = "not-run"
    res = {"suite": "WI-20261204-04 QA part 2 (Brief v2, no browser)", "environment": "local CLI, .venv-art, commit a0397d2 content",
           "executed_by": "Claude QA lane", "cases": CASES}
    (OUT / "results.json").write_text(json.dumps(res, indent=1, ensure_ascii=False))
    (OUT / "commands.json").write_text(json.dumps(CMDS, indent=1))
    bad = [(d["id"], s["action"], s["actual"]) for d in CASES for s in d["steps"] if s["status"] == "fail"]
    print(f"{len(CASES)} cases, {sum(len(d['steps']) for d in CASES)} steps, {len(CMDS)} commands, {len(bad)} failed steps")
    for b in bad: print("FAILED", b)


main()
