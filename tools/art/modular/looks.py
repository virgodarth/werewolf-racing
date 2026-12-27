#!/usr/bin/env python3
"""Whole characters from Virgo's large painted parts (2026-12-27). Usage: looks.py FOLDER OUT.png
Clothes are open: each has a back and a front, and the neck, the wrist or the hand comes out between them.
Virgo corrected the first picture and then painted each of the three large (*-by-virgo.webp): hands, sleeves, capes, armour, sword and
shield are cut from those, and the other pieces stand where he put them. His fighter has a smaller head and longer legs than the other
two; only his outfit is taken, on the shared chibi head and legs."""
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
HER, RANGER, FIGHTER = (FOLDER.parent / f"{n}-by-virgo.webp" for n in ("seer", "ranger", "fighter"))
# his pictures to body pixels, measured on the heads (the fighter: on collar and belt): (picture, scale, shift) of the Seer, the ranger and the fighter
HIS = ((HER, 1.3021, (-283.5, -96.5)), (RANGER, 1.8519, (-121.5, -104.4)), (FIGHTER, 1.25, (-96, 264)))
INK = 4  # his outline is this much stronger than the painted parts
SIZE, AT = (2300, 2840), (440, 220)
px = lambda points, box, k: [(box[0] + x / k, box[1] + y / k) for x, y in points]
V = lambda points, x0=0: [((x - x0) * 1.861, (y - 20) * 1.861) for x, y in points]  # from the overview sheet of the two bodies
# where one looks into a garment, in the pixels of its picture
HOLES = {
    "23-man-leggings": [[(682, 798), (700, 835), (783, 942), (817, 925), (917, 971), (935, 1010), (960, 1062), (985, 1062), (992, 1000), (1000, 971), (1049, 925), (1054, 867), (989, 815), (885, 792), (769, 784)]],
    "12-seer-sleeves": [px([(45, 915), (110, 905), (170, 935), (240, 1000), (275, 1070), (285, 1140), (300, 1200), (300, 1240), (275, 1255), (215, 1235), (145, 1150), (95, 1085), (55, 985)], (320, 880), 1.6),
                        px([(565, 858), (572, 880), (560, 960), (510, 1060), (440, 1170), (385, 1230), (368, 1225), (378, 1150), (400, 1040), (430, 960), (480, 900), (530, 865)], (960, 880), 1.684)],
    "22-man-bracers": [px([(88, 600), (130, 595), (205, 610), (275, 640), (312, 670), (305, 690), (260, 695), (180, 680), (110, 640)], (340, 1220), 2.4615), px([(375, 605), (395, 560), (425, 540), (490, 525), (560, 495), (570, 510), (530, 560), (470, 600), (400, 620)], (1060, 1200), 2.4615)],
    "11-seer-tunic": [px([(232, 55), (290, 50), (370, 63), (420, 90), (425, 110), (400, 125), (395, 185), (380, 180), (355, 120), (290, 100), (245, 80)], (560, 780), 1.185)],
    "10-seer-mantle": [px([(92, 100), (130, 62), (250, 40), (380, 45), (480, 80), (548, 140), (540, 185), (470, 245), (430, 380), (410, 378), (370, 255), (340, 240), (200, 200), (120, 150)], (640, 760), 1.524)],
    "09-seer-hood": [[((x - 1040) * 3.237, (y - 20) * 3.237) for x, y in [(1190, 228), (1240, 240), (1300, 270), (1335, 296), (1348, 330), (1362, 372), (1380, 378), (1412, 460), (1395, 492), (1330, 520), (1258, 556), (1200, 505), (1135, 480), (1112, 440), (1125, 320), (1145, 260)]]],
}
# from his corrected picture, in its own pixels
SEER_FIST = [(327, 946), (331, 935), (341, 929), (355, 927), (368, 933), (380, 938), (392, 929), (404, 920), (420, 924), (443, 936), (455, 953), (463, 966), (470, 982), (480, 988), (487, 1005), (491, 1025), (493, 1069), (470, 1061), (448, 1056), (430, 1060), (424, 1060), (424, 1046), (419, 1030), (418, 1005), (413, 985), (411, 963), (395, 967), (388, 967), (401, 974), (407, 981), (406, 991), (401, 996), (407, 1003), (404, 1012), (397, 1017), (398, 1025), (394, 1033), (380, 1038), (361, 1042), (357, 1048), (347, 1043), (341, 1032), (340, 1020), (334, 1011), (333, 1000), (335, 994), (329, 985), (328, 975), (332, 965)]
SEER_SLEEVE = [(457, 962), (472, 957), (490, 961), (510, 967), (540, 974), (600, 974), (625, 984), (655, 1019), (680, 1059), (706, 1110), (690, 1111), (660, 1131), (620, 1156), (600, 1163), (560, 1187), (520, 1211), (495, 1224), (478, 1228), (465, 1221), (453, 1200), (441, 1160), (433, 1110), (432, 1070), (435, 1056), (447, 1053)]
SEER_OPENING = [(466, 973), (478, 984), (487, 1003), (491.5, 1025), (493, 1070), (491, 1110), (480, 1075), (447, 1066), (441, 1056), (452, 1000)]  # where the wrist hides the inside of the sleeve
SEER_HAND = [(1190, 1157), (1215, 1177), (1245, 1196), (1261, 1211), (1268, 1235), (1275, 1258), (1269, 1268), (1266, 1275), (1267, 1290), (1263, 1306), (1250, 1317), (1222, 1318), (1207, 1309), (1198, 1293), (1196, 1285), (1185, 1280), (1175, 1263), (1171, 1254), (1181, 1247), (1169, 1238), (1159, 1223), (1156, 1208), (1162, 1190), (1174, 1172)]
SEER_CAPE = [(640, 832), (665, 808), (700, 800), (780, 815), (840, 825), (900, 835), (940, 862), (960, 878), (985, 850), (1030, 825), (1090, 817), (1118, 829), (1107, 857), (1097, 862), (1098, 876), (1091, 884), (1099, 900), (1114, 930), (1132, 963), (1152, 989), (1170, 1021), (1150, 1050), (1130, 1045), (1127, 1060), (1105, 1082), (1070, 1100), (1074, 1120), (1060, 1137), (1030, 1150), (1021, 1144), (1019, 1156), (977, 1182), (972, 1165), (964, 1110), (956, 1050), (946, 985), (940, 962), (907, 955), (902, 1010), (893, 1100), (884, 1186), (865, 1184), (845, 1179), (838, 1167), (828, 1164), (822, 1177), (790, 1167), (760, 1152), (749, 1137), (735, 1122), (700, 1111), (678, 1094), (653, 1056), (628, 1016), (598, 987), (580, 977), (555, 980), (541, 980), (541, 953), (590, 928), (603, 913), (634, 866), (629, 840)]
RING_HOLE = [(1213, 1286), (1230, 1288), (1249, 1284), (1246, 1295), (1239, 1303), (1236, 1299), (1226, 1299), (1220, 1303), (1214, 1295)]
RANGER_R = [(144.6, 673.5), (156.6, 663.4), (171.4, 663.4), (184.4, 668.9), (195.5, 654.1), (208.4, 655.0), (223.2, 658.7), (236.1, 680.0), (243.5, 681.8), (263.9, 683.7), (286.1, 680.9), (302.7, 680.9), (317.5, 669.8), (332.3, 671.7), (347.1, 682.8), (361.9, 699.4), (373.9, 719.8), (356.4, 740.1), (341.6, 764.1), (334.2, 768.8), (315.7, 768.8), (310.1, 772.5), (291.6, 768.8), (273.1, 764.1), (245.4, 757.7), (228.8, 755.8), (223.2, 751.2), (210.3, 752.1), (209.3, 725.3), (208.4, 697.6), (204.7, 686.5), (193.6, 690.2), (201.0, 695.7), (202.9, 705.0), (200.1, 709.6), (202.9, 716.1), (201.0, 725.3), (197.3, 729.0), (198.2, 738.3), (193.6, 745.7), (171.4, 752.1), (164.0, 752.1), (155.7, 740.1), (148.3, 725.3), (148.3, 714.2), (144.6, 703.1), (146.5, 688.3), (144.6, 680.9)]
RANGER_L = [(643.0, 717.9), (667.1, 708.7), (689.3, 693.9), (704.1, 713.3), (717.0, 713.3), (726.3, 725.3), (744.7, 760.4), (763.2, 797.4), (771.6, 810.4), (771.6, 819.6), (797.5, 845.5), (806.7, 867.7), (809.5, 882.5), (801.2, 901.0), (792.8, 913.0), (785.4, 911.2), (770.6, 918.6), (763.2, 914.0), (752.1, 914.0), (747.5, 904.7), (738.3, 901.0), (736.4, 889.9), (744.7, 888.1), (742.9, 877.0), (725.3, 860.3), (721.6, 844.6), (713.3, 839.1), (704.1, 826.1), (670.8, 794.7), (656.9, 777.1), (655.1, 762.3), (642.1, 732.7)]
RANGER_CLOAK = [(476, 488), (440, 490), (430, 496), (420, 508), (397, 511), (384, 526), (360, 538), (355, 559), (341, 574), (328, 600), (325, 614), (305, 627), (303, 647), (286, 661), (283, 686), (286, 688), (300, 681), (312, 673), (326, 670), (342, 671), (358, 675), (385, 681), (410, 685), (440, 688), (469, 687), (480, 677), (493, 667), (497, 675), (508, 674), (525, 668), (560, 649), (589, 617), (596, 634), (602, 647), (607, 640), (604, 616), (625, 632), (650, 657), (680, 683), (690, 694), (697, 706), (702, 716), (709, 708), (711, 695), (709, 677), (699, 659), (699, 639), (688, 627), (684, 610), (679, 589), (665, 565), (663, 554), (651, 541), (637, 536), (629, 520), (620, 514), (600, 510), (588, 506), (566, 512), (560, 520), (562, 532), (578, 545), (582, 551), (572, 563), (540, 558), (500, 545), (478, 520), (474, 505)]
RANGER_SLEEVES = [(300, 672), (330, 676), (350, 690), (366, 716), (358, 732), (352, 742), (372, 750), (388, 752), (396, 745), (404, 726), (416, 700), (425, 680), (385, 672)], [(636, 648), (638, 690), (636, 722), (650, 726), (665, 720), (680, 705), (688, 697), (695, 706), (699, 712), (706, 690), (680, 672)]
SWORD_ARM = [(442, 752), (437, 775), (418, 800), (411, 822), (390, 837), (388, 845), (389, 880), (384, 903), (384, 922), (380, 975), (375, 985), (376, 1010), (369, 1035), (371, 1043), (379, 1049), (377, 1090), (371, 1112), (371, 1120), (345, 1107), (330, 1096), (318, 1097), (307, 1114), (306, 1133), (316, 1143), (340, 1144), (360, 1156), (369, 1166), (361, 1190), (353, 1203), (333, 1212), (334, 1235), (322, 1262), (213, 1488), (128, 1643), (108, 1744), (135, 1738), (207, 1662), (352, 1392), (407, 1292), (414, 1241), (427, 1213), (434, 1206), (455, 1217), (471, 1241), (482, 1251), (499, 1245), (510, 1216), (490, 1203), (471, 1189), (455, 1171), (465, 1168), (471, 1153), (485, 1143), (487, 1129), (496, 1119), (494, 1105), (500, 1092), (499, 1078), (493, 1067), (501, 1045), (521, 1012), (529, 1004), (544, 1001), (550, 985), (547, 969), (535, 963), (520, 956), (508, 947), (494, 953), (485, 966), (487, 980), (484, 995), (474, 1010), (467, 1022), (468, 1012), (475, 1002), (476, 985), (486, 965), (496, 945), (505, 931), (515, 913), (519, 899), (526, 886), (523, 874), (517, 870), (521, 845), (536, 811), (546, 795), (540, 775), (520, 765), (480, 755)]
ARMOUR = [(397, 590), (404, 569), (420, 566), (450, 559), (478, 539), (488, 531), (470, 531), (461, 505), (464, 491), (481, 487), (487, 467), (505, 462), (523, 471), (528, 491), (540, 502), (557, 494), (571, 461), (590, 455), (610, 464), (620, 470), (631, 454), (660, 449), (690, 450), (698, 452), (703, 462), (720, 480), (755, 490), (768, 512), (783, 531), (795, 533), (800, 510), (799, 480), (806, 466), (818, 456), (850, 457), (866, 477), (882, 479), (905, 467), (923, 477), (937, 494), (960, 504), (991, 524), (1011, 554), (1031, 594), (1046, 614), (1059, 632), (1056, 646), (1036, 655), (1041, 672), (1049, 690), (1043, 702), (1050, 720), (1000, 740), (960, 780), (940, 800), (915, 830), (905, 880), (895, 950), (897, 1040), (905, 1110), (905, 1122), (880, 1135), (850, 1141), (846, 1123), (806, 1116), (805, 1141), (795, 1146), (765, 1141), (735, 1139), (715, 1126), (712, 1119), (702, 1131), (660, 1126), (630, 1116), (595, 1113), (597, 1080), (576, 1103), (570, 1105), (550, 1093), (560, 1060), (550, 1040), (548, 1020), (555, 985), (555, 970), (561, 950), (574, 929), (595, 924), (600, 924), (600, 870), (603, 841), (589, 833), (577, 790), (574, 772), (569, 809), (560, 813), (545, 804), (535, 795), (525, 788), (505, 778), (480, 775), (463, 799), (455, 777), (445, 763), (435, 766), (425, 777), (417, 766), (416, 753), (398, 745), (409, 725), (408, 710), (423, 700), (414, 690), (417, 675), (434, 664), (443, 645), (433, 629), (420, 631), (411, 622), (409, 605), (397, 600)]
SHIELD = [(1042, 705), (1000, 727), (960, 769), (929, 815), (909, 860), (894, 905), (889, 960), (892, 1030), (904, 1090), (924, 1145), (954, 1196), (1000, 1239), (1025, 1253), (1050, 1265), (1080, 1275), (1110, 1280), (1140, 1280), (1165, 1277), (1187, 1270), (1215, 1256), (1237, 1234), (1261, 1218), (1280, 1196), (1296, 1172), (1309, 1148), (1320, 1124), (1327, 1098), (1333, 1074), (1338, 1050), (1340, 1026), (1341, 1003), (1341, 979), (1339, 956), (1335, 933), (1331, 909), (1325, 886), (1313, 864), (1306, 840), (1294, 816), (1280, 793), (1263, 771), (1243, 750), (1220, 732), (1194, 719), (1167, 703), (1137, 696), (1100, 694)]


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
    paper = Image.fromarray(np.pad(((a.min(-1) > 205) & (np.ptp(a, axis=-1) < 32)).astype(np.uint8) * 255, 1, constant_values=255)).copy()  # a copy: the fill cannot write into the array
    ImageDraw.floodfill(paper, (0, 0), 128)
    assert paper.getpixel((0, 0)) == 128
    paper = Image.fromarray((np.asarray(paper) == 128).astype(np.uint8) * 255)
    near = np.asarray(paper.filter(ImageFilter.MaxFilter(7)))[1:-1, 1:-1] > 0
    paper = np.asarray(paper)[1:-1, 1:-1] > 0
    alpha = np.where(paper, 0, np.where(near, ((225 - a.mean(-1)) / 160).clip(0, 1), 1))
    a = np.where((near & ~paper)[..., None], np.minimum(a, 60), a)
    out = Image.fromarray(np.dstack([a, alpha * 255]).astype(np.uint8), "RGBA")
    out = out.resize((round(out.width * scale), round(out.height * scale)), Image.Resampling.LANCZOS)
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

    def his(self, shape, *holes, pivot=(0, 0), turn=0, **k):
        im, to = his(self.who, shape, *holes, **k)
        x, y = self.spot(*pivot)
        self.lay(im, frm=(x - to[0], y - to[1]), to=(x, y), turn=turn, ink=0)

    def line(self, im, a, b, his_a, his_b, **k):
        """A long thing: its points a and b where his picture has them."""
        p, q = self.spot(*his_a), self.spot(*his_b)
        turn = math.degrees(math.atan2(q[1] - p[1], q[0] - p[0]) - math.atan2(b[1] - a[1], b[0] - a[0]))
        self.lay(im, math.dist(p, q) / math.dist(a, b), a, p, turn=turn, **k)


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
    cloak = whole("sample_01")  # only what hangs behind him
    k.lay(keep(cloak, mask(cloak.size, [(0, 960), (1664, 960), (1664, 2496), (0, 2496)])), .788, (206, 421), (326, 811))
    if who == 1:
        k.lay(k.part([(490, 1640), (1240, 1640), (1240, 2496), (490, 2496)], *(V([(x + 897, y) for x, y in arm], 900) for arm in (ARM_R, ARM_L)), [(150, 1200), (520, 1200), (520, 1900), (150, 1900)], [(1230, 1200), (1664, 1200), (1664, 1900), (1180, 1900)], without=True))
    k.lay("24-man-boots", .735, (846, 905), (832, 1345))
    if who == 1:
        fit = "23-man-leggings", .66, (860, 880), (832, 905)
        bare = lambda im: keep(im, 1 - mask(im.size, [(0, 0), (562, 0), (562, 1600), (0, 1600)], [(1228, 0), (1664, 0), (1664, 1600), (1228, 1600)]))
        k.lay(bare(whole(fit[0])), *fit[1:]), k.lay(k.part(NECK_M), ink=0), k.lay(bare(front(fit[0])), *fit[1:], ink=0)
        for shape in (*RANGER_SLEEVES, RANGER_R, RANGER_L, RANGER_CLOAK):
            k.his(shape)
        k.line("25-man-war-axe", (832, 125), (832, 2363), (129.8, 79.9), (234.3, 1274.6))
        k.his([(x, y) for x, y in RANGER_R if x < 238])
    else:
        k.lay(k.part(NECK_M), ink=0)
        k.his(SWORD_ARM, pivot=(490, 790), turn=8), k.his(ARMOUR), k.his(SHIELD)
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
