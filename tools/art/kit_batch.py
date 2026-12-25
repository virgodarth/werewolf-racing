#!/usr/bin/env python3
"""Build New Year kit sets from their kits.md rows (WI-20261223-02 T-FE-35, T-FE-37; FR-216, FR-286).

Usage:
  kit_batch.py --propose IDS --work DIR
  kit_batch.py --build IDS --work DIR --stage DIR [--kits art/themes/newyear/kits.md]
  kit_batch.py --self-test

--propose (FE/art proposes each row, A-815; Virgo approves it at the kit gate) writes <work>/rows/<id>.md, one kits.md
row, from the normal rig: the leave-out rule (FR-216) reads the rig's description comment and its class and bone names
for own headwear (cap, hat, hood, crown, veil...), a neck detail (collar, scarf, cloak, beard, mane...) and a prop bone
in the front hand; Prop names every prop of the rig, wherever it hangs; the parts left are picked by the role number; headwear sits on the skull top above the eye line,
the neck piece at the head pivot, the held item at the front hand. It then builds the set and repeats until it passes:
a part found over the face or prop or overlapping another (--check-occlusion) is left out (a held item first becomes the
lì xì, which hangs low), the visible item (ruling
2026-12-24, --check-visible) is added from pet, back hand and blossom pin in turn, and the rig scale comes down by
0.02 (0.90 floor) while celebrate does not fit. A role that cannot pass is reported, not written.

For each id (comma-separated): hat_rig.build_row from the normal rig, code_anims' four clips of the normal rig, then `celebrate` at the
highest rise of min(12, headroom - 8) down to 4 cell px (A-768) whose frames fit cell rows 8 to 119 together; renders the
five clips with rig_animate.py --route pixel and packs the set with code_pack.py into <stage>/<id>. A role whose
celebrate does not fit at 4 px is not packed: its row's rig scale must come down (0.90 floor). Prints one line per
role: id, rise, and "packed" or the reason. A mounted row (a leader) gets the seated clips (code_anims.py --seated) and
a celebrate of arms only, rise 0. Work files go to <work>/rigs/<id>/ and <work>/render/<id>/ (git-ignored).
"""
from __future__ import annotations

import argparse
import json
import re
import xml.etree.ElementTree as ET
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

import numpy as np
from PIL import Image

sys.path.insert(0, str(Path(__file__).parent))
import code_anims  # noqa: E402
import code_pack  # noqa: E402
import hat_rig  # noqa: E402
import theme_gates  # noqa: E402

NORMAL = theme_gates.NORMAL
CLIPS = "idle,run,victory,defeat,celebrate"


def render(rig: Path, anim: Path, out: Path, clips: str = CLIPS) -> Path:
    if out.exists():
        shutil.rmtree(out)
    run = subprocess.run([sys.executable, str(theme_gates.RIG_ANIMATE), "--rig", str(rig), "--anim", str(anim), "--clips", clips,
                          "--output-dir", str(out), "--route", "pixel"], capture_output=True, text=True)
    if run.returncode not in (0, 4) or not (out / "clips.json").is_file():  # 4: published, its own QA status is fail
        raise ValueError(f"rig_animate.py failed on {rig.name}, exit {run.returncode}: {run.stderr.strip()[-300:]}")
    return out


LOW_JUMP = 2  # cell px: a role whose own ears stand over its hat keeps its size and may stretch this little, with its feet
# down (coordinator's ruling on Virgo's "Keep the original size", 2026-12-25); every other role jumps 4 at least (A-768)
SPAN = 56  # 64 px render rows a clip's frames may span together: pack_strips' cell rows 8 to 119 at scale 2


def span(out: Path, clip: str) -> int:
    """Rows (64 px render) spanned by the union of the clip's frames, as pack_strips stacks them; 0 when empty."""
    union = None
    for name, f in theme_gates._frame_map(out).items():
        if name.startswith(clip + "-"):
            a = np.array(Image.open(f).convert("RGBA"))[..., 3] > 3  # pack_strips cleans alpha 1 to 3 to 0
            union = a if union is None else union | a
    ys = np.nonzero(union.any(1))[0] if union is not None else []
    return int(ys[-1] - ys[0] + 1) if len(ys) else 0


def write_anim(rid: str, rig: Path, out: Path, rise: float) -> None:
    # the four clips from the normal rig (FR-290: the character moves as it always has); --rig adds mount and aura tracks
    out.write_text(json.dumps(code_anims.anim(rid, NORMAL / rid / f"{rid}.rig.svg"), indent=1) + "\n", encoding="utf-8")
    if code_anims.main(["--celebrate", str(out), "--rise", f"{rise:g}", "--rig", str(rig), "--out", str(out)]) != 0:
        raise ValueError(f"{rid}: code_anims.py --celebrate refused rise {rise}")


def build(rid: str, row: dict, work: Path, stage: Path | None) -> tuple[float | None, str]:
    rigs = work / "rigs" / rid
    if rigs.exists():
        shutil.rmtree(rigs)
    rigs.mkdir(parents=True)
    rig, anim = rigs / f"{rid}.rig.svg", rigs / f"{rid}.anim.json"
    hat_rig.build_row(NORMAL / rid / f"{rid}.rig.svg", rig, row, hat_rig.faction_of(rid))
    if row.get("mount"):  # a seated leader (A-807, A-811): no jump, the rider cheers with its arms and the mount stays planted
        anim.write_text(json.dumps(code_anims.anim(rid, NORMAL / rid / f"{rid}.rig.svg"), indent=1) + "\n", encoding="utf-8")
        if code_anims.main(["--celebrate", str(anim), "--seated", "--rig", str(rig), "--out", str(anim)]) != 0:
            raise ValueError(f"{rid}: code_anims.py --celebrate --seated failed")
        out = render(rig, anim, work / "render" / rid)
        if max(span(out, c) for c in ("idle", "run", "victory", "defeat", "celebrate")) > SPAN:
            return None, f"a clip spans over {SPAN} rows: move the seat or the parts"
        if stage is not None:
            if (stage / rid).exists():
                shutil.rmtree(stage / rid)
            code_pack.pack_role(rid, out, stage / rid, "newyear", NORMAL / rid / f"{rid}.rig.svg")
        return 0, "packed" if stage is not None else "rendered"
    write_anim(rid, rig, anim, 4)
    out = render(rig, anim, work / "render" / rid, "idle,run,victory,defeat")
    spans = {c: span(out, c) for c in ("idle", "run", "victory", "defeat")}
    if max(spans.values()) > SPAN:
        return None, f"a clip spans {spans} rows, over {SPAN}: lower the row's rig scale"
    rise = min(12, 2 * (SPAN - spans["idle"]))  # A-768: min(12, headroom - 8), headroom in cell px above the idle figure
    low = LOW_JUMP if row["parts"][0] != "none" and hat_rig.ear_rows().get(rid) else 4
    while rise >= low:
        write_anim(rid, rig, anim, rise)
        if span(render(rig, anim, work / "render" / rid, "celebrate"), "celebrate") <= SPAN:  # cell rows 0 to 7 stay empty
            break
        rise -= 2
    if rise < low:
        return None, f"celebrate does not fit at {low} px (idle spans {spans['idle']} rows): lower the row's rig scale"
    out = render(rig, anim, work / "render" / rid)
    if stage is not None:
        if (stage / rid).exists():
            shutil.rmtree(stage / rid)
        code_pack.pack_role(rid, out, stage / rid, "newyear", NORMAL / rid / f"{rid}.rig.svg")
    return rise, "packed" if stage is not None else "rendered"


HEADWEAR = re.compile(r"\b(cap|hat|hood|hooded|turban|crown|circlet|wreath|helm|helmet|goggles|eyeshade|tricorn|wig|halo|"
                      r"veil|headscarf|scarf over|kerchief|headband|tiara|diadem|mitre|bonnet|cowl|nightcap|fedora|forehead|"
                      r"horns?|antlers?|skull-cap)\b", re.I)
NECK = re.compile(r"\b(collar|ruff|scarf|shawl|cape|cloak|mantle|chain|necklace|amulet|pendant|medallion|beard|mane|stole|"
                  r"cravat|bib|cowl|hood|hooded|veil|neck|gambeson|fur collar)\b", re.I)
HEAD_CLASS = re.compile(r"c-(cap|hat|turban|mail|shade|straw|pelt|wig|hood|helm|crown|halo|veil|scarf|leaf|p1|gown|moon|band|iron)\b")
HEAD_BONES = ("hood", "cap", "veil", "halo", "hat", "crown", "helmet")
NECK_BONES = ("scarf", "collar", "mantle", "cloak", "bandana", "mane", "chain", "bell", "hood", "veil", "fringe", "cape")
SVG = theme_gates.SVG
FEMALE = re.compile(r"\b(woman|girl|lady|she|her|maiden|queen|princess|grandmother|old woman|matron|nun|priestess|witch)\b", re.I)


def _pts(e: ET.Element) -> list[tuple[float, float]]:
    """Corner points of a shape in its own coordinates (enough for bounds)."""
    f = lambda k: float(e.get(k) or 0)  # noqa: E731
    t = e.tag.split("}")[-1]
    if t == "rect":
        return [(f("x"), f("y")), (f("x") + f("width"), f("y") + f("height"))]
    if t in ("circle", "ellipse"):
        rx, ry = (f("r"), f("r")) if t == "circle" else (f("rx"), f("ry"))
        return [(f("cx") - rx, f("cy") - ry), (f("cx") + rx, f("cy") + ry)]
    v = [float(x) for x in re.findall(r"-?\d+\.?\d*", e.get("d") or e.get("points") or "")]
    return list(zip(v[0::2], v[1::2]))


def _own(bone: ET.Element) -> list[ET.Element]:
    """The bone's own shapes: not those of a nested bone."""
    out = []
    def walk(el):
        for c in el:
            if c.tag == f"{SVG}g" and c.get("data-pivot") is not None:
                continue
            if c.tag.split("}")[-1] in theme_gates.SHAPES:
                out.append(c)
            walk(c)
    walk(bone)
    return out


# Eye lines read by hand from the rig, where the eye regex finds nothing or finds the nose (W114) (RV-cr-1-05). V004 is the
# blindfold's top, I134 the helm's slit, I139 the dark glass, I170 the middle of a blank face.
EYE = {"W091": 19, "W093": 19.5, "W114": 11.7, "I161": 15.1, "V009": 15, "V004": 12.5, "I134": 14, "I139": 13.5, "I164": 14, "I170": 14.8}


def geometry(rid: str) -> dict:
    src = NORMAL / rid / f"{rid}.rig.svg"
    text = src.read_text(encoding="utf-8")
    root = ET.fromstring(text)
    bone = {g.get("id"): g for g in root.iter(f"{SVG}g") if g.get("data-pivot") is not None}
    desc = (re.search(r"<!--(.*?)-->", text, re.S) or [None, ""])[1]
    desc = desc.split(". ", 2)[-1] if "Code-drawn" in desc else desc
    head = bone["head"]
    shapes = _own(head)
    skull = max(shapes, key=lambda e: (lambda p: (max(x for x, _ in p) - min(x for x, _ in p)) * (max(y for _, y in p) - min(y for _, y in p)))(_pts(e)))
    sp = _pts(skull)
    top = min(y for _, y in sp)
    near = ([float(skull.get("cx"))] if skull.get("cx") else [x for x, y in sp if y <= top + 2]) or [x for x, _ in sp]
    xs = [x for x, _ in sp]
    eyes = [y for e in shapes if re.search(r"c-(ink|eye|glass|lens|socket|hollow|ember)\b", e.get("class") or "")
            for _, y in [min(_pts(e), key=lambda q: q[1])] if min(x for x, _ in _pts(e)) > (min(xs) + max(xs)) / 2 - 1 and y > top]
    hand = lambda b: (lambda p: ((min(x for x, _ in p) + max(x for x, _ in p)) / 2, max(y for _, y in p)))(  # noqa: E731
        [q for e in _own(bone[b]) for q in _pts(e)])
    if rid not in EYE and not eyes:
        raise ValueError(f"{rid}: no eye found in the rig's head; read its top y and add it to EYE")
    props = {b: [g.get("id") for g in bone[b].iter(f"{SVG}g") if g is not bone[b] and g.get("data-pivot") is not None] for b in ("fore_f", "fore_b")}
    classes = " ".join(e.get("class") or "" for e in head.iter())
    others = [b for b in bone if b not in code_anims.CORE]
    neck_words = desc.lower().replace("bandana around the neck", "neck")
    return {
        "desc": desc.strip(), "female": bool(FEMALE.search(desc)), "wolf": rid.startswith("W") and "wolf" in desc.lower(),
        "own_headwear": bool(HEADWEAR.search(desc.replace("bandana around the neck", "")) or HEAD_CLASS.search(classes)
                             or any(b.startswith(HEAD_BONES) for b in others)) or ("bandana" in desc.lower() and "neck" not in neck_words),
        "neck_detail": bool(NECK.search(neck_words) or any(b.startswith(NECK_BONES) for b in others)),
        "prop_f": props["fore_f"], "prop_b": props["fore_b"],
        "props": props["fore_f"] + props["fore_b"] + [b for b in others if b not in props["fore_f"] + props["fore_b"]
                                                      and b not in theme_gates.WORN],
        "skull": ((sum(near) / len(near)), top, min(xs), max(xs)),
        "eye": EYE.get(rid) or round(min(eyes), 2),
        "head_pivot": tuple(float(v) for v in head.get("data-pivot").split()),
        "hand_f": hand("fore_f"), "hand_b": hand("fore_b"),
    }


def _f(v: float) -> str:
    return f"{v:.2f}".rstrip("0").rstrip(".")


HW_M, HW_F, HW_WOLF = ("hw-khandong", "hw-nonla", "hw-khanvan"), ("hw-khanvan", "hw-blossompin", "hw-nonla"), ("hw-khandong", "hw-khanvan")
HW_SCALE = {"hw-khandong": 0.85, "hw-khanvan": 0.85, "hw-nonla": 0.7, "hw-blossompin": 0.8}
NKS = ("nk-collar-red", "nk-collar-pink", "nk-collar-navy")
HDS = ("hd-lixi", "hd-lantern", "hd-maibranch", "hd-fan", "hd-banhchung", "hd-scroll")


SEAT = {"mt-lan": 41.0, "mt-kieu": 44.0}  # rig y of the hips on each mount, as the pilot's I149 and N178


def propose(rid: str, g: dict) -> dict:
    """The first row: every part the leave-out rule allows, chosen by the role number."""
    n = int(rid[1:])
    cx, top, x0, _ = g["skull"]
    hw = "none" if g["own_headwear"] else (HW_WOLF if g["wolf"] else HW_F if g["female"] else HW_M)[n % (2 if g["wolf"] else 3)]
    nk = "none" if g["neck_detail"] else NKS[n % 3]
    hd = "none" if g["prop_f"] else HDS[n % 6]
    pt = "pt-goat" if hw == nk == hd == "none" else "none"  # FR-216: every role keeps at least one part
    tr = {}
    if hw != "none":
        tr["head"] = f"translate({_f(cx)} {_f(min(top + 1.2, g['eye'] - 0.5))}) scale({_f(HW_SCALE[hw])})"
    if nk != "none":
        tr["torso"] = f"translate({_f(g['head_pivot'][0] + 2)} {_f(g['head_pivot'][1] + 0.5)})"
    if hd != "none":
        tr["fore_f"] = f"translate({_f(g['hand_f'][0])} {_f(g['hand_f'][1] - 0.5)})"
    if pt != "none":
        tr["root"] = "translate(20 61)"
    mount = (("mt-lan" if theme_gates.LEADERS.index(rid) < 11 else "mt-kieu") if rid in theme_gates.LEADERS else None)  # delta §2
    if mount and pt != "none":  # a rider keeps no pet at its feet: the mount is its visible item
        pt = "none"
        tr.pop("root", None)
    return {"parts": [hw, nk, hd, pt], "transforms": tr, "scale": 1.0, "mount": mount, "seat": SEAT.get(mount),
            "aura": "au-swirl" if rid in theme_gates.AURA_ROLES else None,
            "eye": g["eye"], "prop": " + ".join(g["props"]) or None, "item": None}


def item_options(rid: str, row: dict, g: dict) -> list[tuple[str, str]]:
    """The visible item in the ruling's order: a pet, the back hand, a blossom pin behind the head."""
    n, (cx, top, x0, _) = int(rid[1:]), g["skull"]
    used = set(row["parts"])
    out = []
    if row["parts"][3] == "none" and not row.get("mount"):
        out += [(p, "translate(20 61)") for p in (("pt-goat", "pt-lantern") if n % 2 == 0 else ("pt-lantern", "pt-goat"))]
    if not g["prop_b"]:
        out += [(p, f"translate({_f(g['hand_b'][0])} {_f(g['hand_b'][1] - 0.5)})") for p in ("hd-lantern", "hd-lixi") if p not in used]
    if "hw-blossompin" not in used:
        out.append(("hw-blossompin", f"translate({_f(x0 + 2)} {_f(top + 1.5)}) scale(0.7)"))
    return out


def row_line(rid: str, row: dict) -> str:
    keys = ("head", "torso", "fore_f", "root", "item", "item2")
    tr = "; ".join(f"{k} {row['transforms'][k]}" for k in keys if k in row["transforms"])
    m, seat, aura = row.get("mount") or "none", _f(row["seat"]) if row.get("seat") else "-", row.get("aura") or "none"
    return (f"| {rid} | {' | '.join(row['parts'])} | {tr} | {row['scale']:.2f} | {m} | {seat} | {aura} | {_f(row['eye'])} | "
            f"{row['prop'] or 'none'} | {row['item'] or 'none'} |")


def _drop(row: dict, k: int) -> dict:
    r = json.loads(json.dumps(row))
    r["transforms"].pop(("head", "torso", "fore_f", "root")[k], None)
    r["parts"][k] = "none"
    return r


def make(rid: str, work: Path) -> tuple[dict | None, str]:
    """Propose a row and adjust it until the set passes occlusion, the visible item and the celebrate fit."""
    g = geometry(rid)
    row, tried, log = propose(rid, g), set(), []
    for _ in range(12):
        with tempfile.TemporaryDirectory() as td:
            t = Path(td)
            km = t / "kits.md"
            km.write_text(row_line(rid, row) + "\n", encoding="utf-8")
            row = hat_rig.kit_rows(km)[rid]
            rise, how = build(rid, row, work, t / "s")
            if rise is None:
                if row["scale"] <= hat_rig.MIN_SCALE + 1e-9:
                    return None, f"{how}; at 0.90 already ({'; '.join(log)})"
                row["scale"] = round(row["scale"] - 0.02, 2)
                log.append(f"scale {row['scale']:.2f}")
                continue
            occ = theme_gates.check_occlusion(t / "s", km)
            if occ:
                bad = [k for k, p in enumerate(row["parts"]) if p != "none"]
                fixed = None
                for k in bad:  # leave out the first part whose absence clears the check
                    km.write_text(row_line(rid, _drop(row, k)) + "\n", encoding="utf-8")
                    shutil.rmtree(t / "s", ignore_errors=True)
                    if build(rid, hat_rig.kit_rows(km)[rid], work, t / "s")[0] is not None and not theme_gates.check_occlusion(t / "s", km):
                        fixed = k
                        break
                if fixed is None and row["parts"][2] not in ("none", "hd-lixi"):  # no single part clears it: try the lì xì
                    fixed = 2
                if fixed is None and row["item"]:
                    log.append(f"item {row['item']} failed occlusion")
                    tried.add(row["item"])
                    row["item"] = None
                    row["transforms"].pop("item", None)
                    continue
                if fixed is None:
                    return None, f"occlusion: {occ[0]} ({'; '.join(log)})"
                if fixed == 2 and row["parts"][2] != "hd-lixi":  # a held item reaching the face: try the lì xì, which hangs low
                    log.append(f"{row['parts'][2]} to hd-lixi (occlusion)")
                    row["parts"][2] = "hd-lixi"
                    continue
                log.append(f"left out {row['parts'][fixed]} (occlusion)")
                row = _drop(row, fixed)
                if all(x == "none" for x in row["parts"]) and not row.get("mount"):  # FR-216: every role keeps a part; the pet is the last one
                    pet = row["item"] if (row["item"] or "").startswith("pt-") else "pt-goat"
                    row["parts"][3], row["transforms"]["root"] = pet, "translate(20 61)"
                    if row["item"] == pet:
                        row["item"] = None
                        row["transforms"].pop("item", None)
                continue
            vis = theme_gates.check_visible(t / "s", km)
            if vis:
                opts = [o for o in item_options(rid, row, g) if o[0] not in tried]
                if row["item"]:
                    tried.add(row["item"])
                    opts = [o for o in opts if o[0] != row["item"]]
                if not opts:
                    return None, f"visible: {vis[0]} ({'; '.join(log)})"
                row["item"], row["transforms"]["item"] = opts[0]
                log.append(f"item {opts[0][0]}")
                continue
            return row, f"rise {rise}" + (f"; {'; '.join(log)}" if log else "")
    return None, f"no passing row in 12 tries ({'; '.join(log)})"


def self_test() -> int:
    ok = True

    def t(name, cond):
        nonlocal ok
        print(f"{'ok  ' if cond else 'FAIL'} {name}")
        ok &= bool(cond)

    with tempfile.TemporaryDirectory() as td:
        r = Path(td)
        fm = r / "fm"
        (fm / "frames").mkdir(parents=True)
        a = np.zeros((64, 64, 4), np.uint8)
        a[10:20, 30:34] = 255
        Image.fromarray(a).save(fm / "frames" / "idle-00.png")
        b = a.copy()
        b[6, 31] = 255
        Image.fromarray(b).save(fm / "frames" / "idle-01.png")
        (fm / "clips.json").write_text(json.dumps({"frames": [{"name": "idle-00", "file": "frames/idle-00.png"},
                                                              {"name": "idle-01", "file": "frames/idle-01.png"}],
                                                   "clips": {"idle": {"frames": ["idle-00", "idle-01", "idle-00"]}}}))
        t("span is the union's rows over every frame of the clip", span(fm, "idle") == 14 and span(fm, "run") == 0)
        # --propose: the leave-out rule read from the normal rig (FR-216)
        gs = {i: geometry(i) for i in ("V009", "V047", "W094", "V038", "V030", "W086", "V020")}
        t("own headwear: V009's fur cap, V038's bandana, V020's halo bone; none on V047 or W094 (neck bandana)",
          [gs[i]["own_headwear"] for i in ("V009", "V038", "V020", "V047", "W094")] == [True, True, True, False, False])
        t("neck detail: W094's bandana, V030's beard; none on V047", [gs[i]["neck_detail"] for i in ("W094", "V030", "V047")]
          == [True, True, False])
        t(f"eye line from the front eye: W086 12, V030 14.3 ({gs['W086']['eye']}, {gs['V030']['eye']})",
          gs["W086"]["eye"] == 12 and gs["V030"]["eye"] == 14.3)
        t("V020's spear is its front-hand prop", gs["V020"]["prop_f"] == ["spear"])
        t("props are found wherever they hang, the front hand's first (RV-cr-1-01)",
          [geometry(i)["props"] for i in ("V072", "V013", "V028", "V075", "W086")]
          == [["gourd"], ["compass", "maproll"], ["staff"], ["buckler"], []])
        t("a proposed row names every prop", propose("V013", geometry("V013"))["prop"] == "compass + maproll")
        rows_now = hat_rig.kit_rows()
        t("kits.md's Prop column names every prop of every rig", [i for i, w in rows_now.items()
                                                                   if hat_rig.prop_ids(w) != geometry(i)["props"]] == [])
        t("eye lines the regex misses are given by hand (RV-cr-1-05)", [geometry(i)["eye"] for i in ("W091", "W093", "W114", "I161")]
          == [19, 19.5, 11.7, 15.1] and [rows_now[i]["eye"] for i in ("W091", "W093", "W114", "I161")] == [19, 19.5, 11.7, 15.1])
        kept = EYE.pop("W091")
        try:
            geometry("W091")
            t("a rig whose eye is not found asks for a value, it is not guessed", False)
        except ValueError as e:
            t("a rig whose eye is not found asks for a value, it is not guessed", "W091" in str(e) and "eye" in str(e))
        EYE["W091"] = kept
        p047 = propose("V047", gs["V047"])
        t(f"V047 gets headwear, neck and held item, headwear above the eye line {p047['transforms']}",
          all(x != "none" for x in p047["parts"][:3]) and p047["parts"][3] == "none" and p047["transforms"]["head"].startswith("translate(34 ")
          and float(p047["transforms"]["head"].split()[1].rstrip(")")) <= gs["V047"]["eye"] - 0.5)
        pl, pk, pa = (propose(i, geometry(i)) for i in ("I131", "V004", "I132"))
        t("leaders ride (lân for delta §2's first 11, kiệu for the last 4) with no pet; Q-200 (a) roles carry the aura",
          (pl["mount"], pl["seat"], pk["mount"], pk["seat"], pa["aura"], pl["aura"]) == ("mt-lan", 41.0, "mt-kieu", 44.0, "au-swirl", None)
          and pl["parts"][3] == "none" and "| mt-lan | 41 | none |" in row_line("I131", pl))
        km0 = r / "k0.md"
        km0.write_text(row_line("V047", p047) + "\n")
        back = hat_rig.kit_rows(km0)["V047"]
        t("row_line writes a 13-column row kits.md reads back", back["parts"] == p047["parts"] and back["eye"] == p047["eye"]
          and back["item"] is None)
        p020 = propose("V020", gs["V020"])
        t("a role left with no part gets the pet (FR-216)", p020["parts"] == ["none", "nk-collar-" + ("red", "pink", "navy")[20 % 3],
                                                                             "none", "none"] or p020["parts"][3] == "pt-goat")
        t("item options follow the ruling's order: pet, back hand, pin", [o[0] for o in item_options("V020", p020, gs["V020"])][-1]
          == "hw-blossompin" and item_options("V020", p020, gs["V020"])[0][0].startswith("pt-"))
        if theme_gates.RIG_ANIMATE.is_file():
            (r / "bad.rig.svg").write_text("<svg/>")
            try:
                render(r / "bad.rig.svg", NORMAL / "V028" / "V028.anim.json", r / "bad", "idle")
                t("a failed render raises with rig_animate's own error (RV-cr-1-04)", False)
            except ValueError as e:
                t(f"a failed render raises with rig_animate's own error ({e})", "error" in str(e))
            row, how = make("W086", r / "mk")
            t(f"make() returns a row that passes occlusion and the visible item ({how})", row is not None)
            km = r / "kits.md"
            km.write_text("| Role | Headwear | Neck | Held | Pet | Transforms | Rig scale | Mount | Seat y | Aura | Eye line | Prop | Item |\n"
                          "| V028 | hw-khandong | none | none | none | head translate(31.5 9.8) scale(0.8); item translate(20 61) | 0.94 "
                          "| none | - | none | 14.5 | staff | pt-goat |\n")
            rise, how = build("V028", hat_rig.kit_rows(km)["V028"], r / "work", r / "stage")
            prov = json.loads((r / "stage" / "V028" / "provenance.json").read_text())
            t(f"--build packs a set with celebrate at a rise of 4 to 12 px ({rise}, {how})", how == "packed" and 4 <= rise <= 12
              and (r / "stage" / "V028" / "celebrate.webp").is_file() and prov["kit_item"] == "pt-goat"
              and prov["kit_parts"] == ["hw-khandong", "none", "none", "none"])
            cel = np.array(Image.open(r / "stage" / "V028" / "celebrate.webp").convert("RGBA"))[..., 3]
            t("the packed celebrate strip leaves cell rows 0 to 7 empty", not cel[:8].any() and cel.any())
            for rid in ("I149", "N178"):  # mounted leaders: seated in all five clips, base on y = 120, same rig as placed
                build(rid, hat_rig.kit_rows()[rid], r / "work", r / "mnt")
                pub = theme_gates.REPO / "public/art/themes/newyear" / rid
                t(f"--build makes a seated {rid} that passes --check-mounts, its rig as placed",
                  (pub / f"{rid}.rig.svg").read_bytes() == (r / "mnt" / rid / f"{rid}.rig.svg").read_bytes())
            t(f"--check-mounts passes the rebuilt leaders {theme_gates.check_mounts(r / 'mnt', list(theme_gates.LEADERS))}",
              theme_gates.check_mounts(r / "mnt", list(theme_gates.LEADERS)) == [])
            rise2, _ = build("V028", hat_rig.kit_rows(km)["V028"], r / "work", r / "stage2")
            t("two builds of one row are byte-identical", rise2 == rise and all(
                (r / "stage" / "V028" / f.name).read_bytes() == f.read_bytes() for f in (r / "stage2" / "V028").iterdir()))
        else:
            t("rig_animate.py is installed", False)
    print("self-test", "PASS" if ok else "FAIL")
    return 0 if ok else 1


def main(argv=None) -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--build", metavar="IDS")
    ap.add_argument("--propose", metavar="IDS")
    ap.add_argument("--work", type=Path)
    ap.add_argument("--stage", type=Path)
    ap.add_argument("--kits", type=Path, default=hat_rig.KITS)
    ap.add_argument("--self-test", action="store_true")
    a = ap.parse_args(argv)
    if a.self_test:
        return self_test()
    if a.propose and a.work:
        bad = 0
        (a.work / "rows").mkdir(parents=True, exist_ok=True)
        for rid in a.propose.split(","):
            try:
                row, how = make(rid, a.work)
            except (ValueError, OSError, KeyError) as e:
                row, how = None, f"error: {e}"
            if row is not None:
                (a.work / "rows" / f"{rid}.md").write_text(row_line(rid, row) + "\n", encoding="utf-8")
            bad += row is None
            print(f"{rid} {'row' if row else 'NO ROW'} {how}", flush=True)
        return 1 if bad else 0
    if not (a.build and a.work and a.stage):
        ap.print_usage(sys.stderr)
        return 2
    rows, bad = hat_rig.kit_rows(a.kits), 0
    for rid in a.build.split(","):
        try:
            if rid not in rows:
                raise ValueError(f"no row in {a.kits}")
            rise, how = build(rid, rows[rid], a.work, a.stage)
        except (ValueError, OSError) as e:
            rise, how = None, f"error: {e}"
        bad += rise is None
        print(f"{rid} rise {rise} {how}", flush=True)
    return 1 if bad else 0


if __name__ == "__main__":
    sys.exit(main())
