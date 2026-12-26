#!/usr/bin/env python3
"""The pilot's gates (WI-20261226-01 T-FE-05 to T-FE-07).

Usage: check.py --approved ROLE     its files are complete and Virgo's words for its 35-degree set are recorded; V002 first
       check.py --sizes             bytes by role and move, before a race, in all, and an estimate for 195 roles
       check.py --game-untouched    no file in src/ or public/ differs from the start of the pilot
       check.py --self-test
"""
import subprocess
import sys
import tempfile
from pathlib import Path

HERE = Path(__file__).parent
REPO = HERE.parents[2]
sys.path[:0] = [str(HERE.parent)]
from chibi_stills import approved  # noqa: E402

ROOT = REPO / "art/pilot"
GATES = REPO / "docs/delivery/WI-20261226-01/art-gates.md"  # not the file of WI-20261225-03: those approvals are for 24 degrees
WORDS = REPO / "docs/discovery/werewolf-chase/wi-20261225-03/virgo-answers.md"
START = "3f80abb5"
FIRST = "V002"
WAYS = ("s", "se", "e", "ne", "n", "nw", "w", "sw")
FILES = {f"{m}-{d}" for m in ("stand", "idle", "walk", "run", "cast") for d in WAYS}


def problems(role: str, root: Path = ROOT, gates: Path = GATES, words: Path = WORDS) -> list[str]:
    yes = approved(gates.read_text() if gates.exists() else "", words.read_text())
    bad = [] if role == FIRST or FIRST in yes else [f"{FIRST} comes first: it has no approval of its 35-degree set yet"]
    there = {f.stem for f in (root / role / "default").glob("*.webp")}
    if FILES - there:
        bad.append(f"{role}: {len(FILES - there)} of {len(FILES)} strips are missing, such as {sorted(FILES - there)[0]}")
    if role not in yes:
        bad.append(f"{role}: {gates.name} quotes no words of Virgo for its 35-degree set")
    return bad


def sizes(root: Path = ROOT) -> str:
    roles = sorted(d.name for d in root.glob("*") if (d / "default").is_dir())
    if not roles:
        return "no role is cut yet"
    rows, first, whole = ["| Role | Before a race (run E, stand SE) | " + " | ".join(m for m in ("stand", "idle", "walk", "run", "cast")) + " | All |", "|---|" + "---|" * 7], 0, 0
    for r in roles:
        b = {f.stem: f.stat().st_size for f in (root / r / "default").glob("*.webp")}
        now = b.get("run-e", 0) + b.get("stand-se", 0)
        first, whole = first + now, whole + sum(b.values())
        rows.append(f"| {r} | {now:,} | " + " | ".join(f"{sum(v for n, v in b.items() if n.startswith(m)):,}" for m in ("stand", "idle", "walk", "run", "cast")) + f" | {sum(b.values()):,} |")
    n = len(roles)
    return "\n".join([*rows, "", f"{n} roles: {first:,} B before a race, {whole:,} B in all. At this average 195 roles: {first / n * 195 / 1e6:.1f} MB before a race, {whole / n * 195 / 1e6:.0f} MB in all."])


def self_test() -> int:
    with tempfile.TemporaryDirectory() as t:
        t = Path(t)
        g, w = t / "art-gates.md", t / "words.md"
        w.write_text('Virgo answered: "Yes, the whole set"')
        for r in (FIRST, "V001"):
            (t / r / "default").mkdir(parents=True)
            for f in FILES:
                (t / r / "default" / f"{f}.webp").write_bytes(b"12345")
        assert any(FIRST in p for p in problems("V001", t, g, w)), "V002 first"
        g.write_text(f'| {FIRST} | 2026-12-27 | "Yes, the whole set" |\n| V001 | 2026-12-27 | "He never said this" |')
        assert problems(FIRST, t, g, w) == [] and len(problems("V001", t, g, w)) == 1
        (t / FIRST / "default" / "run-n.webp").unlink()
        assert "run-n" in problems(FIRST, t, g, w)[0]
        assert "| V001 | 10 | 40 | 40 | 40 | 40 | 40 | 200 |" in sizes(t), sizes(t)
    assert GATES.parent.name == "WI-20261226-01"
    print("self-test OK")
    return 0


def main() -> int:
    if sys.argv[1:] == ["--self-test"]:
        return self_test()
    if sys.argv[1:] == ["--sizes"]:
        print(sizes())
        return 0
    if sys.argv[1:] == ["--game-untouched"]:
        bad = subprocess.run(["git", "status", "--porcelain", "--", "src", "public"], cwd=REPO, capture_output=True, text=True, check=True).stdout.splitlines()
        bad += subprocess.run(["git", "diff", "--name-only", START, "HEAD", "--", "src", "public"], cwd=REPO, capture_output=True, text=True, check=True).stdout.splitlines()
    elif len(sys.argv) == 3 and sys.argv[1] == "--approved":
        bad = problems(sys.argv[2])
    else:
        print(__doc__)
        return 2
    print("\n".join(bad) or "OK")
    return 1 if bad else 0


if __name__ == "__main__":
    sys.exit(main())
