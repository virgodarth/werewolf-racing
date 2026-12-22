#!/usr/bin/env python3
"""QA cases for WI-20261221-02: black-box cases for the concept-sheet tools.

From the repo root:  .venv-art/bin/python docs/delivery/WI-20261221-02/qa/specs/sheet_cases.py -v
Each case runs the CLIs in a throwaway copy of the needed files; the project tree is only read. No image call is made.
Assumes the tools find their root from their own path or the cwd (both are the copy). Needs 10 GiB free.
Exit code: 0 all pass, 1 failures.
"""
import hashlib, json, os, random, shutil, subprocess, sys, tempfile, unicodedata, unittest
from pathlib import Path

from PIL import Image

REPO = Path(__file__).resolve().parents[5]
PILOT = ["V001", "W076", "I131", "N172"]
ROSTER = "docs/discovery/werewolf-chase/role-roster-195.json"
REFSHEET = "docs/discovery/werewolf-chase/design/reference/run-cycle-reference.png"
CONCEPTS = "art/concepts/visual-concepts.json"
SHEETS, WORK = "art/concept-sheets", "art/work/concept-sheets"
FIELDS = ["role_id", "route", "model", "codex_cli_version", "reservation_id", "prompt_sha256", "reference_sha256",
          "raw_sha256", "file_sha256", "take", "gate", "date", "disclosure"]
MAX = 500_000


def sha(p):
    return hashlib.sha256(Path(p).read_bytes()).hexdigest()


def smooth():
    g = Image.linear_gradient("L").resize((1536, 1024))
    return Image.merge("RGB", (g, g.transpose(Image.Transpose.ROTATE_180), g))


def noise():
    return Image.frombytes("RGB", (1536, 1024), random.Random(1).randbytes(1536 * 1024 * 3))


class Base(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory(prefix="qa-wi2102-")
        self.addCleanup(tmp.cleanup)
        self.r = Path(tmp.name).resolve()
        for f in [ROSTER, REFSHEET, CONCEPTS, "art/batches/batches.json"]:
            (self.r / f).parent.mkdir(parents=True, exist_ok=True)
            shutil.copy(REPO / f, self.r / f)
        for i in PILOT:
            shutil.copytree(REPO / "public/art/sprites" / i, self.r / "public/art/sprites" / i)
        self.gates([])
        self.ledger([])

    # ---- fixtures ----
    def gates(self, entries):
        p = self.r / SHEETS / "gates.json"
        p.parent.mkdir(parents=True, exist_ok=True)
        p.write_text(json.dumps({"gates": entries}), encoding="utf-8")

    @staticmethod
    def gate(name, approved=(), rejected=None, missing=()):
        return {"gate": name, "date": "2026-12-22", "quote": "QA fixture", "approved": list(approved),
                "rejected": rejected or {}, "missing": list(missing)}

    def ledger(self, rows):
        p = self.r / ".forge/ledger.jsonl"
        p.parent.mkdir(exist_ok=True)
        p.write_text("".join(json.dumps(x) + "\n" for x in rows), encoding="utf-8")

    @staticmethod
    def call(role, take, end="done", usd=0.0):
        row = {"ts": "2026-12-22T01:00:00.000Z", "reservationId": f"{role}-{take}", "status": "reserved",
               "jobDir": f"{WORK}/{role}/{take}", "provider": "openai", "model": "codex-image_gen", "kind": "image",
               "route": "codex-cli", "reservedUsd": usd, "quotaCall": True}
        return [row] + ([{**row, "status": end, "ts": "2026-12-22T01:00:30.000Z"}] if end else [])

    def concept(self, role, text):
        p = self.r / CONCEPTS
        d = json.loads(p.read_text(encoding="utf-8"))
        d["concepts"] = [c for c in d["concepts"] if c["id"] != role]
        if text is not None:
            d["concepts"].append({"id": role, "concept_en": text, "source": ["name_en"]})
        p.write_text(json.dumps(d, ensure_ascii=False), encoding="utf-8")

    def pick(self, role, take, gate="pilot"):
        """The take the gate's board showed; --approve takes only this one (ruling G-02)."""
        p = self.r / WORK / f"boards/{gate}-picks.json"
        p.parent.mkdir(parents=True, exist_ok=True)
        d = json.loads(p.read_text(encoding="utf-8")) if p.exists() else {}
        d[role] = {"pick": take, "others": {}}
        p.write_text(json.dumps(d), encoding="utf-8")

    def take(self, role="V001", take="p1-t2", image=None):
        """An input folder made by the real builder, and a take folder shaped like route_media.py 0.6.0's."""
        d = self.r / WORK / role / take
        n = self.build(role, take[1], take[-1], out=f"{WORK}/{role}/{take}-in")
        self.assertEqual(n.returncode, 0, n.stdout + n.stderr)
        d.mkdir(parents=True)
        (image or smooth()).save(d / "generated.png")
        prompt = Path(f"{d}-in") / "prompt.txt"
        shutil.copy(prompt, d / "prompt.txt")
        (d / "job.json").write_text(json.dumps({
            "schemaVersion": 2, "provider": "openai", "kind": "image", "route": "codex-cli",
            "requestedModel": "codex-image_gen", "promptSha256": sha(prompt), "status": "done",
            "receipt": {"completedAt": "2026-12-22T01:00:30.000Z", "outcomeCode": "ok"},
            "ledger": {"reservationId": f"{role}-{take}", "status": "done"},
            "cliRun": {"tool": "codex", "version": "0.165.0", "versionText": "codex-cli 0.165.0"},
            "artifact": {"path": "generated.png", "sha256": sha(d / "generated.png"), "format": "PNG",
                         "size": list(Image.open(d / "generated.png").size)}}), encoding="utf-8")
        self.pick(role, take)  # the last take made of a role is the one on the board
        return d

    # ---- commands ----
    def run_tool(self, tool, *args):
        dst = self.r / "tools/art"
        if not dst.exists():
            shutil.copytree(REPO / "tools/art", dst, ignore=shutil.ignore_patterns("__pycache__"))
        return subprocess.run([sys.executable, str(dst / tool), *map(str, args)], cwd=self.r, capture_output=True,
                              text=True, env={**os.environ, "PYTHONDONTWRITEBYTECODE": "1"})

    def build(self, role="W076", p=1, t=1, change=None, out="out-in"):
        return self.run_tool("sheet_prompt.py", role, "--pass", p, "--take", t,
                             *(["--change", change] if change else []), "--out", out)

    def check(self, *args):
        return self.run_tool("check_sheets.py", *args)

    def approve(self, role="V001", take="p1-t2", gate="pilot"):
        return self.check("--approve", role, "--take", f"{WORK}/{role}/{take}", "--gate", gate)

    def code(self, res, want, *names):
        out = res.stdout + res.stderr
        self.assertEqual(res.returncode, want, out)
        self.assertNotIn("Traceback", out)
        for n in names:
            self.assertIn(n, out)

    def committed(self):
        self.gates([self.gate("pilot", ["V001"])])
        self.take()
        self.code(self.approve(), 0)
        return self.r / SHEETS / "V001"


class Prompt(Base):
    def test_TC_01_prompt_and_references(self):
        self.code(self.build(), 0)
        o = self.r / "out-in"
        self.assertEqual({p.name for p in o.iterdir()}, {"prompt.txt", "labels.txt", "ref-rig.png", "ref-idle.png"})
        self.assertEqual(Image.open(o / "ref-rig.png").height, 1024)
        want = Image.open(REPO / "public/art/sprites/W076/idle.png").convert("RGBA").crop((0, 0, 128, 128))
        got = Image.open(o / "ref-idle.png").convert("RGBA")
        self.assertEqual(got.size, (512, 512))
        self.assertEqual(got.tobytes(), want.resize((512, 512), Image.Resampling.NEAREST).tobytes())
        self.assertNotIn(sha(REPO / REFSHEET), [sha(o / "ref-rig.png"), sha(o / "ref-idle.png")])
        text = " ".join((o / "prompt.txt").read_text(encoding="utf-8").split())  # line wraps are fine
        labels = (o / "labels.txt").read_text(encoding="utf-8")
        shared = ["Christmas event outfit – component breakdown", "Headwear & hair accessories",
                  "Upper body & outerwear", "Lower body & footwear", "Weapon & equipment", "Details & palette",
                  "Crimson Red", "Holly Green", "Gold", "Snow White", "Classic Red", "Frost Blue", "Forest Green"]
        for s in shared:
            self.assertIn(s, text)
            self.assertIn(s, labels)
        role = next(x for x in json.loads((REPO / ROSTER).read_text(encoding="utf-8"))["roles"] if x["id"] == "W076")
        con = next(x for x in json.loads((REPO / CONCEPTS).read_text(encoding="utf-8"))["concepts"] if x["id"] == "W076")
        self.assertIn(role["name_en"], labels)
        for s in ["#C8102E", "#1B4D3E", "#D4AF37", "#F4F6F7", role["name_en"], role["ability_en"], con["concept_en"]]:
            self.assertIn(s, text)
        for s in ["tartan", "1536", "1024", "face", "build", "species", "prop", role["faction"].lower()]:
            self.assertIn(s, text.lower())
        self.assertNotIn(role["name_vi"], text)  # TC-Q01

    def test_TC_02_banned_words(self):
        cases = [("official look", 1), ("Ultimate Deluxe style", 1), ("chính thức", 1), ("unofficial expansion", 0),
                 ("OFFICIAL", 1), ("ULTIMATE deluxe", 1), ("Chính Thức", 1), ("an official, red coat", 1),  # TC-Q02
                 (unicodedata.normalize("NFD", "chính thức"), 1)]  # TC-Q03
        for n, (text, want) in enumerate(cases):
            for where in ("change", "concept"):
                with self.subTest(text=text, where=where):
                    self.concept("W076", text if where == "concept" else "a wolf")
                    out = f"o{n}{where}"
                    self.code(self.build(change=text if where == "change" else None, out=out), want)
                    self.assertEqual((self.r / out / "prompt.txt").exists(), want == 0)

    def test_TC_03_seventh_take(self):
        self.ledger(sum([self.call("N172", f"p{p}-t{t}") for p in (1, 2) for t in (1, 2, 3)], []))
        self.code(self.build("N172", 2, 1), 1)
        self.assertFalse((self.r / "out-in").exists())

    def test_TC_Q04_cap_counts_reservations(self):
        five = [("p1-t1", "failed"), ("p1-t2", "done"), ("p1-t3", "done"), ("p2-t1", "done"), ("p2-t2", "done")]
        rows = sum([self.call("N172", t, e) for t, e in five], [])
        self.ledger(rows + self.call("W076", "p1-t1"))  # 5 calls are 10 rows; another role's call does not count
        self.code(self.build("N172", 2, 3, out="a"), 0)
        self.ledger(rows + self.call("N172", "p2-t3", "failed"))  # a failed call counts (FAQ Q-02)
        self.code(self.build("N172", 2, 3, out="b"), 1)

    def test_TC_Q05_pass_and_take_limits(self):
        self.code(self.build(p=2, t=3, out="ok"), 0)
        for p, t in ((1, 4), (3, 1)):
            self.code(self.build(p=p, t=t, out="bad"), 1)
        for p, t in ((0, 1), (1, 0)):
            self.assertNotEqual(self.build(p=p, t=t, out="bad").returncode, 0)
        self.assertFalse((self.r / "bad").exists())

    def test_TC_Q06_unknown_role_or_no_concept(self):
        self.code(self.build("Z999"), 1)
        self.concept("W076", None)
        self.code(self.build(), 1)
        self.assertFalse((self.r / "out-in").exists())

    def test_TC_Q07_existing_out_is_refused(self):
        (self.r / "out-in").mkdir()
        (self.r / "out-in/keep.txt").write_text("x")
        self.code(self.build(), 1)
        self.assertEqual([p.name for p in (self.r / "out-in").iterdir()], ["keep.txt"])

    def test_TC_Q08_reference_from_elsewhere(self):
        idle = self.r / "public/art/sprites/W076/idle.png"
        idle.unlink()
        idle.symlink_to(self.r / REFSHEET)
        self.code(self.build(), 1)
        self.assertFalse((self.r / "out-in/prompt.txt").exists())

    def test_TC_Q09_change_reaches_prompt(self):
        self.code(self.build("N172", 2, 1, change="keep the wolf-pelt hood"), 0)
        self.assertIn("keep the wolf-pelt hood", (self.r / "out-in/prompt.txt").read_text(encoding="utf-8"))

    def test_TC_Q10_same_pass_same_prompt(self):
        self.code(self.build(t=1, out="a"), 0)
        self.code(self.build(t=2, out="b"), 0)
        for f in ("prompt.txt", "labels.txt", "ref-rig.png", "ref-idle.png"):
            self.assertEqual(sha(self.r / "a" / f), sha(self.r / "b" / f))


class Approve(Base):
    def test_TC_06_needs_gate(self):
        d = self.take()
        for name, entries, gate in [("none", [], "pilot"),
                                    ("rejected", [self.gate("pilot", rejected={"V001": "x"})], "pilot"),
                                    ("other gate", [self.gate("pilot", ["V001"])], "1")]:  # TC-Q11
            with self.subTest(name):
                self.gates(entries)
                self.code(self.approve(gate=gate), 1)
                self.assertFalse((self.r / SHEETS / "V001").exists())
                self.assertTrue((d / "generated.png").exists())

    def test_TC_07_commit_with_provenance(self):
        self.gates([self.gate("pilot", ["V001"])])
        self.take("V001", "p1-t1")
        d = self.take()
        other = self.take("W076", "p1-t1")
        raw, prompt = sha(d / "generated.png"), sha(d / "prompt.txt")
        refs = [sha(Path(f"{d}-in") / f) for f in ("ref-rig.png", "ref-idle.png")]
        self.code(self.approve(), 0)
        s = self.r / SHEETS / "V001"
        im = Image.open(s / "sheet.webp")
        self.assertEqual((im.format, im.size), ("WEBP", (1536, 1024)))
        self.assertLessEqual((s / "sheet.webp").stat().st_size, MAX)
        v = json.loads((s / "provenance.json").read_text(encoding="utf-8"))
        self.assertEqual([f for f in FIELDS if not v.get(f)], [])
        self.assertEqual((v["disclosure"], v["route"], v["model"], v["take"], v["role_id"], v["reservation_id"]),
                         ("image model output", "codex-cli", "codex-image_gen", "p1-t2", "V001", "V001-p1-t2"))
        self.assertIn("0.165.0", v["codex_cli_version"])
        self.assertEqual((v["file_sha256"], v["raw_sha256"], v["prompt_sha256"]), (sha(s / "sheet.webp"), raw, prompt))
        for x in refs:
            self.assertIn(x, json.dumps(v["reference_sha256"]))
        self.assertEqual([p.name for p in (self.r / WORK / "V001").iterdir()], ["approved.png"])
        self.assertEqual(sha(self.r / WORK / "V001/approved.png"), raw)
        self.assertTrue(other.exists())  # another role's takes stay
        self.code(self.check(SHEETS, "--ids", "V001"), 0)

    def test_TC_Q12_failed_approval_deletes_nothing(self):
        self.gates([self.gate("pilot", ["V001"])])
        d = self.take(image=noise())
        self.code(self.approve(), 1)
        self.assertTrue((d / "generated.png").exists() and Path(f"{d}-in").exists())
        smooth().save(d / "generated.png")
        (d / "job.json").unlink()
        self.assertNotEqual(self.approve().returncode, 0)
        self.assertTrue((d / "generated.png").exists() and Path(f"{d}-in").exists())

    def test_TC_Q13_wrong_raw_size(self):
        self.gates([self.gate("pilot", ["V001"])])
        d = self.take(image=smooth().resize((1024, 1024)))
        self.code(self.approve(), 1)
        self.assertTrue(d.exists())

    def test_TC_Q14_fit(self):
        self.code(self.check("--fit", self.take("V001", "p1-t1")), 0)
        d = self.take("V001", "p1-t2", noise())
        before = sorted(p.name for p in d.iterdir())
        self.code(self.check("--fit", d), 1)
        self.assertEqual(sorted(p.name for p in d.iterdir()), before)

    def test_TC_Q15_take_of_another_role(self):
        self.gates([self.gate("pilot", ["V001"])])
        d = self.take("W076", "p1-t1")
        self.pick("V001", "p1-t1")  # same take name, so only the role folder tells them apart
        self.code(self.check("--approve", "V001", "--take", d, "--gate", "pilot"), 1)
        self.assertTrue(d.exists())

    def test_TC_Q28_take_the_board_did_not_show(self):
        self.gates([self.gate("pilot", ["V001"])])
        other = self.take("V001", "p1-t1")
        shown = self.take()  # p1-t2 is the board's pick
        files = lambda: {str(f.relative_to(self.r)): sha(f) for f in (self.r / WORK).rglob("*") if f.is_file()}
        before = files()
        self.code(self.approve(take="p1-t1"), 1, "V001", "p1-t2")
        self.assertFalse((self.r / SHEETS / "V001").exists())
        self.assertEqual(files(), before)
        (self.r / WORK / "boards/pilot-picks.json").unlink()  # no board, no approval
        self.code(self.approve(), 1, "V001")
        self.assertTrue(other.exists() and shown.exists())


class Validate(Base):
    def test_TC_Q16_each_defect_fails(self):
        s = self.committed()
        web, prov = s / "sheet.webp", s / "provenance.json"
        good_web, good = web.read_bytes(), json.loads(prov.read_text(encoding="utf-8"))

        def put(data=None, img=None, **kw):
            def f():
                if img:
                    img[0].save(web, img[1])
                if data:
                    web.write_bytes(data)
                v = {**good, "file_sha256": sha(web), **kw}
                prov.write_text(json.dumps({k: x for k, x in v.items() if x is not None}, ensure_ascii=False), "utf-8")
            return f
        pad = lambda n: good_web + b"\0" * (n - len(good_web))
        cases = {"size": put(img=(smooth().resize((1535, 1024)), "WEBP")), "format": put(img=(smooth(), "PNG")),
                 "500001 bytes": put(data=pad(MAX + 1)), "file sha": put(file_sha256="0" * 64),
                 "disclosure": put(disclosure="Image model output."), "route": put(route="api:openai"),
                 "banned": put(model="official model"), "no provenance": prov.unlink,
                 "no approving gate": lambda: self.gates([]), "no sheet": web.unlink,  # last: TC-Q17
                 **{f"no {f}": put(**{f: None}) for f in FIELDS}}
        for name, break_it in cases.items():
            with self.subTest(name):
                self.gates([self.gate("pilot", ["V001"])])
                web.write_bytes(good_web)
                put()()
                self.code(self.check(SHEETS, "--ids", "V001"), 0)
                break_it()
                self.code(self.check(SHEETS, "--ids", "V001"), 1, "V001")
        self.gates([self.gate("pilot", ["V001"])])
        put(data=pad(MAX))()
        self.code(self.check(SHEETS, "--ids", "V001"), 0)

    def test_TC_Q17_approved_role_without_a_sheet(self):
        self.committed()
        self.gates([self.gate("pilot", ["V001", "W076"])])
        for args in (["--batch", "pilot"], ["--all"]):
            self.code(self.check(SHEETS, *args), 1, "W076")


class Totals(Base):
    def test_TC_11_and_TC_Q18_totals(self):
        s = self.committed()
        ids = [x["id"] for x in json.loads((REPO / ROSTER).read_text(encoding="utf-8"))["roles"]]
        rest = [i for i in ids if i != "V001"]
        self.gates([self.gate("pilot", ["V001"], missing=rest)])
        self.code(self.check("--totals"), 0, "194", rest[0], rest[-1])
        self.gates([self.gate("pilot", ["V001"], missing=rest[:-1])])
        self.code(self.check("--totals"), 1)
        for i in rest:
            shutil.copytree(s, self.r / SHEETS / i)
        for i in ids:
            os.truncate(self.r / SHEETS / i / "sheet.webp", MAX)  # 195 x 500,000 is exactly the cap
        self.gates([self.gate("pilot", ids)])
        self.code(self.check("--totals"), 0)
        os.truncate(s / "sheet.webp", MAX + 1)
        self.code(self.check("--totals"), 1)


class Ledger(Base):
    def test_TC_Q19_ledger_rows(self):
        ok = self.call("V001", "p1-t1") + self.call("W076", "p1-t1", "failed")
        self.ledger(ok)
        self.code(self.check("--ledger", "pilot"), 0, "V001-p1-t1", "W076-p1-t1")
        for name, bad in {"open reservation": self.call("I131", "p1-t1", None),
                          "paid": self.call("I131", "p1-t1", usd=0.04),
                          "seven": sum([self.call("I131", f"x{n}") for n in range(7)], [])}.items():
            with self.subTest(name):
                self.ledger(ok + bad)
                self.code(self.check("--ledger", "pilot"), 1, "I131")

    def test_TC_Q20_membership(self):
        batches = json.loads((self.r / "art/batches/batches.json").read_text(encoding="utf-8"))["batches"]
        b1 = next(b["ids"] for b in batches if b["batch"] == 1)
        b2 = next(b["ids"] for b in batches if b["batch"] == 2)
        plain = next(i for i in b1 if i not in PILOT)
        self.gates([self.gate("pilot", ["V001", "W076", "I131"], {"N172": "keep the wolf-pelt hood"}),
                    *[self.gate(str(k)) for k in range(1, 8)], self.gate("8", rejected={b2[0]: "redder"})])
        self.ledger(sum([self.call(i, "p1-t1") for i in ("V001", "N172", plain, b2[0])], []))
        want = {"pilot": {"V001", "N172"}, "1": {"N172", plain}, "2": {b2[0]}, "3": set(), "R": {b2[0]}}
        for g, ids in want.items():
            with self.subTest(gate=g):
                res = self.check("--ledger", g)
                self.code(res, 0)
                self.assertEqual({i for i in ("V001", "N172", plain, b2[0]) if f"{i}-p1-t1" in res.stdout}, ids)


class Guard(Base):
    def git(self, *a):
        return subprocess.run(["git", "-c", "user.name=qa", "-c", "user.email=qa@example.invalid",
                               "-c", "commit.gpgsign=false", "-c", "core.hooksPath=/dev/null", *a],
                              cwd=self.r, check=True, capture_output=True, text=True).stdout.strip()

    def test_TC_11_and_TC_Q21_guard(self):
        self.check("--help")  # copies tools/art in before the start commit
        for f in ("src/a.ts", "public/p.txt", "docs/d.md", "package.json"):
            (self.r / f).parent.mkdir(exist_ok=True)
            (self.r / f).write_text(f"content of {f}\n" * 9)
        self.git("init", "-q")
        self.git("add", "-A")
        self.git("commit", "-qm", "start")
        start = self.git("rev-parse", "HEAD")
        w = lambda f: lambda: (self.r / f).write_text("changed\n")
        cases = {"nothing": (lambda: None, 0), "docs": (w("docs/d.md"), 0), "new art": (w("art/new.txt"), 0),
                 "tools/art": (w("tools/art/new.py"), 0), "src edit": (w("src/a.ts"), 1),
                 "public untracked": (w("public/new.txt"), 1), "root file": (w("package.json"), 1),
                 "src delete": (lambda: (self.r / "src/a.ts").unlink(), 1),
                 "look-alike folder": (w("artwork.txt"), 1),
                 "rename src to docs": (lambda: self.git("mv", "src/a.ts", "docs/a.ts"), 1)}
        for name, (change, want) in cases.items():
            for commit in (False, True):
                with self.subTest(name, commit=commit):
                    self.git("reset", "-q", "--hard", start)
                    self.git("clean", "-qfd")
                    change()
                    if commit and name != "nothing":
                        self.git("add", "-A")
                        self.git("commit", "-qm", "c")
                    self.code(self.check("--guard", start), want)


class Edges(unittest.TestCase):
    """Exact limits, in process: free space and a 3 GB folder cannot be set up from outside."""

    def setUp(self):
        sys.dont_write_bytecode = True
        sys.path.insert(0, str(REPO / "tools/art"))
        import check_sheets as ch
        self.ch, self.sp = ch, ch.sp
        tmp = tempfile.TemporaryDirectory(prefix="qa-wi2102-")
        self.addCleanup(tmp.cleanup)
        self.t = Path(tmp.name)
        for mod, name in [(ch, "WORK"), (ch, "run_cmd"), (self.sp, "free_bytes"), (self.sp, "LEDGER")]:
            self.addCleanup(setattr, mod, name, getattr(mod, name))
        ch.WORK, self.sp.LEDGER = self.t / "work", self.t / "ledger.jsonl"
        ch.WORK.mkdir()
        ch.run_cmd = lambda argv: subprocess.CompletedProcess(argv, 0, "codex-cli 0.165.0\n", "")

    def test_TC_04_free_space_edge(self):
        for free, ok in ((10 << 30, True), ((10 << 30) - 1, False)):
            self.sp.free_bytes = lambda: free
            self.assertEqual(self.ch.preflight() == [], ok)
            out = self.t / f"o{free}"
            if ok:
                self.sp.build("W076", 1, 1, None, out)
            else:
                with self.assertRaises(self.sp.Refused):
                    self.sp.build("W076", 1, 1, None, out)
            self.assertEqual(out.exists(), ok)

    def test_TC_Q22_work_folder_edge(self):
        self.sp.free_bytes = lambda: 50 << 30
        f = self.ch.WORK / "sparse"
        for size, ok in ((3_000_000_000, True), (3_000_000_001, False)):
            f.touch()
            os.truncate(f, size)  # sparse: takes no disk space
            self.assertEqual(self.ch.preflight() == [], ok)


if __name__ == "__main__":
    unittest.main()
