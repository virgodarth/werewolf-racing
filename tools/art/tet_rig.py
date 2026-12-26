#!/usr/bin/env python3
"""Fit a Tết outfit and equipment to a copy of a role's normal rig (WI-20261225-01).

A library: tet_batch.py builds with it, and tet_gates.py --self-test covers it.

write() makes <id>.rig.svg and <id>.anim.json. The rig is the normal rig plus groups marked `data-tet="<slot>"`, one of
the nine slots of the handoff manifest (outfit, head, face, neck, back, waist, wrist, hand, pet). Nothing is a plate over
the body: torso, sleeve, trouser and boot pieces are cloned from the role's own torso, arm, thigh, shin and foot shapes, on
the same bones, so they fit any build and bend with it. Hems, ties, tassels, silk and pets get bones of their own.
Shapes the outfit replaces (a skirt, coat tails) are named by the role's `replaces` list; no other normal shape changes.

The cloth keeps the role's own main colour in every style; the style sets the trim, under-cloth, sash and motifs, and adds
its own small shapes (blossom flowers, jade stones). The anim is code_anims.py's, unchanged, plus tracks for the new bones,
so frame counts, timing and the legs are the original's.
"""
from __future__ import annotations

import copy
import importlib.util
import json
import math
import sys
import xml.etree.ElementTree as ET
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
import code_anims  # noqa: E402
import hat_rig  # noqa: E402
import theme_gates  # noqa: E402

REPO = Path(__file__).resolve().parents[2]
DATA = REPO / "art/themes/tet/outfits.json"
NORMAL = theme_gates.NORMAL
SLOTS = ("outfit", "head", "face", "neck", "back", "waist", "wrist", "hand", "pet")
STYLES = ("classic", "blossom", "jade")
CLIPS = theme_gates.CLIPS5
_q = hat_rig._q


def _forge():
    spec = importlib.util.spec_from_file_location("rig_animate", theme_gates.RIG_ANIMATE)
    mod = importlib.util.module_from_spec(spec)
    sys.modules["rig_animate"] = mod
    spec.loader.exec_module(mod)
    return mod


forge = _forge()

# The handoff's gold #FFBF42 is 7.2 from the signal yellow (R-019, NFR-107 wants 10), so gold here is #E3A92F (10.9).
PALETTE = {
    "classic": {"edge": "#e3a92f", "under": "#f3e6c4", "under_sh": "#c9b88e", "sash": "#d63839", "sash_sh": "#87203a",
                "mot": "#e3a92f", "mot_c": "#fff0bd"},
    "blossom": {"edge": "#ffcabc", "under": "#fdeee6", "under_sh": "#d9b0b0", "sash": "#d14276", "sash_sh": "#742044",
                "mot": "#ff7795", "mot_c": "#fff0bd"},
    "jade": {"edge": "#80e3bf", "under": "#dcefe0", "under_sh": "#94bfae", "sash": "#168576", "sash_sh": "#193858",
             "mot": "#e3a92f", "mot_c": "#80e3bf"},
}
FIXED = {"ink": "#29172c", "red": "#d63839", "wine": "#87203a", "gold": "#e3a92f", "cream": "#fff0bd", "leaf": "#235849",
         "jade": "#168576", "mint": "#80e3bf", "pink": "#ff7795", "white": "#fff1ce", "wood": "#5a3426", "navy": "#262451",
         "navy_hi": "#555185", "straw": "#ead9a0"}

# ---------------------------------------------------------------- pets: pixel rows facing right, feet on the last row
# legs: name -> rows under the body. seq: the pet's own cycle, (hop px, legs) per frame; run is quicker than idle.
PETS = {
    "goat": {"pal": {"w": "#fff1ce", "s": "#d9b98a", "r": "#d63839", "o": "#f08a2a", "g": "#e3a92f", "k": "#120e20", "d": "#5a3426", "p": "#ff9b97"},
             "body": ["      d   d  ",
                      "     dd  dd  ",
                      "     dd dd   ",
                      "  o   wwwww  ",
                      " oro  wwwkww ",
                      " rr  owwwwwwp",
                      " wwwwroowww  ",
                      "wwwwwwrro w  ",
                      "wwwwwwwrw w  ",
                      "wwwwwwwww    ",
                      " swwwwws     "],
             "alt": ["      d   d  ",
                      "     dd  dd  ",
                      " o   dd dd   ",
                      " roo  wwwww  ",
                      "  rr  wwwkww ",
                      "  o  rwwwwwwp",
                      " wwwwoorwww  ",
                      "wwwwwwrro w  ",
                      "wwwwwwwrw w  ",
                      "wwwwwwwww    ",
                      " swwwwws     "],
             "legs": {"stand": [" ww  ww ", " dd  dd "], "reach": ["ww    ww", "d      d"], "tuck": ["  w  w  ", "  dd dd "]},
             "gait": "hop"},
    "buffalo": {"pal": {"a": "#6f687e", "s": "#494258", "h": "#ead9a0", "k": "#120e20", "p": "#d7a3a0", "r": "#d63839", "g": "#e3a92f"},
                "body": ["    h    h  ",
                         "   hh    hh ",
                         "   hhhhhhh  ",
                         " aaa aaaa   ",
                         "aaaaaaaka   ",
                         "arraaaaaaaa ",
                         "arraaaapppp ",
                         "saaaaarpkpk ",
                         " ssaaagg    "],
                "legs": {"stand": [" aa aa ", " ss ss "], "reach": ["aa  aa ", "s    ss"], "tuck": ["  aaa  ", "  s ss "]},
                "gait": "trot"},
    "cat": {"pal": {"d": "#3a3142", "w": "#fff1ce", "k": "#80e3bf", "r": "#d63839", "g": "#e3a92f", "p": "#ff9b97"},
            "body": ["d      d d ",
                     "dd     ddd ",
                     " d    ddkdd",
                     " d    ddwwp",
                     " dddddddrr ",
                     "  dddddddg ",
                     "  dddddww  "],
            "legs": {"stand": [" dd  dd", " ww  ww"], "reach": ["dd    dd", "w      w"], "tuck": ["  d d  ", "  wwww "]},
            "gait": "trot"},
    "toad": {"pal": {"c": "#2f9a78", "s": "#1c6a58", "g": "#e3a92f", "k": "#120e20", "w": "#fff1ce", "r": "#d63839"},
             "body": ["       ccc   ",
                      "  ccc cwkcc  ",
                      " ccccccccccc ",
                      "ccgccgccccccc",
                      "cgccccccwwwgg",
                      "ccccgcccwwwgg",
                      " sccccccwwrr "],
             "legs": {"stand": ["ssss cc  ss ", "sssss ccc ss"], "reach": ["sss      cc ", "ss        cc"], "tuck": [" ssss ccc   ", "  sss  cc   "]},
             "gait": "leap"},
    "carp": {"pal": {"o": "#f0702a", "r": "#c9302f", "g": "#e3a92f", "w": "#fff1ce", "k": "#120e20"},
             "body": ["     rr     ",
                      " r  rooooo  ",
                      "rrrogogookw ",
                      " roogogoooww",
                      "rrrogogooo  ",
                      " r  wwwww   ",
                      "     rr     "],
             "alt": ["     rrr    ",
                     "r   rooooo  ",
                     "rrrogogookw ",
                     " roogogoooww",
                     " rrogogooo  ",
                     "rr  wwwww   ",
                     "    rr      "],
             "legs": {}, "gait": "swim"},
    "rat": {"pal": {"a": "#95899c", "s": "#6b6076", "p": "#ff9b97", "k": "#120e20", "w": "#fff1ce", "r": "#d63839"},
              "body": ["        aa aa",
                       "        apaap",
                       "   aaaaaaaaa ",
                       "  aaaaaaaakaa",
                       "p aaaaaarraap",
                       "ppaaaaaawwaa ",
                       " psssaaaww   "],
              "legs": {"stand": ["  pp  pp "], "reach": [" pp    pp"], "tuck": ["   p pp  "]}, "gait": "trot"},
    "tiger": {"pal": {"o": "#f08a2a", "d": "#3a2418", "w": "#fff1ce", "k": "#120e20", "p": "#ff9b97", "r": "#d63839", "g": "#e3a92f"},
                "body": ["d        d  d ",
                         "do       oooo ",
                         " o      odokoo",
                         " odoodoodooowp",
                         " oodoodoorrwww",
                         "  oodoodogwww ",
                         "  owwwwwww    "],
                "legs": {"stand": [" oo  oo ", " dd  dd "], "reach": ["oo    oo", "d      d"], "tuck": ["  o  o  ", "  dd d "]}, "gait": "trot"},
    "dragon": {"pal": {"c": "#2f9a78", "g": "#e3a92f", "k": "#120e20", "w": "#fff1ce", "r": "#d63839"},
                 "body": ["       g  g  ",
                          "       cg cg ",
                          "      cccccc ",
                          "  g   cckcccc",
                          "c  g  cccwwwr",
                          "cc  gcccrr   ",
                          " ccccccwwc   ",
                          "  cccccwwc   "],
                 "legs": {"stand": [" cc  cc ", " gg  gg "], "reach": ["cc    cc", "g      g"], "tuck": ["  c  c  ", "  gg g "]}, "gait": "hop"},
    "snake": {"pal": {"c": "#7aa83a", "g": "#e3a92f", "k": "#120e20", "w": "#fff1ce", "r": "#d63839"},
                "body": ["         ccc ",
                         "         ckcc",
                         "         ccrr",
                         "         gw  ",
                         "  ccc   cgw  ",
                         " cgccc ccgw  ",
                         "cc  cgcccc   ",
                         "c    ccc     "],
                "alt": ["         ccc ",
                         "         ckcc",
                         "         ccc ",
                         "        cgw  ",
                         " ccc    cgw  ",
                         "cgccc  ccg   ",
                         "c  cgccccw   ",
                         "    cccc     "],
                "legs": {}, "gait": "slide"},
    "horse": {"pal": {"b": "#a85a34", "s": "#7a3c22", "d": "#3a2418", "k": "#120e20", "w": "#fff1ce", "r": "#d63839", "g": "#e3a92f"},
                "body": ["        dbb  ",
                         "       ddbbb ",
                         "       ddbkbb",
                         "      ddbbbbb",
                         "d     dbbb ww",
                         "dd bbbbbrr   ",
                         "d bbbbbbbg   ",
                         "  bbbbbbbb   ",
                         "  bsssssbb   "],
                "legs": {"stand": [" bb  bb ", " bb  bb ", " dd  dd "], "reach": ["bb    bb", "b      b", "d      d"], "tuck": ["  bb bb ", "  b  b  ", "  d  d  "]}, "gait": "hop"},
    "monkey": {"pal": {"b": "#9f5331", "w": "#f3cfa0", "p": "#ff9b97", "k": "#120e20", "r": "#d63839", "g": "#e3a92f"},
                 "body": ["b     bbbb   ",
                          "b    bbbbbb  ",
                          "bb  pbwkwkb  ",
                          " b   bwwwwb  ",
                          " b   bbwwb   ",
                          " bb  rrrrb   ",
                          "  b bbbggb   ",
                          "  bbbwwwbb   ",
                          "   bbwwwbb   "],
                 "legs": {"stand": [" bb  bb ", " ww  ww "], "reach": ["bb    bb", "w      w"], "tuck": ["  b  b  ", "  ww w "]}, "gait": "hop"},
    "rooster": {"pal": {"c": "#168576", "o": "#d9692a", "r": "#d63839", "g": "#e3a92f", "k": "#120e20", "w": "#fff1ce"},
                  "body": [" cc     r r  ",
                           "cccc    rrrr ",
                           "ccgc   wwkwgg",
                           " cgcc  wwwwr ",
                           "  ooc wwwwr  ",
                           "  oooowwww   ",
                           "   ooowwww   ",
                           "    owwww    "],
                  "legs": {"stand": ["   g  g ", " gg gg  "], "reach": ["  g    g", " gg   gg"], "tuck": ["   g g  ", "   gg   "]}, "gait": "trot"},
    "dog": {"pal": {"b": "#d9a35b", "d": "#8a5a2a", "w": "#fff1ce", "k": "#120e20", "r": "#d63839", "g": "#e3a92f"},
              "body": ["        d  d ",
                       " b      dbbd ",
                       "bb     dbkbbb",
                       "b      dbbwwk",
                       " b  bbbbbbww ",
                       " bbbbbbbrr   ",
                       "  bbbbbbbg   ",
                       "  wwbbbbww   "],
              "legs": {"stand": [" bb  bb ", " ww  ww "], "reach": ["bb    bb", "w      w"], "tuck": ["  b  b  ", "  ww w "]}, "gait": "trot"},
    "pig": {"pal": {"p": "#ffb0a8", "s": "#d98078", "k": "#120e20", "r": "#d63839", "g": "#e3a92f"},
              "body": ["       p  p  ",
                       "       pppp  ",
                       "   pppppkppp ",
                       "s pppppppppss",
                       " spppppprrpss",
                       "  ppppppgpp  ",
                       "  sppppppps  "],
              "legs": {"stand": [" pp  pp ", " ss  ss "], "reach": ["pp    pp", "s      s"], "tuck": ["  p  p  ", "  ss s "]}, "gait": "trot"},
    "prosperity": {"pal": {"p": "#f6c98f", "c": "#168576", "g": "#e3a92f", "r": "#d63839", "k": "#120e20"},
                     "body": ["      pp pp  ",
                              "    pppppppp ",
                              "  pppppppkppp",
                              " ppcccppppprr",
                              "cpcgggcppprrr",
                              " pcgpgcpppp  ",
                              " ppcccgpprr  ",
                              "  pppppppgg  "],
                     "legs": {"stand": [" pp  pp ", " rr  rr "], "reach": ["pp    pp", "r      r"], "tuck": ["  p  p  ", "  rr r "]}, "gait": "trot"},
    "saola": {"pal": {"b": "#8a4a2c", "d": "#3a2418", "w": "#fff1ce", "k": "#120e20"},
                "body": ["   d d       ",
                         "    d d      ",
                         "     d d     ",
                         "      d d    ",
                         "      bbbb   ",
                         "      bwkwb  ",
                         "      bbwbww ",
                         "      bbbb k ",
                         " bbbbbbb     ",
                         "bbbbbbbbb    ",
                         "d bbbbbbb    ",
                         "  dddddbb    "],
                "legs": {"stand": [" bb  bb ", " ww  ww ", " dd  dd "], "reach": ["bb    bb", "w      w", "d      d"], "tuck": ["  bb bb ", "  w  w  ", "  d  d  "]}, "gait": "hop"},
}
GAITS = {  # (px above the ground, leg variant) per frame; the cycle is the pet's own, one frame off the runner's step
    "hop": {"run": [(0, "stand"), (2, "reach"), (4, "reach"), (2, "tuck"), (0, "stand"), (2, "reach"), (4, "reach"), (2, "tuck")]},
    "trot": {"run": [(0, "tuck"), (1, "reach"), (0, "stand"), (1, "reach"), (0, "tuck"), (2, "reach"), (2, "reach"), (1, "tuck")]},
    "leap": {"run": [(0, "stand"), (3, "reach"), (6, "reach"), (7, "reach"), (6, "reach"), (3, "tuck"), (0, "stand"), (0, "stand")]},
    "swim": {"run": [(9, ""), (10, ""), (11, ""), (12, ""), (12, ""), (11, ""), (10, ""), (9, "")]},
}
GAITS["slide"] = {"run": [(0, "")] * 8}  # a snake never leaves the ground: its two body shapes are the gait
IDLE_HOP = {"slide": [0] * 8, "hop": [0] * 8, "trot": [0] * 8, "leap": [0] * 8, "swim": [9, 9, 10, 10, 11, 11, 10, 10]}
JOY = {"slide": [0] * 8, "hop": [0, 2, 4, 2, 0, 2, 4, 2], "trot": [0, 2, 2, 0, 0, 2, 2, 0], "leap": [0, 2, 5, 6, 5, 2, 0, 0], "swim": [9, 11, 13, 14, 13, 11, 10, 9]}


ITEMS = {  # every item each slot can hold; an outfit is one of Fitter.CUTS
    "head": ("turban", "man", "pin", "hat", "hood"), "face": ("shades",), "neck": ("jade", "fur", "guard", "scarlet"), "back": ("silk", "fan"),
    "waist": ("court", "folk", "split", "knot"), "wrist": ("beads",), "hand": ("mai", "hd-daobranch", "chung", "hd-banhtet", "lixi"), "pet": tuple(PETS),
}
TET_HAND = ("mai", "hd-daobranch", "chung", "hd-banhtet")  # FR-404 counts these


def _f(v: float) -> str:
    return hat_rig._fmt(v)


def pixel_path(rows: list[str], key: str, x0: float, y0: float) -> str:
    """One path of row runs for every cell of the colour: crisp unit pixels on the 64 px grid."""
    out = []
    for y, row in enumerate(rows):
        x = 0
        while x < len(row):
            n = x
            while n < len(row) and row[n] == key:
                n += 1
            if n > x:
                out.append(f"M{_f(x0 + x)} {_f(y0 + y)} H{_f(x0 + n)} V{_f(y0 + y + 1)} H{_f(x0 + x)} Z")
            x = max(n, x + 1)
    return " ".join(out)


class Fitter:
    def __init__(self, rid: str, spec: dict, src: Path | None = None):
        self.rid, self.spec = rid, spec
        self.src = src or NORMAL / rid / f"{rid}.rig.svg"
        self.svg = hat_rig.parse(self.src)
        self.bone = {g.get("id"): g for g in self.svg.iter(_q("g")) if g.get("data-pivot")}
        self.base = {b: own_shapes(g) for b, g in self.bone.items()}
        self.tz = spec.get("torso_z", 34)  # below 31 where a shawl stays on top
        self.tracks: dict[str, str] = {}  # new bone -> track kind
        self.pet = None
        self.replaced: list[str] = []

    # ------------------------------------------------------------ measuring the role's own body
    def pivot(self, b: str) -> tuple[float, float]:
        return tuple(float(v) for v in self.bone[b].get("data-pivot").split())

    def main(self, b: str) -> ET.Element:
        """The bone's largest own shape: its body part."""
        return max(self.base[b], key=lambda s: (lambda r: (r[2] - r[0]) * (r[3] - r[1]))(box(s)))

    def torso_box(self) -> tuple[float, float, float, float]:
        return tuple(self.spec["body"]["box"]) if "body" in self.spec else box(self.main("torso"))

    def z(self, el: ET.Element, b: str) -> float:
        z = el.get("data-z")
        return float(z) if z else float(self.inherited_z(b))

    def inherited_z(self, b: str) -> float:
        parent = {c: p for p in self.svg.iter() for c in p}
        el = self.bone[b]
        while el is not None:
            if el.get("data-z"):
                return float(el.get("data-z"))
            el = parent.get(el)
        return 0

    # ------------------------------------------------------------ adding pieces
    def group(self, slot: str, bone: str, part: str) -> ET.Element:
        for g in self.bone[bone]:
            if isinstance(g.tag, str) and g.get("data-tet") == slot and g.get("data-part") == part and not g.get("data-pivot"):
                return g
        return ET.SubElement(self.bone[bone], _q("g"), {"data-tet": slot, "data-part": part})

    def new_bone(self, slot: str, parent: str, name: str, pivot: tuple[float, float], kind: str) -> str:
        g = ET.SubElement(self.bone[parent], _q("g"), {"id": name, "data-pivot": f"{_f(pivot[0])} {_f(pivot[1])}", "data-tet": slot})
        self.bone[name], self.tracks[name] = g, kind
        return name

    def put(self, slot, bone, part, tag, tok, z, style=None, **attrs):
        a = {k.replace("_", "-"): (v if isinstance(v, str) else _f(v)) for k, v in attrs.items()}
        a |= {"class": f"t-{tok}", "data-z": _f(z)} | ({"data-style": style} if style else {})
        return ET.SubElement(self.group(slot, bone, part), _q(tag), a)

    def rect(self, slot, bone, part, tok, z, x, y, w, h, style=None, rx=0.0):
        return self.put(slot, bone, part, "rect", tok, z, style, x=x, y=y, width=w, height=h, **({"rx": rx} if rx else {}))

    def path(self, slot, bone, part, tok, z, d, style=None):
        return self.put(slot, bone, part, "path", tok, z, style, d=d)

    def clone(self, slot, bone, part, tok, src: ET.Element, dz=0.1, grow=0.0, cut: tuple[float, float] | None = None):
        """The role's own shape in the outfit's cloth: same bone, same outline, optionally wider or cut to a height range."""
        z = self.z(src, bone) + dz
        x0, y0, x1, y1 = box(src)
        if src.tag == _q("rect") or cut or grow:
            a, b = cut or (0, 1)
            h = y1 - y0
            rx = float(src.get("rx") or 0) if (a, b) == (0, 1) else 0.6
            return self.rect(slot, bone, part, tok, z, x0 - grow, y0 + a * h, x1 - x0 + 2 * grow, (b - a) * h, rx=rx)
        attrs = {k: v for k, v in src.attrib.items() if k in ("d", "cx", "cy", "r", "rx", "ry", "points")}
        return self.put(slot, bone, part, src.tag.split("}")[-1], tok, z, **attrs)

    # ------------------------------------------------------------ small ornaments, one drawing per style
    def motif(self, slot, bone, part, z, x, y):
        """thọ lozenge, five-petal đào flower or cut stone. `motif`: false leaves it out where the arm cuts it or a hem flips it."""
        if not self.spec["outfit"].get("motif", True):
            return
        self.path(slot, bone, part, "mot", z, f"M{_f(x)} {_f(y-1)}h1v1h1v1h-1v1h-1v-1h-1v-1h1z", "classic")
        self.path(slot, bone, part, "mot", z, f"M{_f(x)} {_f(y-1)}h1v1h1v1h-1v1h-1v-1h-1v-1h1z", "blossom")
        self.rect(slot, bone, part, "mot_c", z + .01, x, y, 1, 1, "blossom")
        self.path(slot, bone, part, "mot", z, f"M{_f(x-1)} {_f(y-1)}h3v3h-3z", "jade")
        self.rect(slot, bone, part, "mot_c", z + .01, x, y, 1, 1, "jade")

    def blossom(self, slot, bone, part, z, x, y, tok="pink", style=None):
        """The larger five-pixel flower, for a pin."""
        self.path(slot, bone, part, tok, z, f"M{_f(x-1)} {_f(y-2)}h3v1h1v3h-1v1h-3v-1h-1v-3h1z", style)
        self.path(slot, bone, part, "cream", z + .01, f"M{_f(x)} {_f(y-1)}h1v1h1v1h-1v1h-1v-1h-1v-1h1z", style)

    def flower(self, slot, bone, part, z, x, y, tok, style=None):
        self.path(slot, bone, part, tok, z, f"M{_f(x)} {_f(y-1)}h1v1h1v1h-1v1h-1v-1h-1v-1h1z", style)
        self.rect(slot, bone, part, "cream", z + .01, x, y, 1, 1, style)

    # ------------------------------------------------------------ the outfit, piece by piece
    def replace(self):
        for ref in self.spec.get("replaces", []):
            bone, _, n = ref.partition("#")
            for i, s in enumerate(self.base[bone]):
                if not n or i == int(n):
                    s.set("data-tet-hide", "outfit")
                    self.replaced.append(f"{bone}#{i}")
        self.svg.set("data-tet-replaces", " ".join(self.replaced))

    def torso(self, tok="cloth"):
        if "body" in self.spec:
            self.path("outfit", "torso", "torso", tok, self.spec["body"]["z"], self.spec["body"]["d"])
        else:
            self.clone("outfit", "torso", "torso", tok, self.main("torso"), dz=2 if self.tz >= 34 else .5)

    def sleeves(self, tok="cloth", grow=0.0, to=0.8, cuff="edge", bag=0.0, short=False):
        """Upper arm on arm_*, forearm on fore_*, cuff at the wrist; the hand stays bare. A bag is a wide court sleeve."""
        bag = self.spec["outfit"].get("bag", bag)
        far = "cloth_sh" if self.spec["outfit"].get("far_plain") else "sash_sh"  # a dark red cuff beside the far hand reads as a painted hand
        for s in ("b", "f"):
            if s in self.spec.get("bare_arm", ""):
                continue
            t = tok if s == "f" else tok + "_sh"
            up, fo = self.main(f"arm_{s}"), self.main(f"fore_{s}")
            self.clone("outfit", f"arm_{s}", "sleeve-upper", t, up, grow=grow)
            if short or not self.spec["outfit"].get("fore", True):  # `fore`: false leaves a role's own bracers bare
                x0, y0, x1, y1 = box(up)
                self.rect("outfit", f"arm_{s}", "sleeve-upper", cuff, self.z(up, f"arm_{s}") + .3, x0 - grow + .4, y1 - 2.8, x1 - x0 + 2 * grow - .8, 1.1)
                continue
            x0, y0, x1, y1 = box(fo)
            z, h = self.z(fo, f"fore_{s}") + .1, (y1 - y0) * to
            if bag:
                self.path("outfit", f"fore_{s}", "sleeve-fore", t, z,
                          f"M{_f(x0-grow)} {_f(y0)} L{_f(x1+grow)} {_f(y0)} L{_f(x1+grow)} {_f(y0+h)} L{_f(x0-bag)} {_f(y0+h+.6)} Z")
                self.path("outfit", f"fore_{s}", "sleeve-fore", cuff if s == "f" else far, z + .2,
                          f"M{_f(x1+grow)} {_f(y0+h-1.1)} L{_f(x1+grow)} {_f(y0+h)} L{_f(x0-bag)} {_f(y0+h+.6)} L{_f(x0-bag+.4)} {_f(y0+h-.5)} Z")
            else:
                self.rect("outfit", f"fore_{s}", "sleeve-fore", t, z, x0 - grow, y0, x1 - x0 + 2 * grow, h, rx=float(fo.get("rx") or .8))
                self.rect("outfit", f"fore_{s}", "sleeve-fore", cuff if s == "f" else far, z + .2, x0 - grow, y0 + h - 1.1, x1 - x0 + 2 * grow, 1.1)

    def legs(self, tok="under", grow=0.0, flare=0.0, to=0.9, hem=None):
        for s in ("b", "f"):
            t = tok if s == "f" else tok + "_sh"
            knee = self.spec["outfit"].get("knee")  # a bent knee ahead of a long hem is cloth, not fur poking through
            self.clone("outfit", f"thigh_{s}", "leg-thigh", ("cloth" if s == "f" else "cloth_sh") if knee else t, self.main(f"thigh_{s}"), grow=grow)
            sh = self.main(f"shin_{s}")
            x0, y0, x1, y1 = box(sh)
            y1 = y0 + (y1 - y0) * to
            z = self.z(sh, f"shin_{s}") + .1
            self.path("outfit", f"shin_{s}", "leg-shin", t, z,
                      f"M{_f(x0-grow)} {_f(y0)} L{_f(x1+grow)} {_f(y0)} L{_f(x1+grow+flare*.6)} {_f(y1)} L{_f(x0-grow-flare)} {_f(y1)} Z")
            if knee:
                self.rect("outfit", f"shin_{s}", "leg-shin", "cloth" if s == "f" else "cloth_sh", z + .05, x0 - grow, y0, x1 - x0 + 2 * grow, self.hem_y(knee) - y0)
            if hem:
                self.rect("outfit", f"shin_{s}", "leg-shin", hem, z + .1, x0 - grow - flare, y1 - 1.1, x1 - x0 + 2 * grow + 1.6 * flare, 1.1)

    def boots(self, tok="sash_sh", trim=None):
        for s in ("b", "f"):
            self.clone("outfit", f"foot_{s}", "boot", tok, self.main(f"foot_{s}"))
            if trim:
                x0, y0, x1, _ = box(self.main(f"foot_{s}"))
                self.rect("outfit", f"foot_{s}", "boot", trim, self.z(self.main(f"foot_{s}"), f"foot_{s}") + .2, x0 + .5, y0, x1 - x0 - 2.5, 1)

    def hem_y(self, k: float) -> float:
        y = self.pivot("hips")[1]
        return y + k * (59 - y)

    def panels(self, k: float, flare: float, tok="cloth", split=0.5, band="edge", inner: str | None = None, inner_k: float | None = None):
        """Two hem panels with bones of their own, so the cloth opens with the stride: the back one trails, the front leads."""
        x0, _, x1, _ = self.torso_box()
        k, (x0, x1, dy) = self.spec["outfit"].get("hem", k), self.spec.get("waist_box", (x0, x1, 0))  # clear of a pack
        top, bot = self.pivot("hips")[1] - 2.5 + dy, self.hem_y(k)
        if self.spec.get("mount", {}).get("drape"):
            top -= 4  # up under the belt, or the lân's back shows as a red strip whenever the rider sinks
        mid = x0 + (x1 - x0) * split
        if inner:
            b = self.new_bone("outfit", "hips", "tet_under", ((x0 + x1) / 2, top), "under")
            iy = self.hem_y(inner_k or k)
            self.path("outfit", b, "hem", inner, 53.5, f"M{_f(x0+.4)} {_f(top)} L{_f(x1-.4)} {_f(top)} L{_f(x1+flare*.8)} {_f(iy)} L{_f(x0-flare*.8)} {_f(iy)} Z")
        out = []
        for name, a, b_, fl, kind, z in (("tet_hem_b", x0, mid + 1.2, (-flare, 0), "hem_b", 54), ("tet_hem_f", mid - .8, x1, (0, flare), "hem_f", 55)):
            t = tok if name.endswith("f") else tok + "_sh"
            b = self.new_bone("outfit", "hips", name, ((a + b_) / 2, top + 1), kind)
            self.path("outfit", b, "hem", t, z, f"M{_f(a)} {_f(top)} L{_f(b_)} {_f(top)} L{_f(b_+fl[1])} {_f(bot)} L{_f(a+fl[0])} {_f(bot)} Z")
            if band:
                wide = self.spec["outfit"].get("trim", 1.3)  # 1.3 shows a full row only in some frames, 2.1 in all
                f = 1 - wide / (bot - top)
                f2 = 1 - .2 / (bot - top)
                self.path("outfit", b, "hem", band, z + .1,
                          f"M{_f(a+fl[0]*f)} {_f(bot-wide)} L{_f(b_+fl[1]*f)} {_f(bot-wide)} L{_f(b_+fl[1]*f2)} {_f(bot-.2)} L{_f(a+fl[0]*f2)} {_f(bot-.2)} Z")
            out.append((b, a + fl[0] * .6, b_ + fl[1] * .6, bot, z))
        return out

    def collar(self, tok="edge", h=1.2, z=37.5):
        x0, y0, x1, _ = self.torso_box()
        if not self.spec["outfit"].get("collar", True):
            return
        nx = self.pivot("head")[0]
        self.rect("outfit", "torso", "collar", tok, z, nx - 2.6, y0 - .4, 6, h + .4)

    def placket(self, tok="edge", dx=1.6, w=1.1, y=0.0, h=None):
        x0, y0, x1, y1 = self.torso_box()
        self.rect("outfit", "torso", "torso", tok, self.tz, x1 - dx - w, y0 + 1 + y, w, h or (y1 - y0 - 1 - y))

    # the eight cuts of the handoff -------------------------------------------------------------------------------------
    def cut_nhat_binh(self):
        x0, y0, x1, y1 = self.torso_box()
        self.torso(), self.sleeves(grow=.6, to=.86, bag=3.2), self.legs("cloth", to=.6), self.boots()
        self.rect("outfit", "torso", "collar", "sash", self.tz, x1 - 5.6, y0 + .6, 5.1, 6.6)      # the square yoke that names the cut
        self.rect("outfit", "torso", "collar", "edge", self.tz + .1, x1 - 5.6, y0 + 6.2, 5.1, 1.2)
        self.rect("outfit", "torso", "collar", "edge", self.tz + .1, x1 - 5.8, y0 + .4, 1.1, 6.6)
        self.rect("outfit", "torso", "torso", "edge", self.tz, x1 - 2.1, y0 + 7, 1.1, y1 - y0 - 7)
        for b, a, b_, bot, z in self.panels(.8, 3.6, split=.62):
            self.path("outfit", b, "hem", "sash", z + .05, f"M{_f(a-.4)} {_f(bot-3.4)} L{_f(b_+.4)} {_f(bot-3.4)} L{_f(b_+.6)} {_f(bot-1.2)} L{_f(a-.7)} {_f(bot-1.2)} Z")
            self.motif("outfit", b, "hem", z + .2, round((a + b_) / 2) - .5, bot - 6.5)

    def cut_ao_tac(self):
        x0, y0, x1, y1 = self.torso_box()
        self.torso(), self.sleeves(grow=.4, to=.86, bag=2.4), self.legs("under"), self.boots("sash_sh")
        self.collar("edge")
        cx = self.pivot("head")[0] + 1
        self.path("outfit", "torso", "torso", "edge", self.tz, f"M{_f(cx)} {_f(y0+.6)} L{_f(cx+1.2)} {_f(y0+.6)} L{_f(x0+3.4)} {_f(y0+6.6)} L{_f(x0+2.2)} {_f(y0+6.6)} Z")
        self.rect("outfit", "torso", "torso", "edge", self.tz, x0 + 2.2, y0 + 6.2, 1, y1 - y0 - 6.6)
        self.motif("outfit", "torso", "torso", self.tz + .2, round(x1 - 3.5) - .5, y0 + 8)
        self.panels(.62, 1.2, split=.45)

    def cut_wide_leg(self):
        x0, y0, x1, y1 = self.torso_box()
        self.torso(), self.sleeves(to=.82), self.legs("under", grow=.4, flare=1.7, to=.97)
        self.collar("edge", 1.6)
        self.path("outfit", "torso", "torso", "edge", self.tz, f"M{_f(x1-2.6)} {_f(y0+1)} L{_f(x1-1.4)} {_f(y0+1)} L{_f(x0+3.6)} {_f(y0+6)} L{_f(x0+2.4)} {_f(y0+6)} Z")
        self.motif("outfit", "torso", "torso", self.tz + .2, round(x1 - 3.5) - .5, y0 + 7.5)
        _, (bf, a, b_, bot, z) = self.panels(.52, 1.0)
        self.motif("outfit", bf, "hem", z + .2, round((a + b_) / 2) - .5, bot - 4.5)

    def cut_pleats(self):
        x0, y0, x1, y1 = self.torso_box()
        self.torso(), self.sleeves(to=.82), self.legs("under", to=.3)
        top, bot, fl = self.pivot("hips")[1] - 1.5, self.hem_y(.52), 2.6
        b = self.new_bone("outfit", "hips", "tet_under", ((x0 + x1) / 2, top), "under")
        self.path("outfit", b, "hem", "under", 53.5, f"M{_f(x0+.4)} {_f(top)} L{_f(x1-.4)} {_f(top)} L{_f(x1+fl)} {_f(bot)} L{_f(x0-fl)} {_f(bot)} Z")
        for i in range(1, 5):  # the pleats
            t = i / 5
            xa, xb = x0 + .4 + (x1 - x0 - .8) * t, x0 - fl + (x1 - x0 + 2 * fl) * t
            self.path("outfit", b, "hem", "under_sh", 53.6, f"M{_f(xa-.2)} {_f(top+2)} L{_f(xa+.4)} {_f(top+2)} L{_f(xb+.6)} {_f(bot)} L{_f(xb-.5)} {_f(bot)} Z")
        self.placket("edge")
        self.panels(.3, 1.2)

    def cut_tu_than(self):
        x0, y0, x1, y1 = self.torso_box()
        self.torso(), self.sleeves(to=.8)
        self.path("outfit", "torso", "torso", "sash", self.tz, f"M{_f(x1-3.6)} {_f(y0+1)} L{_f(x1-.6)} {_f(y0+1)} L{_f(x1-.6)} {_f(y1)} L{_f(x1-4)} {_f(y1)} Z")  # yếm
        self.rect("outfit", "torso", "torso", "edge", self.tz + .1, x1 - 4.7, y0 + 1, 1, y1 - y0 - 1.5)
        self.legs("cloth", to=.4)  # a knee that pushes past the panels is cloth, never bare skin
        out = self.panels(.66, 2.0, split=.55, inner="skirt", inner_k=.78)
        top = self.pivot("hips")[1] - 1.5
        b = self.new_bone("outfit", "hips", "tet_tie_f", (x1 - 2.4, top), "tie_f")  # the two knotted front panels
        self.rect("outfit", b, "hem", "sash", 56, x1 - 3.4, top, 2, self.hem_y(.42) - top)
        self.rect("outfit", b, "hem", "edge", 56.1, x1 - 1.6, top, 1.6, self.hem_y(.34) - top)
        self.motif("outfit", out[0][0], "hem", 54.2, round(out[0][1] + 1.5) - .5, out[0][3] - 4.5)

    def cut_ao_the(self):
        x0, y0, x1, y1 = self.torso_box()
        self.torso(), self.sleeves(to=.82, cuff="cream"), self.legs("under", grow=.2, flare=.4, to=.97)
        self.collar("cream", 1.3)
        self.rect("outfit", "torso", "torso", "cloth_sh", self.tz, x1 - 3.4, y0 + 1, 1, y1 - y0 - 1.4)
        for i in range(3):
            self.rect("outfit", "torso", "torso", "edge", self.tz + .1, x1 - 3.4, y0 + 2 + 3 * i, 1, 1)
        self.panels(.56, 1.2)

    def cut_lion(self, heavy: bool):
        x0, y0, x1, y1 = self.torso_box()
        self.torso(), self.sleeves(to=.8 if heavy else .7, short=not heavy)
        self.legs("cloth" if heavy else "under", to=.62, hem=None)
        for i, dy in enumerate((3.2, 6.4, 9.6)):  # lames of scale across the chest
            if y0 + dy < y1 - 2:
                self.rect("outfit", "torso", "torso", "cloth_sh", self.tz, x0 + 2, y0 + dy, x1 - x0 - 2.6, 1)
        self.rect("outfit", "torso", "torso", "edge", self.tz + .05, x0 + 2, y0 + 1, x1 - x0 - 2.8, 1)
        fx, fy = round(x1 - 4.4), y0 + 3.6  # the lân face on the chest, looking forward
        self.path("outfit", "torso", "torso", "sash", self.tz + .2, f"M{_f(fx-1)} {_f(fy)}h5v4h-1v1h-3v-1h-1z")
        self.rect("outfit", "torso", "torso", "cream", self.tz + .3, fx, fy + 1, 1, 1)
        self.rect("outfit", "torso", "torso", "cream", self.tz + .3, fx + 2, fy + 1, 1, 1)
        self.rect("outfit", "torso", "torso", "edge", self.tz + .3, fx - 1, fy + 3, 5, 1)
        for s in ("b", "f"):  # fur cuffs at the knee
            sx0, sy0, sx1, sy1 = box(self.main(f"shin_{s}"))
            z = self.z(self.main(f"shin_{s}"), f"shin_{s}")
            y = sy0 + (sy1 - sy0) * .5
            self.rect("outfit", f"shin_{s}", "leg-shin", "edge" if s == "f" else "sash_sh", z + .3, sx0 - .9, y, sx1 - sx0 + 1.8, 2.2, rx=.8)
            self.rect("outfit", f"shin_{s}", "leg-shin", "sash" if s == "f" else "sash_sh", z + .2, sx0 - .3, y + 2, sx1 - sx0 + .6, sy1 - y - 3.2)
        k = .4 if heavy else .27
        for b, a, b_, bot, z in self.panels(k, 1.4 if heavy else .8, split=.5, tok="cloth"):
            self.rect("outfit", b, "hem", "sash" if b.endswith("f") else "sash_sh", z + .15, a, bot - 3.2, b_ - a, 1)

    CUTS = {"nhat-binh": cut_nhat_binh, "ao-tac": cut_ao_tac, "wide-leg": cut_wide_leg, "pleats": cut_pleats, "tu-than": cut_tu_than,
            "ao-the": cut_ao_the, "lion-mail": lambda s: s.cut_lion(True), "lion-scout": lambda s: s.cut_lion(False)}

    # ------------------------------------------------------------ the other eight slots
    def crown(self, item: str, at, z=46.0):
        x, y = at  # bottom centre of the piece, on the skull
        P = lambda tok, d, dz=0.0, st=None: self.path("head", "head", item, tok, z + dz, d, st)  # noqa: E731
        R = lambda tok, a, b, w, h, dz=0.0, st=None: self.rect("head", "head", item, tok, z + dz, x + a, y + b, w, h, st)  # noqa: E731
        if item == "turban":      # khăn xếp: a low folded ring, lower at the back
            P("navy", f"M{_f(x-5.4)} {_f(y+.6)} L{_f(x-5)} {_f(y-2.4)} L{_f(x-3)} {_f(y-3.8)} L{_f(x+3)} {_f(y-3.8)} L{_f(x+5)} {_f(y-2.2)} L{_f(x+5)} {_f(y)} Z")
            R("navy_hi", -4.4, -2.9, 8.6, 1, .1)
            R("navy_hi", -4.8, -1, 9.4, 1, .1)
            self.flower("head", "head", item, z + .3, x + 2.5, y - 2.5, "pink", "blossom")
            R("mint", 2.4, -2.4, 1.6, 1.6, .3, "jade")
            R("gold", 2.4, -2.4, 1.6, 1.6, .3, "classic")
        elif item == "man":       # mấn: a tall halo behind the brow
            P("sash", f"M{_f(x-6.4)} {_f(y+1)} L{_f(x-6)} {_f(y-3)} L{_f(x-3)} {_f(y-5.6)} L{_f(x+2.4)} {_f(y-5.6)} L{_f(x+5)} {_f(y-3)} L{_f(x+5)} {_f(y)} Z")
            P("edge", f"M{_f(x-6)} {_f(y-3)} L{_f(x-3)} {_f(y-5.6)} L{_f(x+2.4)} {_f(y-5.6)} L{_f(x+5)} {_f(y-3)} L{_f(x+4.4)} {_f(y-2.2)} L{_f(x+2)} {_f(y-4.4)} L{_f(x-2.6)} {_f(y-4.4)} L{_f(x-5.4)} {_f(y-2)} Z", .1)
            self.motif("head", "head", item, z + .2, round(x) - .5, y - 2.5)
        elif item == "pin":       # trâm: a gold stick, a flower and a tassel that swings
            R("gold", -3.5, 0, 5, 1)
            self.blossom("head", "head", item, z + .2, x - 2.5, y - .5)
            self.flower("head", "head", item, z + .2, x + 1.5, y - 1.5, "pink", "blossom")
            self.path("head", "head", item, "mint", z + .1, f"M{_f(x+1)} {_f(y-1)}h2v-1h1v3h-3z", "jade")
            if self.spec["slots"]["head"].get("plain"):  # on fair hair the tassel's outline reads as a hole
                self.ears(z + .9)
                return
            b = self.new_bone("head", "head", "tet_pin", (x - 2, y + 1), "tassel")
            self.rect("head", b, item, "gold", z, x - 2.5, y + 1, 1, 1)
            self.rect("head", b, item, "sash", z, x - 3, y + 2, 2, 2)
        elif item == "hat":       # nón quai thao: a wide flat palm hat, a red strap and tassel behind the ear
            P("wood", f"M{_f(x-9.4)} {_f(y-.6)} L{_f(x+8.6)} {_f(y-.6)} L{_f(x+8.6)} {_f(y+1)} L{_f(x-9.4)} {_f(y+1)} Z", -.1)
            P("straw", f"M{_f(x-9.4)} {_f(y-1)} L{_f(x-8)} {_f(y-2.6)} L{_f(x+7.2)} {_f(y-2.6)} L{_f(x+8.6)} {_f(y-1)} L{_f(x+8.6)} {_f(y+.2)} L{_f(x-9.4)} {_f(y+.2)} Z")
            R("sash", -9.4, -1, 18, 1, .1)
            self.blossom("head", "head", item, z + .3, x - 4.5, y - 2.5, "pink", "blossom")
            b = self.new_bone("head", "head", "tet_strap", (x - 8, y + 1), "strap")
            self.rect("head", b, item, "sash", z - .2, x - 8.8, y + 1, 1.2, 5)
            self.rect("head", b, item, "edge", z - .2, x - 9.4, y + 5.6, 2.4, 2.6)
        elif item == "hood":      # lân crest: brow, horn and fur ahead of the ears; no fabric over face or ears
            back = self.spec["slots"]["head"].get("back", 4)  # how far behind the brow it starts: less where two ears stand close
            P("sash", f"M{_f(x-back)} {_f(y+1)} L{_f(x-back+.6)} {_f(y-2.4)} L{_f(x+2.4)} {_f(y-2.4)} L{_f(x+4.4)} {_f(y+.6)} Z")
            P("edge", f"M{_f(x-.8)} {_f(y-2)} L{_f(x+.4)} {_f(y-4.4)} L{_f(x+1.8)} {_f(y-2)} Z", .1)
            R("cream", -back - .4, -.2, back + 4.6, 1.2, .2)
            R("cream", 1.2, -1.8, 1.4, 1.4, .3)
            b = self.new_bone("head", "head", "tet_crest", (x + .5, y - 3.6), "tassel")  # a pompom on the horn, ahead of the ears
            self.path("head", b, item, "sash", z + .3, f"M{_f(x-.5)} {_f(y-5.6)}h2v1h1v1h-3z")
        else:
            raise ValueError(f"{self.rid}: no head item {item}")
        self.ears(z + .9)

    def ears(self, z: float) -> None:
        """Virgo, "don't hide ears": the role's own ear shapes, unchanged, drawn again in front of the hat (hat_rig.py does the same)."""
        at = hat_rig.ear_rows().get(self.rid, [])
        shapes = hat_rig.head_shapes(self.svg) if at and isinstance(at[0], int) else []
        g = self.group("head", "head", "ears") if shapes else None
        for n in at if shapes else ():
            e = ET.SubElement(g, shapes[n].tag, {k: v for k, v in shapes[n].attrib.items() if k != "data-z"})
            e.set("data-z", _f(z + n / 100))

    def face(self, item: str, at):
        if item != "shades":
            raise ValueError(f"{self.rid}: no face item {item}")
        x, y = at  # the eye's top left pixel; the frame leaves the eye open
        z = 45
        self.path("face", "head", item, "ink", z, f"M{_f(x-1)} {_f(y-1)}h4v1h-4z M{_f(x-1)} {_f(y+2)}h4v1h-4z")  # dark: gold is lost on skin
        self.rect("face", "head", item, "ink", z, x - 2, y, 1, 2)
        self.rect("face", "head", item, "edge", z, x - 5, y, 3, 1)

    def neck(self, item: str, at):
        x, y = at or (0, 0)  # the front of the neck; pauldrons need none
        z = 38
        N = lambda tok, a, b, w, h, dz=0.0, st=None: self.rect("neck", "torso", item, tok, z + dz, x + a, y + b, w, h, st)  # noqa: E731
        if item == "jade":
            N("edge", -5, 0, 6.5, 1)
            b = self.new_bone("neck", "torso", "tet_pendant", (x, y + 1), "tassel")
            self.rect("neck", b, item, "gold", z, x - .5, y + 1, 1, 1.4)
            self.rect("neck", b, item, "jade", z + .1, x - 1.5, y + 2, 3, 3)
            self.rect("neck", b, item, "mint", z + .2, x - .5, y + 3, 1, 1)
        elif item == "fur":
            self.path("neck", "torso", item, "fur", z, f"M{_f(x-7)} {_f(y+.6)} L{_f(x-5.6)} {_f(y-1)} L{_f(x+1.6)} {_f(y-1)} L{_f(x+2.6)} {_f(y+.8)} L{_f(x+1.2)} {_f(y+2.6)} L{_f(x-1)} {_f(y+1.9)} L{_f(x-3)} {_f(y+2.7)} L{_f(x-5.4)} {_f(y+2)} Z")
            N("sash", -.6, 1.6, 1.6, 1.6, .2)
        elif item == "guard":     # pauldron on the upper arm, so it lifts with the shoulder
            for s, t, e in (("b", "sash_sh", "sash_sh"), ("f", "sash", "edge")):
                ax0, ay0, ax1, _ = box(self.main(f"arm_{s}"))
                ay0 += y  # lower on a rider, whose head sits closer to the arm
                az = self.z(self.main(f"arm_{s}"), f"arm_{s}") + 1
                self.path("neck", f"arm_{s}", item, t, az, f"M{_f(ax0-1.2)} {_f(ay0+3.6)} L{_f(ax0-.6)} {_f(ay0+1.4)} L{_f(ax1-.6)} {_f(ay0+1.4)} L{_f(ax1)} {_f(ay0+3.6)} Z")
                self.rect("neck", f"arm_{s}", item, e, az + .1, ax0 - 1.4, ay0 + 3, ax1 - ax0 + 1.4, 1.2)
        elif item == "scarlet":
            N("sash", -5, -.6, 6.6, 1.8)
            N("edge", -5, .8, 6.6, .9, .1)
        else:
            raise ValueError(f"{self.rid}: no neck item {item}")

    def back(self, item: str, at):
        x, y = at
        if item == "silk":        # one ribbon with eight drawn waves: a jointed one shows its joints as ink lines
            b = self.new_bone("back", "torso", "tet_silk", (x, y), "silk")
            ln = 11 if self.spec["slots"]["back"].get("plain") else 16  # beside a tail: short, or its end shows below the tail as a scrap
            for n in range(8):
                g = ET.SubElement(self.bone[b], _q("g"), {"data-tet": "back", "data-part": item, "data-variant": f"w{n}"})
                pts = [(x + 1 - ln * k / 12, y + 2.1 * (k / 12) ** .7 * math.sin(2 * math.pi * (k / 12 * .9 - n / 8)), 1.5 - .5 * k / 12) for k in range(13)]
                up, lo = [(px, py - w) for px, py, w in pts], [(px, py + w) for px, py, w in reversed(pts)]
                line = lambda q: "M" + " L".join(f"{_f(px)} {_f(py)}" for px, py in q) + " Z"  # noqa: E731
                ET.SubElement(g, _q("path"), {"class": "t-sash", "data-z": "2.5", "d": line(up + lo)})
                if not self.spec["slots"]["back"].get("plain"):  # beside a tail a pale tip reads as a paw
                    ET.SubElement(g, _q("path"), {"class": "t-edge", "data-z": "2.6", "d": line(up[-3:] + lo[:3])})
        elif item == "fan":       # a pleated fan worn behind the shoulder
            b = self.new_bone("back", "torso", "tet_fan", (x, y), "fan")
            self.path("back", b, item, "sash", 2.5, f"M{_f(x)} {_f(y)} L{_f(x-9)} {_f(y-3)} L{_f(x-9.4)} {_f(y-8)} L{_f(x-6)} {_f(y-11)} L{_f(x-1)} {_f(y-11.4)} Z")
            for ex, ey in ((-8.4, -5.4), (-6.6, -9.2), (-3.4, -10.6)):  # ribs, so it reads as a fan
                self.path("back", b, item, "sash_sh", 2.55, f"M{_f(x-.6)} {_f(y-1)} L{_f(x+ex)} {_f(y+ey)} L{_f(x+ex+1)} {_f(y+ey-.6)} L{_f(x+.2)} {_f(y-1.4)} Z")
            self.path("back", b, item, "edge", 2.6, f"M{_f(x-9)} {_f(y-3)} L{_f(x-9.4)} {_f(y-8)} L{_f(x-6)} {_f(y-11)} L{_f(x-1)} {_f(y-11.4)} L{_f(x-1)} {_f(y-10)} L{_f(x-5.6)} {_f(y-9.7)} L{_f(x-8)} {_f(y-7.4)} L{_f(x-7.8)} {_f(y-3)} Z")
        else:
            raise ValueError(f"{self.rid}: no back item {item}")

    def waist(self, item: str):
        x0, _, x1, _ = self.torso_box()
        x0, x1, dy = self.spec.get("waist_box", (x0, x1, 0))
        y = self.pivot("hips")[1] - 3 + dy
        z = 57
        tall = self.spec["slots"]["waist"].get("tall")  # a belt that shows a full row of colour in every frame
        self.rect("waist", "hips", item, "sash", z, x0 - .6, y - (.9 if tall else 0), x1 - x0 + 1.2, 3.6 if tall else 2.4, rx=0 if tall else .5)
        if item != "knot" and not tall:
            self.rect("waist", "hips", item, "edge", z + .1, x0 - .2, y + 1.4, x1 - x0 + .4, .9)
        front = item in ("court", "knot")
        px = x1 - 1.6 if front else x0 + 1.4
        b = self.new_bone("waist", "hips", "tet_sash", (px, y + 1.5), "tie_f" if front else "tie_b")
        wide = 1.4 if tall else 0  # a tie two pixels wide is all outline: a black slot
        ln = {"court": 7, "folk": 9, "split": 6, "knot": 6}[item]
        if item == "court":
            self.rect("waist", b, item, "sash", z + .2, px - 1.4, y + 2, 3, ln)
            self.rect("waist", b, item, "edge", z + .3, px - 1.4, y + ln, 3, 1)
        elif item == "knot":
            self.path("waist", b, item, "edge", z + .3, f"M{_f(px-2)} {_f(y)}h4v3h-1v1h-2v-1h-1z")
            self.rect("waist", b, item, "sash_sh", z + .4, px - 1, y + 1, 2, 1)
            self.rect("waist", b, item, "sash", z + .2, px - 1 - wide / 2, y + 4, 2 + wide, ln - 2)
        else:
            self.rect("waist", b, item, "sash", z + .2, px - 1.2 - wide / 2, y + 2, 2.2 + wide, ln)
            self.rect("waist", b, item, "edge", z + .3, px - 1.2 - wide / 2, y + ln + .6, 2.2 + wide, 1.2)
            if item == "folk":
                b2 = self.new_bone("waist", "hips", "tet_sash2", (px - .8, y + 1.5), "tie_b2")
                self.rect("waist", b2, item, "sash_sh", z + .1, px - 2.6, y + 2, 2, ln - 2.5)

    def wrist(self, item: str):
        fo = self.main("fore_f")
        x0, y0, x1, y1 = box(fo)
        z = self.z(fo, "fore_f") + .6
        y = y0 + (y1 - y0) * .66
        self.rect("wrist", "fore_f", item, "wood", z, x0 - .8, y, x1 - x0 + 1.6, 1.7)
        self.rect("wrist", "fore_f", item, "edge", z + .1, x0 + .3, y, 1, 1.7)
        self.rect("wrist", "fore_f", item, "edge", z + .1, x1 - 1.1, y, 1, 1.7)

    def hand(self, item: str, bone="fore_f", at=None):
        x0, _, x1, y1 = box(self.main(bone))
        x, y = at or ((x0 + x1) / 2 + .5, y1 - 1)
        z = 61.5 if bone == "fore_f" else 5.8
        b = self.new_bone("hand", bone, "tet_hand", (x, y), {"mai": "branch", "hd-daobranch": "branch"}.get(item, "held"))
        R = lambda tok, a, c, w, h, dz=0.0, st=None: self.rect("hand", b, item, tok, z + dz, x + a, y + c, w, h, st)  # noqa: E731
        if item in ("mai", "hd-daobranch"):
            tok = "gold" if item == "mai" else "pink"
            self.path("hand", b, item, "wood", z, f"M{_f(x-1)} {_f(y+2)} L{_f(x+.4)} {_f(y+2)} L{_f(x+2.6)} {_f(y-5)} L{_f(x+6)} {_f(y-8)} L{_f(x+5)} {_f(y-8.6)} L{_f(x+2)} {_f(y-6.4)} L{_f(x+1.6)} {_f(y-10)} L{_f(x+.4)} {_f(y-10)} L{_f(x+.8)} {_f(y-5)} Z")
            for fx, fy in ((.5, -11), (5.5, -8)):
                self.blossom("hand", b, item, z + .2, x + fx, y + fy, tok)
            self.flower("hand", b, item, z + .2, x + 1, y - 4, tok)
            self.rect("hand", b, item, "mint", z + .1, x - 1, y - 6, 2, 1, "jade")
            self.rect("hand", b, item, "sash", z + .1, x - 1, y - 1, 2, 1, "blossom")
        elif item == "chung":     # a square parcel, leaf green, tied with a cream cross
            R("leaf", -3, 0, 7, 7), R("jade", -2, 1, 5, 5, .1), R("cream", 0, 0, 1, 7, .2), R("cream", -3, 3, 7, 1, .2), R("sash", 0, 3, 1, 1, .3)
        elif item == "hd-banhtet":
            R("leaf", -1.5, 0, 4, 10)
            for dy in (1.5, 4.5, 7.5):
                R("cream", -1.5, dy, 4, 1, .1)
            R("edge", 0, -1.5, 1, 1.6)
        elif item == "lixi":
            R("red", -2, 0, 5, 7), R("wine", -2, 0, 5, 1.4, .1), R("edge", -.5, 2.6, 2, 2, .2)
        else:
            raise ValueError(f"{self.rid}: no hand item {item}")

    def add_pet(self, item: str, at):
        p, (x, z) = PETS[item], (at[0], at[1])
        b = self.new_bone("pet", "root", "tet_pet", (x, 61), "pet")
        self.pet = item
        legs = p["legs"]
        nleg = len(next(iter(legs.values()))) if legs else 0
        ground = 60  # the lowest fill row; the outline ring lies on 60 to 61, as the runner's soles
        y0 = ground - nleg - len(p["body"])
        w = max(len(r) for r in p["body"])
        x0 = round(x - w / 2)
        body = self.new_bone("pet", b, "tet_pet_body", (x, y0 + 5), "pet_body")
        for name, rows in (("a", p["body"]), ("b", p.get("alt", p["body"]))):
            g = ET.SubElement(self.bone[body], _q("g"), {"data-tet": "pet", "data-part": item, "data-variant": name})
            for key, col in p["pal"].items():
                if d := pixel_path(rows, key, x0, y0):
                    ET.SubElement(g, _q("path"), {"class": f"t-pet-{key}", "data-z": _f(z + .1), "d": d})
        self.pet_colours = {f"pet-{k}": v for k, v in p["pal"].items()}
        self.pet_marks(item, body, x0, y0, z)
        if legs:
            lb = self.new_bone("pet", b, "tet_pet_legs", (x, ground), "pet_legs")
            for name, rows in legs.items():
                g = ET.SubElement(self.bone[lb], _q("g"), {"data-tet": "pet", "data-part": item, "data-variant": name})
                for key in p["pal"]:
                    if d := pixel_path(rows, key, x0 + 1, ground - nleg):
                        ET.SubElement(g, _q("path"), {"class": f"t-pet-{key}", "data-z": _f(z), "d": d})

    def pet_marks(self, item, body, x0, y0, z):
        """The style's mark on the pet: a flower or a jade stone on its back."""
        rows = PETS[item]["body"]
        col = 3
        top = next(i for i, r in enumerate(rows) if len(r) > col + 1 and r[col] != " " and r[col + 1] != " ")
        for st, tok in (("blossom", "pink"), ("jade", "mint")):
            for name in ("a", "b"):
                g = ET.SubElement(self.bone[body], _q("g"), {"data-tet": "pet", "data-part": item, "data-variant": name})
                ET.SubElement(g, _q("path"), {"class": f"t-{tok}", "data-z": _f(z + .3), "data-style": st, "d": f"M{x0+col} {y0+top}h2v2h-2z"})

    def marks(self) -> None:
        """The role's own marks named in `marks` ("bone:class") drawn once more over the new cloth."""
        for n, (bone, cls) in enumerate(m.split(":") for m in self.spec.get("marks", [])):
            shapes = [e for e in own_shapes(self.bone[bone]) if (e.get("class") or "").split(" ")[0] == f"c-{cls}"]
            if not shapes:
                raise ValueError(f"{self.rid}: no c-{cls} on {bone}")
            for e in shapes:
                gone = None
                if bone in self.spec.get("replaces", []):  # a mark of a skirt or robe that is replaced moves to the panel it lies on
                    x0, _, x1, _ = box(e)
                    gone = ("tet_hem_b", 54.3) if x0 + x1 < sum(self.torso_box()[::2]) else ("tet_hem_f", 55.3)
                z = self.tz + .35 if bone == "torso" else gone[1] if gone else self.z(e, bone) + .9
                ET.SubElement(self.group("outfit", gone[0] if gone else bone, "mark"), e.tag, {k: v for k, v in e.attrib.items() if k != "data-tet-hide"} | {"data-z": _f(z + n * .01)})

    def fit(self) -> "Fitter":
        s = self.spec
        self.replace()
        self.CUTS[s["outfit"]["item"]](self)
        self.marks()
        for slot, it in s["slots"].items():
            i, at = it["item"], it.get("at")
            {"head": lambda: self.crown(i, at, it.get("z", 46.0)), "face": lambda: self.face(i, at), "neck": lambda: self.neck(i, at),
             "back": lambda: self.back(i, at), "waist": lambda: self.waist(i), "wrist": lambda: self.wrist(i),
             "hand": lambda: self.hand(i, it.get("bone", "fore_f"), at), "pet": lambda: self.add_pet(i, at)}[slot]()
        return self

    def drape(self) -> None:
        for b in ("tet_hem_b", "tet_hem_f", "tet_tie_f"):
            for e in self.bone[b].iter() if b in self.bone else ():
                if e.get("data-z"):
                    e.set("data-z", _f(57.1 + (float(e.get("data-z")) - 53) / 10))

    def behind_rail(self) -> None:
        """In a kiệu the lower garment and its ties stay behind the box (56 and up)."""
        for g in self.svg.iter(_q("g")):
            if g.get("data-tet") in ("outfit", "waist"):
                for e in g.iter():
                    if e.get("data-z") and 53 <= float(e.get("data-z")) < 58.5:
                        e.set("data-z", _f(55 + (float(e.get("data-z")) - 53) / 10))
        for b in self.spec["mount"].get("inside", []):  # an arm kept behind the box: a thin staff over it is all outline, a black crack
            for e in self.bone[b].iter():
                if e.get("data-z") and (e.tag == _q("g") or (e.get("class") or "").startswith("t-")):
                    e.set("data-z", _f(56 + (float(e.get("data-z")) - 53) / 20))

    def eye(self) -> float:
        import kit_batch  # it reads the rigs through the older kit tools, which this library must not need to load
        return self.spec.get("eye") or kit_batch.geometry(self.rid)["eye"]

    # ------------------------------------------------------------ colours
    def colours(self, style: str) -> dict[str, str]:
        c = {**FIXED, **PALETTE[style], "fur": {"classic": "#fff0e0", "blossom": "#ffd9dc", "jade": "#d5f2e4"}[style]}
        c |= {"skirt": "#34304a"} | getattr(self, "pet_colours", {})
        c |= self.spec["colours"].get("all", {}) | self.spec["colours"].get(style, {})
        c.setdefault("cloth_sh", c["cloth"])
        return c


def box(el: ET.Element) -> tuple[float, float, float, float]:
    return forge.shape_geometry(el).bbox(forge.np.eye(3))


def own_shapes(bone: ET.Element) -> list[ET.Element]:
    out = []

    def walk(el):
        for c in el:
            if not isinstance(c.tag, str) or (c.tag == _q("g") and c.get("data-pivot") is not None):
                continue
            if c.tag.split("}")[-1] in theme_gates.SHAPES:
                out.append(c)
            walk(c)
    walk(bone)
    return out


# -------------------------------------------------------------------- motion for the new bones, one value per frame
MOVE = {
    "hem_f": {"run": [-15, -9, -2, -8, -13, -11, -3, -6], "idle": [0, -1, -2, -1, 0, 1, 1, .5], "victory": [-3, -5, -2, 1, -2, -4, -1, 0],
              "defeat": [0, -1, -2, -3, -4, -5, -5, -4], "celebrate": [-2, 2, 4, 2, -5, -8, -3, 0]},
    "hem_b": {"run": [14, 19, 11, 6, 13, 21, 12, 7], "idle": [0, 1, 2, 2, 1, 0, -1, -1], "victory": [3, 5, 6, 3, 1, 2, 4, 2],
              "defeat": [0, 1, 3, 4, 5, 6, 6, 5], "celebrate": [3, -2, -4, -1, 6, 9, 4, 1]},
    "under": {"run": [1, 3, 2, 0, 1, 4, 2, 0], "idle": [0, .5, 1, .5, 0, -.5, -1, -.5], "victory": [0, 2, 1, -1, -2, 0, 1, 0],
              "defeat": [0, 0, 1, 1, 1, 1, 1, 1], "celebrate": [0, -1, -2, 0, 2, 3, 1, 0]},
    "tie_f": {"run": [-4, 8, 18, 10, -2, 6, 20, 9], "idle": [0, 3, 5, 3, 0, -3, -5, -3], "victory": [-6, 4, 10, 4, -8, 2, 8, 0],
              "defeat": [0, -4, -9, -14, -18, -15, -17, -16], "celebrate": [4, -6, -12, -4, 10, 18, 6, 0]},
    "tie_b": {"run": [34, 46, 40, 30, 36, 50, 38, 28], "idle": [4, 7, 9, 7, 4, 1, 0, 1], "victory": [10, 18, 14, 6, 12, 20, 12, 6],
              "defeat": [4, 8, 12, 14, 12, 9, 7, 8], "celebrate": [8, -4, -8, 4, 22, 30, 14, 6]},
    "tie_b2": {"run": [50, 58, 66, 52, 44, 60, 64, 48], "idle": [9, 11, 14, 12, 8, 5, 3, 6], "victory": [18, 24, 28, 14, 16, 26, 24, 12],
               "defeat": [9, 12, 17, 20, 19, 15, 12, 13], "celebrate": [14, 4, -4, 2, 26, 40, 26, 12]},
    "tassel": {"run": [14, 26, 16, 6, 12, 28, 18, 4], "idle": [0, 5, 8, 5, 0, -5, -8, -5], "victory": [6, 16, 10, -2, 4, 14, 8, -4],
               "defeat": [0, -6, -14, -22, -28, -24, -27, -26], "celebrate": [2, -10, -16, -4, 14, 22, 8, 0]},
    "strap": {"run": [8, 13, 9, 5, 7, 14, 10, 4], "idle": [2, 4, 5, 4, 2, 1, 0, 1], "victory": [6, 10, 8, 3, 5, 9, 6, 2],
              "defeat": [2, 1, 0, -1, -2, -1, -2, -2], "celebrate": [3, 0, -2, 2, 9, 12, 6, 2]},
    "silk": {"run": [2, 5, 6, 3, 1, 4, 7, 3], "idle": [-58, -57, -55, -56, -58, -60, -61, -60], "victory": [-24, -16, -10, -16, -26, -20, -12, -20],
             "defeat": [-58, -58, -62, -68, -76, -84, -88, -88], "celebrate": [-56, -62, -66, -50, -22, -8, -30, -48]},
    "fan": {"run": [4, 7, 3, 0, 5, 8, 2, -1], "idle": [0, 1.5, 2, 1, 0, -1.5, -2, -1], "victory": [2, 5, 1, -3, 0, 4, 2, -2],
            "defeat": [0, 0, -2, -4, -6, -7, -7, -7], "celebrate": [0, -3, -5, 0, 5, 7, 2, 0]},
    # a blossom branch leans forward, away from the face, whatever the arm does
    "branch": {"run": [24, 36, 72, 114, 134, 122, 86, 46], "idle": [46, 48, 50, 49, 46, 43, 42, 43], "victory": [176, 182, 186, 182, 174, 170, 168, 171],
               "defeat": [45, 36, 24, 12, 2, -6, -10, -12], "celebrate": [40, 80, 120, 142, 112, 104, 66, 48]},
    # held things hang from the hand: these angles cancel most of the arm's own swing and lag a frame behind it
    "held": {"run": [-22, -2, 30, 58, 66, 46, 20, -8], "idle": [2, 5, 6, 4, 0, -3, -4, -2], "victory": [96, 104, 110, 106, 98, 92, 88, 90],
             "defeat": [0, -8, -18, -28, -36, -40, -42, -42], "celebrate": [-8, 34, 74, 92, 70, 58, 20, 2]},
}
BACK_HAND = {  # the back arm swings half a cycle later
    "branch": {"run": [134, 122, 86, 46, 24, 36, 72, 114], "celebrate": [30, 85, 190, 215, 245, 165, 55, 35]},
    # standing, a parcel in the far hand swings out behind the hip: hanging straight it would be a green scrap under the hem
    "held": {"idle": [82, 85, 87, 85, 80, 76, 75, 77], "defeat": [30, 44, 50, 48, 44, 40, 38, 38], "run": [66, 46, 20, -8, -22, -2, 30, 58], "victory": [90, 82, 78, 84, 96, 104, 102, 96], "celebrate": [-12, 10, 34, 36, 40, 24, 14, -6]},
}


def track(values: list, one_shot: bool) -> list:
    if one_shot:
        return [[int(i / 7 * 1e5) / 1e5, v] for i, v in enumerate(values)]  # rounded down, so a held key is reached at its frame
    return [[i / 8, v] for i, v in enumerate(values)] + [[1, values[0]]]


def pet_tracks(item: str, clip: str, shift: dict) -> dict[str, dict]:
    """shift: clip -> px sideways, or eight of them, so the companion keeps off the heels and the cell stays balanced."""
    p, one = PETS[item], clip == "defeat"
    g = p["gait"]
    if clip == "run":
        hop, legs = [h for h, _ in GAITS[g]["run"]], [v for _, v in GAITS[g]["run"]]
    elif clip in ("victory", "celebrate"):
        hop = JOY[g]
        legs = ["stand" if h == 0 else "tuck" for h in hop]
    else:
        hop, legs = IDLE_HOP[g], ["stand"] * 8
    dx = shift.get(clip, 0)
    dx = dx if isinstance(dx, list) else [dx] * 8
    n = {"run": 1, "victory": 1, "celebrate": 1, "idle": 2, "defeat": 2}[clip]
    out = {"tet_pet": {"translate": track([[x, -h] for x, h in zip(dx, hop)], one)},
           "tet_pet_body": {"swap": track(["ab"[(i // n) % 2] for i in range(8)], one)}}
    if p["legs"]:
        out["tet_pet_legs"] = {"swap": track(legs, one)}
        if clip in ("idle", "defeat"):  # breathing: the body dips one pixel onto the planted legs
            out["tet_pet_body"]["translate"] = track([[0, d] for d in (0, 0, 1, 1, 1, 1, 0, 0)], one)
    return out


def make_anim(fit: Fitter, rise: float, tmp: Path, seated: bool = False, rig: Path | None = None) -> dict:
    """code_anims.py's five clips for the normal rig, untouched, plus the new bones' tracks."""
    rid = fit.rid
    src = NORMAL / rid / f"{rid}.rig.svg"
    p = tmp / f"{rid}.base.json"
    p.write_text(json.dumps(code_anims.anim(rid, src)), encoding="utf-8")
    args = ["--celebrate", str(p), "--out", str(p)] + (["--seated", "--rig", str(rig)] if seated else ["--rise", f"{rise:g}", "--rig", str(src)])
    if code_anims.main(args) != 0:
        raise ValueError(f"{rid}: code_anims.py --celebrate refused rise {rise}")
    data = json.loads(p.read_text(encoding="utf-8"))
    p.unlink()
    for clip in CLIPS:
        one, tracks = clip == "defeat", data["clips"][clip]["tracks"]
        for bone, kind in fit.tracks.items():
            if kind.startswith("pet"):
                continue
            hand_b = bone == "tet_hand" and fit.spec["slots"]["hand"].get("bone") == "fore_b"
            v = (BACK_HAND.get(kind, {}).get(clip) if hand_b else None) or MOVE[kind][clip]
            add = fit.spec.get("seat_turn", {}).get(bone, 0) if seated else 0
            turn = fit.spec["slots"]["hand"].get("turn", {}).get(clip, 0) if bone == "tet_hand" else 0
            turn = turn if isinstance(turn, list) else [turn] * 8  # `turn`: a held item leans off the face, degrees per clip or per frame
            tracks[bone] = {"rotate": track([x + add + t for x, t in zip(v, turn)], one)}
            if bone == "tet_hand" and (tuck := fit.spec["slots"]["hand"].get("tuck", {}).get(clip)):  # frames where it would lie on the face
                tracks[bone]["scale"] = track([[.02, .02] if i in tuck else [1, 1] for i in range(8)], one)
            if kind == "silk":  # the wave runs down the ribbon once a loop, at half the rate when it hangs
                n = [i if clip in ("run", "celebrate", "victory") else i // 2 for i in range(8)]
                tracks[bone]["swap"] = track([f"w{k}" for k in n], one)
            if clip == "defeat" and kind in ("hem_f", "hem_b", "under"):  # the kneeling body shortens the cloth, it never sinks
                tracks[bone]["scale"] = track([[1 + .015 * i, 1 - .026 * i] for i in range(8)], one)
        if seated and (legs := fit.spec["mount"].get("legs")):  # the feet tucked behind the lân, not dangling before its leg
            for s in "fb":
                tracks[f"thigh_{s}"], tracks[f"shin_{s}"] = ({"rotate": [[0, v], [1, v]]} for v in legs)
        if seated and clip == "defeat" and (k := fit.spec["mount"].get("slump")):  # so the head sinks beside the kiệu's post, not behind it
            for b in ("torso", "head"):
                tracks[b] = {"rotate": [[t, round(v * k, 3)] for t, v in tracks[b]["rotate"]]}
        if fit.pet:
            tracks |= pet_tracks(fit.pet, clip, fit.spec["slots"]["pet"].get("shift", {}))
    return data


def finish(fit: Fitter, style: str, keep: tuple | None = None, full: bool = False) -> ET.Element:
    """The rig as rendered: one style's shapes and colours, replaced shapes taken out. full keeps everything (the layers)."""
    svg = copy.deepcopy(fit.svg)
    for parent in list(svg.iter()):
        for c in list(parent):
            if not isinstance(c.tag, str) or full:
                continue
            if c.get("data-style") not in (None, style) or c.get("data-tet-hide"):
                parent.remove(c)
    col = fit.colours(style)
    used = sorted({c.get("class")[2:] for c in svg.iter() if isinstance(c.tag, str) and (c.get("class") or "").startswith("t-")})
    st = next(svg.iter(_q("style")))
    st.text = (st.text or "") + " " + " ".join(f".t-{t}{{fill:{col[t]}}}" for t in used)
    svg.set("data-tet-outfit", fit.spec["outfit"]["item"])
    svg.set("data-tet-style", style)
    svg.set("data-tet-items", " ".join(f"{k}={v['item']}" for k, v in fit.spec["slots"].items()))
    return svg


def eye_shapes(rid: str, eye: float, head: list[ET.Element]) -> list[ET.Element]:
    """The head's own eye: a small dark or bright shape on the eye line. None for a blindfold, a lens or a hidden eye."""
    lens = [box(e) for e in head if "c-glass" in (e.get("class") or "")]
    out = []
    for e in head:
        x0, y0, x1, y1 = box(e)
        if any(k in (e.get("class") or "") for k in ("c-ink", "c-eye", "c-gem")) and abs(y0 - eye) <= .5 and x1 - x0 <= 2.6 and y1 - y0 <= 2.6 \
                and not any(a <= x0 and b <= y0 and x1 <= c and y1 <= d for a, b, c, d in lens):
            out.append(e)
    return out


def mount(fit: Fitter) -> None:
    """hat_rig.py's mount. At three quarters of its size a rider's eye falls under half a pixel and flickers out, and a small
    ear with it, so both are drawn again large enough to show; the scaled originals stay under them."""
    m = fit.spec["mount"]
    scale, head = m.get("scale", hat_rig.MIN_RIDER), hat_rig.head_shapes(fit.svg)
    head = [e for e in head if not (e.get("class") or "").startswith("t-")]
    eyes = eye_shapes(fit.rid, fit.eye(), head)
    rows = hat_rig.ear_rows().get(fit.rid, []) if "head" not in fit.spec["slots"] else []
    ears = [head[n] for n in rows] if rows and isinstance(rows[0], int) else []
    order = {id(e): fit.z(e, "head") for e in eyes + ears}
    hat_rig._add_mount(fit.svg, hat_rig.MOUNT_DIR / f"{m['part']}.svg", m["seat"], scale)
    parent = {c: p for p in fit.svg.iter() for c in p}
    for kind, shapes in (("eye", eyes), ("ear", ears)):
        for e in shapes:
            x0, y0, x1, y1 = box(e)
            g = ET.SubElement(parent[e], _q("g"), {"data-part": "mount", "data-big": kind})
            z = _f(order[id(e)] + (.05 if kind == "eye" else .001))
            if kind == "eye":  # two pixels at any place in the grid, the longer side as in the original
                w, h = ((2.2, 1.5) if x1 - x0 > y1 - y0 else (1.5, 2.2))
                w, h = max(x1 - x0, w / scale), max(y1 - y0, h / scale)
                ET.SubElement(g, _q("rect"), {"class": e.get("class"), "x": _f((x0 + x1 - w) / 2), "y": _f((y0 + y1 - h) / 2), "width": _f(w), "height": _f(h), "data-z": z})
            else:
                k, cx = 1 / scale, (x0 + x1) / 2
                g.set("transform", f"translate({_f(cx)} {_f(y1)}) scale({_f(k)}) translate({_f(-cx)} {_f(-y1)})")
                ET.SubElement(g, e.tag, {a: v for a, v in e.attrib.items() if a != "data-z"} | {"data-z": z})


def make(rid: str, data: dict, src: Path | None = None) -> Fitter:
    fit = Fitter(rid, data["roles"][rid], src).fit()
    if m := data["roles"][rid].get("mount"):
        if m["part"] == "mt-kieu":
            fit.behind_rail()
        if m.get("drape"):
            fit.drape()
        mount(fit)
    return fit


def write(fit: Fitter, out: Path, style: str, rise: float, full: bool = False) -> tuple[Path, Path]:
    out.mkdir(parents=True, exist_ok=True)
    rig, anim = out / f"{fit.rid}.rig.svg", out / f"{fit.rid}.anim.json"
    svg = finish(fit, style, full=full)
    svg.insert(0, ET.Comment(f" Tết outfit (WI-20261225-01), {fit.spec['outfit']['item']}, {style}: a copy of the normal rig by "
                             "tools/art/tet_rig.py. Code-drawn, no image model. "))
    rig.write_text(ET.tostring(svg, encoding="unicode") + "\n", encoding="utf-8")
    anim.write_text(json.dumps(make_anim(fit, rise, out, bool(fit.spec.get("mount")), rig), separators=(",", ":")) + "\n", encoding="utf-8")
    return rig, anim


def load(data: Path = DATA) -> dict:
    return json.loads(data.read_text(encoding="utf-8"))

