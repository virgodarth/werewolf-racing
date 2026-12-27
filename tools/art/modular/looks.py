#!/usr/bin/env python3
"""Whole characters from Virgo's large painted parts (2026-12-27). Usage: looks.py FOLDER OUT.png
Clothes are open: each has a back and a front, and the neck, the wrist or the hand comes out between them.
Virgo corrected the first picture himself (first-look-fixed-by-virgo.webp): his closed hands, the drawn sword, the scabbard and the
fighter's belt are cut from it, and the other pieces stand where he put them. The Seer's come from his large picture of her."""
import math
import sys
from concurrent.futures import ProcessPoolExecutor
from functools import lru_cache
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

HERE = Path(__file__).parent
sys.path.insert(0, str(HERE))
from painted import P, off, put  # noqa: E402

FOLDER = Path(sys.argv[1])
BOTH, HER = FOLDER.parent / "first-look-fixed-by-virgo.webp", FOLDER.parent / "seer-by-virgo.webp"
# his pictures to body pixels, measured on the heads: (picture, scale, shift) of the Seer, the ranger and the fighter
HIS = ((HER, 1.3021, (-283.5, -96.5)), (BOTH, 3.425, (-2715.3, -199.7)), (BOTH, 3.425, (-5013.3, -199.7)))
INK = 4  # his outline is this much stronger than the painted parts
SIZE, AT = (2300, 2840), (440, 220)
px = lambda points, box, k: [(box[0] + x / k, box[1] + y / k) for x, y in points]
V = lambda points, x0=0: [((x - x0) * 1.861, (y - 20) * 1.861) for x, y in points]  # from the overview sheet of the two bodies
# where one looks into a garment, in the pixels of its picture
HOLES = {
    "23-man-leggings": [[(682, 798), (700, 835), (783, 942), (817, 925), (917, 971), (935, 1010), (960, 1062), (985, 1062), (992, 1000), (1000, 971), (1049, 925), (1054, 867), (989, 815), (885, 792), (769, 784)]],
    "sample_03": [[(672, 801), (767, 939), (800, 929), (861, 957), (916, 971), (989, 965), (1038, 923), (1048, 874), (1001, 831), (916, 801), (806, 786)]],
    "21-man-pauldrons": [px([(303, 92), (318, 150), (322, 200), (350, 205), (432, 205), (474, 182), (478, 150), (478, 90), (458, 72), (438, 80), (400, 100), (350, 108)], (240, 740), .5714)],
    "12-seer-sleeves": [px([(45, 915), (110, 905), (170, 935), (240, 1000), (275, 1070), (285, 1140), (300, 1200), (300, 1240), (275, 1255), (215, 1235), (145, 1150), (95, 1085), (55, 985)], (320, 880), 1.6),
                        px([(565, 858), (572, 880), (560, 960), (510, 1060), (440, 1170), (385, 1230), (368, 1225), (378, 1150), (400, 1040), (430, 960), (480, 900), (530, 865)], (960, 880), 1.684)],
    "22-man-bracers": [px([(88, 600), (130, 595), (205, 610), (275, 640), (312, 670), (305, 690), (260, 695), (180, 680), (110, 640)], (340, 1220), 2.4615), px([(375, 605), (395, 560), (425, 540), (490, 525), (560, 495), (570, 510), (530, 560), (470, 600), (400, 620)], (1060, 1200), 2.4615)],
    "11-seer-tunic": [px([(232, 55), (290, 50), (370, 63), (420, 90), (425, 110), (400, 125), (395, 185), (380, 180), (355, 120), (290, 100), (245, 80)], (560, 780), 1.185)],
    "10-seer-mantle": [px([(92, 100), (130, 62), (250, 40), (380, 45), (480, 80), (548, 140), (540, 185), (470, 245), (430, 380), (410, 378), (370, 255), (340, 240), (200, 200), (120, 150)], (640, 760), 1.524)],
    "09-seer-hood": [[((x - 1040) * 3.237, (y - 20) * 3.237) for x, y in [(1190, 228), (1240, 240), (1300, 270), (1335, 296), (1348, 330), (1362, 372), (1380, 378), (1412, 460), (1395, 492), (1330, 520), (1258, 556), (1200, 505), (1135, 480), (1112, 440), (1125, 320), (1145, 260)]]],
}
CLOAK_NECK = [(695, 452), (735, 490), (790, 545), (830, 572), (890, 583), (955, 592), (985, 552), (1000, 510), (985, 462), (960, 447), (890, 452), (800, 442), (745, 425), (700, 440)]
CLOAK_WRAP = [(300, 300), (1300, 300), (1300, 900), (1212, 930), (1195, 905), (1150, 850), (1090, 790), (1040, 740), (1003, 692), (960, 722), (900, 782), (830, 838), (802, 838), (796, 806), (750, 872), (650, 900), (560, 905), (480, 868), (430, 880), (300, 880)]
# from his corrected picture, in its own pixels
SEER_FIST = [(327, 946), (331, 935), (341, 929), (355, 927), (368, 933), (380, 938), (392, 929), (404, 920), (420, 924), (443, 936), (455, 953), (463, 966), (470, 982), (480, 988), (487, 1005), (491, 1025), (493, 1069), (470, 1061), (448, 1056), (430, 1060), (424, 1060), (424, 1046), (419, 1030), (418, 1005), (413, 985), (411, 963), (395, 967), (388, 967), (401, 974), (407, 981), (406, 991), (401, 996), (407, 1003), (404, 1012), (397, 1017), (398, 1025), (394, 1033), (380, 1038), (361, 1042), (357, 1048), (347, 1043), (341, 1032), (340, 1020), (334, 1011), (333, 1000), (335, 994), (329, 985), (328, 975), (332, 965)]
SEER_SLEEVE = [(457, 962), (472, 957), (490, 961), (510, 967), (540, 974), (600, 974), (625, 984), (655, 1019), (680, 1059), (706, 1110), (690, 1111), (660, 1131), (620, 1156), (600, 1163), (560, 1187), (520, 1211), (495, 1224), (478, 1228), (465, 1221), (453, 1200), (441, 1160), (433, 1110), (432, 1070), (435, 1056), (447, 1053)]
SEER_OPENING = [(466, 973), (478, 984), (487, 1003), (491.5, 1025), (493, 1070), (491, 1110), (480, 1075), (447, 1066), (441, 1056), (452, 1000)]  # where the wrist hides the inside of the sleeve
SEER_HAND = [(1190, 1157), (1215, 1177), (1245, 1196), (1261, 1211), (1268, 1235), (1275, 1258), (1269, 1268), (1266, 1275), (1267, 1290), (1263, 1306), (1250, 1317), (1222, 1318), (1207, 1309), (1198, 1293), (1196, 1285), (1185, 1280), (1175, 1263), (1171, 1254), (1181, 1247), (1169, 1238), (1159, 1223), (1156, 1208), (1162, 1190), (1174, 1172)]
SEER_CAPE = [(640, 832), (665, 808), (700, 800), (780, 815), (840, 825), (900, 835), (940, 862), (960, 878), (985, 850), (1030, 825), (1090, 817), (1118, 829), (1107, 857), (1097, 862), (1098, 876), (1091, 884), (1099, 900), (1114, 930), (1132, 963), (1152, 989), (1170, 1021), (1150, 1050), (1130, 1045), (1127, 1060), (1105, 1082), (1070, 1100), (1074, 1120), (1060, 1137), (1030, 1150), (1021, 1144), (1019, 1156), (977, 1182), (972, 1165), (964, 1110), (956, 1050), (946, 985), (940, 962), (907, 955), (902, 1010), (893, 1100), (884, 1186), (865, 1184), (845, 1179), (838, 1167), (828, 1164), (822, 1177), (790, 1167), (760, 1152), (749, 1137), (735, 1122), (700, 1111), (678, 1094), (653, 1056), (628, 1016), (598, 987), (580, 977), (555, 980), (541, 980), (541, 953), (590, 928), (603, 913), (634, 866), (629, 840)]
RING_HOLE = [(1213, 1286), (1230, 1288), (1249, 1284), (1246, 1295), (1239, 1303), (1236, 1299), (1226, 1299), (1220, 1303), (1214, 1295)]
RANGER_R = [(835.5, 392), (842, 386.5), (850, 386.5), (857, 389.5), (863, 381.5), (870, 382), (878, 384), (885, 395.5), (889, 396.5), (900, 397.5), (912, 396), (921, 396), (929, 390), (937, 391), (945, 397), (953, 406), (959.5, 417), (950, 428), (942, 441), (938, 443.5), (928, 443.5), (925, 445.5), (915, 443.5), (905, 441), (890, 437.5), (881, 436.5), (878, 434), (871, 434.5), (870.5, 420), (870, 405), (868, 399), (862, 401), (866, 404), (867, 409), (865.5, 411.5), (867, 415), (866, 420), (864, 422), (864.5, 427), (862, 431), (850, 434.5), (846, 434.5), (841.5, 428), (837.5, 420), (837.5, 414), (835.5, 408), (836.5, 400), (835.5, 396)]
RANGER_L = [(1105, 416), (1118, 411), (1130, 403), (1138, 413.5), (1145, 413.5), (1150, 420), (1160, 439), (1170, 459), (1174.5, 466), (1174.5, 471), (1188.5, 485), (1193.5, 497), (1195, 505), (1190.5, 515), (1186, 521.5), (1182, 520.5), (1174, 524.5), (1170, 522), (1164, 522), (1161.5, 517), (1156.5, 515), (1155.5, 509), (1160, 508), (1159, 502), (1149.5, 493), (1147.5, 484.5), (1143, 481.5), (1138, 474.5), (1120, 457.5), (1112.5, 448), (1111.5, 440), (1104.5, 424)]
SWORD_ARM = [(1588, 418), (1600, 420), (1612, 427), (1618, 434), (1622, 444), (1633, 447), (1628, 458), (1620, 466), (1631, 467), (1641, 478), (1639, 489), (1622, 494), (1612, 503), (1613.5, 513), (1608, 524), (1601, 534), (1592, 540), (1588, 538), (1602, 559), (1594, 569), (1585, 569), (1577, 554), (1570, 551), (1563, 567), (1550, 575), (1455, 674), (1440, 685), (1420, 695), (1396, 704), (1408, 678), (1420, 661), (1537, 545), (1539, 537), (1550, 535), (1557, 527), (1555, 520), (1545, 512), (1539, 509), (1541, 499), (1550, 495), (1557, 499), (1565, 510), (1568, 492), (1567, 487), (1573, 470), (1579, 450), (1583, 430)]
SCABBARD = [(1650, 460), (1665, 463), (1700, 465), (1760, 464), (1760, 492), (1742, 509.5), (1735, 508.5), (1712, 502.5), (1690, 514), (1680, 516), (1668, 520), (1661, 535), (1645, 562), (1633, 580), (1624, 594), (1612, 612), (1600, 633), (1585, 651), (1568, 657), (1561, 650), (1564, 630), (1574, 612), (1599, 560), (1616, 535), (1636, 505), (1639, 494), (1649, 475)]


def mask(size, *polygons, soft=1.2):
    m = Image.new("L", size)
    for q in polygons:
        ImageDraw.Draw(m).polygon([tuple(p) for p in q], fill=255)
    return np.asarray(m.filter(ImageFilter.GaussianBlur(soft))) / 255


def keep(im, m):
    a = np.asarray(im).astype(float).copy()
    a[..., 3] *= m
    return Image.fromarray(a.round().astype(np.uint8), "RGBA")


@lru_cache
def whole(name):
    im = off(FOLDER / f"{name}.png")
    if "-body-" in name or "-hair-" in name:  # the lines round the skin are crimson, his are dark
        a = np.asarray(im).astype(float).copy()
        t = ((95 - a[..., :3].mean(-1)) / 30).clip(0, 1)
        for i, more in ((0, 32), (2, 10)):
            a[..., i] = a[..., i] * (1 - t) + np.minimum(a[..., i], a[..., 1] + more) * t
        im = Image.fromarray(a.round().astype(np.uint8), "RGBA")
    if name == "sample_01":  # magenta left in the small holes of the hem
        a = np.asarray(im).copy()
        a[np.minimum(a[..., 0], a[..., 2]).astype(int) - a[..., 1] > 25, 3] = 0
        im = Image.fromarray(a, "RGBA")
    if name == "18-seer-staff":  # the light round the orb, without the magenta in it
        a = np.asarray(im).astype(float).copy()
        yy, xx = np.mgrid[:a.shape[0], :a.shape[1]]
        d = np.hypot(xx - 868, yy - 420)
        pink = (np.minimum(a[..., 0], a[..., 2]) - a[..., 1] > 70) & (d < 230) & (d > 128)
        a[..., 3] *= np.where(pink, ((175 - d) / 45).clip(0, 1), 1)
        a[..., 0] = np.where(pink, a[..., 0] * .62, a[..., 0])
        im = Image.fromarray(a.astype(np.uint8), "RGBA")
    return im


@lru_cache
def front(name):
    im = whole(name)
    ways = {"12-seer-sleeves": ((-38, 90), (40, 90)), "22-man-bracers": ((-38, 60), (42, 60)), "09-seer-hood": ((0, 0),)}.get(name, ((0, -110),))
    # the far edge of an opening lies behind the neck or the hand as well, so it goes with the back
    shapes = [[(x + dx * i / 8, y + dy * i / 8) for x, y in q] for q, (dx, dy) in zip(HOLES[name], ways) for i in range(9)]
    return keep(im, 1 - mask(im.size, *shapes))


def his(who, shape, *holes, dark=None):
    """A piece of his picture, in body pixels: (picture, the place of its corner). `dark` is painted as the inside of a sleeve."""
    path, scale, shift = HIS[who]
    im = Image.open(path).convert("RGB")
    x0, y0, x1, y1 = (int(f(q[i] for q in shape)) + d for f, i, d in ((min, 0, -4), (min, 1, -4), (max, 0, 5), (max, 1, 5)))
    a = np.asarray(im.crop((x0, y0, x1, y1))).astype(float)
    paper = Image.fromarray(np.pad(((a.min(-1) > 205) & (np.ptp(a, axis=-1) < 32)).astype(np.uint8) * 255, 1, constant_values=255))
    ImageDraw.floodfill(paper, (0, 0), 128)
    paper = Image.fromarray((np.asarray(paper) == 128).astype(np.uint8) * 255)
    near = np.asarray(paper.filter(ImageFilter.MaxFilter(3 if scale > 2 else 7)))[1:-1, 1:-1] > 0
    paper = np.asarray(paper)[1:-1, 1:-1] > 0
    alpha = np.where(paper, 0, np.where(near, ((225 - a.mean(-1)) / 160).clip(0, 1), 1))
    a = np.where((near & ~paper)[..., None], np.minimum(a, 60), a)
    out = Image.fromarray(np.dstack([a, alpha * 255]).astype(np.uint8), "RGBA")
    out = P.big(out, scale) if scale > 2 else out.resize((round(out.width * scale), round(out.height * scale)), Image.Resampling.LANCZOS)
    to = lambda q: [((x - x0) * scale, (y - y0) * scale) for x, y in q]
    if dark:
        out.paste((27, 26, 40, 255), (0, 0), Image.fromarray((mask(out.size, to(dark)) * 255).astype(np.uint8)))
    m = mask(out.size, to(shape))
    if holes:
        m = m * (1 - mask(out.size, *map(to, holes)))
    return keep(out, m), (x0 * scale + shift[0], y0 * scale + shift[1])


class Look:
    def __init__(self, body, who):
        self.out, self.body, self.who = Image.new("RGBA", SIZE), body, who

    def lay(self, im, scale=1.0, frm=(0, 0), to=(0, 0), ink=INK, **k):
        layer = Image.new("RGBA", SIZE)
        put(layer, whole(im) if isinstance(im, str) else im, scale, frm, (to[0] + AT[0], to[1] + AT[1]), **k)
        if ink:
            line = Image.new("RGBA", SIZE, (30, 20, 24, 255))
            line.putalpha(layer.getchannel("A").filter(ImageFilter.MaxFilter(2 * ink + 1)).filter(ImageFilter.GaussianBlur(1)))
            self.out.alpha_composite(line)
        self.out.alpha_composite(layer)

    def part(self, *polygons, without=False):
        im = whole(self.body)
        m = mask(im.size, *polygons)
        return keep(im, 1 - m if without else m)

    def spot(self, x, y):
        _, scale, shift = HIS[self.who]
        return x * scale + shift[0], y * scale + shift[1]

    def his(self, shape, *holes, **k):
        im, to = his(self.who, shape, *holes, **k)
        self.lay(im, to=to, ink=0)

    def line(self, im, a, b, his_a, his_b, **k):
        """A long thing: its points a and b where his picture has them."""
        p, q = self.spot(*his_a), self.spot(*his_b)
        turn = math.degrees(math.atan2(q[1] - p[1], q[0] - p[0]) - math.atan2(b[1] - a[1], b[0] - a[0]))
        self.lay(im, math.dist(p, q) / math.dist(a, b), a, p, turn=turn, **k)

    def wide(self, im, like, left, right, top, **k):
        """As wide as in his picture; `like` is the piece that is measured."""
        box = whole(like).getchannel("A").point(lambda v: 255 * (v > 128)).getbbox()
        self.lay(im, (right - left) * HIS[self.who][1] / (box[2] - box[0]), box[:2], self.spot(left, top), **k)


NECK_M = V([(1296, 430), (1402, 430), (1402, 498), (1424, 505), (1424, 545), (1398, 568), (1350, 566), (1308, 545), (1282, 498), (1300, 488)], 900)
NECK_W = V([(405, 430), (492, 430), (490, 500), (520, 520), (520, 560), (490, 582), (450, 575), (412, 545), (392, 505), (412, 490)])
HEAD = V([(1160, 40), (1560, 40), (1560, 400), (1500, 460), (1420, 482), (1320, 468), (1160, 420)], 900)
ARM_R = [(385, 500), (388, 560), (360, 645), (350, 700), (300, 790), (268, 850), (262, 930), (160, 940), (150, 850), (210, 795), (262, 660), (296, 560), (325, 505)]
ARM_L = [(540, 500), (590, 540), (640, 670), (700, 780), (760, 860), (755, 900), (660, 900), (640, 800), (560, 700), (552, 600)]
LOW_R = [(150, 700), (330, 700), (330, 780), (300, 940), (140, 950)]


def seer():
    k = Look("01-body-woman", 0)
    sleeves = whole("12-seer-sleeves")
    half = lambda im, right: keep(im, mask(im.size, [(0, 0), (830, 0), (830, 2496), (0, 2496)] if right else [(830, 0), (1664, 0), (1664, 2496), (830, 2496)], soft=0))
    k.lay("16-seer-cape", 1.02, (822, 916), (850, 940))
    k.lay("09-seer-hood", .74, (745, 1180), (925, 625), flip=True)
    k.lay(k.part(V(ARM_R), V(LOW_R), V(ARM_L), [(1200, 1300), (1664, 1300), (1664, 1850), (1200, 1850)], [(0, 850), (600, 850), (500, 1850), (0, 1850)], without=True))
    k.lay("15-seer-boots"), k.lay("14-seer-skirt"), k.lay("11-seer-tunic"), k.lay(k.part(NECK_W), ink=0), k.lay(front("11-seer-tunic"), ink=0)
    k.lay(half(sleeves, False)), k.his(SEER_HAND, RING_HOLE), k.lay(half(front("12-seer-sleeves"), False), ink=0)
    globe = whole("19-seer-astrolabe")  # the ring is the one in her hand
    k.lay(keep(globe, 1 - mask(globe.size, [(0, 0), (1664, 0), (1664, 700), (897, 700), (890, 612), (780, 612), (780, 700), (0, 700)])), .268, (826, 1391), k.spot(1226, 1460))
    k.lay("13-runic-belt", .56, (884, 945), (850, 1370)), k.lay("20-seer-lantern", .30, (833, 1200), (1090, 1480))
    k.his(SEER_SLEEVE, dark=SEER_OPENING), k.his(SEER_FIST)
    # his cape over the raised arm; of the old one only the open collar and what is seen between the two halves
    middle = lambda im: keep(im, mask(im.size, [(650, 0), (1070, 0), (1070, 2496), (650, 2496)], soft=0))
    k.lay(middle(whole("10-seer-mantle")), .68, (848, 870), (850, 925), ink=0), k.lay(k.part(NECK_W), ink=0), k.lay(middle(front("10-seer-mantle")), .68, (848, 870), (850, 925), ink=0)
    k.his(SEER_CAPE)
    k.lay(k.part(V([(270, 60), (650, 60), (650, 380), (600, 440), (510, 482), (420, 462), (270, 420)])), ink=0), k.lay("08-hair-front-seer", ink=0)
    k.lay(front("09-seer-hood"), .74, (745, 1180), (925, 625), flip=True, ink=0)
    k.line("18-seer-staff", (868, 420), (820, 2393), (358, 305), (470, 1885), ink=0)
    k.his(SEER_FIST)
    return k.out


def man(who):
    k = Look("02-body-man", who)
    arms = V([(x + 897, y) for x, y in ARM_R], 900), V([(x + 900, y) for x, y in ARM_L], 900)
    legs = [(490, 1640), (1240, 1640), (1240, 2496), (490, 2496)]
    if who == 1:
        k.wide("sample_01", "sample_01", 888, 1176, 295)
    rest = [[(150, 1200), (520, 1200), (520, 1900), (150, 1900)], [(1230, 1200), (1664, 1200), (1664, 1900), (1180, 1900)], [(1010, 860), (1400, 860), (1400, 1300), (1060, 1300)]]
    k.lay(k.part(legs, *arms, *rest[:2 if who == 1 else 3], without=True))
    k.lay("24-man-boots", .735, (846, 905), (832, 1345))
    if who == 1:
        fit = "23-man-leggings", .66, (860, 880), (832, 905)
        k.lay(fit[0], *fit[1:]), k.lay(k.part(NECK_M), ink=0), k.lay(front(fit[0]), *fit[1:], ink=0)
        k.his(RANGER_R), k.his(RANGER_L)
        cloak = whole("sample_01")
        neck = [[(x, y - 14 * i) for x, y in CLOAK_NECK] for i in range(9)]
        k.wide(keep(cloak, mask(cloak.size, CLOAK_WRAP) * (1 - mask(cloak.size, *neck))), "sample_01", 888, 1176, 295)
        k.line("25-man-war-axe", (832, 125), (832, 2363), (827.5, 71), (884, 717))
        k.his([(x, y) for x, y in RANGER_R if x < 886])
    else:
        fit = "sample_03", .60, (855, 890), (832, 935)
        bare = k.part(arms[0])
        k.lay(keep(bare, 1 - mask(bare.size, [(0, 1350), (900, 1350), (900, 1900), (0, 1900)])))
        k.lay(fit[0], *fit[1:]), k.lay(k.part(NECK_M), ink=0), k.lay(front(fit[0]), *fit[1:], ink=0)
        k.his(SCABBARD), k.his(SWORD_ARM)
        k.wide(front("21-man-pauldrons"), "21-man-pauldrons", 1580, 1804, 316)
        k.wide("sample_02", "sample_02", 1742, 1907, 387)
    k.lay(k.part(HEAD), ink=0), k.lay("27-man-hair", ink=0)
    return k.out


def one(who):
    return man(who) if who else seer()


if __name__ == "__main__":
    with ProcessPoolExecutor(3) as pool:
        ims = list(pool.map(one, range(3)))
    out = Image.new("RGBA", (SIZE[0] * 3, SIZE[1]), (250, 246, 238, 255))
    for i, im in enumerate(ims):
        out.alpha_composite(im, (i * SIZE[0], 0))
    out.convert("RGB").resize((3450, round(SIZE[1] / 2)), Image.Resampling.LANCZOS).save(sys.argv[2])
