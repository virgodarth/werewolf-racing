#!/usr/bin/env python3
"""Hair, face parts and twelve equipment slots on the two painted base bodies, all cut from Virgo's own pictures.

Usage: slots.py SHEETS FACE OUT.png | slots.py SHEETS FACE --self-test
SHEETS: the folder with V002-assembly.webp and V002-equipment.webp; FACE: the folder paint.py wrote its face-*.png to.
The items come from the large equipped figure of V002-equipment.webp, never enlarged. It stands like the base body, so one
place (its neck) puts all of them on a body. What another item covers there is filled from the cloth round it.
"""
import hashlib
import math
import os
import sys
from functools import lru_cache
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

HERE = Path(__file__).parent
sys.path[:0] = [str(HERE), str(HERE.parent / "sheet_cut"), str(HERE.parent / "sheet_cut/equip")]
import bodies as B  # noqa: E402
import parts as P  # noqa: E402
from items import ITEMS  # noqa: E402
from sheet import key_out  # noqa: E402

SHEETS, FACE = Path(sys.argv[1]), Path(sys.argv[2])
Z = P.K          # px of the result for one px of the assembly picture: the items keep their painted size
PAD = (80, 44)   # room round the body's canvas for a cape and a staff
NECK, BODY = (352, 416), .478      # the neck of the equipped figure; its size against the base bodies
EYE, HEAD = (331, 317), .50        # its nearer eye; the head is painted a little larger
WIDER = {"female": 1.0, "male": 1.12}  # his shoulders against hers
TWO = {"shoulders 2": "bone pauldrons", "arms 2": "bracers", "legs 2": "leggings"}  # the second choice of a slot, from his small pictures
ICONS = {  # box in the sheet, point in it, joint, offset, size x, y, mirrored; enlarged with crisp lines
    "pauldrons": ((1172, 220, 1271, 296), (1222, 236), "neck", (1, 9), 1.32, 1.22, False),
    "bracer_r": ((1409, 216, 1466, 282), (1437, 249), "elbow_r", (-9, 20), .74, .80, False), "bracer_l": ((1409, 216, 1466, 282), (1437, 249), "elbow_l", (12, 18), .70, .78, True),
    "legging_r": ((1636, 183, 1728, 346), (1684, 192), "hip", (-13, -23), 1.80, .95, False), "legging_l": ((1636, 183, 1728, 346), (1684, 192), "hip", (-6, -23), 1.80, .95, False),
    "wrap": ((1636, 183, 1728, 346), (1684, 192), "hip", (-6, -23), 1.80, .95, False)}
LEGGINGS = {"wrap": [(1636, 183), (1728, 183), (1728, 292), (1720, 290), (1707, 262), (1699, 268), (1691, 246), (1676, 264), (1668, 262), (1656, 268), (1645, 290), (1636, 290)],
            "legging_r": [(1648, 236), (1677, 236), (1676, 346), (1648, 346)], "legging_l": [(1686, 236), (1722, 236), (1720, 346), (1686, 346)]}  # each leg moves alone
ALL = ["back", "legs", "feet", "chest", "waist", "arms", "shoulders", "neck", "head", "belt", "main hand", "off-hand"]
OUTLINE = {  # in the equipment sheet
    "hood": [(156, 222), (176, 206), (200, 144), (240, 116), (300, 80), (360, 86), (412, 104), (452, 146), (494, 206), (496, 270), (504, 345), (507, 370), (497, 402), (462, 440), (440, 436), (428, 425), (300, 432), (262, 438), (236, 432), (166, 360), (170, 330), (197, 240), (194, 233), (172, 232)],
    "opening": [(300, 215), (312, 203), (322, 208), (350, 190), (390, 165), (430, 152), (446, 162), (466, 192), (480, 225), (484, 300), (484, 350), (466, 392), (440, 418), (426, 430), (300, 436), (240, 425), (231, 398), (240, 378), (256, 340), (275, 290), (291, 245), (293, 216)],
    "shoulders": [(198, 486), (206, 472), (218, 460), (236, 450), (256, 432), (282, 420), (304, 412), (320, 412), (334, 440), (346, 460), (398, 458), (410, 436), (420, 412), (436, 418), (452, 432), (463, 454), (473, 472), (481, 494), (474, 511), (440, 522), (418, 500), (398, 488), (352, 492), (330, 515), (300, 537), (262, 535), (255, 521), (205, 519), (186, 502), (200, 484)],
    "chest": [(216, 474), (232, 456), (262, 442), (318, 422), (400, 422), (440, 438), (460, 456), (470, 480), (470, 500), (432, 530), (428, 580), (430, 642), (268, 642), (270, 590), (268, 545), (228, 520), (222, 480)],
    "sleeve_r": [(212, 490), (262, 500), (278, 560), (272, 600), (250, 640), (207, 714), (186, 710), (176, 650), (166, 600), (158, 555), (185, 550), (196, 520)],
    "sleeve_l": [(430, 490), (468, 480), (480, 505), (517, 488), (520, 540), (547, 552), (544, 604), (530, 650), (495, 632), (470, 612), (440, 590), (424, 560)],
    "legs": [(262, 628), (430, 626), (450, 650), (486, 790), (490, 830), (472, 850), (488, 872), (482, 892), (450, 905), (400, 918), (370, 917), (340, 927), (290, 927), (240, 908), (198, 897), (186, 870), (192, 820), (184, 790), (212, 700), (232, 640)],
    "boot_r": [(222, 898), (292, 914), (296, 998), (222, 998)], "boot_l": [(368, 908), (426, 902), (474, 950), (466, 964), (368, 954)],
    "back": [(262, 438), (232, 456), (214, 490), (196, 535), (150, 630), (62, 790), (58, 850), (85, 875), (118, 908), (120, 815), (145, 832), (200, 828), (250, 806), (330, 826), (410, 806), (480, 794), (515, 792), (520, 872), (550, 808), (546, 790), (530, 742), (512, 700), (492, 640), (478, 560), (470, 490), (456, 456), (430, 438)],
    "belt_band": [(266, 590), (300, 584), (426, 576), (432, 632), (400, 652), (345, 645), (264, 634)], "pouch": [(222, 706), (230, 640), (250, 630), (302, 650), (298, 690), (286, 738), (238, 732)],
    "strap_a": [(296, 668), (345, 650), (426, 612), (436, 625), (346, 678), (318, 684)], "strap_b": [(340, 622), (420, 648), (425, 664), (395, 657), (340, 642)], "strap_c": [(286, 655), (306, 622), (318, 628), (300, 664)],
    "crystal": [(306, 606), (338, 606), (338, 636), (320, 660), (312, 716), (320, 740), (299, 792), (287, 745), (300, 714), (308, 655)],
    "rune": [(324, 662), (338, 660), (350, 715), (333, 740), (317, 715)], "bone": [(408, 648), (434, 644), (442, 720), (434, 730), (418, 728)],
    "neck": [(346, 498), (354, 494), (374, 520), (392, 496), (400, 498), (388, 526), (406, 545), (382, 572), (357, 547), (370, 526)],
    "staff": [(14, 205), (135, 200), (150, 275), (168, 276), (174, 300), (166, 338), (150, 360), (142, 376), (140, 420), (147, 450), (152, 500), (156, 550), (164, 640), (180, 715), (180, 760), (197, 850), (208, 915), (223, 945), (213, 988), (190, 988), (181, 950), (185, 920), (163, 850), (163, 780), (138, 700), (132, 640), (124, 560), (117, 500), (107, 560), (104, 614), (36, 592), (36, 540), (58, 470), (50, 455), (40, 400), (14, 360)],
    "beads": [(148, 318), (164, 318), (163, 372), (170, 400), (167, 446), (149, 442)], "shaft": [(127, 546), (153, 546), (164, 632), (139, 632)],
    "orb": [(56, 262), (84, 224), (112, 236), (140, 246), (157, 290), (148, 328), (112, 350), (70, 345), (54, 310)],
    "braid_r": [(240, 425), (300, 418), (322, 440), (326, 480), (326, 520), (338, 566), (322, 582), (300, 540), (304, 505), (276, 470), (252, 450)], "braid_l": [(408, 412), (440, 404), (443, 430), (446, 452), (451, 472), (453, 505), (456, 550), (434, 562), (420, 530), (412, 450)],
    "lantern": [(422, 574), (432, 574), (458, 636), (478, 640), (499, 655), (497, 668), (513, 714), (515, 722), (500, 745), (490, 766), (476, 758), (448, 743), (445, 735), (436, 690), (430, 672), (440, 655), (446, 640)],
    "astrolabe": [(561 + 73 * math.cos(q) * .245 + 53 * math.sin(q) * .97, 428 - 73 * math.cos(q) * .97 + 53 * math.sin(q) * .245) for q in [k * math.pi / 40 for k in range(80)]],
    "ring": [(574, 366), (572, 346), (588, 328), (606, 328), (620, 344), (616, 362), (600, 374)],
    "fist_r": [(118, 580), (128, 558), (160, 556), (178, 562), (194, 602), (182, 620), (150, 626), (128, 622)],
    "hand_l": [(506, 540), (512, 502), (530, 496), (548, 478), (552, 470), (568, 480), (574, 462), (592, 456), (608, 452), (604, 490), (580, 518), (548, 533), (548, 552), (530, 568), (504, 562)],
}
LABEL = {"neck": "neck_item", "head": "head_hooded", "hand_l": "hand_l_dressed"}  # items that share a name with a limb
BELT = ["belt_band", "pouch", "strap_a", "strap_b", "strap_c", "crystal", "rune", "bone"]
FEATURES = {  # centre from the neck joint, width, for the near and the far side of the face
    "eye": (((-5, -50), 41), ((47, -50), 25)), "brow": (((-3, -75), 32), ((50, -75), 22)), "mouth": (((26, -20), 17),), "sigil": (((27, -86), 32),)}


@lru_cache
def sheet(glow=False):
    im = Image.open(SHEETS / "V002-equipment.webp").convert("RGB")
    return key_out(np.asarray(im).astype(np.float32), True)[0] if glow else P.key(im, skin=False)


@lru_cache
def solid():
    """Painted things, without the haze of light on the background."""
    a = np.asarray(Image.open(SHEETS / "V002-equipment.webp").convert("RGB")).astype(float)
    return spread((np.minimum(a[..., 0], a[..., 2]) - a[..., 1] < 26) | (a.max(-1) < 80), 1)


@lru_cache
def wholes():
    return P.wholes(SHEETS)


def kept(make):
    """Cut once, then read from FACE/cut-*.npz until a tool or a picture changes."""
    tools = [HERE / "parts.py", HERE / "bodies.py", SHEETS / "V002-assembly.webp", SHEETS / "V002-equipment.webp"]
    name = hashlib.sha256(b"".join(f.read_bytes() for f in tools)).hexdigest()[:12]
    file = FACE / f"cut-{make.__name__}-{name}.npz"

    def read():
        if not file.exists():
            got = make()
            part = file.with_suffix(f".{os.getpid()}.npz")
            np.savez(part, **{"|".join(k): np.asarray(v) for k, v in got.items()})
            part.replace(file)
        with np.load(file) as z:
            return {tuple(k.split("|")): Image.fromarray(z[k]) for k in z.files}
    return lru_cache(read)


@kept
def painted():
    B.design("painted")
    w = wholes()
    got = P.partition(w["female"], "female") | P.partition(w["male"], "male") | {("female", "hair"): w["hair"]}
    B.design(DESIGN)
    return got


DESIGN = "distinct"


@kept
def formed():
    B.design("distinct")
    got = B.reshape(wholes())
    B.design(DESIGN)
    return got


def bodies():
    B.design(DESIGN)
    return painted() if DESIGN == "painted" else formed()


def choose(kind):
    """`painted`: his two bodies as they are; `distinct`: the woman and the man made clearly different."""
    global DESIGN
    DESIGN = kind
    B.design(kind)


def area(*names, soft=0.0):
    m = Image.new("L", (2000, 1125))
    for n in names:
        ImageDraw.Draw(m).polygon(OUTLINE[n] if isinstance(n, str) else [tuple(q) for q in n], fill=255)
    return np.asarray(m.filter(ImageFilter.GaussianBlur(soft)) if soft else m) / 255


def spread(mask, px):
    return np.asarray(Image.fromarray((mask > 0).astype(np.uint8) * 255).filter(ImageFilter.MaxFilter(2 * px + 1))) > 0


@lru_cache
def light():
    """Hair and skin: light and not blue, unlike cloth and its stars."""
    a = sheet()
    return (a[..., 0] > 112) & (a[..., 2] - a[..., 0] < 22) & (a[..., 3] > 200)


def filled(where, gone, solid=False):
    """The cloth of `where`; its places under `gone` are painted on from the cloth round them, with the cloth's own grain."""
    a = sheet().copy()
    ys, xs = np.nonzero(where > 0)
    box = max(ys.min() - 4, 0), ys.max() + 5, max(xs.min() - 4, 0), xs.max() + 5
    cut_ = (slice(*box[:2]), slice(*box[2:]))
    c, w, g = a[cut_], where[cut_], (gone & (where > 0))[cut_]
    good = (w > 0) & ~g & (c[..., 3] > 250) & (c[..., :3].max(-1) > 34) & (c[..., :3].max(-1) < 118)  # neither ink lines nor lights run on
    colour, known = np.where(good[..., None], c[..., :3], 0), good.astype(float)
    for r in (4, 8, 16, 32, 64, 128):
        soft = P.soft(np.dstack([colour * known[..., None], known]), r)
        take = (known < .5) & (soft[..., 3] > .10)
        colour[take] = (soft[..., :3] / np.maximum(soft[..., 3:], .01))[take]
        known[take] = 1
    if (known < .5).any():
        colour[known < .5] = colour[known >= .5].mean(0)
    smooth_ = P.soft(colour, 3)
    rng = np.random.default_rng(2)
    grain = P.soft(rng.normal(size=g.shape), 2)
    folds = P.soft(np.repeat(rng.normal(size=(1, g.shape[1])), g.shape[0], 0), 3)
    smooth_ = smooth_ * (1 + .02 * grain / grain.std() + .03 * folds / folds.std())[..., None]
    c = c.copy()
    c[g, :3] = smooth_[g]
    c[g, 3] = np.where(solid | (P.soft((c[..., 3] > 128).astype(float), 6)[g] > .25), 255, c[g, 3])  # but not out into the open
    out = np.zeros_like(a)
    out[cut_] = c
    out[..., 3] *= where
    return out


@lru_cache
def item(name):
    """One layer, on the canvas of the sheet."""
    shape = lambda n: area(ITEMS[n]["shape"]) > 0
    hair = (area("braid_r", "braid_l") > 0) | spread(light(), 4) & (area("opening", "braid_r", "braid_l", [(228, 280), (300, 230), (300, 300), (240, 302)], [(440, 180), (520, 260), (518, 285), (470, 460), (440, 440)]) > 0)
    belt, staff, lantern = area(*BELT) > 0, spread(shape("aura_staff"), 3), spread(area("lantern"), 2)
    if name == "hood_back":
        a = filled(area("hood", soft=.7), area("opening") > 0)
        a[area("opening") > 0, :3] = (24, 22, 32)
    elif name == "hood":
        a = filled(area("hood", soft=.7) * (1 - area("opening", soft=.7)), hair)
    elif name == "head":  # her face and hair as painted under the hood
        a = sheet().copy()
        a[..., 3] *= area("opening", "braid_r", "braid_l", soft=.7) * ((area("braid_r", "braid_l") == 0) | (area("opening") > 0) | spread(light() & (area("braid_r", "braid_l") > 0), 3))
    elif name == "shoulders":
        clasp = area([(338, 456), (402, 456), (402, 492), (338, 492)]) > 0
        a = filled(area("shoulders", soft=.7), hair | (spread(light(), 5) & ~clasp), True)
        a[..., 3] = area("shoulders", soft=.7) * 255  # one whole piece of cloth
        a = lines(a, [[(256, 533), (300, 535), (332, 514), (349, 492)], [(398, 489), (418, 501), (440, 521), (470, 511)]], hair)
    elif name == "chest":
        a = filled(area("chest", soft=.7), (area("shoulders", *BELT, "neck", "sleeve_r", "sleeve_l") > 0) | hair | (spread(light(), 5) & (area("neck") == 0)))
    elif name in ("sleeve_r", "sleeve_l"):
        a = filled(area(name, soft=.7), (area("shoulders") > 0) | hair | staff | (spread(light(), 2) & (area("fist_r", "hand_l") > 0)))
    elif name == "legs":
        a = filled(area("legs", soft=.7), belt | staff | lantern)
    elif name == "back":
        rest = area("legs", "chest", "sleeve_r", "sleeve_l", "shoulders", "hood", *BELT) > 0
        a = filled(area("back", soft=.7), spread(rest, 7) | staff | lantern)
    elif name in ("boot_r", "boot_l"):
        a = sheet().copy()
        a[..., 3] *= area(name, soft=.7) * (area("legs") == 0)
    elif name == "waist":
        a = sheet().copy()
        a[..., 3] *= area(*BELT, soft=.7)
    elif name == "neck":
        a = sheet().copy()
        a[..., 3] *= area("neck", soft=.7) * spread((a[..., :3].max(-1) > 112) & (area("neck") > 0), 2)
    elif name == "aura_staff":  # the light by its own key, everything else with its full ink line, the grip without her fingers
        a, glow = sheet().copy(), sheet(True)
        a[..., 3] *= solid()
        orb = area("orb", soft=1.5)[..., None]
        a = a * (1 - orb) + glow * orb
        a[..., 3] *= area("staff", "beads", soft=.7)
        string = Image.new("L", (2000, 1125))
        ImageDraw.Draw(string).line([(161, 322), (157, 340), (156, 372)], fill=255, width=3)  # the charm hangs on its string again
        k = (np.asarray(string.filter(ImageFilter.GaussianBlur(.6))) / 255 * (a[..., 3] < 128))[..., None]
        a = a * (1 - k) + np.array([58, 48, 74, 255]) * k
        grip = np.roll(a, (-80, -12), (0, 1))  # the wrapping goes on where her fingers were
        grip[..., 3] = 255
        on_ = area("shaft")[..., None]
        a = a * (1 - on_) + grip * on_
        a[(area("fist_r") > 0) & (area("shaft") == 0) & (area("staff") > 0), 3] = 0
    elif name == "astrolabe_large":
        a, glow = sheet().copy(), sheet(True)
        a[..., 3] *= solid()
        disc = area("astrolabe", soft=.7)
        a = np.where(disc[..., None] > .5, glow, a)
        inner = area([(561 + (x - 561) * .9, 428 + (y - 428) * .9) for x, y in OUTLINE["astrolabe"]]) > 0
        a[inner, 3] = np.maximum(a[inner, 3], 150)
        a[(disc > .5) & ~inner & ~solid(), 3] = 0
        a[..., 3] *= np.maximum(disc, area("ring", soft=.7) * ((a[..., 0] >= a[..., 2] - 12) | (a[..., :3].max(-1) < 70)))
    elif name in ("fist_r", "hand_l"):
        a = sheet().copy()
        skin = (a[..., 0] > 105) & (a[..., 0] - a[..., 2] > 18) & (area(name) > 0)
        a[..., 3] *= area(name, soft=.7) * P.biggest(spread(skin, 2))
    elif name == "hair":  # the open hair of the base figure
        return bodies()["female", "hair"]
    else:  # an item with a light in it
        a = sheet(True).copy()
        a[..., 3] *= area(name.split("_")[0] if name.endswith("_large") else ITEMS[name]["shape"], soft=.7)
    if name in ("hood", "shoulders", "chest", "sleeve_r", "sleeve_l", "legs", "back"):
        a = P.inked(a)
    return P.rgba_image(a)


def lines(a, paths, where):
    """His hem goes on where another item covered it: an ink line with the light seam above it."""
    m, seam = Image.new("L", (2000, 1125)), Image.new("L", (2000, 1125))
    for path in paths:
        ImageDraw.Draw(m).line(path, fill=255, width=4, joint="curve")
        ImageDraw.Draw(seam).line([(x, y - 9) for x, y in path], fill=150, width=2, joint="curve")
    a = a.copy()
    for im, colour in ((seam, (104, 98, 104)), (m, (20, 16, 24))):
        k = (np.asarray(im.filter(ImageFilter.GaussianBlur(.8))) / 255 * spread(where, 3) * (a[..., 3] > 0))[..., None]
        a[..., :3] = a[..., :3] * (1 - k) + np.array(colour) * k
    return a


@lru_cache
def axe():
    """The war axe of his War Chief: (picture, its grip)."""
    it = ITEMS["war_axe"]
    a = key_out(np.asarray(Image.open(SHEETS / it["from"]).convert("RGB")).astype(np.float32), True)[0]
    m = Image.new("L", a.shape[1::-1])
    ImageDraw.Draw(m).polygon([tuple(q) for q in it["shape"]], fill=255)
    a[..., 3] *= np.asarray(m.filter(ImageFilter.GaussianBlur(.7))) / 255
    xs, ys = zip(*it["shape"])
    x0, y0 = int(min(xs)) - 4, int(min(ys)) - 4
    return P.rgba_image(a[y0:int(max(ys)) + 4, x0:int(max(xs)) + 4]), (it["grip"][0] - x0, it["grip"][1] - y0), math.degrees(math.atan2(it["up"][0] - it["grip"][0], it["grip"][1] - it["up"][1]))


@lru_cache
def icon(name):
    """A small picture enlarged to its place on the body: sharp lines, but no more detail than he painted there."""
    box, point, bone, move, sx, sy, flip = ICONS[name]
    a = P.key(Image.open(SHEETS / "V002-equipment.webp").convert("RGB").crop(box), skin=False)
    if name.startswith("bracer"):  # a corner of the other one
        a[~P.spread(P.biggest(a[..., 3] > 150), 1), 3] = 0
    if name in LEGGINGS:
        a[..., 3] *= area(LEGGINGS[name], soft=.6)[box[1]:box[3], box[0]:box[2]]
    return P.rgba_image(P.inked(np.asarray(P.big(P.rgba_image(a), sx * Z, sy * Z, passes=5)).astype(float), 1.6)), ((point[0] - box[0]) * sx * Z, (point[1] - box[1]) * sy * Z)


def rim(im, px=1.6, colour=(206, 214, 232), strength=.85):
    """A thin light edge round a small figure, so that dark cloth does not melt into a dark road."""
    a = np.asarray(im).astype(float)
    pad = np.pad(a[..., 3], 4)
    wide = np.asarray(Image.fromarray(pad.astype(np.uint8)).filter(ImageFilter.MaxFilter(2 * round(px) + 1)).filter(ImageFilter.GaussianBlur(.6)))
    under = np.zeros((*pad.shape, 4))
    under[..., :3], under[..., 3] = colour, wide * strength
    out = P.rgba_image(under)
    out.alpha_composite(im, (4, 4))
    return out


def joint(body, name):
    j = P.JOINTS[body]
    x, y = [(a + b) / 2 for a, b in zip(j["hip_r"], j["hip_l"])] if name == "hip" else j[name]
    return x - P.AT[body][0] + PAD[0], y - P.AT[body][1] + PAD[1]


def lay(out, piece, point, at, sx, sy=None, flip=False, turn=0.0):
    """`piece` with its `point` at `at`, sx and sy times its size, turned clockwise round that point."""
    sy = sy or sx
    im = piece.transpose(Image.Transpose.FLIP_LEFT_RIGHT) if flip else piece
    px = piece.width - point[0] if flip else point[0]
    co, si = math.cos(math.radians(turn)), math.sin(math.radians(turn))
    layer = im.convert("RGBa").transform(out.size, Image.Transform.AFFINE, (co / (sx * Z), si / (sx * Z), px - (co * at[0] + si * at[1]) / sx, -si / (sy * Z), co / (sy * Z), point[1] - (co * at[1] - si * at[0]) / sy), Image.Resampling.BICUBIC)
    layer = np.asarray(layer).copy()
    layer[..., :3] = np.minimum(layer[..., :3], layer[..., 3:])
    out.alpha_composite(Image.fromarray(layer, "RGBa").convert("RGBA"))


MOOD = {  # how a brow lies: lifted px, turned degrees towards the middle; how far an eye is open
    "brow-raised": ("brow-neutral", -4, -4), "brow-sad": ("brow-neutral", -1, -15), "brow-angry": ("brow", 1, 3)}


def figure(body, wear=(), hair=False, eyes=None, brows=None, mouth=None, sigil=None, record=None, rest=False):
    """The dressed figure. `record`: a list that gets every layer alone, with its name, for the Blender project.
    `rest`: a bare arm that holds the staff stays hanging, as the skeleton is built."""
    c, wear = bodies(), set(wear)
    wider = WIDER[body] + (.06 if DESIGN == "distinct" and body == "male" else 0)
    out = Image.new("RGBA", ((P.SIZE[0] + 2 * PAD[0]) * Z, (P.SIZE[1] + 2 * PAD[1]) * Z))
    nx, ny = joint(body, "neck")
    near = (nx - 5, ny - 50)  # the nearer eye

    def add(name, *how, **more):
        if record is not None:
            alone = Image.new("RGBA", out.size)
            lay(alone, *how, **more)
            record.append((name, alone))
        lay(out, *how, **more)

    bend = 42 if "main hand" in wear and "arms" not in wear and not rest else 0  # the elbow bends outwards to hold a staff upright

    def limbs(names):
        for n in names:
            piece, part = c[body, n[:5] if n.startswith("arm") or n.startswith("leg") else n], n[6:]
            if part in ("up", "stump"):  # without the forearm; without the hand
                piece = P.trimmed(piece, body, ("elbow" if part == "up" else "wrist") + n[3:5], "before")
            elif part in ("fore", "stumpfore"):  # what may lie in front of the clothes
                piece = P.trimmed(piece if part == "fore" else P.trimmed(piece, body, "wrist_r", "before"), body, "elbow_r", "after", 9)
            elif part == "bare":  # without the foot
                piece = P.trimmed(piece, body, "ankle" + n[3:5], "before")
            if n.startswith("arm_r") and bend and part == "stump":
                x, y = joint(body, "elbow_r")
                at = ((x - PAD[0]) * Z, (y - PAD[1]) * Z)
                add(n, P.trimmed(piece, body, "elbow_r", "before", 6), (0, 0), PAD, 1 / Z)
                add(n, P.trimmed(piece, body, "elbow_r", "after", 6), at, (x, y), 1 / Z, turn=bend)
            else:
                add(n, piece, (0, 0), PAD, 1 / Z)

    def on(name, move=(0, 0), k=1.0):
        w = wider if name in ("chest", "shoulders", "sleeve_r", "sleeve_l", "neck", "waist", "legs", "back") else 1
        add(LABEL.get(name, name), item(name), NECK, (nx + move[0], ny + move[1]), BODY * w * k, BODY * k)

    def small(name):
        pic, point = icon(name)
        _, _, bone, (dx, dy), _, _, flip = ICONS[name]
        if name.startswith("bracer"):
            s = name[-2:]
            (ex, ey), (wx, wy) = joint(body, "elbow" + s), joint(body, "wrist" + s)
            if s == "_r" and bend:
                co, si = math.cos(math.radians(bend)), math.sin(math.radians(bend))
                wx, wy = ex + co * (wx - ex) - si * (wy - ey), ey + si * (wx - ex) + co * (wy - ey)
            way = math.degrees(math.atan2(ex - wx, wy - ey))
            add(name, pic, point, (ex + .56 * (wx - ex), ey + .56 * (wy - ey)), (1.02 if body == "male" else .80) / Z, (.94 if body == "male" else .86) / Z, flip=flip, turn=way + (22 if flip else -22))
            return
        x, y = joint(body, bone)
        add(name, pic, point, (x + dx, y + dy), 1 / Z, flip=flip)

    def on_head(name, eye=EYE):
        add(LABEL.get(name, name), item(name), eye, near, HEAD)

    def feature(kind, file, painted=0):
        name, lift, turn, tall = file, 0, 0, 1.0
        if file in MOOD:
            file, lift, turn = MOOD[file]
        if file in ("eye-half", "eye-wide"):
            file, tall, lift = "eye-neutral", .62 if name == "eye-half" else 1.14, 3 if name == "eye-half" else -1
        if file == "mouth-open":
            file, tall = "mouth-smile", 1.7
        for i, ((dx, dy), wide) in enumerate(FEATURES[kind]):
            im = Image.open(FACE / f"face-{file}.png").convert("RGBA")
            k = .72 if name == "mouth-open" else 1.0
            add(f"{name}_{i}", im, (im.width / 2, im.height / 2), (nx + dx, ny + dy + lift), wide * k / im.width, FEATURES[kind][0][1] * tall * k / im.width, flip=(i == 1) != bool(painted), turn=turn * (1 if i == 0 else -1))
    hood = "head" in wear
    # with the sleeves come her raised arms; without them an item hangs in the hand of the bare arm
    reach = {s: (0, 0) for s in "rl"}
    for s, name in (("r", "fist_r"), ("l", "hand_l")):
        px, py = {"r": (157, 590), "l": (570, 500)}[s]
        x, y = joint(body, f"wrist_{s}")
        reach[s] = ((px - NECK[0]) * BODY * (wider - 1), 0) if "arms" in wear else (x + (-4 if s == "r" else 6) - nx - (px - NECK[0]) * BODY, y + 11 - ny - (py - NECK[1]) * BODY)
    held = {"r": "main hand" in wear, "l": "off-hand" in wear}
    if "back" in wear:
        on("back")
    if hood:
        on_head("hood_back")
    sleeved, covered = "arms" in wear, bool(wear & {"chest", "shoulders"})
    arm = {s: (None if covered else f"arm_{s}_up") if sleeved else f"arm_{s}_stump" if held[s] else f"arm_{s}" for s in "rl"}
    leg = {s: None if {"legs", "feet"} <= wear or "legs 2" in wear else f"leg_{s}_bare" if "feet" in wear else f"leg_{s}" for s in "rl"}
    limbs([n for n in (leg["l"], arm["l"], leg["r"], arm["r"], "torso") if n])
    if "legs 2" in wear:
        small("legging_r"), small("legging_l"), small("wrap")
    for s in ("feet", "legs", "chest"):
        if s == "feet" and s in wear:  # each boot on its own ankle, in the size of the foot
            for side, point, (dx, dy) in (("l", (400, 906), (-6, -6)), ("r", (258, 906), (-3, -13))):
                x, y = joint(body, f"ankle_{side}")
                k = 1.14 if body == "male" else 1.0
                add(f"boot_{side}", item(f"boot_{side}"), point, (x + dx * k, y + dy * k), BODY * k)
        elif s in wear:
            on(s)
    if "arms" in wear:
        on("sleeve_l"), on("sleeve_r")
    if "arms 2" in wear:
        small("bracer_r"), small("bracer_l")
    if "waist" in wear:
        on("waist")
    if "belt" in wear:
        on("lantern_large", (((465 - NECK[0]) * BODY * (wider - 1)), 0))
    if "shoulders" in wear:
        on("shoulders")
    if "shoulders 2" in wear:
        small("pauldrons")
    if "neck" in wear:
        on("neck", (0, 0) if "chest" in wear or "shoulders" in wear else (0, -14))
    if held["l"]:
        on("astrolabe_large", reach["l"])
    if held["l"]:
        on("hand_l", reach["l"])
    if "arms" in wear and (not held["l"] or record is not None):  # nothing in it: her own open hand, turned up
        x, y = joint(body, "wrist_l")
        at = (nx + (522 - NECK[0]) * BODY * wider, ny + (538 - NECK[1]) * BODY)
        add("hand_open", P.trimmed(c["female", "arm_l"], "female", "wrist_l", "after") if body == "female" else P.trimmed(c[body, "arm_l"], body, "wrist_l", "after"), ((x - PAD[0]) * Z, (y - PAD[1]) * Z), at, .94 / Z, turn=-104)
    if held["r"] and "arms" not in wear:
        ex, ey = joint(body, "elbow_r")
        wx, wy = (p - q for p, q in zip(joint(body, "wrist_r"), (ex, ey)))
        co, si = math.cos(math.radians(bend)), math.sin(math.radians(bend))
        wx, wy = ex + co * wx - si * wy, ey + si * wx + co * wy
        way = math.degrees(math.atan2(ex - wx, wy - ey))  # of the forearm: 0 down, 90 to the left
        k = BODY * (1.12 if body == "male" else 1.0)
        gx, gy = wx - math.sin(math.radians(way)) * 36 * k, wy + math.cos(math.radians(way)) * 36 * k
        add("aura_staff", item("aura_staff"), (150, 640), (gx, gy), BODY)
        if record is not None:
            pic, point, lean = axe()
            add("axe_bare", pic, point, (gx, gy), 410 / 640, turn=-lean)
        add("fist_r", item("fist_r"), (189, 598), (wx, wy), k, turn=way - 80)  # the wrist of the painted fist on the end of the arm
        if record is not None:  # the hand turned over, for an arm that swings to the other side
            add("fist_over", item("fist_r"), (189, 598), (wx, wy), k, flip=True, turn=way + 80)
    elif held["r"]:
        on("aura_staff", reach["r"])
        if record is not None:
            pic, point, lean = axe()
            add("axe_sleeve", pic, point, (nx + (153 - NECK[0]) * BODY * wider, ny + (590 - NECK[1]) * BODY), 410 / 640, turn=-lean)
    if "arms" in wear:
        on("fist_r", reach["r"])
    limbs(["head"])
    if (eyes or brows or mouth) and not hair:  # the drawn guide face goes under plain skin first
        d = Image.new("L", out.size)
        pen = ImageDraw.Draw(d)
        for kind, there, h in (("eye", eyes, 14), ("brow", brows, 8), ("mouth", mouth, 4)):
            for (dx, dy), wide in FEATURES[kind] if there else ():
                pen.ellipse([(nx + dx - wide * .56) * Z, (ny + dy - h) * Z, (nx + dx + wide * .56) * Z, (ny + dy + h) * Z], fill=255)
        skin = Image.new("RGBA", out.size, (250, 217, 190, 255))
        skin.putalpha(Image.fromarray((np.asarray(d.filter(ImageFilter.GaussianBlur(2 * Z))).astype(float) * (np.asarray(out)[..., 3] > 250)).astype(np.uint8)))
        out.alpha_composite(skin)
        if record is not None:
            record.append(("skin", skin))
    if hair:  # her own painted face comes with the hair
        if hood:
            on_head("head")
        else:
            (sx, ox, sy, oy), (x, y) = P.LARGE, P.JOINTS["female"]["neck"]
            add("hair", item("hair"), (ox + sx * x, oy + sy * y), (nx, ny), 1 / sx, 1 / sy)
    else:
        for kind, file in (("sigil", sigil and f"sigil-{sigil}"), ("eye", eyes and f"eye-{eyes}"), ("brow", brows), ("mouth", mouth and f"mouth-{mouth}")):
            if file:
                feature(kind, file, file == "eye-cast")
    if hood:
        on_head("hood")
    if rest and record is not None:
        limbs(["arm_r_fore", "arm_r_stumpfore"])
    return out


if __name__ == "__main__":
    if sys.argv[3] == "--self-test":
        bare = {b: np.asarray(figure(b)).astype(int) for b in P.AT}
        for b in P.AT:
            for s in ALL + list(TWO):
                assert (np.abs(np.asarray(figure(b, [s])).astype(int) - bare[b]).max(-1) > 40).sum() > 250, f"{b}: nothing to see in the slot {s}"
        assert BODY * Z <= 1 and HEAD * Z <= 1, "an item is enlarged, so it would blur"
        print(f"self-test OK: {len(ALL)} slots and {len(TWO)} second choices on both bodies, no large item enlarged")
    else:
        f = [figure("female", ALL, hair=True), figure("female", hair=True), figure("male", ["shoulders 2", "arms 2", "legs 2", "feet", "waist", "back"]), figure("male", [s for s in ALL if s != "head"]), figure("male", ALL)]
        o = Image.new("RGBA", (f[0].width * len(f), f[0].height), (250, 246, 238, 255))
        for i, im in enumerate(f):
            o.alpha_composite(im, (i * im.width, 0))
        o.convert("RGB").save(sys.argv[3])
