#!/usr/bin/env python3
"""The three characters as separate parts for project.py. Usage: cast.py FOLDER OUT   (FOLDER as for looks.py)

All coordinates are pixels of the painted base bodies. Each part says where it lies between back and front, how it moves, when it is
shown and, for an arm, in which pose it was painted: project.py bends it from that pose into the stance of the character.
"""
import json
import sys
from concurrent.futures import ProcessPoolExecutor
from functools import lru_cache
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

import looks as L
from looks import AT, SIZE, Look, front, keep, mask, whole

OUT, DENSE = Path(sys.argv[2]), .75  # texture pixels for a body pixel
# shoulder, elbow, wrist, fingertips. The skeleton rests in bare_r and bare_l for everybody; the others are poses
POSES = {"bare_r": [(650, 988), (533, 1264), (433, 1486), (380, 1655)], "bare_l": [(1052, 988), (1136, 1275), (1267, 1463), (1345, 1575)],
         "raised": [(650, 988), (517, 1220), (323, 1225), (184, 1200)], "sword": [(650, 988), (516, 1262), (437, 1560), (452, 1690)], "low_r": [(650, 988), (593, 1275), (458, 1423), (393, 1571)],
         "low_l": [(1052, 988), (1123, 1275), (1258, 1423), (1323, 1571)], "seer_r": [(650, 988), (575, 1270), (339, 1245), (172, 1186)], "raised_l": [(1052, 988), (1199, 1220), (1393, 1225), (1532, 1200)], "seer_l": [(1052, 988), (1119, 1264), (1253, 1440), (1331, 1538)]}
LEGS = {"hip_r": (722, 1590), "knee_r": (668, 1902), "ankle_r": (605, 2195), "toe_r": (600, 2370), "heel_r": (622, 2300), "hip_l": (992, 1590), "knee_l": (991, 1890), "ankle_l": (995, 2144), "toe_l": (1115, 2285), "heel_l": (958, 2262)}
# Every item has joint points of its own, on the painting as it is held (pixels of the painted bodies). Hands take hold at the grips.
HANDLES = {"weapon": {"butt": (312, 2256), "shoe": (302, 2140), "low": (265, 1720), "grip": (221, 1200), "high": (190, 850), "neck": (162, 530), "tip": (119, 44)},
           "blade": {"pommel": (558, 1470), "handle": (522, 1532), "grip": (489, 1592), "guard": (435, 1720), "middle": (254, 2039), "tip": (48, 2441)},
           "shield": {"grip": (1290, 1470), "strap": (1190, 1330), "boss": (1298, 1498), "top": (1300, 1134), "low": (1304, 1864)}, "held": {"ring": (1318, 1592), "middle": (1312, 1804)}}
STANCE = {"seer": ("seer_r", "seer_l"), "ranger": ("raised", "low_l"), "fighter": ("sword", "low_l")}
WHOLE = [(0, 0), (1664, 0), (1664, 2496), (0, 2496)]
HAND = [(722, 834), (740, 826), (756, 821), (769, 821), (790, 843), (805, 868), (809, 885), (800, 905), (790, 912), (770, 916), (745, 912), (735, 895), (744, 880), (722, 850)]  # of the ranger's left arm, below the bracer
PAD_R = [(397, 590), (404, 569), (420, 566), (450, 559), (478, 539), (488, 531), (470, 531), (461, 505), (464, 491), (481, 487), (487, 467), (505, 462), (523, 471), (528, 491), (540, 502), (557, 494), (571, 461), (590, 455), (612, 465), (641, 500), (661, 540), (673, 580), (678, 616), (651, 641), (627, 661), (602, 667), (623, 690), (611, 716), (592, 736), (577, 760), (574, 775), (569, 809), (560, 813), (545, 804), (535, 795), (525, 788), (505, 778), (480, 775), (463, 799), (455, 777), (445, 763), (435, 766), (425, 777), (417, 766), (416, 753), (398, 745), (409, 725), (408, 710), (423, 700), (414, 690), (417, 675), (434, 664), (443, 645), (433, 629), (420, 631), (411, 622), (409, 605)]
PAD_L = [(892, 480), (905, 467), (923, 477), (937, 494), (960, 504), (991, 524), (1011, 554), (1031, 594), (1046, 614), (1059, 632), (1056, 646), (1036, 655), (1041, 672), (1049, 690), (1043, 702), (1050, 720), (1000, 740), (984, 733), (961, 720), (949, 690), (946, 656), (936, 641), (919, 610), (919, 560), (924, 520), (914, 496)]
TRUNK = [(632, 440), (868, 440), (868, 476), (930, 478), (950, 540), (948, 640), (944, 700), (950, 760), (1000, 800), (1000, 1200), (540, 1200), (540, 1040), (572, 930), (600, 925), (600, 860), (577, 790), (585, 720), (580, 640), (585, 560), (600, 500), (625, 468)]
HANDLE = [(466, 1022), (474, 1010), (484, 995), (487, 980), (485, 966), (494, 940), (560, 940), (560, 1060), (505, 1075), (466, 1075)]
BLADE = [(300, 1090), (350, 1100), (400, 1138), (455, 1172), (520, 1210), (500, 1265), (100, 1850), (60, 1750)]
EYES = {"neutral": ((100, 262), (360, 466)), "blink": ((965, 1125), (1208, 1322)), "cast": ((2250, 2412), (2515, 2622)), "half": ((530, 695), (788, 898)), "wide": ((1395, 1552), (1650, 1760)), "smile": ((1825, 1985), (2078, 2190))}
BROWS = {"neutral": ((100, 285), (393, 510)), "angry": ((625, 822), (898, 1030)), "raised": ((1150, 1316), (1445, 1555)), "sad": ((1675, 1852), (1955, 2090))}
MOUTHS = {"smile": (628, 785), "open": (1065, 1222), "teeth": (2345, 2522), "sad": (1925, 2090)}
FACE = {"woman": ((818, 585), (1092, 585), (826, 440), (1098, 440), (945, 763)), "man": ((818, 590), (1092, 590), (830, 490), (1100, 490), (945, 763))}  # eyes, brows, mouth on the painted face


def canvas(who, paint):
    k = Look("01-body-woman" if who == "seer" else "02-body-man", {"seer": 0, "ranger": 1, "fighter": 2}[who])
    paint(k)
    return k.out, getattr(k, "box", None)


def limb(k, a, b, wide, colour):
    """A plain sleeve or arm for what his pictures hide and a movement uncovers."""
    im = Image.new("RGBA", (1664, 2496))
    d = ImageDraw.Draw(im)
    for w, c in ((wide, (30, 20, 24)), (wide - 22, colour)):
        d.line([a, b], fill=(*c, 255), width=w)
        for x, y in (a, b):
            d.ellipse([x - w / 2, y - w / 2, x + w / 2, y + w / 2], fill=(*c, 255))
    k.lay(im, ink=0)


def cut(im, *shapes, without=False):
    m = mask(im.size, *shapes)
    return keep(im, 1 - m if without else m)


def one(paint):
    """Only the largest piece: no slivers of what lies beside it."""
    def painted(k):
        r = Look(k.body, k.who)
        paint(r)
        a = np.asarray(r.out).copy()
        small = np.asarray(Image.fromarray((a[..., 3] > 40).astype(np.uint8) * 255).resize((SIZE[0] // 4, SIZE[1] // 4), Image.Resampling.BOX)) > 60
        near = Image.fromarray((L.P.biggest(small) * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(5)).resize(SIZE)
        a[..., 3] = np.where(np.asarray(near) > 40, a[..., 3], 0)
        k.out = Image.fromarray(a)
    return painted


def cloth(paint):
    """Skin that came along with a sleeve becomes shadow."""
    def painted(k):
        paint(k)
        a = np.asarray(k.out).astype(int).copy()
        skin = np.asarray(Image.fromarray(((a[..., 0] - a[..., 1] > 22) * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(7))) > 0
        a[skin, :3] = (33, 36, 28)
        k.out = Image.fromarray(a.astype(np.uint8))
    return painted


def patch(body, boxes):
    """The skin of the face without what is painted there."""
    a = np.asarray(whole(body)).astype(float)
    out = np.zeros_like(a)
    for x0, y0, x1, y1 in boxes:
        q = a[y0 - 6:y1 + 6, x0 - 6:x1 + 6, :3]
        inside = np.zeros(q.shape[:2], bool)
        inside[6:-6, 6:-6] = True
        tone = lambda rows: np.median(rows[(rows[..., 0] > 215) & (rows[..., 1] > 165) & (rows[..., 1] < 225)], axis=0)  # skin only, no ink
        top, low = tone(q[:10]), tone(q[-10:])
        fill = top + (low - top) * np.linspace(0, 1, q.shape[0])[:, None, None]
        d = ImageFilter.GaussianBlur(7)
        m = np.asarray(Image.fromarray((inside * 255).astype(np.uint8)).filter(ImageFilter.MinFilter(9)).filter(d)) / 255.
        old = out[y0 - 6:y1 + 6, x0 - 6:x1 + 6]
        old[..., :3] = np.where(m[..., None] > 0, fill, old[..., :3])
        old[..., 3] = np.maximum(old[..., 3], m * 255)
    return Image.fromarray(out.astype(np.uint8), "RGBA")


def face(who, body):
    """Eyes, brows and mouths of his face sheet, where the painted ones are."""
    sheet = np.asarray(whole(f"0{5 if who == 'woman' else 6}-face-{who}")).copy()
    lean = np.minimum(sheet[..., 0], sheet[..., 2]).astype(int) - sheet[..., 1]
    sheet[lean > (18 if who == "man" else 26), 3] = 0  # specks of the magenta
    sheet = Image.fromarray(sheet, "RGBA")
    er, el, br, bl, mouth = FACE[who]
    got = {"skin_eyes": lambda k: k.lay(patch(body, [(er[0] - 112, er[1] - (78 if who == "woman" else 72), er[0] + 105, er[1] + 88), (el[0] - 78, el[1] - (78 if who == "woman" else 72), min(el[0] + 84, 1142), el[1] + 88)]), ink=0),
           "skin_brows": lambda k: k.lay(patch(body, [(br[0] - 105, br[1] - 45, br[0] + 105, br[1] + 46), (bl[0] - 72, bl[1] - 45, min(bl[0] + 72, 1142), bl[1] + 46)]), ink=0),
           "skin_mouth": lambda k: k.lay(patch(body, [(mouth[0] - 75, mouth[1] - 32, mouth[0] + 75, mouth[1] + 30)]), ink=0)}

    def clean(im):  # without the thin lines and specks beside the drawing
        q = np.asarray(im).copy()
        bits, _ = L.P.label(q[..., 3] > 60)
        area = np.bincount(bits.ravel())
        area[0] = 0
        near = Image.fromarray(((area > area.max() * .15)[bits] * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(5))
        q[np.asarray(near) == 0, 3] = 0
        return Image.fromarray(q)

    def put(cells, y0, y1, middle, at, size):
        def paint(k):
            for (a, b), (x, y) in zip(cells, at):
                k.lay(clean(sheet.crop((a, y0, b, y1))), size, ((b - a) / 2, middle - y0), (x, y), ink=0)
        return paint
    for n, cells in EYES.items():
        for i in (0, 1):
            got[f"eye-{n}_{i}"] = put(cells[i:i + 1], 290, 455, 380, [(er, el)[i]], 1.08)
    for n, cells in BROWS.items():
        got[f"brow-{n}"] = put(cells, 720, 850, 790, (br, bl), .95)
    for n, cell in MOUTHS.items():
        got[f"mouth-{n}"] = put([cell], 1130, 1270, 1182, [mouth], .8)
    return got


# the shirt and shorts with the neck, along the outside of his ink line; what is left of them and right of them are the arms, below the legs
TORSO = {"woman": [(767, 780), (768, 850), (760, 866), (738, 880), (727, 882), (700, 894), (680, 900), (667, 913), (684, 918), (698, 940), (708, 965), (715, 1000), (718, 1040), (716, 1080), (706, 1110), (697, 1135), (682, 1148), (668, 1147), (659, 1154), (656, 1200), (650, 1240), (600, 1400), (535, 1560), (540, 1640), (575, 1649), (581, 1640), (592, 1606),
                   (599, 1640), (604, 1659), (640, 1675), (680, 1691), (720, 1698), (760, 1699), (800, 1695), (838, 1691), (850, 1685), (858, 1650), (864, 1632), (869, 1650), (871, 1668), (878, 1677), (920, 1685), (960, 1688), (1010, 1684), (1060, 1673), (1100, 1657), (1138, 1636), (1150, 1560), (1125, 1440), (1100, 1390), (1060, 1300), (1040, 1240), (1037, 1200),
                   (1044, 1175), (1065, 1145), (1073, 1110), (1069, 1080), (1056, 1055), (1036, 1025), (1023, 1000), (1011, 965), (999, 930), (986, 907), (975, 896), (940, 887), (930, 883), (920, 883), (904, 869), (903, 845), (905, 780)],
         "man": [(751, 780), (752, 825), (750, 846), (742, 859), (715, 875), (706, 871), (690, 877), (675, 885), (655, 889), (641, 903), (660, 916), (675, 931), (688, 956), (698, 990), (704, 1030), (704, 1070), (697, 1100), (688, 1125), (672, 1146), (658, 1158), (646, 1153), (637, 1168), (634, 1192), (625, 1240), (600, 1400), (580, 1600), (584, 1642), (607, 1657), (613, 1640), (630, 1607),
                 (634, 1650), (636, 1664), (680, 1681), (730, 1699), (780, 1701), (830, 1695), (852, 1687), (862, 1655), (867, 1642), (870, 1676), (885, 1686), (960, 1691), (1020, 1686), (1070, 1669), (1115, 1642), (1125, 1600), (1105, 1450), (1110, 1390), (1080, 1300), (1063, 1240), (1059, 1200), (1061, 1160), (1071, 1130), (1077, 1100), (1075, 1070), (1063, 1035), (1049, 1000),
                 (1037, 960), (1025, 930), (1013, 904), (995, 892), (965, 885), (950, 876), (938, 877), (926, 865), (925, 845), (927, 780)]}
JAW = [(480, 40), (1240, 40), (1240, 700), (1090, 779), (1040, 808), (985, 840), (940, 853), (900, 850), (850, 839), (800, 822), (765, 803), (735, 785), (620, 762), (480, 762)]
CAPS = {"woman": {"r": 62, "l": 0}, "man": {"r": 80, "l": 48}}  # how round the shoulder goes on under the shirt
SKIN, SHADE, INK = (246, 208, 178), (214, 144, 132), (62, 22, 28)


@lru_cache
def across(who, limb, i):
    """Middle and width of a painted limb at a joint, measured across it, as distances from the joint of the skeleton."""
    line = limb_line(limb)
    ink = np.asarray(cut(whole("01-body-woman" if who == "woman" else "02-body-man"), JAW, TORSO[who], without=True).getchannel("A")) > 128
    dx, dy = np.subtract(line[i + 1], line[i - 1])
    size = (dx * dx + dy * dy) ** .5
    t = np.arange(-170, 171)
    x, y = (line[i][0] - dy / size * t).round().astype(int), (line[i][1] + dx / size * t).round().astype(int)
    on = t[ink[y.clip(0, 2495), x.clip(0, 1663)]]
    runs = np.split(on, np.where(np.diff(on) > 3)[0] + 1)
    best = min(runs, key=lambda r: abs(r.mean()))
    return best.mean(), len(best)


def limb_line(limb):
    s = limb[-1]
    return POSES[f"bare_{s}"] if limb.startswith("arm") else [LEGS[f"{q}_{s}"] for q in ("hip", "knee", "ankle", "toe")]


def lent(paint, who, limb):
    """The limb as the other body borrows it: at both joints as wide as the borrower is there, between them as painted."""
    other = "man" if who == "woman" else "woman"

    def painted(k):
        paint(k)
        a = L.P.bled(np.asarray(k.out).astype(float))
        yy, xx = np.mgrid[:SIZE[1], :SIZE[0]].astype(float)
        line, sx, sy = limb_line(limb), xx.copy(), yy.copy()
        for i in (1, 2):
            (mine, wide), (his, his_wide) = across(who, limb, i), across(other, limb, i)
            dx, dy = np.subtract(line[i + 1], line[i - 1])
            size = (dx * dx + dy * dy) ** .5
            x, y = xx - AT[0] - line[i][0], yy - AT[1] - line[i][1]
            down, side = (x * dx + y * dy) / size, (-x * dy + y * dx) / size
            g = (1 - np.abs(down) / 105).clip(0, 1)
            g = g * g * (3 - 2 * g) * (np.abs(side) < 170)
            more = g * (mine + (side - his) * wide / his_wide - side)
            sx, sy = sx - dy / size * more, sy + dx / size * more
        k.out = L.P.rgba_image(L.P.at(a, sx, sy))
    return painted


def bare(body, who):
    """The six swappable limbs. Each one goes on, round, under the shirt or the shorts, so a joint can turn without a gap."""
    base, torso = whole(body), TORSO[who]
    rest = cut(base, JAW, torso, without=True)

    def round_(k, at, r, colour, line=0):
        im = Image.new("RGBA", (1664, 2496))
        d = ImageDraw.Draw(im)
        if line:
            d.ellipse([at[0] - r, at[1] - r, at[0] + r, at[1] + r], fill=(*INK, 255))
        r -= line
        d.ellipse([at[0] - r, at[1] - r, at[0] + r, at[1] + r], fill=(*colour, 255))
        k.lay(im.filter(ImageFilter.GaussianBlur(1)), ink=0)

    def under(k):
        """Skin behind the edge of shirt and shorts, where the other body's are wider: it stays with the trunk when a limb turns."""
        other = "man" if who == "woman" else "woman"
        solid = lambda im: np.asarray(im.getchannel("A").filter(ImageFilter.MinFilter(5))) > 128
        his, own = solid(cut(whole("02-body-man" if other == "man" else "01-body-woman"), TORSO[other])), solid(cut(base, torso))
        rows = np.arange(2496)[:, None]
        for part, colour in ((his & (rows > 908) & (rows < 1170), SKIN), (his & (rows > 1596), SHADE)):
            near = np.asarray(Image.fromarray(((part & ~own) * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(15)))
            m = near * (solid(base) | own)  # never outside the painted body
            k.lay(Image.fromarray(np.dstack([np.full((2496, 1664, 3), colour), m]).astype(np.uint8), "RGBA"), ink=0)

    def trunk(k):
        im = Image.new("RGBA", (1664, 2496))
        d = ImageDraw.Draw(im)
        x0, x1 = (766, 904) if who == "woman" else (750, 926)
        d.rectangle([x0, 730, x1, 850], fill=(*INK, 255))  # the neck goes on under the head
        d.rectangle([x0 + 12, 730, x1 - 12, 850], fill=(176, 92, 92, 255))
        k.lay(im, ink=0), k.lay(cut(base, torso), ink=0)

    def arm(s):
        side = [(0, 850), (864, 850), (864, 1800), (0, 1800)] if s == "r" else [(864, 850), (1664, 850), (1664, 1800), (864, 1800)]

        def paint(k):
            if CAPS[who][s]:
                round_(k, POSES[f"bare_{s}"][0], CAPS[who][s] - 9, SKIN)
            k.lay(cut(rest, side), ink=0)
        return one(paint)

    def part(whole_limb, line, i):
        """One of the three pieces of a limb. All three keep the frame of the whole limb, so they bend as one and overlap without a seam."""
        def paint(k):
            whole_limb(k)
            a = np.asarray(k.out).copy()
            k.box = Image.fromarray(a).getchannel("A").point(lambda v: 255 * (v > 6)).getbbox()
            yy, xx = np.mgrid[:SIZE[1], :SIZE[0]]
            for joint, sign in ((i, -1), (i + 1, 1)):
                if 0 < joint < 3:  # past the joint by a little, on both sides
                    (px, py), (x, y), (qx, qy) = line[joint - 1], line[joint], line[joint + 1]
                    dx, dy = qx - px, qy - py
                    along = ((xx - AT[0] - x) * dx + (yy - AT[1] - y) * dy) / (dx * dx + dy * dy) ** .5
                    a[..., 3] = a[..., 3] * (along * sign < 20)
            k.out = Image.fromarray(a)
        return paint

    def leg(s):
        side = [(0, 1600), (864, 1600), (864, 2496), (0, 2496)] if s == "r" else [(864, 1600), (1664, 1600), (1664, 2496), (864, 2496)]

        def paint(k):
            for aside in (0, 46 if s == "r" else -60):
                round_(k, (LEGS[f"hip_{s}"][0] + aside, 1592), 110, SHADE)
            k.lay(cut(rest, side), ink=0)
        return one(paint)
    got = {"head": lambda k: k.lay(cut(base, JAW), ink=0), "torso": one(trunk), "under": under, "leg_r": leg("r"), "leg_l": leg("l")}
    for s in "rl":
        got |= {f"{n}_{s}": part(arm(s), POSES[f"bare_{s}"], i) for i, n in enumerate(("upper", "fore", "hand"))}
        got |= {f"lent_{n}_{s}": part(lent(arm(s), who, f"arm_{s}"), POSES[f"bare_{s}"], i) for i, n in enumerate(("upper", "fore", "hand"))}
        got |= {f"lent_{n}_{s}": part(lent(leg(s), who, f"leg_{s}"), limb_line(f"leg_{s}"), i) for i, n in enumerate(("thigh", "shin", "foot"))}
        got |= {f"{n}_{s}": part(leg(s), [LEGS[f"{q}_{s}"] for q in ("hip", "knee", "ankle", "toe")], i) for i, n in enumerate(("thigh", "shin", "foot"))}
    return got


def stocking(paint):
    """A dark stocking, seen between skirt and boot when she runs."""
    def painted(k):
        paint(k)
        a = np.asarray(k.out).astype(float).copy()
        a[..., :3] = a[..., :3].mean(-1, keepdims=True) * np.array([.21, .19, .24])
        k.out = Image.fromarray(a.astype(np.uint8))
    return painted


FACES = {f"eye-{n}_{i}": (34, "eyes" if n in ("neutral", "cast", "half", "wide") else "head", f"eyes == {j}") for j, n in enumerate(EYES, 1) for i in (0, 1)}
FACES |= {f"brow-{n}": (34.5, "head", f"brows == {j}") for j, n in enumerate(BROWS, 1)} | {f"mouth-{n}": (34.6, "jaw", f"mouth == {j}") for j, n in enumerate(MOUTHS, 1)}
FACES |= {"skin_eyes": (31, "head", "eyes > 0"), "skin_brows": (31.2, "head", "brows > 0"), "skin_mouth": (31.4, "head", "mouth > 0")}
SEEN = {"eyes": [0, 6, "0 as painted, 1 neutral, 2 shut, 3 casting glow, 4 half shut, 5 wide, 6 laughing"], "brows": [0, 4, "0 as painted, 1 neutral, 2 angry, 3 raised, 4 sad"], "mouth": [0, 4, "0 as painted, 1 smile, 2 open, 3 teeth, 4 sad"]}


def staff(k, dx=0, dy=0):
    a, b = L.HIS[0][1:]
    p = lambda x, y: ((x * a + b[0] + dx - L.HIS[k.who][2][0]) / L.HIS[k.who][1], (y * a + b[1] + dy - L.HIS[k.who][2][1]) / L.HIS[k.who][1])
    k.line("18-seer-staff", (868, 420), (820, 2393), p(358, 305), p(470, 1885), ink=0)


def spear(k, dx=0, dy=0):
    a, b = L.HIS[1][1:]
    p = lambda x, y: ((x * a + b[0] + dx - L.HIS[k.who][2][0]) / L.HIS[k.who][1], (y * a + b[1] + dy - L.HIS[k.who][2][1]) / L.HIS[k.who][1])
    k.line("25-man-war-axe", (832, 125), (832, 2363), p(129.8, 79.9), p(234.3, 1274.6))


def seer():
    sleeves, globe = whole("12-seer-sleeves"), whole("19-seer-astrolabe")
    left = [(830, 0), (1664, 0), (1664, 2496), (830, 2496)]
    middle = lambda im: cut(im, [(650, 0), (1070, 0), (1070, 2496), (650, 2496)])
    at = dict(scale=.68, frm=(848, 870), to=(850, 925), ink=0)

    def chest(k):
        k.lay("11-seer-tunic"), k.lay(k.part(L.NECK_W), ink=0), k.lay(front("11-seer-tunic"), ink=0)

    def cape(k):
        k.lay(middle(whole("10-seer-mantle")), **at), k.lay(k.part(L.NECK_W), ink=0), k.lay(middle(front("10-seer-mantle")), **at), k.his(L.SEER_CAPE)

    def hand(k):
        r = Look("02-body-man", 1)
        r.his(HAND)
        k.out = r.out
    def flipped_fist(k):
        r = Look("01-body-woman", 0)
        r.his(L.SEER_FIST)
        layer = r.out.transpose(Image.Transpose.FLIP_LEFT_RIGHT)
        k.out.alpha_composite(layer.transform(SIZE, Image.Transform.AFFINE, (1, 0, SIZE[0] - 2 * (858 + AT[0]), 0, 1, 0)))
    hood = dict(scale=.74, frm=(745, 1180), to=(925, 625), flip=True)
    boots = whole("15-seer-boots")
    paint = bare("01-body-woman", "woman") | face("woman", "01-body-woman") | {
        "back": lambda k: k.lay("16-seer-cape", 1.02, (822, 916), (850, 940)), "hood_back": lambda k: k.lay("09-seer-hood", **hood), "hood": lambda k: k.lay(front("09-seer-hood"), **hood, ink=0),
        "hair_back": lambda k: k.lay("07-hair-back-seer", ink=0), "hair": lambda k: k.lay("08-hair-front-seer", ink=0),
        "skirt": lambda k: k.lay("14-seer-skirt"), "boot_r": lambda k: k.lay(cut(boots, [(0, 0), (830, 0), (830, 2496), (0, 2496)])), "boot_l": lambda k: k.lay(cut(boots, left)), "chest": chest, "cape": cape,
        "sleeve_l": lambda k: k.lay(cut(sleeves, left)), "cuff_l": lambda k: k.lay(cut(front("12-seer-sleeves"), left), ink=0), "hand_ring": lambda k: k.his(L.SEER_HAND, L.RING_HOLE), "closed_l": hand, "fist_two": lambda k: flipped_fist(k),
        "astrolabe": lambda k: k.lay(cut(globe, [(0, 0), (1664, 0), (1664, 700), (897, 700), (890, 612), (780, 612), (780, 700), (0, 700)], without=True), .268, (826, 1391), k.spot(1226, 1460)),
        "belt": lambda k: k.lay("13-runic-belt", .56, (884, 945), (850, 1370)), "lantern": lambda k: k.lay("20-seer-lantern", .30, (833, 1200), (1090, 1480)), "amulet": lambda k: k.lay("17-seer-amulet", .2, (916, 493), (850, 965)),
        "sleeve_top_r": lambda k: limb(k, (672, 1050), (600, 1215), 150, (40, 42, 68)), "sleeve_r": lambda k: k.his(L.SEER_SLEEVE, dark=L.SEER_OPENING), "palm": lambda k: limb(k, (205, 1165), (235, 1235), 74, (168, 98, 84)), "fist": lambda k: k.his(L.SEER_FIST),
        "staff": staff, "spear": lambda k: spear(k, -3, -9)}
    paint |= {f"stocking_{s}": stocking(paint[f"leg_{s}"]) for s in "rl"}
    pieces = FACES | {
        "back": (1, "cape", "back"), "hood_back": (2, "head", "head"), "hair_back": (2.5, "hair", "hair and not head"), "thigh_l": (4, "leg_l", "not (legs and feet)"), "shin_l": (4.01, "leg_l", "not (legs and feet)"), "foot_l": (4.02, "leg_l", "feet == 0"), "thigh_r": (4.2, "leg_r", "not (legs and feet)"), "shin_r": (4.21, "leg_r", "not (legs and feet)"), "foot_r": (4.22, "leg_r", "feet == 0"), "stocking_l": (4, "leg_l", "legs and feet"), "stocking_r": (4.2, "leg_r", "legs and feet"), "boot_l": (5, "leg_l", "feet"), "boot_r": (5.2, "leg_r", "feet"),
        "upper_l": (6, "arm:bare_l", "arms == 0"), "fore_l": (12, "arm:bare_l", "arms == 0"), "hand_l": (12.1, "arm:bare_l", "arms == 0 and off_hand == 0"), "torso": (8, "torso", ""), "under": (3.9, "torso", ""), "skirt": (10, "skirt", "legs"), "chest": (11, "spine", "chest"),
        "sleeve_l": (12, "sleeve:seer_l", "arms"), "hand_ring": (12.2, "hand:seer_l", "off_hand"), "closed_l": (12.2, "hand:seer_l", "arms and not off_hand and two == 0"), "fist_two": (48.1, "hand:raised_l", "two == 1 and off_hand == 0"), "cuff_l": (12.4, "sleeve:seer_l", "arms"), "astrolabe": (12.6, "held", "off_hand"),
        "belt": (13, "waist", "waist"), "lantern": (14, "lantern", "belt"), "sleeve_top_r": (14.5, "arm:seer_r", "arms"), "upper_r": (6.5, "arm:bare_r", "arms == 0"), "fore_r": (15, "arm:bare_r", "arms == 0"), "hand_r": (15.1, "arm:bare_r", "arms == 0 and main_hand == 0"), "sleeve_r": (15, "sleeve:seer_r", "arms"), "cape": (20, "cover", "shoulders"), "amulet": (21, "spine_03", "neck"),
        "head": (28, "head", ""), "hair": (35, "hair", "hair"), "hood": (40, "head", "head"), "palm": (46, "hand:seer_r", "arms and main_hand == 0"), "staff": (47, "weapon:seer_r", "main_hand == 1"), "spear": (47, "weapon:seer_r", "main_hand == 2"), "fist": (48, "hand:seer_r", "arms or main_hand > 0")}
    on = lambda n, text: [n, 1, text]
    switches = SEEN | {"head": on(1, "hood"), "shoulders": on(1, "star mantle"), "chest": on(1, "tunic"), "arms": on(1, "0 bare, 1 wide sleeves"), "waist": on(1, "runic belt with pouch"), "legs": on(1, "robe skirt"), "feet": on(1, "boots"), "back": on(1, "cape"),
                       "neck": on(0, "amulet"), "main_hand": [1, 2, "0 empty, 1 aura staff, 2 spear"], "off_hand": on(1, "astrolabe"), "belt": on(1, "lantern"), "hair": on(1, "hair")}
    return paint, pieces, switches


def men(who):
    cloak, shirt, boots = whole("sample_01"), whole("23-man-leggings"), whole("24-man-boots")
    fit = .66, (860, 880), (832, 905)
    trunk = lambda im: cut(im, [(0, 0), (562, 0), (562, 1600), (0, 1600)], [(1228, 0), (1664, 0), (1664, 1600), (1228, 1600)], without=True)
    legs = dict(scale=.735, frm=(846, 905), to=(832, 1345))
    CUFF = [(0, 1690), (560, 1690), (700, 1700), (830, 1700), (830, 1650), (1664, 1650), (1664, 2496), (0, 2496)]  # below the wrappings the boots begin
    side = {"r": [(0, 0), (868, 0), (868, 2496), (0, 2496)], "l": [(842, 0), (1664, 0), (1664, 2496), (842, 2496)]}

    def of(other, *shapes, holes=()):  # a piece of the other man's picture
        def paint(k):
            r = Look(k.body, other)
            for q in shapes:
                r.his(q, *holes)
            k.out = r.out
        return paint

    def flipped(k, shape=L.RANGER_L):
        r = Look(k.body, 1)
        r.his(shape)
        layer = r.out.transpose(Image.Transpose.FLIP_LEFT_RIGHT)  # mirrored about the middle of the body, x = 858
        k.out.alpha_composite(layer.transform(SIZE, Image.Transform.AFFINE, (1, 0, SIZE[0] - 2 * (858 + AT[0]), 0, 1, 0)))

    def chest(k):
        k.lay(trunk(shirt), *fit), k.lay(k.part(L.NECK_M), ink=0), k.lay(trunk(front("23-man-leggings")), *fit, ink=0)

    def armour(k):
        r = Look(k.body, 2)
        r.lay(r.part(L.NECK_M), ink=0), r.his(L.ARMOUR)
        a = np.asarray(r.out).copy()
        spot = lambda q: [(r.spot(*p)[0] + AT[0], r.spot(*p)[1] + AT[1]) for p in q]
        pads, body = mask(SIZE, spot(PAD_R), spot(PAD_L)), mask(SIZE, spot(TRUNK))
        a[..., :3] = a[..., :3] * (1 - pads[..., None]) + np.array([46, 34, 32]) * pads[..., None]  # behind the pads: dark leather
        a[..., 3] = np.maximum(a[..., 3], pads * 255) * body
        k.lay(Image.fromarray(a), frm=AT, to=(0, 0))
    paint = bare("02-body-man", "man") | face("man", "02-body-man") | {
        "back": lambda k: k.lay(cut(cloak, [(570, 720), (1170, 720), (1290, 1080), (1664, 1420), (1664, 2496), (0, 2496), (0, 1420), (400, 1080)]), .788, (206, 421), (326, 811)), "hair": lambda k: k.lay("27-man-hair", ink=0), "neck": lambda k: k.lay(k.part(L.NECK_M), ink=0),
        "shirt": chest, "armour": armour, "wrap": of(1, L.RANGER_CLOAK, holes=[[(598, 500), (620, 498), (621, 516), (610, 516), (600, 511)]]), "pad_r": of(2, PAD_R), "pad_l": of(2, PAD_L), "short_r": cloth(of(1, L.RANGER_SLEEVES[0])), "short_l": cloth(of(1, L.RANGER_SLEEVES[1])),
        "closed_l": of(1, HAND), "closed_r": lambda k: flipped(k, HAND), "arm_l": of(1, L.RANGER_L), "arm_spear": of(1, L.RANGER_R), "arm_sword": of(2, L.SWORD_ARM), "arm_empty": flipped, "arm_two": lambda k: flipped(k, L.RANGER_R), "fist_two": lambda k: flipped(k, [(x, y) for x, y in L.RANGER_R if x < 238]), "shield": of(2, L.SHIELD), "fist": of(1, [(x, y) for x, y in L.RANGER_R if x < 238]),
        "staff": lambda k: staff(k, 3, 9), "spear": spear}
    for s in "rl":
        paint[f"legging_{s}"] = one(lambda k, s=s: k.lay(cut(cut(boots, side[s]), CUFF, without=True), **legs))
        paint[f"boot_{s}"] = one(lambda k, s=s: k.lay(cut(cut(boots, side[s]), CUFF), **legs))
    a, b = POSES["raised"][:2], POSES["low_l"][:2]
    down = lambda p, q, u: (p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u)
    for n, colour in (("green", (40, 47, 33)), ("olive", (66, 62, 48))):
        paint[f"sleeve_top_r_{n}"] = lambda k, c=colour: limb(k, down(*a, .15), down(*a, .72), 150, c)
        paint[f"sleeve_top_l_{n}"] = lambda k, c=colour: limb(k, down(*b, .12), down(*b, .62), 140, c)
    long = "main_hand in (1, 3)"
    pieces = FACES | {
        "back": (1, "cape", "back"), "thigh_l": (4, "leg_l", "legs == 0"), "shin_l": (4.01, "leg_l", "legs == 0 or feet == 0"), "foot_l": (4.02, "leg_l", "feet == 0"), "thigh_r": (4.2, "leg_r", "legs == 0"), "shin_r": (4.21, "leg_r", "legs == 0 or feet == 0"), "foot_r": (4.22, "leg_r", "feet == 0"), "boot_l": (5, "leg_l", "feet"), "boot_r": (5.2, "leg_r", "feet"), "legging_l": (6, "leg_l", "legs"), "legging_r": (6.2, "leg_r", "legs"),
        "torso": (8, "torso", "chest == 0"), "under": (3.9, "torso", "chest == 0"), "upper_l": (7, "arm:bare_l", "chest == 0 or arms == 0"), "upper_r": (7.2, "arm:bare_r", "chest == 0 or arms == 0"), "neck": (9, "spine", "chest"), "shirt": (11, "spine", "chest == 1"), "armour": (11, "spine", "chest == 2"),
        "fore_l": (12, "arm:bare_l", "arms == 0 and two == 0"), "hand_l": (12.1, "arm:bare_l", "arms == 0 and two == 0"), "sleeve_top_l_green": (12, "arm:low_l", "chest == 1 and arms"), "sleeve_top_l_olive": (12, "arm:low_l", "chest == 2 and arms"), "short_l": (13.6, "short:low_l", "chest == 1"), "arm_l": (13, "arm:low_l", "arms and two == 0"), "arm_two": (17.2, "arm:raised_l", "two == 1 and off_hand == 0"), "fist_two": (48.1, "hand:raised_l", "two == 1 and off_hand == 0"), "pad_l": (14.5, "pad_l", "shoulders == 2"), "shield": (16, "shield", "off_hand"),
        "fore_r": (17, "arm:bare_r", "arms == 0 and main_hand == 0"), "hand_r": (17.1, "arm:bare_r", "arms == 0 and main_hand == 0"), "sleeve_top_r_green": (16.5, "arm:raised", "chest == 1 and arms"), "sleeve_top_r_olive": (16.5, "arm:raised", "chest == 2 and arms"), "short_r": (16.8, "short:raised", "chest == 1 and main_hand != 2"),
        "arm_spear": (17, "arm:raised", "main_hand == 1 or main_hand == 3"), "arm_sword": (17, "arm:sword", "main_hand == 2"), "arm_empty": (17, "arm:low_r", "arms and main_hand == 0"), "wrap": (20, "cover", "shoulders == 1"), "pad_r": (20, "pad_r", "shoulders == 2"),
        "head": (28, "head", ""), "hair": (35, "head", "hair"), "spear": (47, "weapon:raised", "main_hand == 1"), "staff": (47, "weapon:raised", "main_hand == 3"), "fist": (48, "hand:raised", "main_hand == 1 or main_hand == 3")}
    k = 1 if who == "ranger" else 2
    switches = SEEN | {"shoulders": [k, 2, "0 none, 1 green cloak wrap, 2 shoulder pads"], "chest": [k, 2, "0 none, 1 green shirt, 2 leather armour"], "arms": [1, 1, "0 bare, 1 bracers"], "legs": [1, 1, "trousers"], "feet": [1, 1, "boots"], "back": [1, 1, "cloak"],
                       "main_hand": [k, 3, "0 empty, 1 spear, 2 sword, 3 aura staff"], "off_hand": [k - 1, 1, "shield"], "hair": [1, 1, "hair"]}
    return paint, pieces, switches


LIMBS = {"head": ("head",), "torso": ("torso", "under")} | {f"{n}_{s}": (f"{n}_{s}",) for n in ("upper", "fore", "hand", "thigh", "shin", "foot") for s in "rl"}  # the 14 swappable limbs


def swappable(who, pieces, switches):
    """Every bare limb of the other body as a second choice: both bodies stand in the same pose with the same joints."""
    other, sex = ("man", "the man's") if who == "seer" else ("seer", "the woman's")
    for limb, names in LIMBS.items():
        for n in (n for n in names if n in pieces):
            order, bone, rule = pieces[n]
            both = f"({rule}) and " if rule else ""
            pieces[n] = (order, bone, f"{both}limb_{limb} == 0")
            pieces[f"{other}/{'lent_' if n[-2] == '_' else ''}{n}"] = (order, bone, f"{both}limb_{limb} == 1")
        switches[f"limb_{limb}"] = [0, 1, f"0 own, 1 {sex}"]
        if limb.startswith("hand"):  # his closed hand, half open as he likes a hand at rest
            order, bone, rule = pieces[limb]
            rule = rule.replace("== 0", "== 2") if rule.endswith(f"limb_{limb} == 0") and rule.count("== 0") == 1 else rule[:-1] + "2"
            pieces[("man/" if who == "seer" else "") + f"closed_{limb[-1]}"] = (order + .01, f"hand:low_{limb[-1]}", rule)
            switches[f"limb_{limb}"] = [0, 2, f"0 own, 1 {sex}, 2 closed"]


def save(job):
    who, names = job
    folder, boxes = OUT / who, {}
    folder.mkdir(parents=True, exist_ok=True)
    paint = (seer() if who == "seer" else men("ranger"))[0]
    for n in names:
        im, box = canvas("seer" if who == "seer" else "ranger", paint[n])
        x0, y0, x1, y1 = box or im.getchannel("A").point(lambda v: 255 * (v > 6)).getbbox()
        x0, y0, x1, y1 = max(x0 - 6, 0), max(y0 - 6, 0), min(x1 + 6, SIZE[0]), min(y1 + 6, SIZE[1])
        im = im.crop((x0, y0, x1, y1))
        b = L.P.bled(np.asarray(im).astype(float))  # the ink carried outwards: no pale edge when Blender mixes the pixels
        im = Image.merge("RGBA", (*Image.fromarray(b[..., :3].clip(0, 255).astype(np.uint8)).split(), im.getchannel("A")))
        im.resize((round(im.width * DENSE), round(im.height * DENSE)), Image.Resampling.LANCZOS).save(folder / f"{n}.png")
        boxes[n] = [x0 - AT[0], y0 - AT[1], x1 - AT[0], y1 - AT[1]]
    return who, boxes


if __name__ == "__main__":
    only = set(sys.argv[3:])  # these pieces again, the others stay
    old = json.loads((OUT / "layers.json").read_text())["boxes"] if only else {"seer": {}, "man": {}}
    jobs = []
    for who, all_ in (("seer", seer()[1]), ("man", men("ranger")[1])):
        limbs = [n for names in LIMBS.values() for n in names]  # both bodies need all of them: each can lend
        names = [n for n in dict.fromkeys([*all_, *limbs, *(f"lent_{n}" for n in limbs if n[-2] == "_"), *(("closed_r", "closed_l") if who == "man" else ())]) if not only or n in only]
        jobs += [(who, names[i::3]) for i in range(3) if names[i::3]]
    with ProcessPoolExecutor(6) as pool:
        for who, boxes in pool.map(save, jobs):
            old[who] |= boxes
    data = {"boxes": old, "poses": POSES, "handles": HANDLES, "legs": LEGS, "handle": [(x * 1.25 - 96, y * 1.25 + 264) for x, y in HANDLE], "blade": [(x * 1.25 - 96, y * 1.25 + 264) for x, y in BLADE], "shield": (1115 * 1.25 - 96, 987 * 1.25 + 264), "who": {}}
    for who in STANCE:
        _, pieces, switches = seer() if who == "seer" else men(who)
        swappable(who, pieces, switches)
        for n in [n for n, v in pieces.items() if v[1] == "leg_r"]:  # the near leg is painted from the front: running, it is the side view of the other
            order, bone, rule = pieces[n]
            pieces[n] = (order, bone, f"({rule}) and side == 0" if rule else "side == 0")
            pieces[n[:-1] + "l@r"] = (order, "leg_l@r", f"({rule}) and side == 1" if rule else "side == 1")
        switches["two"] = [0, 1, "the second hand: 0 free or with its own item, 1 on the handle of spear or staff"]
        switches["side"] = [0, 1, "the near leg: 0 from the front, 1 from the side"]
        data["who"][who] = {"art": "seer" if who == "seer" else "man", "pieces": pieces, "switches": switches, "stance": STANCE[who], "neck": (850, 900)}
    (OUT / "layers.json").write_text(json.dumps(data))
    print({k: len(v) for k, v in old.items()})
