#!/usr/bin/env python3
"""Build one take's prompt and references for a concept sheet (WI-20261221-02 AC-FE-01, WI-20261223-02 AC-FE-30).

Usage:
  sheet_prompt.py <id> [--theme christmas|newyear] --pass 1|2 --take 1..3 [--change TEXT] --out <new dir>
  sheet_prompt.py <id> [--theme ...] --pass 1|2 --take 1..3 --check-only
  sheet_prompt.py --self-test

Writes prompt.txt, labels.txt, ref-rig.png and ref-idle.png into a new folder. A refusal prints
"<id> <clause> <detail>", exits 1 and writes nothing; clause letters follow AC-FE-01 (c) to (h).
--check-only runs the same refusals and writes nothing: run it before a -rN retry, which reuses its -in folder.

--theme newyear (default christmas): the 75 outfit roles of art/themes/newyear/extras.md, each in its family and
with its extra; at most 4 calls a role and 240 calls in the item's ledger span, which starts after the line count
in docs/delivery/WI-20261223-02/forge-ledger-lines.txt (NFR-111). The ledger and the work folder are the main
checkout's, found through git's common dir, so every worktree counts the same calls.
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
import unicodedata
from pathlib import Path

import resvg_py
from PIL import Image

sys.path.insert(0, str(Path(__file__).parent))
import check_sprites as cs  # noqa: E402

REPO = cs.REPO
SPRITES = REPO / "public/art/sprites"


def main_checkout() -> Path:
    r = subprocess.run(["git", "rev-parse", "--path-format=absolute", "--git-common-dir"], cwd=REPO, capture_output=True, text=True)
    return Path(r.stdout.strip()).parent if r.returncode == 0 else REPO


MAIN = main_checkout()
LEDGER = MAIN / ".forge/ledger.jsonl"
GIB = 1 << 30
MAX_TAKES, MAX_PASSES = 3, 2  # NFR-70
EXTRAS = REPO / "art/themes/newyear/extras.md"
SPAN_FILE = REPO / "docs/delivery/WI-20261223-02/forge-ledger-lines.txt"
MAX_SPAN = 240  # NFR-111
FAMILY = {"VILLAGE": "Eastern festival", "SPECIAL": "Eastern festival", "WEREWOLF": "Western gala", "INDEPENDENT": "Western gala"}
EXTRA_KINDS = ("aura", "back piece", "mount", "pet")
# work folder, calls a role, free-space floor (FR-168; A-700 for New Year)
THEMES = {"christmas": ("art/work/concept-sheets", 6, 10 * GIB), "newyear": ("art/work/concept-sheets-newyear", 4, 5 * GIB)}
THEME = "christmas"
WORK_REL, MAX_ROLE_TAKES, MIN_FREE = THEMES[THEME]


def set_theme(name: str) -> None:
    global THEME, WORK_REL, MAX_ROLE_TAKES, MIN_FREE
    THEME = name
    WORK_REL, MAX_ROLE_TAKES, MIN_FREE = THEMES[name]


TITLE = "Christmas event outfit – component breakdown"
PANELS = ("Headwear & hair accessories", "Upper body & outerwear", "Lower body & footwear", "Weapon & equipment",
          "Details & palette")
SWATCHES = (("Crimson Red", "#C8102E"), ("Holly Green", "#1B4D3E"), ("Gold", "#D4AF37"), ("Snow White", "#F4F6F7"))
VARIANTS = ("Classic Red", "Frost Blue", "Forest Green")
BANNED = re.compile(r"(?<!\w)(ultimate\s+deluxe|official|chính\s+thức)(?!\w)", re.IGNORECASE)

TEMPLATE = """\
One landscape concept sheet, 1536 x 1024 pixels, for one original game character. Crisp cel-shaded 2D anime / fantasy \
concept art with clean line work, inside a winter game-UI frame (snow, frost, pine and warm lights on the border only).

CHARACTER
Name: {name_en}
Faction: {faction}
Ability: {ability_en}
Look: {concept_en}
The first reference image is this character's own rig, the second is its own first idle frame. Both are small side-view \
sprites: take the identity from them, not their blocky shapes. "Facing right" describes the sprite, not this sheet.

IDENTITY RULE (most important)
The outfit is a seasonal skin over the character's current look. Keep the face, build, species, body traits, identity \
colours (skin, fur, hair, eyes) and the one signature prop exactly as the look and the references show them. Add \
Christmas pieces to the garments or replace garments with them, headwear included, even where the look says "no hat". \
The garments take the Christmas palette below. Do not turn the character into a different person or species. Skin tone matches the \
skin colour of the second reference and is never lightened, and a tail, horns or ears on the references show in both views.

LAYOUT
Top: the title "{title}" and, beside or under it, the name "{name_en}".
Left half: two full-body figures of the same character in the same outfit, standing, head to feet, uncropped: a front \
view and a back view. The front view faces the viewer: chest, feet and the whole face with both eyes turned to us, never \
a side view or a profile like the references. The back view shows no face.
Right half: exactly five boxed panels, each with its name as a heading and drawings of that part of the outfit, \
showing only pieces the figures wear or carry, with no invented weapon:
{panels}
In the "{palette_panel}" panel: four flat colour swatches, each with its name and hex code: {swatches}; one red and \
green tartan swatch; and three small full-body colour variants of the outfit labelled {variants}, where only the \
garments change colour and skin, fur, hair and prop keep theirs.
Thin callout arrows lead from the figures to the matching panels. Every callout line starts on, and touches, the very \
garment or prop its panel shows.

TEXT
All text is English, small, sharp and spelled exactly as quoted above. Draw only the title, the name, the five panel \
headings, the four swatch names with their hex codes and the three variant names. No other words, no captions on the \
arrows, no logo, no signature, no watermark.

This is an original design. Do not imitate any published card, game or franchise character.
"""

NY_TITLE = "New Year event outfit – component breakdown"
NY_PANELS = ("Headwear & hair accessories", "Upper body & outerwear", "Lower body & footwear", "Props & extra",
             "Details & palette")
NY_SWATCHES = (("Imperial Gold", "#C9A227"), ("Festival Crimson", "#B3122E"), ("Jade", "#1F8A5B"), ("Midnight Ink", "#15151F"))
NY_VARIANTS = ("Crimson Night", "Jade Night", "Midnight Gold")
NY_FAMILIES = {
    "Eastern festival": "a brocade robe or layered tunic in vermilion and ink-black with gold thread, a carved wooden "
                        "zodiac mask, a jade pendant and a crimson tassel knot",
    "Western gala": "a velvet coat with brass gear trim, an hourglass monocle and a starlight cape; a ribbon-wrapped "
                    "champagne saber or a bell-staff only in a hand that does not hold the signature prop",
}
NY_MASK = ("The carved zodiac mask is worn pushed up on top of the head or hung at the hip, never over the face: the "
           "whole face stays visible in the front view.")

NY_TEMPLATE = """\
One landscape concept sheet, 1536 x 1024 pixels, for one original game character. Crisp cel-shaded 2D anime / fantasy \
concept art with clean line work, inside a festive night game-UI frame (lanterns, fireworks and gold filigree on the \
border only).

CHARACTER
Name: {name_en}
Faction: {faction}
Ability: {ability_en}
Look: {concept_en}
The first reference image is this character's own rig, the second is its own first idle frame. Both are small side-view \
sprites: take the identity from them, not their blocky shapes. "Facing right" describes the sprite, not this sheet.

IDENTITY RULE (most important)
The outfit is a seasonal New Year skin over the character's current look. Keep the face, build, species, body traits, \
identity colours (skin, fur, hair, eyes) and the one signature prop exactly as the look and the references show them. \
Do not turn the character into a different person or species. Skin tone matches the skin colour of the second reference \
and is never lightened, and a tail, horns or ears on the references show in both views.

OUTFIT
Family: {family}: {family_text}. The garments use gold, crimson and jade accents on dark silhouettes.{mask}
Extra: {extra}. Show the extra with the figures and draw it on its own in the "{extra_panel}" panel.

LAYOUT
Top: the title "{title}" and, beside or under it, the name "{name_en}".
Left half: two full-body figures of the same character in the same outfit, standing, head to feet, uncropped: a front \
view and a back view. The front view faces the viewer: chest, feet and the whole face with both eyes turned to us, never \
a side view or a profile like the references. The back view shows no face.
Right half: exactly five boxed panels, each with its name as a heading and drawings of that part of the outfit, \
showing only pieces the figures wear or carry and the extra, with no invented weapon:
{panels}
In the "{palette_panel}" panel: four flat colour swatches, each with its name and hex code: {swatches}; and three small \
full-body colour variants of the outfit labelled {variants}, where only the garments change colour and skin, fur, hair \
and prop keep theirs.
Thin callout arrows lead from the figures to the matching panels. Every callout line starts on, and touches, the very \
garment or prop its panel shows.

TEXT
All text is English, small, sharp and spelled exactly as quoted above. Draw only the title, the name, the five panel \
headings, the four swatch names with their hex codes and the three variant names. No other words, no captions on the \
arrows, no logo, no brand label, no signature, no watermark.

This is an original design. Do not imitate any published card, game, brand or franchise character.
"""


class Refused(Exception):
    pass


def free_bytes() -> int:
    return shutil.disk_usage(REPO).free


def banned(text: str) -> str | None:
    m = BANNED.search(unicodedata.normalize("NFC", text))
    return m.group(0) if m else None


def outfit_rows() -> dict[str, dict]:
    """The rows of art/themes/newyear/extras.md: role, name, family, extra kind, extra, sheet gate."""
    rows = {}
    for line in EXTRAS.read_text(encoding="utf-8").splitlines():
        cells = [c.strip() for c in line.strip().strip("|").split("|")]
        if len(cells) == 6 and re.fullmatch(r"[VWIN]\d{3}", cells[0]):
            rows[cells[0]] = dict(zip(("id", "name", "family", "kind", "extra", "gate"), cells))
    return rows


def load_role(rid: str) -> dict:
    role = next((r for r in json.loads(cs.ROSTER.read_text(encoding="utf-8"))["roles"] if r["id"] == rid), None)
    if role is None:
        raise Refused("g unknown role id")
    concept = cs.load_concepts().get(rid, {}).get("concept_en")
    if not concept:
        raise Refused("g role has no concept")
    if THEME == "newyear":
        row = outfit_rows().get(rid)
        if row is None:
            raise Refused("g not a New Year outfit role (kit roles get no sheet)")
        return {**role, "concept_en": concept, "family": row["family"], "extra": row["extra"]}
    return {**role, "concept_en": concept}


def labels(role: dict) -> list[str]:
    if THEME == "newyear":
        return [NY_TITLE, role["name_en"], *NY_PANELS, *(n for n, _ in NY_SWATCHES), *NY_VARIANTS]
    return [TITLE, role["name_en"], *PANELS, *(n for n, _ in SWATCHES), *VARIANTS]


def prompt_text(role: dict, change: str | None) -> str:
    fields = {k: role[k] for k in ("name_en", "faction", "ability_en", "concept_en")}
    if THEME == "newyear":
        text = NY_TEMPLATE.format(
            **fields, title=NY_TITLE, family=role["family"], family_text=NY_FAMILIES[role["family"]], extra=role["extra"],
            mask=" " + NY_MASK if role["family"] == "Eastern festival" else "", extra_panel=NY_PANELS[3],
            panels="\n".join(f'- "{p}"' for p in NY_PANELS), palette_panel=NY_PANELS[-1],
            swatches=", ".join(f"{n} {h}" for n, h in NY_SWATCHES), variants=", ".join(f'"{v}"' for v in NY_VARIANTS))
    else:
        text = TEMPLATE.format(
            **fields, title=TITLE,
            panels="\n".join(f'- "{p}"' for p in PANELS), palette_panel=PANELS[-1],
            swatches=", ".join(f"{n} {h}" for n, h in SWATCHES), variants=", ".join(f'"{v}"' for v in VARIANTS))
    return text + (f"\nCHANGE FROM THE LAST VERSION\n{change}\n" if change else "")


def span_calls() -> int:
    """Calls (reservations) in the ledger after the item's start line (NFR-111)."""
    start = int(SPAN_FILE.read_text(encoding="utf-8").strip())
    lines = LEDGER.read_text(encoding="utf-8").splitlines()[start:] if LEDGER.is_file() else []
    return len({json.loads(line)["reservationId"] for line in lines if line.strip()})


def reservations(rid: str) -> dict[str, list[dict]]:
    """The role's ledger rows by reservation id, counted by job folder (A-537)."""
    rows: dict[str, list[dict]] = {}
    if LEDGER.is_file():
        for line in LEDGER.read_text(encoding="utf-8").splitlines():
            if line.strip() and (r := json.loads(line)).get("jobDir", "").startswith(f"{WORK_REL}/{rid}/"):
                rows.setdefault(r["reservationId"], []).append(r)
    return rows


def png(im: Image.Image) -> bytes:
    buf = io.BytesIO()
    im.save(buf, "PNG")
    return buf.getvalue()


def references(rid: str) -> dict[str, bytes]:
    folder = SPRITES.resolve() / rid
    rig, idle = folder / f"{rid}.rig.svg", folder / "idle.png"
    for src in (rig, idle):
        if src.resolve().parent != folder:
            raise Refused(f"d {src.name} comes from outside public/art/sprites/{rid}/")
        if cs.sha256(src) == cs.EXAMPLE_SHA256:
            raise Refused(f"d {src.name} is the reference sheet")
    cell = Image.open(idle).convert("RGBA").crop((0, 0, 128, 128))
    return {"ref-rig.png": bytes(resvg_py.svg_to_bytes(svg_path=str(rig), height=1024)),
            "ref-idle.png": png(cell.resize((512, 512), Image.Resampling.NEAREST))}


def build(rid: str, pas: int, take: int, change: str | None, out: Path | None) -> None:
    """Refuse or write the take's inputs; out None only checks (RV-fe-1-02)."""
    if out is not None and out.exists():
        raise Refused(f"h {out} exists")
    role = load_role(rid)
    if not (1 <= pas <= MAX_PASSES and 1 <= take <= MAX_TAKES):
        raise Refused(f"e pass {pas} take {take}: at most {MAX_PASSES} passes of {MAX_TAKES} takes")
    if (n := len(reservations(rid))) >= MAX_ROLE_TAKES:
        raise Refused(f"e the ledger already holds {n} reservations")
    if THEME == "newyear" and (n := span_calls()) >= MAX_SPAN:
        raise Refused(f"e the item's ledger span already holds {n} calls, {MAX_SPAN} allowed")
    if (free := free_bytes()) < MIN_FREE:
        raise Refused(f"f only {free / GIB:.1f} GiB free, {MIN_FREE // GIB} GiB needed")
    prompt = prompt_text(role, change)
    if (w := banned(prompt)):
        raise Refused(f"c the prompt holds the banned words {w!r}")
    if out is None:
        return
    files = {**references(rid), "prompt.txt": prompt.encode(), "labels.txt": ("\n".join(labels(role)) + "\n").encode()}
    out.mkdir(parents=True)
    for name, data in files.items():
        (out / name).write_bytes(data)


def self_test() -> int:
    global SPRITES, LEDGER, free_bytes, load_role, SPAN_FILE
    saved = SPRITES, LEDGER, free_bytes, load_role, SPAN_FILE
    ok = True

    def expect(name, cond):
        nonlocal ok
        print(f"{'ok  ' if cond else 'FAIL'} {name}")
        ok &= bool(cond)

    def run(*args) -> tuple[int, str]:
        err = io.StringIO()
        with contextlib.redirect_stderr(err), contextlib.redirect_stdout(io.StringIO()):
            code = main([str(a) for a in args])
        return code, err.getvalue()

    with tempfile.TemporaryDirectory() as td:
        t = Path(td)
        LEDGER = t / "ledger.jsonl"  # absent: no reservations
        free_bytes = lambda: 50 * GIB  # noqa: E731
        try:
            out = t / "w"
            code, _ = run("W076", "--pass", 1, "--take", 1, "--out", out)
            expect("build exits 0", code == 0)
            expect("(a) ref-rig.png is 1024 px tall", Image.open(out / "ref-rig.png").height == 1024)
            idle = Image.open(out / "ref-idle.png")
            cell = Image.open(SPRITES / "W076/idle.png").convert("RGBA").crop((0, 0, 128, 128))
            expect("(a) ref-idle.png is cell 0 at 4x nearest", idle.size == (512, 512)
                   and idle.resize((128, 128), Image.Resampling.NEAREST).tobytes() == cell.tobytes())
            text = (out / "prompt.txt").read_text(encoding="utf-8")
            role = saved[3]("W076")
            need = [TITLE, *PANELS, *(f"{n} {h}" for n, h in SWATCHES), *VARIANTS, "tartan", "1536 x 1024", "cel-shaded",
                    "front view", "back view", "faces the viewer", "seasonal skin", "English",
                    *(role[k] for k in ("name_en", "faction", "ability_en", "concept_en"))]
            expect(f"(b) prompt holds every fixed part and role field {[n for n in need if n not in text]}",
                   all(n in text for n in need))
            expect("(b) skin rule names face, build, species, body traits, identity colours, prop",
                   all(w in text for w in ("face", "build", "species", "body traits", "identity colours", "prop")))
            expect("(b) prompt leaves out name_vi", role["name_vi"] not in text)
            expect("(b) labels.txt is the A-540 list", (out / "labels.txt").read_text(encoding="utf-8").splitlines()
                   == [TITLE, role["name_en"], *PANELS, *(n for n, _ in SWATCHES), *VARIANTS])
            bad = {}
            for rid in cs.roster_ids():
                try:
                    if (w := banned(prompt_text(saved[3](rid), None))):
                        bad[rid] = w
                except Refused as e:
                    bad[rid] = str(e)
            expect(f"(c) all 195 roles build a clean prompt {bad}", not bad)
            words = ("official look", "OFFICIAL", "Ultimate Deluxe style", "ultimate\ndeluxe", "chính thức",
                     unicodedata.normalize("NFD", "Chính Thức"))
            for i, w in enumerate(words):
                code, err = run("W076", "--pass", 2, "--take", 1, "--change", w, "--out", t / f"c{i}")
                expect(f"(c) change {w!r} refused, nothing written", code == 1 and " c " in err and not (t / f"c{i}").exists())
            code, _ = run("W076", "--pass", 2, "--take", 1, "--change", "unofficial expansion", "--out", t / "cu")
            expect("(c) 'unofficial' passes and the change is in the prompt",
                   code == 0 and "unofficial expansion" in (t / "cu/prompt.txt").read_text(encoding="utf-8"))
            load_role = lambda rid: {**saved[3](rid), "concept_en": "an official look"}  # noqa: E731
            expect("(c) a banned word in the concept is refused", run("W076", "--pass", 1, "--take", 1, "--out", t / "cc")[0] == 1)
            load_role = saved[3]

            SPRITES = t / "sprites"
            shutil.copytree(saved[0] / "W076", SPRITES / "W076")
            shutil.copytree(saved[0] / "V001", SPRITES / "V001")
            (SPRITES / "W076/idle.png").unlink()
            (SPRITES / "W076/idle.png").symlink_to(SPRITES / "V001/idle.png")
            code, err = run("W076", "--pass", 1, "--take", 1, "--out", t / "d1")
            expect("(d) a source outside the role's folder is refused", code == 1 and " d " in err and not (t / "d1").exists())
            (SPRITES / "W076/idle.png").unlink()
            shutil.copy(cs.EXAMPLE, SPRITES / "W076/idle.png")
            code, err = run("W076", "--pass", 1, "--take", 1, "--out", t / "d2")
            expect("(d) the reference sheet itself is refused", code == 1 and " d " in err and not (t / "d2").exists())
            SPRITES = saved[0]

            for p, k in ((1, 4), (3, 1), (0, 1), (1, 0)):
                code, err = run("W076", "--pass", p, "--take", k, "--out", t / "e")
                expect(f"(e) pass {p} take {k} refused", code == 1 and " e " in err and not (t / "e").exists())

            def ledger(n):
                rows = [{"reservationId": str(i), "status": s, "jobDir": f"art/work/concept-sheets/N172/p1-t1-r{i}"}
                        for i in range(n) for s in ("reserved", "failed")]
                rows.append({"reservationId": "x", "status": "reserved", "jobDir": "art/work/N172/old"})
                LEDGER.write_text("".join(json.dumps(r) + "\n" for r in rows), encoding="utf-8")

            ledger(5)
            expect("(e) 5 reservations still allow a take", run("N172", "--pass", 2, "--take", 2, "--out", t / "e5")[0] == 0)
            ledger(6)
            code, err = run("N172", "--pass", 2, "--take", 1, "--out", t / "e6")
            expect("(e) a seventh take is refused, -rN retries counted", code == 1 and " e " in err and not (t / "e6").exists())
            expect("(e) another role is not counted", run("V001", "--pass", 1, "--take", 1, "--out", t / "e7")[0] == 0)

            free_bytes = lambda: 9 * GIB  # noqa: E731
            code, err = run("W076", "--pass", 1, "--take", 1, "--out", t / "f")
            expect("(f) 9 GiB free is refused and printed", code == 1 and " f " in err and "9.0 GiB" in err and not (t / "f").exists())
            free_bytes = lambda: 50 * GIB  # noqa: E731

            code, err = run("X999", "--pass", 1, "--take", 1, "--out", t / "g")
            expect("(g) unknown id refused", code == 1 and " g " in err and not (t / "g").exists())
            real, cs.CONCEPTS = cs.CONCEPTS, t / "concepts.json"
            cs.CONCEPTS.write_text('{"concepts": []}')
            code, err = run("W076", "--pass", 1, "--take", 1, "--out", t / "g")
            cs.CONCEPTS = real
            expect("(g) role with no concept refused", code == 1 and " g " in err and not (t / "g").exists())

            before = (out / "prompt.txt").read_bytes()
            code, err = run("W076", "--pass", 1, "--take", 2, "--out", out)
            expect("(h) an existing --out is refused and unchanged",
                   code == 1 and " h " in err and (out / "prompt.txt").read_bytes() == before)

            # RV-fe-1-02: a retry reuses its -in folder, so --check-only runs the cap and disk rules alone
            ledger(6)
            code, err = run("N172", "--pass", 1, "--take", 1, "--check-only")
            expect("(02) --check-only refuses a retry past the role cap", code == 1 and " e " in err)
            free_bytes = lambda: 9 * GIB  # noqa: E731
            code, err = run("W076", "--pass", 1, "--take", 1, "--check-only")
            expect("(02) --check-only refuses under the free-space floor", code == 1 and " f " in err)
            free_bytes = lambda: 50 * GIB  # noqa: E731
            ledger(5)
            code, err = run("N172", "--pass", 1, "--take", 1, "--check-only")
            expect("(02) --check-only passes within the cap and writes nothing", code == 0 and not list(t.glob("N172*")))

            # --theme newyear (WI-20261223-02 AC-FE-30)
            rows = outfit_rows()
            christmas = {p.name for p in (REPO / "art/concept-sheets").iterdir() if p.is_dir()}
            roster = {r["id"]: r for r in json.loads(cs.ROSTER.read_text(encoding="utf-8"))["roles"]}
            expect("(ny) extras.md has the 75 Christmas outfit roles", len(rows) == 75 and set(rows) == christmas)
            expect("(ny) family by faction (Q-161)", all(r["family"] == FAMILY[roster[i]["faction"]] for i, r in rows.items()))
            expect("(ny) one extra each, at most 15 mounts (A-709)", all(r["kind"] in EXTRA_KINDS for r in rows.values())
                   and sum(r["kind"] == "mount" for r in rows.values()) <= 15)
            gates = [sorted(i for i, r in rows.items() if r["gate"] == g) for g in ("1", "2", "3")]
            expect("(ny) sheet gates 4, 36, 35; gate 1 is A-703's pilot", [len(g) for g in gates] == [4, 36, 35]
                   and gates[0] == ["I149", "N178", "V001", "W076"])
            expect("(ny) A-703 pilot extras", [rows[i]["kind"] for i in ("V001", "N178", "I149", "W076")]
                   == ["aura", "mount", "mount", "back piece"] and "lantern" in rows["V001"]["extra"]
                   and "cloud carriage" in rows["N178"]["extra"] and "kirin" in rows["I149"]["extra"]
                   and "banners" in rows["W076"]["extra"])
            set_theme("newyear")
            SPAN_FILE = t / "span.txt"
            SPAN_FILE.write_text("0\n")
            LEDGER.unlink(missing_ok=True)
            code, _ = run("V001", "--theme", "newyear", "--pass", 1, "--take", 1, "--out", t / "ny1")
            text = (t / "ny1/prompt.txt").read_text(encoding="utf-8") if code == 0 else ""
            expect("(ny) V001 builds an Eastern festival prompt with its extra", code == 0 and "Eastern festival" in text
                   and rows["V001"]["extra"] in text and "Western gala" not in text)
            expect("(ny) FR-214: mask pushed up or at the hip, never over the face; palette", all(s in text for s in (
                "pushed up", "at the hip", "never over the face", "gold, crimson and jade accents on dark silhouettes",
                "face", "build", "species", "identity colours", "signature prop")))
            expect("(ny) labels.txt is the New Year list", (t / "ny1/labels.txt").read_text(encoding="utf-8").splitlines()
                   == labels(load_role("V001")) and labels(load_role("V001"))[0] == NY_TITLE)
            code, _ = run("W076", "--theme", "newyear", "--pass", 1, "--take", 1, "--out", t / "ny2")
            text = (t / "ny2/prompt.txt").read_text(encoding="utf-8") if code == 0 else ""
            expect("(ny) W076 builds a Western gala prompt with no zodiac mask", code == 0 and "Western gala" in text
                   and "zodiac mask" not in text and rows["W076"]["extra"] in text)
            bad = {i: w for i in rows if (w := banned(prompt_text(load_role(i), None)))}
            expect(f"(ny) all 75 outfit roles build a clean prompt {bad}", not bad)
            code, err = run("V020", "--theme", "newyear", "--pass", 1, "--take", 1, "--out", t / "ny3")
            expect("(ny) a kit role is refused", code == 1 and " g " in err and not (t / "ny3").exists())

            def ny_ledger(rid, n, extra=0):
                LEDGER.write_text("".join(json.dumps({"reservationId": f"{rid}{i}", "status": "reserved",
                                                      "jobDir": f"{WORK_REL}/{rid}/p1-t1-r{i}"}) + "\n" for i in range(n))
                                  + "".join(json.dumps({"reservationId": f"x{i}", "status": "reserved",
                                                        "jobDir": f"art/work/other/{i}"}) + "\n" for i in range(extra)))

            ny_ledger("I149", 3)
            expect("(ny) a fourth take is allowed", run("I149", "--theme", "newyear", "--pass", 2, "--take", 1, "--out", t / "ny4")[0] == 0)
            ny_ledger("I149", 4)
            code, err = run("I149", "--theme", "newyear", "--pass", 2, "--take", 2, "--out", t / "ny5")
            expect("(ny) a fifth take is refused", code == 1 and " e " in err and not (t / "ny5").exists())
            ny_ledger("I149", 0, 239)
            expect("(ny) call 240 of the span is allowed", run("N178", "--theme", "newyear", "--pass", 1, "--take", 1, "--out", t / "ny6")[0] == 0)
            ny_ledger("I149", 0, 240)
            code, err = run("N178", "--theme", "newyear", "--pass", 1, "--take", 2, "--out", t / "ny7")
            expect("(ny) call 241 of the span is refused", code == 1 and "240" in err and not (t / "ny7").exists())
            SPAN_FILE.write_text("240\n")
            expect("(ny) rows before the span's start line are not counted",
                   run("N178", "--theme", "newyear", "--pass", 1, "--take", 2, "--out", t / "ny8")[0] == 0)
            set_theme("christmas")
            expect("(ny) no --theme keeps the Christmas folder, cap and title", WORK_REL == "art/work/concept-sheets"
                   and MAX_ROLE_TAKES == 6 and labels(load_role("W076"))[0] == TITLE)
            expect("(ny) the ledger is the main checkout's", LEDGER == t / "ledger.jsonl" and saved[1].parent.parent == MAIN)
        finally:
            SPRITES, LEDGER, free_bytes, load_role, SPAN_FILE = saved
            set_theme("christmas")
    print("self-test", "PASS" if ok else "FAIL")
    return 0 if ok else 1


def main(argv=None) -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("id", nargs="?")
    ap.add_argument("--pass", dest="pas", type=int)
    ap.add_argument("--take", type=int)
    ap.add_argument("--change")
    ap.add_argument("--out", type=Path)
    ap.add_argument("--check-only", action="store_true")
    ap.add_argument("--theme", choices=tuple(THEMES), default="christmas")
    ap.add_argument("--self-test", action="store_true")
    a = ap.parse_args(argv)
    if a.self_test:
        return self_test()
    if a.id is None or a.pas is None or a.take is None or (a.out is None) != a.check_only:
        ap.print_usage(sys.stderr)
        return 2
    set_theme(a.theme)
    try:
        build(a.id, a.pas, a.take, a.change, a.out)
    except (Refused, OSError, ValueError) as e:
        print(f"{a.id} {e}", file=sys.stderr)
        return 1
    print(a.out or "ok")
    return 0


if __name__ == "__main__":
    sys.exit(main())
