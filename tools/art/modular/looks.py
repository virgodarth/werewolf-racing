#!/usr/bin/env python3
"""Whole characters from Virgo's large painted parts (2026-12-27). Usage: looks.py FOLDER OUT.png
Clothes are open: each has a back and a front, and the neck, the wrist or the hand comes out between them. A hand that holds
a staff is in two layers as well: the palm behind the staff, thumb and fingers in front of it."""
import math
import sys
from functools import lru_cache
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

HERE = Path(__file__).parent
sys.path.insert(0, str(HERE))
from painted import P, off, put  # noqa: E402

FOLDER = Path(sys.argv[1])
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
GRIP = {  # the first hand of each sheet: thumb and fingers; where the wrist ends; which way the hand points; how the staff leans in it
    "man": ("03-hands-man", px([(72, 165), (100, 112), (150, 106), (208, 118), (208, 165), (260, 158), (320, 138), (358, 165), (342, 230), (325, 265), (297, 275), (302, 360), (287, 445), (257, 482), (240, 527), (90, 527), (58, 480), (36, 440), (26, 380), (42, 290), (48, 240), (92, 215)], (80, 440), 1.185), (492, 992), 147, 5, (240, 735), False),
    "woman": ("03-hands-woman", px([(290, 150), (370, 128), (430, 84), (500, 80), (540, 130), (530, 185), (580, 200), (572, 268), (604, 300), (595, 365), (562, 490), (545, 505), (400, 500), (356, 445), (340, 380), (340, 345), (362, 240), (318, 215)], (80, 440), 1.3333), (188, 975), 148, 8, (440, 690), True)}
JOINT = lambda x, y: (847 + 5.45 * (x - 411), 900 + 5.52 * (y - 342))
ELBOW, WRIST = JOINT(359, 411), JOINT(340, 448)
FORE = math.degrees(math.atan2(ELBOW[0] - WRIST[0], WRIST[1] - ELBOW[1]))  # 0 down, 90 to the left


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
    if name == "03-hands-man":  # the pink scrap where the stick goes through
        a = np.asarray(im).astype(int).copy()
        a[(np.minimum(a[..., 0], a[..., 2]) - a[..., 1] > 12) & (a[..., 0] - a[..., 1] > 70), 3] = 0
        im = Image.fromarray(a.astype(np.uint8), "RGBA")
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


def bent(im, turn, band=70):
    """An arm or a sleeve bent at the right elbow, clockwise, in a soft curve."""
    b = P.bled(np.asarray(im).astype(float))
    h, w = b.shape[:2]
    yy, xx = np.mgrid[:h + 200, -500:w].astype(float)
    way = np.array([WRIST[0] - ELBOW[0], WRIST[1] - ELBOW[1]]) / math.dist(WRIST, ELBOW)
    dx, dy = xx - ELBOW[0], yy - ELBOW[1]
    a = np.full(xx.shape, math.radians(turn))
    for _ in range(14):
        c, s = np.cos(a), np.sin(a)
        qx, qy = c * dx + s * dy, -s * dx + c * dy
        t = ((qx * way[0] + qy * way[1]) / band * .5 + .5).clip(0, 1)
        a = a * .5 + math.radians(turn) * (t * t * (3 - 2 * t)) * .5
    c, s = np.cos(a), np.sin(a)
    x, y = c * dx + s * dy + ELBOW[0], -s * dx + c * dy + ELBOW[1]
    out = P.at(b, x, y)
    out[..., 3] *= (x > 0) & (y > 0) & (x < w - 1) & (y < h - 1)
    return P.rgba_image(out), (500, 0)  # wider to the left: the point (500, 0) is its old corner


class Look:
    def __init__(self, body):
        self.out, self.body = Image.new("RGBA", SIZE), body
        self.turn = 0

    def lay(self, im, scale=1.0, frm=(0, 0), to=(0, 0), **k):
        put(self.out, whole(im) if isinstance(im, str) else im, scale, frm, (to[0] + AT[0], to[1] + AT[1]), **k)

    def part(self, *polygons, without=False):
        im = whole(self.body)
        m = mask(im.size, *polygons)
        return keep(im, 1 - m if without else m)

    def hand(self, who, forearm, tilt, item, grip, scale=.42):
        """(palm, item, fingers): call each when its layer is due."""
        sheet, fingers, wrist, points, leans, stick, flip = GRIP[who]
        im = whole(sheet)
        only = mask(im.size, [(0, 380), (600, 380), (600, 1110), (0, 1110)], soft=0)
        hand = forearm + 24  # the wrist bends a little
        turn = hand - points
        end = (ELBOW[0] - math.sin(math.radians(forearm)) * math.dist(ELBOW, WRIST) * .88, ELBOW[1] + math.cos(math.radians(forearm)) * math.dist(ELBOW, WRIST) * .88)
        c, s = math.cos(math.radians(turn)), math.sin(math.radians(turn))
        dx, dy = (stick[0] - wrist[0]) * (-1 if flip else 1), stick[1] - wrist[1]
        hold = (end[0] + scale * (c * dx - s * dy), end[1] + scale * (s * dx + c * dy))
        place = dict(scale=scale, frm=wrist, to=end, flip=flip, turn=turn)
        return (lambda: self.lay(keep(im, only), **place), lambda: self.lay(item, 1.0, grip, hold, turn=tilt), lambda: self.lay(keep(im, only * mask(im.size, fingers)), **place))


NECK_M = V([(1296, 430), (1402, 430), (1402, 498), (1424, 505), (1424, 545), (1398, 568), (1350, 566), (1308, 545), (1282, 498), (1300, 488)], 900)
NECK_W = V([(405, 430), (492, 430), (490, 500), (520, 520), (520, 560), (490, 582), (450, 575), (412, 545), (392, 505), (412, 490)])
HEAD = V([(1160, 40), (1560, 40), (1560, 400), (1500, 460), (1420, 482), (1320, 468), (1160, 420)], 900)
ARM_R = [(385, 500), (388, 560), (360, 645), (350, 700), (300, 790), (268, 850), (262, 930), (160, 940), (150, 850), (210, 795), (262, 660), (296, 560), (325, 505)]
ARM_L = [(540, 500), (590, 540), (640, 670), (700, 780), (760, 860), (755, 900), (660, 900), (640, 800), (560, 700), (552, 600)]
LOW_R = [(150, 700), (330, 700), (330, 780), (300, 940), (140, 950)]


def seer():
    k = Look("01-body-woman")
    bend = 70
    sleeves = whole("12-seer-sleeves")
    half = lambda im, right: keep(im, mask(im.size, [(0, 0), (830, 0), (830, 2496), (0, 2496)] if right else [(830, 0), (1664, 0), (1664, 2496), (830, 2496)], soft=0))
    back_r, o = bent(half(sleeves, True), bend, 110)
    front_r, _ = bent(half(front("12-seer-sleeves"), True), bend, 110)
    k.lay("16-seer-cape", 1.02, (822, 916), (850, 940))
    k.lay("09-seer-hood", .74, (745, 1180), (925, 625), flip=True)
    k.lay(k.part(V(LOW_R), without=True))
    k.lay("15-seer-boots"), k.lay("14-seer-skirt"), k.lay("11-seer-tunic"), k.lay(k.part(NECK_W)), k.lay(front("11-seer-tunic"))
    k.lay(half(sleeves, False))
    k.lay("19-seer-astrolabe", .27, (836, 480), (1318, 1560))
    k.lay(k.part(V(ARM_L))), k.lay(half(front("12-seer-sleeves"), False))
    k.lay("13-runic-belt", .56, (884, 945), (850, 1370)), k.lay("20-seer-lantern", .30, (833, 1200), (1090, 1480))
    palm, staff, fingers = k.hand("woman", FORE + bend, -5, "18-seer-staff", (832, 1330), .40)
    k.lay(back_r, frm=o), palm(), k.lay(front_r, frm=o)
    k.lay("10-seer-mantle", .68, (848, 870), (850, 925)), k.lay(k.part(NECK_W)), k.lay(front("10-seer-mantle"), .68, (848, 870), (850, 925))
    k.lay("17-seer-amulet", .2, (916, 493), (850, 965))
    k.lay(k.part(V([(270, 60), (650, 60), (650, 380), (600, 440), (510, 482), (420, 462), (270, 420)]))), k.lay("08-hair-front-seer")
    k.lay(front("09-seer-hood"), .74, (745, 1180), (925, 625), flip=True)
    staff(), fingers()
    return k.out


def man(top, pads, cloak, weapon):
    k = Look("02-body-man")
    bend = 70 if weapon else 0
    fit = ("23-man-leggings", .66, (860, 880), (832, 905)) if top == "shirt" else ("sample_03", .60, (855, 890), (832, 935))
    if cloak:
        k.lay("sample_01", .98, (870, 480), (828, 935))
    arm_r, arm_l = k.part(V([(x + 897, y) for x, y in ARM_R], 900)), k.part(V([(x + 900, y) for x, y in ARM_L], 900))
    low = V([(x + 897, y) for x, y in LOW_R], 900)
    k.lay(k.part([(490, 1640), (1240, 1640), (1240, 2496), (490, 2496)], *([low] if weapon else []), without=True))
    k.lay("24-man-boots", .735, (846, 905), (832, 1345))
    brace = whole("22-man-bracers")
    side = lambda im, right: keep(im, mask(im.size, [(0, 0), (830, 0), (830, 2496), (0, 2496)] if right else [(830, 0), (1664, 0), (1664, 2496), (830, 2496)], soft=0))
    if weapon:
        # the arm up to the wrist, bent
        no_hand = keep(arm_r, 1 - mask(arm_r.size, [(200, 1470), (620, 1530), (620, 1800), (200, 1800)]))
        a, o = bent(no_hand, bend)
        k.lay(a, frm=o)
    k.lay(*fit), k.lay(k.part(NECK_M)), k.lay(front(fit[0]), *fit[1:])
    if pads:
        k.lay(front("21-man-pauldrons"), .66, (930, 874), (832, 935))
    if weapon:
        palm, item, fingers = k.hand("man", FORE + bend, -5, weapon, (832, 1300))
        turned = dict(frm=ELBOW, to=ELBOW, turn=bend)
        k.lay(side(brace, True), **turned), palm(), k.lay(side(front("22-man-bracers"), True), **turned), item(), fingers()
    else:
        k.lay(side(brace, True)), k.lay(keep(arm_r, mask(arm_r.size, [(0, 1380), (700, 1380), (700, 1900), (0, 1900)]))), k.lay(side(front("22-man-bracers"), True))
    k.lay(side(brace, False)), k.lay(keep(arm_l, mask(arm_l.size, [(1000, 1360), (1664, 1360), (1664, 1900), (1000, 1900)]))), k.lay(side(front("22-man-bracers"), False))
    if not weapon:  # strapped to the forearm: it hides forearm and hand
        k.lay("sample_02", .56, (840, 1270), (1235, 1450))
    k.lay(k.part(HEAD)), k.lay("27-man-hair")
    return k.out


if __name__ == "__main__":
    ims = [seer(), man("shirt", False, True, "25-man-war-axe"), man("armour", True, False, None)]
    out = Image.new("RGBA", (SIZE[0] * 3, SIZE[1]), (250, 246, 238, 255))
    for i, im in enumerate(ims):
        out.alpha_composite(im, (i * SIZE[0], 0))
    out.convert("RGB").resize((3450, round(SIZE[1] / 2)), Image.Resampling.LANCZOS).save(sys.argv[2])
