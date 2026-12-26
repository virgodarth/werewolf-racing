"""Virgo's assembly picture -> measured outlines and wrap-round paint for each limb, and cut-outs for the face.

Usage: paint.py PICTURE OUT      writes OUT/<body>-<limb>.png, OUT/face-*.png and OUT/shapes.json
A limb is given by its line in the picture (joint to joint) and the outline of its paint. The picture shows the bodies turned
23 degrees to the viewer's right. What it does not show is taken from the other side, then filled from the paint beside it.
"""
import json
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

sys.path.insert(0, str(Path(__file__).parents[1] / "sheet_cut"))
from sheet import key_out  # noqa: E402

TURNED, UNIT = -23, 214.0  # degrees; px of the picture for one unit of the skeleton
W, H, STEPS = 1024, 512, 25
box = lambda x0, y0, x1, y1: [(x0, y0), (x1, y0), (x1, y1), (x0, y1)]
# limb: (from, to) on its middle line, outline of its paint
FEMALE = {
    "head": (((415, 206), (415, 338)), [(415, 206), (445, 212), (466, 235), (472, 265), (469, 290), (464, 315), (447, 332), (430, 338), (410, 334), (390, 324), (379, 312), (372, 298), (362, 280), (358, 262), (364, 236), (385, 214)]),
    "trunk": (((417, 349), (417, 446)), [(383, 350), (397, 349), (440, 350), (447, 362), (453, 385), (449, 402), (448, 420), (455, 441), (437, 447), (412, 450), (390, 446), (377, 439), (384, 415), (380, 396), (389, 380), (388, 364)]),
    "seat": (((414, 442), (414, 489)), [(377, 441), (400, 448), (430, 448), (455, 441), (460, 482), (440, 489), (420, 487), (416, 478), (409, 488), (390, 491), (374, 484), (366, 482), (370, 460)]),
}
MALE = {
    "head": (((610, 201), (610, 336)), [(610, 201), (640, 206), (660, 226), (669, 255), (667, 285), (661, 312), (645, 328), (625, 336), (607, 333), (588, 322), (574, 308), (567, 295), (556, 277), (552, 262), (560, 228), (582, 208)]),
    "neck": (((608, 326), (608, 346)), [(594, 328), (622, 336), (623, 345), (608, 350), (592, 342)]),
    "trunk": (((613, 348), (613, 446)), [(573, 348), (590, 343), (625, 346), (640, 347), (650, 372), (650, 400), (648, 420), (653, 443), (630, 449), (600, 449), (573, 440), (578, 418), (572, 398), (583, 380), (583, 364)]),
    "seat": (((612, 443), (612, 492)), [(573, 442), (600, 449), (630, 449), (653, 443), (657, 485), (640, 491), (618, 491), (613, 479), (606, 491), (590, 494), (567, 486)]),
    "upper_arm_r": (((571, 360), (555, 410)), [(560, 352), (574, 349), (582, 366), (580, 380), (571, 396), (566, 414), (545, 408), (549, 385), (552, 365)]),
    "forearm_r": (((555, 410), (545, 455)), [(544, 406), (566, 412), (560, 435), (553, 456), (533, 455), (534, 425)]),
    "hand_r": (((545, 455), (541, 495)), [(533, 454), (553, 455), (557, 470), (558, 481), (550, 480), (551, 495), (540, 492), (528, 470)]),
    "upper_arm_l": (((650, 362), (658, 408)), [(641, 349), (654, 356), (662, 380), (671, 405), (652, 414), (650, 390), (650, 372)]),
    "forearm_l": (((658, 408), (677, 448)), [(651, 410), (670, 402), (683, 432), (689, 450), (668, 455), (661, 435)]),
    "thigh_r": (((590, 484), (580, 530)), [(568, 488), (590, 494), (608, 492), (600, 512), (592, 535), (567, 530)]),
    "shin_r": (((580, 530), (568, 590)), [(567, 528), (593, 530), (588, 552), (578, 590), (558, 590), (560, 552)]),
    "foot_r": (((568, 588), (567, 615)), [(557, 588), (579, 588), (582, 612), (567, 615), (553, 612)]),
    "thigh_l": (((636, 484), (637, 530)), [(618, 492), (640, 491), (655, 487), (651, 530), (622, 532)]),
    "shin_l": (((637, 530), (637, 578)), [(622, 530), (651, 530), (648, 555), (647, 578), (627, 580), (622, 555)]),
}
# female limbs: her own outline, his clean paint (hers carries the dotted joint marks of the drawing)
FEMALE_LINES = {
    "neck": (((411, 330), (411, 349)), [(399, 332), (422, 338), (423, 348), (411, 352), (398, 342)]),
    "upper_arm_r": (((377, 362), (359, 411)), [(368, 352), (382, 351), (389, 368), (386, 380), (379, 396), (367, 415), (350, 407), (358, 385), (361, 366)]),
    "forearm_r": (((359, 411), (340, 448)), [(350, 406), (368, 414), (357, 435), (346, 455), (333, 443), (342, 424)]),
    "upper_arm_l": (((446, 364), (461, 408)), [(438, 352), (450, 360), (458, 385), (469, 403), (455, 416), (449, 400), (453, 385)]),
    "forearm_l": (((461, 408), (485, 441)), [(455, 415), (468, 402), (482, 425), (492, 438), (482, 450), (465, 430)]),
    "thigh_r": (((390, 482), (383, 528)), [(368, 484), (390, 491), (409, 488), (400, 510), (394, 535), (368, 528)]),
    "shin_r": (((383, 528), (368, 590)), [(367, 526), (395, 528), (386, 555), (378, 590), (359, 590), (360, 552)]),
    "thigh_l": (((438, 482), (441, 527)), [(420, 488), (440, 489), (458, 484), (452, 528), (425, 530)]),
    "shin_l": (((441, 527), (440, 578)), [(424, 528), (452, 526), (450, 555), (449, 578), (430, 580), (424, 550)]),
}
FACE = {  # outline of each cut-out; the picture's other side is its mirror
    "eye-neutral": [(733, 467), (743, 458), (752, 459), (766, 453), (782, 454), (793, 464), (797, 480), (791, 492), (770, 497), (751, 494), (744, 482)],
    "eye-blink": [(828, 484), (838, 480), (848, 484), (862, 483), (873, 479), (881, 485), (872, 491), (855, 493), (838, 491)],
    "eye-cast": [(916, 480), (919, 464), (934, 453), (953, 453), (966, 459), (979, 466), (968, 474), (962, 489), (944, 497), (925, 493)],
    "eye-smile": [(870, 596), (880, 589), (893, 589), (902, 596), (907, 602), (900, 602), (890, 597), (882, 597), (876, 602)],
    "brow": [(868, 576), (878, 569), (890, 570), (911, 580), (907, 586), (896, 583), (884, 576)],
    "brow-neutral": [(581, 272), (586, 264), (600, 262), (621, 269), (621, 276), (608, 273), (596, 270)],
    "eye-base": [(582, 284), (588, 278), (600, 275), (616, 279), (618, 290), (610, 298), (594, 298), (586, 290)],
    "mouth-smile": [(904, 616), (936, 616), (935, 626), (926, 633), (914, 633), (906, 626)],
}
picture = Image.open(sys.argv[1]).convert("RGB").crop((0, 0, 1344, 710))  # without the banner below
OUT = Path(sys.argv[2])
OUT.mkdir(parents=True, exist_ok=True)
rgba = key_out(np.asarray(picture).astype(np.float32), True)[0]


def sample(a, x, y):
    x, y = np.clip(x, 0, a.shape[1] - 1.01), np.clip(y, 0, a.shape[0] - 1.01)
    i, j = x.astype(int), y.astype(int)
    fx, fy = (x - i)[..., None], (y - j)[..., None]
    return (a[j, i] * (1 - fx) + a[j, i + 1] * fx) * (1 - fy) + (a[j + 1, i] * (1 - fx) + a[j + 1, i + 1] * fx) * fy


def outline(line, polygon):
    """How far the limb reaches to both sides of its middle line, at STEPS places from joint to joint."""
    m = Image.new("L", (picture.width * 4, picture.height * 4))
    ImageDraw.Draw(m).polygon([(x * 4, y * 4) for x, y in polygon], fill=255)
    m = np.asarray(m) > 0
    (x0, y0), (x1, y1) = line
    along = np.array([x1 - x0, y1 - y0], float)
    side = np.array([-along[1], along[0]]) / np.hypot(*along) * -1  # towards the picture's right
    s = np.arange(-90, 90, .25)
    out = []
    for t in np.linspace(0, 1, STEPS):
        t_ = min(max(t, .02), .98)
        p = np.array([x0, y0]) + t_ * along + s[:, None] * side
        hit = m[np.clip((p[:, 1] * 4).astype(int), 0, m.shape[0] - 1), np.clip((p[:, 0] * 4).astype(int), 0, m.shape[1] - 1)]
        on = s[hit]
        out.append((float(on.min()), float(on.max())) if len(on) else out[-1] if out else (-1, 1))
    return out, side


def fill(colour, known):
    for r in (3, 6, 12, 24, 48, 96, 192, 384):
        if (known > .5).all():
            break
        pad = np.pad(np.dstack([colour * known[..., None], known]), ((0, 0), (W // 2, W // 2), (0, 0)), "wrap")
        soft = np.dstack([np.asarray(Image.fromarray(pad[..., i].astype(np.float32)).resize((pad.shape[1] // r + 1, H // r + 1), Image.Resampling.BOX).resize((pad.shape[1], H), Image.Resampling.BICUBIC)) for i in range(4)])[:, W // 2:-(W // 2)]
        take = (known <= .5) & (soft[..., 3] > .12)
        colour[take] = (soft[..., :3] / np.maximum(soft[..., 3:], .01))[take]
        known[take] = 1
    colour[known <= .5] = colour[known > .5].mean(0)
    return colour


def wrap(line, polygon, edge=2.4, clean=(), back=None):
    """The paint laid round the limb. `edge`: px of ink left out at the outline; `clean`: outlines painted over with skin."""
    ext, side = outline(line, polygon)
    m = Image.new("L", picture.size)
    ImageDraw.Draw(m).polygon(polygon, fill=255)
    for c in clean:
        ImageDraw.Draw(m).polygon(c, fill=0)
    mask = np.asarray(m.filter(ImageFilter.GaussianBlur(.5))) / 255 * (rgba[..., 3] > 250)
    data = np.dstack([rgba[..., :3], mask])
    az, v = np.meshgrid((np.arange(W) + .5) / W * 360 - 180, (np.arange(H) + .5) / H)
    ts = np.linspace(0, 1, STEPS)
    left, right = (np.interp(v, ts, [e[i] for e in ext]) for i in (0, 1))
    left, right = left + edge, right - edge
    (x0, y0), (x1, y1) = line
    total, colour = np.zeros((H, W)), np.zeros((H, W, 3))
    for mirror in (1, -1):
        d = np.radians((mirror * az - TURNED + 180) % 360 - 180)
        s = (left + right) / 2 + (right - left) / 2 * np.sin(d)
        got = sample(data, x0 + v * (x1 - x0) + s * side[0], y0 + v * (y1 - y0) + s * side[1])
        w = (np.clip(np.cos(d) - .10, 0, 1) * got[..., 3]) ** 4 * (1 if mirror == 1 else .03)
        total += w
        colour += got[..., :3] * w[..., None]
    known = (total > 1e-7).astype(float)
    colour = np.where(known[..., None] > 0, colour / np.maximum(total, 1e-12)[..., None], 0)
    colour = fill(colour, known)
    if back:  # the picture shows no back: its plain colour, taken from the picture, below `turn` skin again
        far = np.clip((np.abs(az) - back[1]) / 28, 0, 1)[..., None]
        colour = colour * (1 - far) + np.array(back[0], float) * far
    if back and back[1] > 70:  # a head: the outline at the crown would gather in one dark spot
        up = np.clip((.17 - v) / .06, 0, 1)[..., None]
        colour = colour * (1 - up) + colour[round(.18 * H)].mean(0) * up
    return Image.fromarray(colour.clip(0, 255).astype(np.uint8)), ext


mean = lambda *b: np.asarray(picture.crop(b)).reshape(-1, 3).mean(0).tolist()
SKIN = mean(380, 498, 396, 512)
BACK = {("female", "head"): (mean(372, 240, 384, 256), 78), ("male", "head"): (mean(566, 232, 576, 262), 84)}
BACK |= {(b, limb): (mean(*at), 62) for b, x in (("female", 410), ("male", 606)) for limb, at in (("trunk", (x, 412, x + 24, 436)), ("seat", (x - 26, 456, x - 8, 476)))}
EARS = {"female": [box(355, 278, 381, 314)], "male": [box(549, 272, 577, 310)]}
shapes = {"female": {}, "male": {}}
for body, limbs in (("female", FEMALE), ("male", MALE)):
    for limb, (line, polygon) in limbs.items():
        im, ext = wrap(line, polygon, clean=EARS[body] if limb == "head" else (), back=BACK.get((body, limb)))
        if limb not in ("head", "trunk", "seat"):  # bare skin: only its soft light and shade, no ink that crept in
            a, end = np.asarray(im.filter(ImageFilter.GaussianBlur(26))).astype(float), np.linspace(-1, 1, H)[:, None, None]
            keep = np.clip((.72 - np.abs(end)) / .3, 0, 1)  # both ends in plain skin, so that any limb fits any other
            im = Image.fromarray((a * keep + np.array(SKIN) * (1 - keep)).clip(0, 255).astype(np.uint8))
        im.save(OUT / f"{body}-{limb}.png")
        shapes[body][limb] = [[round(a / UNIT, 4), round(b / UNIT, 4)] for a, b in ext]
for limb, (line, polygon) in FEMALE_LINES.items():
    shapes["female"][limb] = [[round(a / UNIT, 4), round(b / UNIT, 4)] for a, b in outline(line, polygon)[0]]
# heads without a face, for the face parts to go on
features = {"female": ("head", FEMALE, [box(385, 264, 424, 306), box(444, 264, 470, 306), box(424, 319, 442, 327)]),
            "male": ("head", MALE, [box(581, 260, 621, 299), box(638, 260, 668, 299), box(613, 314, 638, 321)])}
for body, (limb, limbs, clean) in features.items():
    wrap(*limbs[limb], clean=clean + EARS[body], back=BACK[body, limb])[0].save(OUT / f"{body}-head-clean.png")
for n, c in (("skin", SKIN), ("shorts", BACK["male", "seat"][0])):
    Image.fromarray(np.full((8, 8, 3), c).astype(np.uint8)).save(OUT / f"{n}.png")
# the face parts
for name, polygon in FACE.items():
    xs, ys = zip(*polygon)
    x0, y0, x1, y1 = min(xs) - 1, min(ys) - 1, max(xs) + 1, max(ys) + 1
    k = 6
    m = Image.new("L", ((x1 - x0) * k, (y1 - y0) * k))
    ImageDraw.Draw(m).polygon([((x - x0) * k, (y - y0) * k) for x, y in polygon], fill=255)
    part = picture.crop((x0, y0, x1, y1)).resize(m.size, Image.Resampling.LANCZOS)
    a = np.asarray(part).astype(float)
    pink = np.minimum(a[..., 0], a[..., 2]) - a[..., 1]  # the glow of the background, not part of the eye
    alpha = np.asarray(m.filter(ImageFilter.GaussianBlur(3))) / 255 * np.clip((95 - pink) / 45, 0, 1)
    if name in ("eye-blink", "eye-smile", "brow", "brow-neutral"):  # only the dark line
        alpha *= np.clip((165 - a.mean(-1)) / 50, 0, 1)
    lean = np.clip(pink - (26 if name == "eye-neutral" else 60 if name == "eye-base" else 12), 0, None)
    a[..., 0] -= lean
    a[..., 2] -= lean
    Image.fromarray(np.dstack([a.clip(0, 255), alpha * 255]).astype(np.uint8), "RGBA").save(OUT / f"face-{name}.png")
sig = np.asarray(picture.crop((744, 566, 820, 638)).resize((76 * 6, 72 * 6), Image.Resampling.LANCZOS)).astype(float)
alpha = np.clip((sig[..., 1] - 70) / 90, 0, 1) * 255
for name, colour in (("violet", (92, 70, 158)), ("cast", (214, 236, 255))):
    Image.fromarray(np.dstack([np.full(sig.shape, colour, float), alpha]).astype(np.uint8), "RGBA").save(OUT / f"face-sigil-{name}.png")
(OUT / "shapes.json").write_text(json.dumps(shapes, indent=0))
