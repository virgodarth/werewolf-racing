"""Virgo's painted views -> one wrap-round texture for each piece (left to right: her back, right side, front, left side, back).

Usage: unwrap.py SHEETS OUT     writes OUT/<role>-w-<piece>.png
Each view names the picture, the way she is turned (degrees: 0 front, 90 her left side, -90 her right side), the piece's
left and right edge on some rows, and the outline of the paint that belongs to it. What no view shows is taken from the other
side, then filled from the paint around it.
"""
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

sys.path.insert(0, str(Path(__file__).parents[1] / "sheet_cut"))
from sheet import key_out  # noqa: E402

SHEETS, OUT = Path(sys.argv[1]), Path(sys.argv[2])
W, H = 1536, 768
G, GP, N, NP = "V050.webp", "V050-portrait.webp", "N180.webp", "N180-portrait.webp"
FRONT, RIGHT, BACK = 18, -90, -150
PIECES = {
    "V050-w-face": [(GP, FRONT, [(330, 790, 1224), (830, 790, 1224)], [[(740, 420), (850, 335), (1000, 335), (1080, 400), (1140, 470), (1180, 600), (1205, 700), (1190, 780), (1100, 828), (960, 828), (850, 780), (790, 700), (770, 560)]])],
    "V050-w-hood": [
        (GP, FRONT, [(200, 1000, 1160), (250, 900, 1240), (320, 810, 1310), (400, 740, 1350), (500, 720, 1370), (650, 700, 1385), (750, 690, 1390), (850, 760, 1300), (880, 850, 1250)],
         [[(870, 300), (1000, 220), (1120, 200), (1300, 280), (1350, 400), (1360, 480), (1375, 700), (1370, 760), (1250, 870), (1215, 860), (1265, 760), (1255, 640), (1200, 560), (1190, 470), (1130, 430), (1070, 370), (960, 310), (880, 320)]]),
        (G, RIGHT, [(45, 1770, 1800), (60, 1745, 1835), (80, 1735, 1852), (110, 1728, 1860), (150, 1720, 1862), (170, 1735, 1850), (180, 1750, 1840)],
         [[(1790, 47), (1850, 70), (1846, 80), (1815, 103), (1800, 138), (1788, 176), (1755, 172), (1727, 152), (1728, 110), (1740, 70)]]),
        (G, BACK, [(45, 1130, 1165), (60, 1110, 1185), (80, 1104, 1200), (100, 1100, 1205), (150, 1090, 1217), (170, 1110, 1205), (178, 1130, 1190)],
         [[(1145, 46), (1190, 65), (1210, 90), (1216, 150), (1190, 172), (1115, 174), (1090, 150), (1100, 115), (1108, 70)]])],
    "V050-w-mantle": [
        (GP, FRONT, [(860, 860, 1200), (1000, 780, 1340), (1130, 740, 1390)], [[(1180, 880), (1250, 900), (1310, 980), (1375, 1080), (1270, 1100), (1210, 1040), (1160, 985)], [(745, 930), (800, 900), (800, 1030), (770, 1010)]]),
        (G, RIGHT, [(178, 1760, 1835), (210, 1750, 1840), (246, 1738, 1845)], [[(1760, 182), (1805, 182), (1832, 200), (1800, 212), (1760, 243), (1740, 236), (1750, 205)]]),
        (G, BACK, [(176, 1115, 1190), (200, 1100, 1205), (225, 1090, 1212), (248, 1095, 1210)], [[(1115, 180), (1190, 180), (1210, 206), (1190, 220), (1175, 236), (1135, 246), (1094, 218), (1105, 195)]])],
    "V050-w-cape": [
        (G, RIGHT, [(178, 1755, 1845), (240, 1745, 1850), (300, 1725, 1850), (345, 1712, 1855)], [[(1747, 247), (1783, 217), (1778, 260), (1755, 328), (1748, 338), (1730, 320), (1720, 300)]]),
        (G, BACK, [(178, 1112, 1195), (240, 1105, 1200), (280, 1090, 1205), (320, 1075, 1210), (342, 1070, 1212)], [[(1100, 250), (1135, 250), (1175, 240), (1192, 238), (1194, 290), (1196, 325), (1175, 330), (1125, 338), (1100, 325), (1072, 298), (1086, 270)]])],
    "V050-w-dress": [
        (GP, FRONT, [(950, 840, 1100), (1130, 830, 1180), (1250, 790, 1260), (1400, 745, 1310), (1545, 740, 1320)],
         [[(850, 1160), (890, 1150), (860, 1200), (856, 1280), (915, 1335), (935, 1430), (960, 1455), (1140, 1455), (1140, 1532), (980, 1535), (900, 1525), (760, 1475), (745, 1440), (795, 1290)], [(1165, 1330), (1240, 1320), (1290, 1470), (1160, 1525)]])],
    "N180-w-face": [(NP, FRONT, [(165, 412, 628), (412, 412, 628)], [[(400, 250), (420, 200), (470, 178), (530, 182), (580, 230), (605, 290), (622, 320), (612, 400), (560, 412), (470, 410), (425, 370), (412, 310)]])],
    "N180-w-hood": [
        (NP, FRONT, [(100, 500, 590), (130, 440, 650), (180, 400, 680), (250, 370, 700), (330, 360, 715), (400, 375, 700), (430, 440, 650)],
         [[(480, 118), (560, 102), (650, 140), (690, 220), (710, 340), (698, 370), (650, 415), (630, 415), (642, 330), (616, 275), (565, 195), (505, 148), (440, 158)]]),
        (N, RIGHT, [(32, 1190, 1215), (50, 1175, 1243), (80, 1166, 1246), (105, 1161, 1245), (118, 1180, 1235)], [[(1200, 34), (1238, 47), (1220, 62), (1207, 88), (1200, 116), (1180, 113), (1162, 103), (1168, 70), (1180, 45)]]),
        (N, BACK, [(33, 765, 785), (45, 748, 802), (65, 742, 815), (100, 732, 818), (112, 742, 812), (120, 755, 800)], [[(775, 35), (800, 44), (813, 62), (817, 99), (800, 113), (765, 118), (743, 109), (733, 98), (740, 70), (750, 43)]])],
    "N180-w-mantle": [(NP, FRONT, [(400, 460, 580), (450, 415, 630), (505, 380, 670)], [[(480, 420), (560, 420), (590, 440), (590, 500), (540, 475), (485, 475), (450, 495), (430, 495), (440, 440)]])],
    "N180-w-cape": [
        (N, RIGHT, [(118, 1190, 1240), (160, 1178, 1245), (235, 1155, 1250)], [[(1182, 152), (1197, 137), (1194, 170), (1180, 228), (1166, 212), (1160, 198)]]),
        (N, BACK, [(118, 750, 810), (150, 745, 815), (190, 735, 822), (235, 728, 825)], [[(738, 167), (755, 178), (790, 172), (806, 162), (813, 198), (816, 206), (800, 213), (775, 218), (742, 214), (730, 203)]])],
    "N180-w-dress": [(NP, FRONT, [(430, 440, 600), (540, 430, 600), (620, 420, 610), (790, 370, 672)],
                      [[(445, 505), (585, 505), (605, 560), (615, 640), (655, 765), (560, 795), (480, 785), (410, 785), (380, 770), (425, 650), (435, 560)]])],
    "N180-w-hair": [(N, BACK, [(112, 745, 808), (150, 725, 808), (180, 728, 800)], [[(757, 120), (800, 117), (802, 150), (785, 172), (752, 176), (732, 160), (738, 140), (748, 125)]])],
}
pictures = {}


def picture(name):
    if name not in pictures:
        rgba = key_out(np.asarray(Image.open(SHEETS / name).convert("RGB")).astype(np.float32), True)[0]
        pictures[name] = rgba
    return pictures[name]


def sample(a, x, y):
    x, y = np.clip(x, 0, a.shape[1] - 1.01), np.clip(y, 0, a.shape[0] - 1.01)
    i, j = x.astype(int), y.astype(int)
    fx, fy = (x - i)[..., None], (y - j)[..., None]
    return (a[j, i] * (1 - fx) + a[j, i + 1] * fx) * (1 - fy) + (a[j + 1, i] * (1 - fx) + a[j + 1, i + 1] * fx) * fy


def fill(colour, known):
    """Unknown places take the paint around them: near first, then from further away."""
    for r in (3, 6, 12, 24, 48, 96, 192, 384):
        if (known > .5).all():
            break
        pad = np.pad(np.dstack([colour * known[..., None], known]), ((0, 0), (W // 2, W // 2), (0, 0)), "wrap")
        soft = np.dstack([np.asarray(Image.fromarray(pad[..., i].astype(np.float32), "F").resize((pad.shape[1] // r + 1, H // r + 1), Image.Resampling.BOX).resize((pad.shape[1], H), Image.Resampling.BICUBIC)) for i in range(4)])[:, W // 2:-(W // 2)]
        take = (known <= .5) & (soft[..., 3] > .12)
        colour[take] = (soft[..., :3] / np.maximum(soft[..., 3:], .01))[take]
        known[take] = 1
    return colour


az, v = np.meshgrid((np.arange(W) + .5) / W * 360 - 180, (np.arange(H) + .5) / H)
OUT.mkdir(parents=True, exist_ok=True)
for piece, views in PIECES.items():
    total, colour = np.zeros((H, W)), np.zeros((H, W, 3))
    for name, turned, edges, outlines in views:
        a = picture(name)
        m = Image.new("L", a.shape[1::-1])
        for o in outlines:
            ImageDraw.Draw(m).polygon(o, fill=255)
        soft = 1 if name in (G, N) else 4
        mask = np.asarray(m.filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(soft))) / 255 * (a[..., 3] > 250)
        data = np.dstack([a[..., :3], mask])
        ys, l, r = (np.array(c, float) for c in zip(*edges))
        y = ys[0] + v * (ys[-1] - ys[0])
        left, right = np.interp(y, ys, l), np.interp(y, ys, r)
        for side in (1, -1):
            d = np.radians((side * az - turned + 180) % 360 - 180)
            got = sample(data, (left + right) / 2 + (right - left) / 2 * np.sin(d), y)
            # his own side first; the mirrored one where it is missing. On the face both eyes come from the one painting.
            near = np.clip(np.cos(d) - .12, 0, 1)
            w = (near * got[..., 3]) ** 4 * (1 if side == 1 else .02 if "face" in piece else .35) * (1 if name in (GP, NP) else .6)
            total += w
            colour += got[..., :3] * w[..., None]
    known = (total > 1e-6).astype(float)
    colour = np.where(known[..., None] > 0, colour / np.maximum(total, 1e-9)[..., None], 0)
    Image.fromarray(fill(colour, known).clip(0, 255).astype(np.uint8)).save(OUT / f"{piece}.png")

    if piece.endswith("w-face"):
        f = Image.open(OUT / f"{piece}.png")
        px = lambda a, h: (W * (a + 180) / 360, H * h)
        eyes, eye_y, mouth = (((-30, 31), .62, (-3, .90)) if piece[0] == "V" else ((-31, 29), .62, (-3, .87)))
        skin = f.getpixel(tuple(map(int, px(12, .80))))
        d, veil = ImageDraw.Draw(f), Image.new("L", f.size)
        q = ImageDraw.Draw(veil)
        for x in eyes:
            c = px(x, eye_y)
            q.ellipse([c[0] - 88, c[1] - 92, c[0] + 88, c[1] + 86], fill=255)
        c = px(*mouth)
        q.ellipse([c[0] - 52, c[1] - 30, c[0] + 52, c[1] + 34], fill=255)
        f.paste(skin, mask=veil.filter(ImageFilter.GaussianBlur(9)))
        for x in eyes:
            c = px(x, eye_y)
            d.arc([c[0] - 66, c[1] - 38, c[0] + 66, c[1] + 62], 200, 340, fill=(38, 24, 24), width=15)
            d.ellipse([c[0] - 46, c[1] + 62, c[0] + 46, c[1] + 92], fill=tuple(round(s * .6 + b * .4) for s, b in zip(skin, (226, 120, 110))))
        d.chord([c0 := px(*mouth)[0] - 44, px(*mouth)[1] - 62, c0 + 88, px(*mouth)[1] + 40], 0, 180, fill=(122, 36, 40), outline=(38, 24, 24), width=6)
        f.save(OUT / f"{piece[:4]}-w-glad.png")

# --- items: his painted lantern, staff and doll as cut-outs for the hand sockets
ITEMS = {"lantern": (GP, [(478, 985), (470, 940), (490, 930), (500, 1000), (540, 1020), (590, 1000), (605, 960), (625, 975), (632, 1085), (660, 1290), (640, 1385), (460, 1390), (430, 1290), (455, 1090)]),
         "moon_staff": (NP, [(165, 200), (290, 195), (330, 260), (322, 350), (290, 380), (302, 505), (318, 600), (350, 730), (376, 885), (362, 902), (348, 895), (335, 780), (312, 640), (296, 560), (276, 480), (258, 390), (205, 345), (170, 280)]),
         "rag_doll": (GP, [(940, 1050), (1000, 1020), (1070, 1030), (1105, 1080), (1105, 1130), (1190, 1160), (1195, 1200), (1165, 1225), (1090, 1200), (1090, 1260), (1140, 1400), (1130, 1435), (1080, 1430), (1060, 1330), (1030, 1430), (980, 1425), (985, 1300), (900, 1270), (905, 1220), (960, 1170), (945, 1100)])}
for item, (name, outline) in ITEMS.items():
    a = picture(name).copy()
    m = Image.new("L", a.shape[1::-1])
    ImageDraw.Draw(m).polygon(outline, fill=255)
    a[..., 3] *= np.asarray(m) / 255
    xs, ys = (c for c in zip(*outline))
    c = a[min(ys):max(ys), min(xs):max(xs)]
    known = (c[..., 3] > 250).astype(float)
    soft = np.asarray(Image.fromarray((c[..., :3] * known[..., None]).astype(np.uint8)).filter(ImageFilter.GaussianBlur(4))).astype(float)
    near = np.asarray(Image.fromarray((known * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(4))).astype(float) / 255
    c[..., :3] = np.where(known[..., None] > 0, c[..., :3], soft / np.maximum(near, .02)[..., None])  # no key colour in the edge
    Image.fromarray(c.clip(0, 255).astype(np.uint8), "RGBA").save(OUT / f"item-{item}.png")
