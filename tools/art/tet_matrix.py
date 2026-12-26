#!/usr/bin/env python3
"""Tết equipment: which of the nine slots each role has, and the checked assignment file (WI-20261225-01, design stage).

Usage:
  tet_matrix.py --matrix IDS|all --out FILE.md      one row per role: free, adapted or blocked per slot, reason, bone
  tet_matrix.py --assign [--strict] [--data art/themes/tet/outfits.json] --out FILE.json     the assignment with every reason
  tet_matrix.py --self-test

Reads the normal rigs: bones, draw order, shape bounds and the rig's own description comment (kit_batch.geometry). A slot
is marked `look` when the evidence is thin or disagrees, for instance headwear that only the description names. Judgements
by eye come from the `judged` list in outfits.json, {role: {slot: [status, reason]}}, and replace the rule; a role needs no
outfit entry to have one.
--assign refuses an item in a blocked slot, a mount beside a pet and a choice without a reason. Same input, same bytes.
--strict also wants AC-FE-01 of the Brief: no slot left to `look`, no two characters alike, the 15 leaders on a mount and
nobody else, and, once all 195 are drawn, the totals. While a board is undrawn its totals are printed, not failed.
"""
from __future__ import annotations

import argparse
import json
import re
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
import kit_batch  # noqa: E402
import tet_rig  # noqa: E402
import theme_gates  # noqa: E402

SLOTS = tet_rig.SLOTS
ATTACH = {"outfit": "torso, arm_*, fore_*, thigh_*, shin_*, foot_*, hips (hem)", "head": "head", "face": "head", "neck": "torso",
          "back": "torso", "waist": "hips", "wrist": "fore_f", "hand": "fore_f", "pet": "root"}
LONG = ("robe", "skirt", "gown", "dress", "cassock", "coat", "coattail", "tails", "hem", "rags", "shirttail", "kilt")
BACK = ("pack", "cloak", "cape", "shield", "bindle", "mantle", "shardcape", "sack", "ram", "beads", "bird", "bell", "satchel", "halo", "spines", "icicles")
ANIMAL = ("bird", "dove", "falcon")
FACE = re.compile(r"\b(mask|half-mask|goggles|glasses|spectacles|monocle|blindfold\w*|loupe|no face|faceless|cloth over nose|third.eye|war ?paint|"
                  r"muzzle guard|scarf over the muzzle|face scarf|eye holes|no features|bandage across)\b", re.I)
HORN = re.compile(r"\bhorn(s|ed)\b", re.I)
WRIST = re.compile(r"\b(bracers?|bangles?|gloves?|bandaged? (arm|fists?)|bandaged arm|knuckles|armband|shackle|wristband|gauntlets?|tied to the wrist|chains? on the wrists?|"
                   r"brambles|claws|bound hands)\b", re.I)
WAIST = re.compile(r"\b(belt|sash|apron|kilt|rope)\b", re.I)


def classify(rid: str) -> dict[str, dict]:
    """slot -> {status, why, attach, look}."""
    g = kit_batch.geometry(rid)
    fit = tet_rig.Fitter(rid, {})
    own = [b for b in fit.bone if b not in theme_gates.CORE]
    d = " ".join(re.search(r"<!--(.*?)-->", fit.src.read_text(encoding="utf-8"), re.S)[1].split())  # the whole description
    out = {}

    def put(slot, status, why, look=False, attach=None):
        out[slot] = {"status": status, "why": why, "attach": attach or ATTACH[slot], "look": look}
    named = lambda words: [b for b in own if re.sub(r"(_[bf])$", "", b) in words]  # noqa: E731
    # outfit
    x0, y0, x1, y1 = tet_rig.box(fit.main("torso"))
    long, neck = named(LONG), g["head_pivot"][1]
    if y0 < neck - 5:
        put("outfit", "adapted", f"the body shape runs up over the head (top y {y0:g}, neck {neck:g}): needs a torso outline of its own", True)
    elif long:
        put("outfit", "adapted", f"replaces the role's own {', '.join(long)}")
    elif x1 - x0 > 14:
        put("outfit", "adapted", f"broad body, {x1 - x0:.0f} px: check the hem against the stride", True)
    else:
        put("outfit", "free", "slim torso, four plain limbs; the pieces are cloned from them")
    # head
    bones = [b for b in own if b.startswith(kit_batch.HEAD_BONES)]
    cls = bool(kit_batch.HEAD_CLASS.search(" ".join(e.get("class") or "" for e in fit.bone["head"].iter() if isinstance(e.tag, str))))
    if HORN.search(d):
        put("head", "blocked", "horns", not cls)
    elif g["own_headwear"]:
        put("head", "blocked", f"own headwear ({', '.join(bones) or 'drawn on the head'})", not (bones or cls))
    elif g["wolf"]:
        put("head", "adapted", "a brow piece ahead of the ears only")
    else:
        put("head", "free", "plain hair or skull")
    # face
    if m := FACE.search(d):
        put("face", "blocked", f"the face is the identity: {m[0].lower()}")
    elif g["wolf"]:
        put("face", "blocked", "a muzzle has no bridge for glasses")
    else:
        put("face", "free", "open face; a frame must leave the eye clear")
    # neck
    nb = [b for b in own if b.startswith(kit_batch.NECK_BONES)]
    put("neck", *(("blocked", f"own neck piece ({', '.join(nb) or 'named in the description'})", not nb) if g["neck_detail"]
                  else ("free", "bare collar line")))
    # back
    bk, tail = named(BACK), named(("tail", "tailf")) + named(("hair", "ponytail", "braid", "scarf", "veil"))
    if bk:
        put("back", "blocked", f"own back piece ({', '.join(bk)})")
    elif tail:
        put("back", "adapted", f"shares the space with {', '.join(tail)}: only a narrow piece")
    else:
        put("back", "free", "nothing behind the shoulders")
    # waist
    m = WAIST.search(d)
    put("waist", *(("adapted", f"covers the role's own {m[0].lower()}") if m else ("free", "plain waist")))
    m = WRIST.search(d)
    put("wrist", *(("blocked", f"own wrist piece: {m[0].lower()}") if m else ("free", "bare wrist or plain cuff")))
    # hand
    if not g["prop_f"]:
        put("hand", "free", "the front hand is empty")
    elif not g["prop_b"]:
        put("hand", "adapted", f"the front hand holds the {', '.join(g['prop_f'])}: the back hand only", attach="fore_b")
    else:
        put("hand", "blocked", f"both hands hold props ({', '.join(g['prop_f'] + g['prop_b'])})")
    # pet
    if rid in theme_gates.LEADERS:
        put("pet", "blocked", "rides a lân or kiệu in the approved New Year set")
    elif a := named(ANIMAL):
        put("pet", "blocked", f"has its own animal ({', '.join(a)})")
    elif re.search(r"\brat\b|\bpuppet\b", d):
        put("pet", "blocked", "carries a creature of its own")
    elif min(tet_rig.box(e)[0] for b in fit.base for e in fit.base[b]) < 18:
        put("pet", "adapted", "a tail or cloth reaches back: the pet runs further behind")
    else:
        put("pet", "free", "room behind the heels")
    known = set(theme_gates.WORN) | set(BACK) | set(g["props"])
    if odd := [b for b in own if b not in known]:
        out["outfit"]["look"], out["outfit"]["why"] = True, out["outfit"]["why"] + f"; unknown bones {', '.join(odd)}"
    return out


def judged(rid: str, data: dict) -> dict[str, dict]:
    m = classify(rid)
    for slot, (status, why) in data.get("judged", {}).get(rid, {}).items():
        m[slot] |= {"status": status, "why": f"{why} (by eye; the rule said {m[slot]['status']})", "look": False}
    return m


def roster() -> dict[str, dict]:
    return {r["id"]: r for r in json.loads(theme_gates.ROSTER.read_text(encoding="utf-8"))["roles"]}


PILOT_JUDGED = ("I131", "I133", "I145", "I167", "N187", "V001", "V053", "W081")  # judged in the pilot, before the Brief counted its 52


def matrix(ids: list[str], data: dict) -> str:
    names, rows, look, counts = roster(), [], [], {s: {"free": 0, "adapted": 0, "blocked": 0} for s in SLOTS}
    for rid in ids:
        m = judged(rid, data)
        for s in SLOTS:
            counts[s][m[s]["status"]] += 1
        if n := [s for s in SLOTS if m[s]["look"]]:
            look.append(f"{rid} ({', '.join(n)})")
        rows.append((rid, m))
    by_eye = {rid: data.get("judged", {}).get(rid, {}) for rid in ids}
    eyes = sorted(r for r in ids if by_eye[r])
    out = ["# Tết equipment compatibility matrix", "",
           "This report shows which of the nine equipment slots each character has room for. The outfits were chosen from it, and "
           "`tet_matrix.py --assign` refuses an item in a blocked slot.", "",
           f"Written by `tools/art/tet_matrix.py` from the normal rigs. {len(ids)} roles, {len(eyes)} with a slot judged by eye, "
           f"{len(look)} with a slot still to look at.", "",
           "- **Free:** nothing of the character's own is in the way.",
           "- **Adapted:** there is room, but only for an item changed to fit, such as cloth in place of a robe, or a parcel in the back hand.",
           "- **Blocked:** a piece, prop, mount or feature of the character's own is there, so the slot stays empty.",
           "- **Bone:** the moving part of the rig that carries the item. `_f` is the near side, `_b` the far side; `*` stands for both.", "",
           "The table counts the characters in each state.", "",
           "| Slot | Free | Adapted | Blocked | Bone |", "|---|---|---|---|---|"]
    out += [f"| {s} | {counts[s]['free']} | {counts[s]['adapted']} | {counts[s]['blocked']} | {ATTACH[s]} |" for s in SLOTS]
    if look:
        out += ["", "**Look by eye:** " + ", ".join(look) + "."]
    if len(ids) > 40:
        if eyes:
            pilot = [r for r in eyes if r in PILOT_JUDGED]
            out += ["", "## Judged by eye", "",
                    "The tool decides from the rig and its description. Where that was too thin, or wrong, the art agent judged the slot by eye instead: "
                    f"{len(eyes)} characters, {sum(len(by_eye[r]) for r in eyes)} slots, all from the `judged` list in `art/themes/tet/outfits.json`.", ""]
            if pilot:
                out += [f"The Brief speaks of {len(eyes) - len(pilot)} open cases. It did not count the {len(pilot)} characters already judged in the pilot: "
                        f"{', '.join(pilot)}. {len(eyes) - len(pilot)} + {len(pilot)} = {len(eyes)}.", ""]
            out += ["| Role | Slot | State | Reason, and what the tool had said |", "|---|---|---|---|"]
            m_of = dict(rows)
            out += [f"| {rid} {_name(names[rid])} | {s} | {m_of[rid][s]['status']} | {m_of[rid][s]['why']} |" for rid in eyes for s in SLOTS if s in by_eye[rid]]
        out += ["", "## All characters", "", "**(eye)** marks a slot judged by eye; its reason is in the table above.", "", "| Role | " + " | ".join(SLOTS) + " |", "|---" * (len(SLOTS) + 1) + "|"]
        out += [f"| {rid} {_name(names[rid])} | " + " | ".join(m[s]["status"] + (" (look)" if m[s]["look"] else " (eye)" if s in by_eye[rid] else "") for s in SLOTS) + " |" for rid, m in rows]
        return "\n".join(out) + "\n"
    for rid, m in rows:
        worn = data["roles"].get(rid, {})
        items = {"outfit": worn.get("outfit", {}).get("item")} | {k: v["item"] for k, v in worn.get("slots", {}).items()}
        out += ["", f"## {rid} {_name(names[rid])}", "", "| Slot | State | Reason | Bone | Item |", "|---|---|---|---|---|"]
        out += [f"| {s} | {m[s]['status']}{' (look)' if m[s]['look'] else ''} | {m[s]['why']} | {m[s]['attach']} | {items.get(s) or '-'} |" for s in SLOTS]
    return "\n".join(out) + "\n"


def _name(r: dict) -> str:
    return r.get("name") or r.get("name_en") or r.get("title") or ""


def assign(data: dict) -> dict:
    names, out, errs = roster(), {}, []
    for rid in sorted(data["roles"]):
        spec, m = data["roles"][rid], judged(rid, data)
        slots = {"outfit": spec["outfit"]} | spec["slots"]
        for s, it in slots.items():
            if m[s]["status"] == "blocked":
                errs.append(f"{rid} {s}: {it['item']} is assigned to a blocked slot ({m[s]['why']})")
            if not it.get("why"):
                errs.append(f"{rid} {s}: {it['item']} has no reason")
        if spec.get("mount") and "pet" in slots:
            errs.append(f"{rid}: a mount and a pet")
        if not spec.get("why"):
            errs.append(f"{rid}: no reason for the suite")
        out[rid] = {"name": _name(names[rid]), "faction": names[rid]["faction"], "build": spec.get("build", ""), "suite": spec["suite"],
                    "style": spec["style"], "why": spec.get("why", ""), "mount": (spec.get("mount") or {}).get("part"),
                    "slots": {s: ({"state": m[s]["status"], "item": slots[s]["item"], "bone": slots[s].get("bone") or m[s]["attach"], "why": slots[s].get("why", "")}
                                  if s in slots else {"state": m[s]["status"], "item": None, "why": spec.get("empty", {}).get(s) or m[s]["why"]}) for s in SLOTS}}
    if errs:
        raise ValueError("\n".join(errs))
    return out


PET_GROUPS = {"zodiac": ("rat", "buffalo", "tiger", "cat", "dragon", "snake", "horse", "goat", "monkey", "rooster", "dog", "pig"),
              "auspicious": ("carp", "toad", "long", "qilin"), "folk": ("prosperity", "dawn", "fortune"), "forest": ("saola", "muntjac")}
MAX_PETS, MIN_HANDS = 80, 56  # FR-403, FR-404
BOARDS = tet_rig.REPO / "art/themes/tet/boards"


def strict(data: dict, everyone: list[str] | None = None) -> tuple[list[str], list[str]]:
    """(failures, notes). Rules per character always hold; the totals fail only when every character has an entry."""
    everyone, roles, errs, notes = everyone or sorted(roster()), data["roles"], [], []
    for rid in everyone:
        errs += [f"{rid} {s}: still marked look ({m['why']})" for s, m in judged(rid, data).items() if m["look"]]
    seen: dict[tuple, str] = {}
    for rid in sorted(roles):
        r = roles[rid]
        look = (r["outfit"]["item"], r["style"], *sorted((s, i["item"]) for s, i in r["slots"].items()), bool(r.get("mount")))
        if look in seen:
            errs.append(f"{rid} wears the same as {seen[look]}: {look[0]}, {look[1]}")
        seen.setdefault(look, rid)
        if r["outfit"]["item"] not in tet_rig.Fitter.CUTS or r["style"] not in tet_rig.STYLES:
            errs.append(f"{rid}: no cut {r['outfit']['item']} or style {r['style']}")
        if bool(r.get("mount")) != (rid in theme_gates.LEADERS):
            errs.append(f"{rid} " + ("is a leader on foot" if rid in theme_gates.LEADERS else "rides but is no leader"))
    pets = [r["slots"]["pet"]["item"] for r in roles.values() if "pet" in r["slots"]]
    hands = sum(r["slots"].get("hand", {}).get("item") in tet_rig.TET_HAND for r in roles.values())
    count = {p: pets.count(p) for p in tet_rig.PETS}
    top = max((n for p, n in count.items() if p != "goat"), default=0)
    totals = [(len(pets) <= MAX_PETS, f"{len(pets)} companions, {MAX_PETS} at most"),
              (count["goat"] > top, f"the Fire Goat runs {count['goat']} times, another companion {top}"),
              (not (gone := [p for p in PET_GROUPS["zodiac"] if not count.get(p)]), f"zodiac animals not used: {', '.join(gone) or 'none'}"),
              (not (gone := [g for g, ps in PET_GROUPS.items() if not any(count.get(p) for p in ps)]), f"companion groups not used: {', '.join(gone) or 'none'}"),
              (hands >= MIN_HANDS, f"{hands} Tết hand items, {MIN_HANDS} at least"),
              (not (gone := [c for c in tet_rig.Fitter.CUTS if not any(r["outfit"]["item"] == c for r in roles.values())]), f"cuts not used: {', '.join(gone) or 'none'}")]
    if missing := [r for r in everyone if r not in roles]:
        for f in sorted(BOARDS.glob("*.txt")):
            if n := sum(r in missing for r in f.read_text().strip().split(",")):
                notes.append(f"board {f.stem}: {n} characters undrawn, they keep their kit")
        notes += [("" if fine else "not yet: ") + text for fine, text in totals]
    else:
        errs += [text for fine, text in totals if not fine]
        notes += [text for fine, text in totals if fine]
    return errs, notes


def self_test() -> int:
    ok = True

    def expect(name, cond):
        nonlocal ok
        print(f"{'ok  ' if cond else 'FAIL'} {name}")
        ok &= bool(cond)
    data = tet_rig.load()
    st = lambda rid, s: classify(rid)[s]["status"]  # noqa: E731
    expect("a hat blocks the head (N171)", st("N171", "head") == "blocked")
    expect("horns block the head (I145)", st("I145", "head") == "blocked")
    expect("a front-hand prop leaves the back hand (V001)", classify("V001")["hand"]["attach"] == "fore_b")
    expect("two daggers block both hands (I154)", st("I154", "hand") == "blocked")
    expect("a backpack blocks the back (N187)", st("N187", "back") == "blocked")
    expect("an own bird blocks the pet (V029)", st("V029", "pet") == "blocked")
    expect("a leader's mount blocks the pet (W081)", st("W081", "pet") == "blocked")
    expect("a sheet over the head asks for a look (I167)", classify("I167")["outfit"]["look"])
    expect("a bare slim role is free (V047)", st("V047", "outfit") == st("V047", "hand") == "free")
    text, n = matrix(sorted(roster()), data), sum(len(v) for v in data["judged"].values())
    expect(f"the matrix marks each of the {n} slots judged by eye and gives its reason", text.count(" (eye) ") == n
           and all(why in text for v in data["judged"].values() for _, why in v.values()))
    a = json.dumps(assign(data), ensure_ascii=False)
    expect("the assignment is the same twice", a == json.dumps(assign(tet_rig.load()), ensure_ascii=False))

    def refused(change, word):
        d = json.loads(json.dumps(data))
        change(d["roles"])
        try:
            assign(d)
        except ValueError as e:
            return word in str(e)
        return False
    expect("a hat for a hatted role is refused", refused(lambda r: r["N171"]["slots"].update(head={"item": "turban", "at": [0, 0], "why": "x"}), "blocked slot"))
    expect("an item without a reason is refused", refused(lambda r: r["V001"]["slots"]["waist"].pop("why"), "no reason"))
    # --strict, on 195 made-up entries that hold every rule, then one fault per rule
    ids, cuts, pets = sorted(roster()), list(tet_rig.Fitter.CUTS), [p for p in tet_rig.PETS if p != "goat"]
    combos = [(c, s, w, h) for h in ("chung", "mai", "lixi", None) for w in tet_rig.ITEMS["waist"] for s in tet_rig.STYLES for c in cuts]
    full = {"judged": data["judged"], "roles": {}}
    for n, rid in enumerate(ids):
        c, s, w, h = combos[n]
        full["roles"][rid] = {"outfit": {"item": c}, "style": s,
                              "slots": {"waist": {"item": w}} | ({"hand": {"item": h}} if h else {})} | ({"mount": {"part": "mt-lan"}} if rid in theme_gates.LEADERS else {})
    walkers = [r for r in ids if r not in theme_gates.LEADERS]
    for n, rid in enumerate(walkers[:80]):
        full["roles"][rid]["slots"]["pet"] = {"item": pets[n % len(pets)] if n < 60 else "goat"}
    expect(f"--strict passes a full set {strict(full)[0][:2]}", not strict(full)[0])

    def broken(change, word):
        d = json.loads(json.dumps(full))
        change(d)
        return any(word in e for e in strict(d)[0])
    r0, lead = walkers[0], theme_gates.LEADERS[0]
    expect("--strict fails an open look slot", broken(lambda d: d["judged"].pop("N173"), "still marked look"))
    expect("--strict fails two characters alike", broken(lambda d: d["roles"].update({ids[1]: d["roles"][ids[0]]}), "wears the same as"))
    expect("--strict fails an unknown cut", broken(lambda d: d["roles"][r0]["outfit"].update(item="toga"), "no cut toga"))
    expect("--strict fails a leader on foot", broken(lambda d: d["roles"][lead].pop("mount"), "leader on foot"))
    expect("--strict fails a rider who is no leader", broken(lambda d: d["roles"][r0].update(mount={"part": "mt-lan"}), "is no leader"))
    expect("--strict fails an 81st companion", broken(lambda d: d["roles"][walkers[90]]["slots"].update(pet={"item": "goat"}), "80 at most"))
    swap = lambda a, b: lambda d: [r["slots"]["pet"].update(item=b) for r in d["roles"].values() if r["slots"].get("pet", {}).get("item") in a]  # noqa: E731
    expect("--strict fails a companion used more than the Goat", broken(swap(("cat", "dog", "pig", "rat", "horse", "monkey"), "cat"), "the Fire Goat runs"))
    expect("--strict fails a missing zodiac animal", broken(swap(("snake",), "goat"), "not used: snake"))
    expect("--strict fails a missing companion group", broken(swap(("saola",), "goat"), "not used: forest"))
    expect("--strict fails too few hand items", broken(lambda d: [r["slots"].pop("hand") for r in list(d["roles"].values())[:145] if "hand" in r["slots"]], "56 at least"))
    expect("--strict fails an unused cut", broken(lambda d: [r["outfit"].update(item="pleats") for r in d["roles"].values() if r["outfit"]["item"] == "ao-the"], "cuts not used: ao-the"))
    part = json.loads(json.dumps(full))
    for rid in ids[60:]:
        part["roles"].pop(rid)
    e, n = strict(part)
    expect(f"--strict with boards undrawn reports the totals and fails none {e[:2]} {n[-1:]}", not e and any("undrawn" in x for x in n) and any(x.startswith("not yet") for x in n))
    expect("a pet beside a mount is refused", refused(lambda r: r["W081"]["slots"].update(pet={"item": "cat", "at": [0, 0], "why": "x"}), "a mount and a pet"))
    print("self-test", "PASS" if ok else "FAIL")
    return 0 if ok else 1


def main(argv=None) -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--matrix")
    ap.add_argument("--assign", action="store_true")
    ap.add_argument("--strict", action="store_true")
    ap.add_argument("--data", type=Path, default=tet_rig.DATA)
    ap.add_argument("--out", type=Path)
    ap.add_argument("--self-test", action="store_true")
    a = ap.parse_args(argv)
    if a.self_test:
        return self_test()
    if not a.out or not (a.matrix or a.assign):
        ap.print_usage(sys.stderr)
        return 2
    data = tet_rig.load(a.data)
    if a.strict:
        errs, notes = strict(data)
        print("\n".join(notes))
        if errs:
            print("\n".join(errs), file=sys.stderr)
            return 1
    try:
        text = (json.dumps(assign(data), indent=1, ensure_ascii=False) + "\n") if a.assign else matrix(
            sorted(roster()) if a.matrix == "all" else a.matrix.split(","), data)
    except ValueError as e:
        print(e, file=sys.stderr)
        return 1
    a.out.parent.mkdir(parents=True, exist_ok=True)
    a.out.write_text(text, encoding="utf-8")
    print(a.out)
    return 0


if __name__ == "__main__":
    sys.exit(main())
