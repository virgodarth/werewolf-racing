#!/usr/bin/env python3
"""Hair, face parts and twelve equipment slots on the two painted base bodies, all cut from Virgo's own pictures.

Usage: slots.py SHEETS FACE OUT.png | slots.py SHEETS FACE --self-test
SHEETS: the folder with V002-assembly.webp and V002-equipment.webp; FACE: the folder paint.py wrote its face-*.png to.
Every piece hangs on a joint of the skeleton, so it fits the woman and the man alike.
"""
import sys
from functools import lru_cache
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

HERE = Path(__file__).parent
sys.path[:0] = [str(HERE), str(HERE.parent / "sheet_cut"), str(HERE.parent / "sheet_cut/equip")]
import parts as P  # noqa: E402
from items import ITEMS  # noqa: E402
from sheet import key_out  # noqa: E402

SHEETS, FACE = Path(sys.argv[1]), Path(sys.argv[2])
Z = 3        # px of the result for one px of his body
PAD = (70, 30)  # room round the body's canvas for a cape and a staff
BONE = {"neck": "neck", "head": "neck", "shoulder": "shoulder", "elbow": "elbow", "wrist": "wrist", "tip": "tip", "hip": "hip", "ankle": "ankle", "toe": "toe"}
# slot: the joint it hangs on, and its pieces: (box in the equipment sheet, point in it, offset from the joint, size x, y, layer, mirrored)
SLOTS = {
    "back": ("neck", [((1855, 193, 1966, 346), (1910, 205), (4, 6), 2.05, 1.55, "behind", False)]),
    "legs": ("hip", [((1636, 183, 1728, 346), (1684, 192), (0, -38), 1.72, .98, "legs", False)]),
    "feet": ("toe_r", [((1739, 226, 1784, 305), (1762, 300), (0, 3), 1.0, .92, "feet", False)]),
    "feet ": ("toe_l", [((1787, 225, 1852, 294), (1814, 290), (-14, 5), .92, .88, "feet", False)]),
    "arms": ("elbow_r", [((1409, 216, 1466, 282), (1437, 249), (-9, 20), .74, .80, "arms", False)]),
    "arms ": ("elbow_l", [((1409, 216, 1466, 282), (1437, 249), (12, 18), .70, .78, "arms", True)]),
    "chest": ("neck", [((1274, 173, 1406, 356), (1342, 192), (3, 3), 1.58, 1.56, "chest", False)]),
    "shoulders": ("neck", [((1172, 220, 1271, 296), (1222, 236), (1, 9), 1.32, 1.22, "shoulders", False)]),
    "waist": ("hip", [((1508, 219, 1626, 332), (1562, 244), (0, -54), 1.18, 1.18, "waist", False)]),
    "neck": ("neck", [((1530, 553, 1632, 690), (1579, 560), (6, 8), .34, .34, "neck", False)]),
    "head": ("neck", [((1036, 170, 1173, 356), (1127, 224), (15, -68), 1.92, 1.90, "head", False)]),
}
HELD = {"main hand": ("aura_staff", "tip_r", (6, -20), 960, "held"), "off-hand": ("astrolabe", "tip_l", (-2, -10), 700, "over"), "belt": ("aura_lantern", "hip_l", (16, -34), 560, "belt")}
ALL = [s for s in SLOTS if not s.endswith(" ")] + list(HELD)
FEATURES = {  # centre from the neck joint, width, for the near and the far side of the face
    "eye": (((-5, -50), 41), ((47, -50), 25)), "brow": (((-3, -75), 32), ((50, -75), 22)), "mouth": (((26, -20), 17),), "sigil": (((27, -86), 32),)}
HOOD_HOLE = [(1106, 208), (1118, 194), (1137, 188), (1149, 200), (1152, 228), (1140, 246), (1128, 254), (1112, 246), (1101, 236), (1100, 222)]

HOOD_FRONT = [(1036, 170), (1172, 170), (1172, 240), (1158, 282), (1145, 277), (1133, 268), (1121, 266), (1110, 271), (1097, 283), (1084, 278), (1066, 280), (1060, 240)]


@lru_cache
def sheet():
    return key_out(np.asarray(Image.open(SHEETS / "V002-equipment.webp").convert("RGB")).astype(np.float32), True)[0]


@lru_cache
def bodies():
    return P.cut(Image.open(SHEETS / "V002-assembly.webp").convert("RGB").crop((0, 0, 1344, 710)))


def joint(body, name):
    j = P.JOINTS[body]
    x, y = [(a + b) / 2 for a, b in zip(j["hip_r"], j["hip_l"])] if name == "hip" else j[name]
    return x - P.AT[body][0] + PAD[0], y - P.AT[body][1] + PAD[1]


def lay(out, piece, point, at, sx, sy=None, flip=False):
    """`piece` with its `point` at `at`, sx and sy times its size."""
    sy = sy or sx
    im = piece.transpose(Image.Transpose.FLIP_LEFT_RIGHT) if flip else piece
    px = piece.width - point[0] if flip else point[0]
    layer = im.convert("RGBa").transform(out.size, Image.Transform.AFFINE, (1 / (sx * Z), 0, px - at[0] / sx, 0, 1 / (sy * Z), point[1] - at[1] / sy), Image.Resampling.BICUBIC)
    layer = np.asarray(layer).copy()
    layer[..., :3] = np.minimum(layer[..., :3], layer[..., 3:])
    out.alpha_composite(Image.fromarray(layer, "RGBa").convert("RGBA"))


@lru_cache
def cloth(slot, part=""):
    box = SLOTS[slot][1][0][0]
    a = P.key(Image.open(SHEETS / "V002-equipment.webp").convert("RGB").crop(box), skin=False)
    if slot in ("head", "arms", "arms "):  # a corner of the piece beside it
        bits, _ = P.label(a[..., 3] > 0)
        size = np.bincount(bits.ravel())
        size[0] = 0
        a[bits != size.argmax(), 3] = 0
    if slot == "head":
        m = Image.new("L", (a.shape[1], a.shape[0]))
        ImageDraw.Draw(m).polygon([(x - box[0], y - box[1]) for x, y in HOOD_HOLE], fill=255)
        hole = np.asarray(m.filter(ImageFilter.GaussianBlur(.6))) / 255
        if part == "front":  # the rim, the clasp and the short mantle; the rest hangs behind
            m = Image.new("L", m.size)
            ImageDraw.Draw(m).polygon([(x - box[0], y - box[1]) for x, y in HOOD_FRONT], fill=255)
            a[..., 3] *= (1 - hole) * np.asarray(m.filter(ImageFilter.GaussianBlur(.6))) / 255
    return Image.fromarray(a.round().clip(0, 255).astype(np.uint8), "RGBA")


@lru_cache
def held(item):
    it = ITEMS[item]
    a = sheet().copy()
    m = Image.new("L", a.shape[1::-1])
    ImageDraw.Draw(m).polygon([tuple(q) for q in it["shape"]], fill=255)
    a[..., 3] *= np.asarray(m) / 255
    xs, ys = zip(*it["shape"])
    x0, y0 = int(min(xs)) - 2, int(min(ys)) - 2
    return Image.fromarray(a[max(y0, 0):int(max(ys)) + 3, max(x0, 0):int(max(xs)) + 3].round().clip(0, 255).astype(np.uint8), "RGBA"), (it["grip"][0] - max(x0, 0), it["grip"][1] - max(y0, 0))


def figure(body, wear=(), hair=False, eyes=None, brows=None, mouth=None, sigil=None):
    c, wear = bodies(), set(wear)
    size = ((P.SIZE[0] + 2 * PAD[0]) * Z, (P.SIZE[1] + 2 * PAD[1]) * Z)
    out = Image.new("RGBA", size)

    def limbs(names, fingers=False):
        """Put together at the picture's own size first: enlarged one by one, the cuts would show as light lines."""
        one = Image.new("RGBA", P.SIZE)
        for n in names:
            piece = c[body, n]
            if fingers:  # without the wrist, which stays in the sleeve
                (x, y), (u, v) = (np.subtract(joint(body, f"{k}_{n[-1]}"), PAD) for k in ("wrist", "tip"))
                yy, xx = np.mgrid[:P.SIZE[1], :P.SIZE[0]]
                a = np.asarray(piece).copy()
                a[..., 3] = a[..., 3] * (((xx - x) * (u - x) + (yy - y) * (v - y)) / np.hypot(u - x, v - y) - 6).clip(0, 3) / 3
                piece = Image.fromarray(a)
            one.alpha_composite(piece)
        lay(out, one, (0, 0), PAD, 1)
    nx, ny = joint(body, "neck")

    def slot(name, part=""):
        for n in (name, name + " "):
            if name in wear and n in SLOTS:
                bone, pieces = SLOTS[n]
                x, y = joint(body, bone)
                for box, p, (dx, dy), sx, sy, _, flip in pieces:
                    lay(out, cloth(n, part), (p[0] - box[0], p[1] - box[1]), (x + dx, y + dy), sx, sy, flip)

    def hold(name):
        if name in wear:
            item, bone, (dx, dy), tall, _ = HELD[name]
            pic, grip = held(item)
            x, y = joint(body, bone)
            lay(out, pic, grip, (x + dx, y + dy), 410 / tall)

    def feature(kind, file, painted=0):
        for i, ((dx, dy), wide) in enumerate(FEATURES[kind]):
            im = Image.open(FACE / f"face-{file}.png").convert("RGBA")
            lay(out, im, (im.width / 2, im.height / 2), (nx + dx, ny + dy), wide / im.width, FEATURES[kind][0][1] / im.width, flip=(i == 1) != bool(painted))
    slot("back")
    slot("head")
    if hair:
        lay(out, c["hair", "back"], (811 - 714, 267 - 232), (nx + 34, ny - 102), 1.35)
    covered = {"chest": ("thigh_r", "thigh_l", "upper_arm_r", "upper_arm_l", "seat"), "feet": ("foot_r", "foot_l")}
    hide = {n for s, ns in covered.items() if s in wear for n in ns}
    limbs([n for n in P.ORDER if n not in hide])
    slot("legs"), slot("feet"), slot("arms"), slot("chest"), slot("shoulders"), slot("waist")
    hold("belt"), hold("main hand")
    limbs(["hand_r", "hand_l"], "chest" in wear or "arms" in wear)
    limbs(["neck", "head"])
    if eyes or brows or mouth:  # the drawn guide face goes under plain skin first
        d = Image.new("L", size)
        pen = ImageDraw.Draw(d)
        for kind, on, h in (("eye", eyes, 14), ("brow", brows, 8), ("mouth", mouth, 4)):
            for (dx, dy), wide in FEATURES[kind] if on else ():
                pen.ellipse([(nx + dx - wide * .56) * Z, (ny + dy - h) * Z, (nx + dx + wide * .56) * Z, (ny + dy + h) * Z], fill=255)
        skin = Image.new("RGBA", size, (250, 217, 190, 255))
        skin.putalpha(Image.fromarray((np.asarray(d.filter(ImageFilter.GaussianBlur(2 * Z))).astype(float) * (np.asarray(out)[..., 3] > 250)).astype(np.uint8)))
        out.alpha_composite(skin)
    if sigil:
        feature("sigil", f"sigil-{sigil}")
    if eyes:
        feature("eye", f"eye-{eyes}", eyes == "cast")
    if brows:
        feature("brow", brows)
    if mouth:
        feature("mouth", f"mouth-{mouth}")
    if hair:
        lay(out, c["hair", "front"], (944 - 866, 274 - 236), (nx + 34, ny - 102), 1.35)
    slot("head", "front"), slot("neck"), hold("off-hand")
    if "off-hand" in wear:
        limbs(["hand_l"], True)
    return out


if __name__ == "__main__":
    if sys.argv[3] == "--self-test":
        bare = {b: np.asarray(figure(b)).astype(int) for b in P.AT}
        for b in P.AT:
            for s in ALL:
                assert (np.abs(np.asarray(figure(b, [s])).astype(int) - bare[b]).max(-1) > 40).sum() > 900, f"{b}: nothing to see in the slot {s}"
        print(f"self-test OK: {len(ALL)} slots on both bodies")
    else:
        looks = [("female", (), False, None, None, None, None), ("female", (), True, "neutral", "brow-neutral", None, "violet"), ("female", ALL, True, "neutral", "brow-neutral", None, "violet"),
                 ("male", (), False, None, None, None, None), ("male", [s for s in ALL if s != "head"], False, None, None, None, None), ("male", ["feet", "legs", "waist", "arms", "back", "main hand"], False, None, None, None, None)]
        f = [figure(*q) for q in looks]
        o = Image.new("RGBA", (f[0].width * len(f), f[0].height), (250, 246, 238, 255))
        for i, im in enumerate(f):
            o.alpha_composite(im, (i * im.width, 0))
        o.convert("RGB").save(sys.argv[3])
