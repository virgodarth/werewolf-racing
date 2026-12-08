#!/usr/bin/env python3
"""Completeness and overlap check for the MA SOI RACE decision tables.

Reads every decision table from the .dmn files, evaluates each rule's unary tests
(the FEEL subset the tables use: -, literals, comparisons, ranges, lists, not()) over
an enumerated input domain, and reports for each combination which rules fire. Under
the table's hit policy it then lists gaps (no rule), overlaps (more than one rule) and
infeasible combinations (excluded by a stated constraint, shown separately).
It also replays the deal tables over Story 1.1 and runs the FR-09 entry rules over the
real 195-role roster.

Run from the models folder:  python3 tools/dmn_coverage.py
"""
import itertools
import json
import math
import os
import re
import sys
import unicodedata
import xml.etree.ElementTree as ET

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
NS = {"d": "https://www.omg.org/spec/DMN/20191111/MODEL/"}


# ---------------------------------------------------------------- FEEL unary tests
def split_top(text):
    parts, depth, cur, inq = [], 0, "", False
    for ch in text:
        if ch == '"':
            inq = not inq
        if not inq and ch in "([":
            depth += 1
        if not inq and ch in ")]":
            depth -= 1
        if ch == "," and depth == 0 and not inq:
            parts.append(cur.strip())
            cur = ""
        else:
            cur += ch
    parts.append(cur.strip())
    return parts


def lit(t):
    t = t.strip()
    if t == "true":
        return True
    if t == "false":
        return False
    if t == "null":
        return None
    if t.startswith('"'):
        return t.strip('"')
    return float(t)


def test(entry, v):
    entry = entry.strip()
    if entry in ("", "-"):
        return True
    if entry.startswith("not(") and entry.endswith(")"):
        return not test(entry[4:-1], v)
    parts = split_top(entry)
    if len(parts) > 1:
        return any(test(p, v) for p in parts)
    m = re.match(r"^(<=|>=|<|>)\s*(.+)$", entry)
    if m:
        if v is None or isinstance(v, (bool, str)):
            return False
        op, b = m.group(1), lit(m.group(2))
        return {"<": v < b, "<=": v <= b, ">": v > b, ">=": v >= b}[op]
    m = re.match(r"^([\[\(\]])\s*(.+?)\s*\.\.\s*(.+?)\s*([\]\)\[])$", entry)
    if m:
        if v is None or isinstance(v, (bool, str)):
            return False
        lo, hi = lit(m.group(2)), lit(m.group(3))
        okl = v >= lo if m.group(1) == "[" else v > lo
        okh = v <= hi if m.group(4) == "]" else v < hi
        return okl and okh
    want = lit(entry)
    if isinstance(want, bool) or isinstance(v, bool):
        return v is want
    return v == want


# ---------------------------------------------------------------- table loading
def load_tables():
    tables = {}
    for fn in sorted(os.listdir(HERE)):
        if not fn.endswith(".dmn"):
            continue
        root = ET.parse(os.path.join(HERE, fn)).getroot()
        for dec in root.findall("d:decision", NS):
            t = dec.find("d:decisionTable", NS)
            inputs = [i.get("label") for i in t.findall("d:input", NS)]
            rules = []
            for r in t.findall("d:rule", NS):
                rules.append(dict(id=r.get("id").split("_")[-1],
                                  ins=[e.findtext("d:text", namespaces=NS) for e in r.findall("d:inputEntry", NS)],
                                  outs=[e.findtext("d:text", namespaces=NS) for e in r.findall("d:outputEntry", NS)],
                                  desc=r.findtext("d:description", namespaces=NS)))
            tables[dec.get("id")] = dict(file=fn, hp=t.get("hitPolicy", "UNIQUE"), inputs=inputs, rules=rules)
    return tables


def numeric_bounds(table, col, extra):
    """Every constant a rule compares against, plus one either side: boundary points."""
    pts = set(extra)
    for r in table["rules"]:
        for n in re.findall(r"-?\d+(?:\.\d+)?", r["ins"][col] or ""):
            x = float(n)
            pts.update({x - 1, x, x + 1})
    return sorted(pts)


# ---------------------------------------------------------------- domains (stated in the analysis)
STATES = ["SETUP", "ROLE_SHUFFLING", "CHARACTER_REVEAL", "READY", "START_COUNTDOWN", "RACING", "FINISHED", "WINNER_CELEBRATION"]
COMMANDS = ["confirmSetup", "startRace", "restartRace", "newRace", "toggleSound", "toggleFullscreen", "searchName", "toggleFollowLeader"]
B = [True, False]

DOMAINS = {
    "DecideRaceWinner": dict(
        cols=[B, ("num", [0, 1, 2, 200]), [True, False, None], B],
        feasible=lambda w, c, e, s: (c == 0) == (e is None) and not (e is False and s is False),
        why="crossings = 0 exactly when there is no earliest crossing; t_min > T forces step end > T, since t_min <= step end"),
    "ClassifyNameLine": dict(
        cols=[B, ("num", [0, 1, 40, 41, 500]), B],
        feasible=lambda bl, ln, d: (not bl or (ln == 0 and d is False)) and (bl or ln >= 1),
        why="a blank line has length 0 and is never a duplicate (it is not a name); a non-blank line has length >= 1"),
    "DecideSetupBlockers": dict(
        cols=[("num", [0, 1, 200, 201, 5000]), B, B, ["empty", "notWhole", "whole"], ("num+null", [None, -5, 60])],
        feasible=lambda n, d, l, k, c: (k == "whole") == (c is not None) and (n > 0 or (not d and not l)),
        why="clockSeconds is a number only when the clock is a whole number; with 0 participants no line is a duplicate or too long"),
    "DecideSetupOutcome": dict(cols=[("num", [0, 1, 2, 7])], feasible=lambda n: n >= 0, why="count is never negative"),
    "CheckRoleEntry": dict(
        cols=[B, B, ("num+null", [None, 0, 1, 31, 32, 33]), ["VILLAGE", "WEREWOLF", "INDEPENDENT", "SPECIAL", "village", "", None], B],
        feasible=lambda dup, blank, ln, f, c: (not blank or ln in (None, 0) or True) and (blank or (ln is not None and ln >= 1)),
        why="a non-blank name has length >= 1 (a blank name may be absent, empty or whitespace, so any length)"),
    "DecideRegistryAcceptance": dict(
        cols=[("num", [0, 1, 195, 200]), ("num", [0, 1, 195])],
        feasible=lambda n, f: f <= n, why="faulty entries cannot exceed registry size"),
    "DecideDeckPlan": dict(
        cols=[("num", [0, 1, 3, 8, 195, 200]), ("num", [0, 1, 8, 20, 195, 196, 200]), B],
        feasible=lambda n, p, fits: fits == (p <= n), why="fits is defined as p <= n"),
    "DecideDealStep": dict(
        cols=[("num", [0, 1, 5, 200]), ("num", [0, 1, 194, 195])], feasible=lambda a, b: True, why="none"),
    "DecideHostCommand": dict(cols=[STATES, COMMANDS], feasible=lambda s, c: True, why="none"),
}


def expand(table, did):
    spec = DOMAINS[did]
    cols = []
    for i, c in enumerate(spec["cols"]):
        if isinstance(c, tuple):
            pts = numeric_bounds(table, i, c[1] if c[0] == "num" else [x for x in c[1] if x is not None])
            if c[0] == "num+null":
                pts = [None] + pts
            if did != "DecideHostCommand":
                pts = [p for p in pts if p is None or p >= 0 or i == 4 and did == "DecideSetupBlockers"]
            cols.append(pts)
        else:
            cols.append(c)
    return cols


def fmt(v):
    if v is None:
        return "null"
    if isinstance(v, bool):
        return str(v).lower()
    if isinstance(v, float) and v.is_integer():
        return str(int(v))
    return str(v)


def analyse(did, t, out):
    spec = DOMAINS[did]
    cols = expand(t, did)
    combos = list(itertools.product(*cols))
    feas, infeas = [], 0
    for combo in combos:
        if spec["feasible"](*combo):
            feas.append(combo)
        else:
            infeas += 1
    classes, gaps, overlaps = {}, [], []
    for combo in feas:
        fired = [r["id"] for r in t["rules"] if all(test(e, v) for e, v in zip(r["ins"], combo))]
        key = "+".join(fired) or "(none)"
        classes.setdefault(key, []).append(combo)
        if not fired:
            gaps.append(combo)
        elif len(fired) > 1 and t["hp"] in ("UNIQUE", "FIRST", "ANY"):
            overlaps.append((combo, fired))
    unused = [r["id"] for r in t["rules"] if not any(r["id"] in k.split("+") for k in classes)]
    out.append("### %s (%s, hit policy %s)" % (did, t["file"], t["hp"]))
    out.append("")
    out.append("Inputs: " + "; ".join("%s = {%s}" % (lab, ", ".join(fmt(v) for v in c)) for lab, c in zip(t["inputs"], cols)))
    out.append("")
    out.append("Combinations: %d enumerated, %d infeasible (%s), %d evaluated." % (len(combos), infeas, spec["why"], len(feas)))
    out.append("")
    out.append("| Rules fired | Combinations | Example input |")
    out.append("|---|---|---|")
    for key, cs in sorted(classes.items(), key=lambda kv: -len(kv[1])):
        out.append("| %s | %d | %s |" % (key, len(cs), ", ".join(fmt(v) for v in cs[0])))
    out.append("")
    if t["hp"] == "COLLECT":
        verdict = "no rule fires for %d combinations (COLLECT: empty result)" % len(gaps)
    else:
        verdict = "gaps %d, overlaps %d" % (len(gaps), len(overlaps))
        if t["hp"] == "FIRST" and overlaps:
            verdict += " (resolved by rule order under FIRST)"
    out.append("Result: %s. Rules never fired: %s." % (verdict, ", ".join(unused) or "none"))
    if did == "DecideRaceWinner":
        order_free = all(len(k.split("+")) == 1 for k in classes if k != "(none)")
        out.append("")
        out.append("Order check: every evaluated combination fires exactly one rule, so FIRST and UNIQUE give the same result: %s." % order_free)
    if did == "DecideHostCommand" and gaps:
        by_cmd = {}
        for st, cmd in gaps:
            by_cmd.setdefault(cmd, []).append(st)
        out.append("")
        out.append("| Command | States with no stated outcome |")
        out.append("|---|---|")
        for cmd, sts in by_cmd.items():
            out.append("| %s | %s |" % (cmd, ", ".join(sts)))
    out.append("")
    return gaps, overlaps, classes


# ---------------------------------------------------------------- scenario replays
def deal_replay(tables, out):
    step = tables["DecideDealStep"]

    def act(left, cards):
        fired = [r for r in step["rules"] if test(r["ins"][0], left) and test(r["ins"][1], cards)]
        assert len(fired) == 1, (left, cards, fired)
        return fired[0]["outs"][0].strip('"')

    out.append("### Deal replay (DecideDealStep driven step by step, DecideDeckPlan compared)")
    out.append("")
    out.append("| Registry n | Participants p | Reshuffles (replay) | Plan reshuffles ceil(p/n)-1 | Roles dealt twice or more | Max copies of one role | Story 1.1 check |")
    out.append("|---|---|---|---|---|---|---|")
    for n, p, expect in [(8, 20, "no repeat inside each 8-card deck"), (195, 200, "1 reshuffle, at most 5 roles twice"),
                         (195, 195, "no reshuffle"), (195, 1, "no reshuffle"), (3, 200, "Story 1.2 3-role registry")]:
        left, cards, reshuffles, deck_no, dealt = p, n, 0, 0, []
        while True:
            a = act(left, cards)
            if a == "dealComplete":
                break
            if a == "reshuffleThenDeal":
                cards, reshuffles, deck_no = n, reshuffles + 1, deck_no + 1
            dealt.append((deck_no, n - cards))  # role index position within this deck
            cards, left = cards - 1, left - 1
        per_deck_ok = all(len({c for d, c in dealt if d == k}) == len([1 for d, _ in dealt if d == k]) for k in range(deck_no + 1))
        plan = math.ceil(p / n) - 1
        twice = max(0, p - n) if p <= 2 * n else n
        maxc = math.ceil(p / n)
        ok = reshuffles == plan and per_deck_ok and len(dealt) == p
        out.append("| %d | %d | %d | %d | %d | %d | %s: %s |" % (n, p, reshuffles, plan, twice, maxc, expect, "pass" if ok else "FAIL"))
    out.append("")


def roster_check(out):
    path = os.path.join(os.path.dirname(HERE), "role-roster-195.json")
    roles = json.load(open(path, encoding="utf-8"))["roles"]
    tables = load_tables()
    t = tables["CheckRoleEntry"]
    ids = [r.get("id") for r in roles]
    errors, lengths, palette = {}, [], {}
    for r in roles:
        name = r.get("name_vi")
        blank = name is None or name.strip() == ""
        ln = None if name is None else len(unicodedata.normalize("NFC", name))
        lengths.append((ln or 0, r.get("id"), name))
        color = r.get("color")
        vals = [ids.count(r.get("id")) > 1, blank, ln, r.get("faction"),
                bool(color and re.fullmatch(r"#[0-9A-Fa-f]{6}", color))]
        fired = [x["outs"][0] for x in t["rules"] if all(test(e, v) for e, v in zip(x["ins"], vals))]
        if fired:
            errors[r.get("id")] = fired
        palette.setdefault(r.get("faction"), set()).add(color)
    names = [r.get("name_vi") for r in roles]
    lengths.sort(reverse=True)
    out.append("### FR-09 over role-roster-195.json (CheckRoleEntry rules applied to every entry)")
    out.append("")
    out.append("- Entries: %d; faulty entries: %d %s" % (len(roles), len(errors), errors or ""))
    out.append("- Longest name_vi (NFC code points): %s; next: %s" % (lengths[0][:2], lengths[1][:2]))
    out.append("- Duplicate name_vi: %d; duplicate name_en: %d" % (len(names) - len(set(names)), len(roles) - len({r.get('name_en') for r in roles})))
    out.append("- Colours per faction: %s" % {k: sorted(v) for k, v in palette.items()})
    out.append("")


def main():
    tables = load_tables()
    out = ["# DMN coverage run", ""]
    summary = []
    for did in DOMAINS:
        g, o, _ = analyse(did, tables[did], out)
        summary.append((did, tables[did]["hp"], len(g), len(o)))
    # DRG end to end: blockers -> outcome
    blk, outc = tables["DecideSetupBlockers"], tables["DecideSetupOutcome"]
    bad = 0
    for combo in itertools.product(*expand(blk, "DecideSetupBlockers")):
        if not DOMAINS["DecideSetupBlockers"]["feasible"](*combo):
            continue
        n = len([r for r in blk["rules"] if all(test(e, v) for e, v in zip(r["ins"], combo))])
        fired = [r for r in outc["rules"] if test(r["ins"][0], n)]
        bad += len(fired) != 1
    out.append("### DRG DecideSetupBlockers -> DecideSetupOutcome end to end")
    out.append("")
    out.append("Every feasible setup combination yields exactly one setup outcome: %s (%d failures)." % ("yes" if not bad else "NO", bad))
    out.append("")
    deal_replay(tables, out)
    roster_check(out)
    out.append("## Summary")
    out.append("")
    out.append("| Decision | Hit policy | Combinations with no rule | Combinations with >1 rule (UNIQUE/FIRST) |")
    out.append("|---|---|---|---|")
    for did, hp, g, o in summary:
        out.append("| %s | %s | %d | %d |" % (did, hp, g, o))
    text = "\n".join(out)
    print(text)
    with open(os.path.join(HERE, "tools", "dmn_coverage_output.md"), "w", encoding="utf-8") as f:
        f.write(text + "\n")


if __name__ == "__main__":
    # self-check of the unary-test evaluator before trusting its verdicts
    assert test("-", 5) and test("> 40", 41) and not test("> 40", 40) and test("< 10, > 900", 901)
    assert test('not("READY")', "SETUP") and not test('not("READY")', "READY") and test('not("A","B")', None)
    assert test("true", True) and not test("true", None) and test("0", 0.0) and not test(">= 1", None)
    assert test("[10..900]", 10) and not test("(10..900]", 10)
    sys.exit(main())
