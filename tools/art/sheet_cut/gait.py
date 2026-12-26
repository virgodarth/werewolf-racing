"""Eight running poses from the one painted running figure (WI-20261225-03 T-FE-19).

The painted legs come off below the point where they part. The front leg becomes the picture of every leg: it is bent at
the knee, swung about the hip and drawn behind the body, the far one darker. All that differs between bodies is in KINDS.
"""
from __future__ import annotations

import math

import numpy as np
from PIL import Image

from sheet import SheetError, body_box, box_mean, grow, label, opened, premultiplied

POSES = 8
# Shares are of the body's height; angles in degrees over the eight poses, plus is forward for the thigh and back for the
# knee. A limb: which painted leg it copies, its poses' offset in the cycle, its x from the hip, its shade.
HUMAN = {"thigh": (34, 24, 6, -16, -30, -10, 22, 40), "knee": (10, 24, 18, 8, 48, 88, 78, 38)}
PAIR = (("front", 4, .02, .68), ("front", 0, -.01, 1))
KINDS = {
    "skirt": {**HUMAN, "limbs": PAIR, "hip": .29, "bend": .42, "sway": .010, "lift": .011, "cloth": True},
    "trousers": {**HUMAN, "limbs": PAIR, "hip": .30, "bend": .46, "sway": .007, "lift": .011},
    "wolf": {"thigh": (40, 32, 14, -8, -24, -2, 30, 46), "knee": (22, 36, 32, 20, 52, 84, 78, 46),
             "limbs": PAIR, "hip": .34, "bend": .48, "sway": .010, "lift": .013},
    "four-legged": {"thigh": (30, 18, 0, -20, -32, -12, 16, 34), "knee": (8, 14, 12, 10, 50, 80, 66, 26),
                    "limbs": (("back", 5, .03, .68), ("front", 1, .03, .68), ("back", 4, 0, 1), ("front", 0, 0, 1)),
                    "hip": .42, "bend": .48, "sway": .010, "lift": .012},
    "floating": {"limbs": (), "sway": .030, "lift": 0},
}


def over(dst: np.ndarray, src: np.ndarray) -> None:
    """Premultiplied floats, src on top."""
    dst *= 1 - src[..., 3:] / 255
    dst += src


def turned(im: Image.Image, angle: float, about: tuple[float, float], to: tuple[float, float], size: tuple[int, int]) -> np.ndarray:
    """The premultiplied picture turned by `angle` (radians, plus swings a hanging leg forward) with `about` landing on `to`."""
    c, s = math.cos(angle), math.sin(angle)
    m = (c, -s, about[0] - c * to[0] + s * to[1], s, c, about[1] - s * to[0] - c * to[1])
    return np.asarray(im.transform(size, Image.Transform.AFFINE, m, Image.Resampling.BICUBIC)).astype(np.float32)


def legs_of(solid: np.ndarray, tall: float, hip: float) -> tuple[int, np.ndarray, np.ndarray]:
    """The row where the two painted legs part, and the masks of the front and the back leg below it."""
    ground = int(np.flatnonzero(solid.any(1))[-1]) + 1
    thick = opened(solid, max(3, round(tall * .03)))  # a staff or a braid is no leg
    found = None
    for y in range(ground - round(tall * .05), ground - round(tall * hip * 1.05), -2):
        parts, n = label(thick[y:])
        if found:
            one, two = (np.bincount(parts[found[0] - y:][m], minlength=n + 1)[1:].argmax() for m in found[1:])
            if one == two:  # they meet here: the crotch or the hem. Lower down it was only a heel and a toe
                if found[0] < ground - tall * .09:
                    break
                found = None
        feet = []
        for i in range(1, n + 1):
            ys, xs = np.nonzero(parts == i)
            if len(ys) > (tall * .035) ** 2 and ys.max() > ground - y - tall * .24:
                feet.append((ys.max(), xs.mean(), i))
        if len(feet) > 1:
            feet = sorted(sorted(feet)[-2:], key=lambda f: f[1])  # the two that reach lowest
            found = y, parts == feet[1][2], parts == feet[0][2]
    if not found or found[0] > ground - tall * .09:
        raise SheetError("the two legs of figure 7 do not stand apart: draw the run with one leg far forward and one far back")
    y, front, back = found
    whole, n = label(solid[y:])
    masks = []
    for core, other in ((front, back), (back, front)):  # the thick part again with its thin rim, never the other leg
        near = np.isin(whole, np.unique(whole[core])[np.unique(whole[core]) > 0])
        ys, xs = np.nonzero(core)
        yy, xx = np.nonzero(near)
        r = tall * .02
        keep = (xx >= xs.min() - r) & (xx <= xs.max() + r) & (yy <= ys.max() + r)
        m = np.zeros(solid.shape, bool)
        m[yy[keep] + y, xx[keep]] = True
        m[y:] &= ~other
        masks.append(m)
    return y, masks[0], masks[1]


def from_cloth(im: np.ndarray, legs: list[np.ndarray], split: int, tall: float) -> list[np.ndarray]:
    """Around the hem, legs and cloth are told apart by colour: each pixel goes to the side it looks more like. The legs'
    colours come from low on the painted legs, the cloth's from between and above them."""
    solid = im[..., 3] > 127
    both = legs[0] | legs[1]
    x = [np.nonzero(m[split:split + 4])[1].mean() for m in legs]
    y0, y1 = split - round(.15 * tall), split + round(.07 * tall)
    y, col = np.nonzero(both)
    leg = im[y, col, :3][y > split + .3 * (y.max() - split)]
    block = im[split - round(.13 * tall):split - round(.03 * tall), round(min(x) + .06 * tall):round(max(x) - .04 * tall)].reshape(-1, 4)
    cloth = block[block[:, 3] > 200, :3]
    if len(cloth) < 50:
        return legs
    lit = lambda c: c[c.max(1) > 60]  # ink says nothing about whose it is
    pick = lambda c: c[np.linspace(0, len(c) - 1, 300).astype(int)] if len(c) else c
    # the distance to the nearest twentieth of the samples, so one odd dot among them does not count
    near = lambda c: np.partition(np.sqrt(((im[y0:y1, :, None, :3] - pick(lit(c))[None, None]) ** 2).sum(-1)), 15, axis=2)[..., 15]
    unlike = near(cloth)
    like = np.maximum(unlike - near(leg), unlike - 32)  # bare skin above a boot is neither, so it is the leg's
    ink = im[y0:y1, :, :3].max(-1) < 60
    sure = np.where(ink | ~solid[y0:y1], 0, np.clip(like, -20, 20))
    r = max(2, round(.012 * tall))
    leaning = box_mean(sure, r) > 0
    # ink with no cloth beside it was the outline of the leg
    leaning |= ink & (box_mean((sure < 0) * 1., round(.017 * tall)) < .02)
    mine = solid[y0:y1] & leaning
    out = []
    for m in legs:
        part = mine.copy()
        part[split - y0:] &= m[split:y1]
        xs = np.flatnonzero(m[split:].any(0))
        part[:, :max(0, xs[0] - round(.03 * tall))] = part[:, xs[-1] + round(.03 * tall):] = False
        ids, n = label(grow(part, r))  # a boot's dark cuff does not end the leg
        touching = np.unique(ids[split - y0 + 1:][m[split + 1:y1] & (ids[split - y0 + 1:] > 0)]) if n else []
        whole = m.copy()
        whole[y0:y1] = np.isin(ids, touching) & part
        out.append(whole)
    return out


def hanging(im: np.ndarray, leg: np.ndarray, hip: tuple[float, float], length: float, tall: float) -> tuple[Image.Image, tuple[float, float], float]:
    """The painted leg turned to hang straight down, its cut end carried on up to the hip. Returns it with the hip's place."""
    ys, xs = np.nonzero(leg)
    low = ys.max()
    foot = xs[np.abs(ys - (low - tall * .085)) <= 2]
    angle = math.atan2(foot.mean() - hip[0], low - tall * .085 - hip[1])
    part = im.copy()
    part[..., 3] *= leg
    size = round(length * 2.4)
    mid = (size / 2, size * .3)
    a = turned(premultiplied(part), -angle, hip, mid, (size, size))
    a[a[..., 3] < 2] = 0
    solid = a[..., 3] > 127
    rows = np.flatnonzero(solid.sum(1) > 2)
    top, sole = rows[0], rows[-1] + 1
    centre = np.array([np.flatnonzero(solid[y]).mean() if solid[y].any() else np.nan for y in range(size)])
    ankle = round(sole - tall * .085)
    width = solid.sum(1)
    usual = np.median(width[(top + ankle) // 2:ankle + 1])
    full = np.flatnonzero(width[top:ankle] >= .85 * usual)
    first = min(top + (int(full[0]) if len(full) else 0) + 2, ankle - 2)  # where the leg has its whole width
    rows = np.arange(first, ankle + 1)
    seen = ~np.isnan(centre[rows])
    curve = np.interp(np.arange(size), rows[seen], np.convolve(np.pad(centre[rows][seen], 4, mode="edge"), np.ones(9) / 9, "valid"))
    flat = np.zeros_like(a)
    for y in range(first, size):
        flat[y] = np.roll(a[y], round(mid[0] - curve[y]), 0)
    # painted heel first, toes up: the foot is turned level
    foot = flat[..., 3] > 127
    foot[:ankle] = False
    cols = np.flatnonzero(foot.any(0))
    under = np.array([np.flatnonzero(foot[:, c])[-1] for c in cols])
    slope = np.polyfit(cols, under, 1)[0] if len(cols) > 4 else 0
    tilt = float(np.clip(math.atan(slope), -.7, .7))
    keep = np.arange(size)[:, None, None]
    toes = turned(Image.fromarray(np.rint(flat * (keep >= ankle)).clip(0, 255).astype(np.uint8), "RGBa"), tilt, (mid[0], ankle), (mid[0], ankle), (size, size))
    shaft = flat * (keep <= ankle + tall * .012)
    over(shaft, toes)
    sole = int(np.flatnonzero((shaft[..., 3] > 127).any(1))[-1]) + 1
    out = np.zeros_like(a)
    drop = round(mid[1] + length) - sole        # the sole lies one leg's length under the hip
    t = np.arange(max(first, -drop), min(size, size - drop))
    out[t + drop] = shaft[t]
    cut = first + drop
    if cut > 0:  # hidden by the cloth, or the bare end of the thigh: the first rows carried on upward
        out[:cut] = np.median(out[cut:cut + max(3, round(tall * .02))], 0)
    width = float(np.median((out[max(cut, 0):max(cut, 0) + 6, :, 3] > 127).sum(1)))
    return Image.fromarray(np.rint(out).clip(0, 255).astype(np.uint8), "RGBa"), mid, width


def bone(leg: Image.Image, mid: tuple[float, float], start: float, end: float, r: float) -> Image.Image:
    """The piece of the leg between two joints, round at both, so a bent knee has no gap."""
    w, h = leg.size
    y, x = np.mgrid[0:h, 0:w]
    keep = (y >= mid[1] + start) & (y <= mid[1] + end)
    for joint in (start, end):
        keep |= (x - mid[0]) ** 2 + (y - mid[1] - joint) ** 2 <= r * r
    return Image.fromarray(np.asarray(leg) * keep[..., None].astype(np.uint8), "RGBa")


def waved(im: np.ndarray, pose: int, amount: float, hip: tuple[float, float], tall: float, hem: bool) -> np.ndarray:
    """What trails behind the body, and the hem, move a little: cloak, tail, long hair."""
    h, w = im.shape[:2]
    y, x = np.mgrid[0:h, 0:w].astype(np.float32)
    phase = 2 * math.pi * pose / POSES * 2
    trail = np.clip((hip[0] - .1 * tall - x) / (.16 * tall), 0, 1) ** 1.3
    dy = trail * amount * tall * np.sin(phase - x / (.06 * tall))
    dx = 0 * x
    if hem:
        dx = np.clip((y - (hip[1] - .12 * tall)) / (.3 * tall), 0, 1) ** 1.5 * amount * 1.4 * tall * np.sin(math.pi * pose / 4 - (y - hip[1]) / (.13 * tall))
    sx, sy = np.clip(x + dx, 0, w - 1.001), np.clip(y + dy, 0, h - 1.001)
    x0, y0 = sx.astype(int), sy.astype(int)
    fx, fy = (sx - x0)[..., None], (sy - y0)[..., None]
    return ((im[y0, x0] * (1 - fx) + im[y0, x0 + 1] * fx) * (1 - fy) + (im[y0 + 1, x0] * (1 - fx) + im[y0 + 1, x0 + 1] * fx) * fy)


def run_cycle(im: np.ndarray, kind: str) -> tuple[list[np.ndarray], tuple[float, float], dict]:
    """Eight straight-alpha canvases, the point that stays on the ground line's middle, and what was measured."""
    k = KINDS[kind]
    box = body_box(im[..., 3])
    tall = box[3] - box[1]
    pad = round(tall * .3)
    im = np.pad(im.astype(np.float32), ((pad, pad), (pad, pad), (0, 0)))
    box = tuple(v + pad for v in box)
    ground, size = box[3], (im.shape[1], im.shape[0])
    solid = im[..., 3] > 127
    middle = (np.nonzero(solid)[1].mean(), ground)
    if not k["limbs"]:
        flat = np.asarray(premultiplied(im)).astype(np.float32)
        hip = (middle[0], ground - .3 * tall)
        return [straight_alpha(waved(flat, i, k["sway"], hip, tall, True)) for i in range(POSES)], middle, {"legs": "none"}
    split, front, back = legs_of(solid, tall, k["hip"])
    foot = [np.nonzero(m[np.flatnonzero(m.any(1))[-1] - round(tall * .06):])[1].mean() for m in (front, back)]
    if foot[0] - foot[1] < .25 * tall:
        raise SheetError("figure 7 is not running: its feet are too close together. One leg far forward and one far back, please")
    tops = {n: float(np.nonzero(m[split:split + 4])[1].mean()) for n, m in (("front", front), ("back", back))}
    if k.get("cloth"):
        front, back = from_cloth(im, [front, back], split, tall)
    masks = {"front": front, "back": back}
    own = tops if kind == "four-legged" else dict.fromkeys(tops, (tops["front"] + tops["back"]) / 2)
    body = im.copy()
    body[front | back] = 0
    if not k.get("cloth"):  # the stumps of the thighs: the belly gets a round underside instead
        y, x = np.mgrid[0:size[1], 0:size[0]]
        reach = (max(tops.values()) - min(tops.values())) / 2 + .05 * tall
        round_ = ((x - sum(tops.values()) / 2) / reach) ** 2 + ((y - split + .09 * tall) / (.09 * tall)) ** 2 <= 1
        under = (y > split - .09 * tall) & ~round_ & (np.abs(x - sum(tops.values()) / 2) < reach + .04 * tall)
        body[under] = 0
    # the soft rim of a removed leg goes too
    rim = np.arange(size[1])[:, None] >= split - .16 * tall
    parts, n = label(body[..., 3] > 0)
    if n:
        count = np.bincount(parts.ravel())
        body[np.isin(parts, np.flatnonzero(count < (tall * .03) ** 2)) & rim] = 0
    hip_y = ground - k["hip"] * tall
    art = {}
    for n in {limb[0] for limb in k["limbs"]}:
        hip = (own[n], hip_y)
        leg, mid, width = hanging(im, masks[n], hip, k["hip"] * tall * 1.05, tall)
        knee = k["bend"] * k["hip"] * tall
        far = k["hip"] * tall * 1.6
        r = width / 2
        art[n] = bone(leg, mid, 0, knee, r), bone(leg, mid, knee, far, r), mid, knee
    canvas = lambda: np.zeros((size[1], size[0], 4), np.float32)

    def draw(dst: np.ndarray, limb: tuple, pose: int, dy: float, bend: float = 0) -> None:
        n, offset, dx, shade = limb
        i = (pose + offset) % POSES
        thigh, shin, mid, knee = art[n]
        lean = k["thigh"][i] + bend / 2
        a, b = math.radians(lean), math.radians(lean - max(0, k["knee"][i] + bend))
        hip = (own[n] + dx * tall, hip_y + dy)
        joint = (hip[0] + math.sin(a) * knee, hip[1] + math.cos(a) * knee)
        for part, angle, at, to in ((thigh, a, mid, hip), (shin, b, (mid[0], mid[1] + knee), joint)):
            p = turned(part, angle, at, to, size)
            p[..., :3] *= shade
            over(dst, p)

    def low(limb: tuple, pose: int, bend: float = 0) -> int:
        c = canvas()
        draw(c, limb, pose, 0, bend)
        return int(np.flatnonzero((c[..., 3] > 127).any(1))[-1]) + 1

    lowest = np.array([[low(limb, pose) for pose in range(POSES)] for limb in k["limbs"]])
    drops = ground - lowest.max(0)
    calm = np.median(drops)
    drops = np.rint(calm + np.clip(drops - calm, -.013 * tall, .013 * tall))
    bends = np.zeros(lowest.shape)

    def settle(j: int, pose: int, lo: float, hi: float) -> None:
        """More knee lifts the foot, less lowers it: the bend that puts it on the road."""
        for _ in range(7):
            half = (lo + hi) / 2
            lo, hi = (half, hi) if low(k["limbs"][j], pose, half) + drops[pose] > ground else (lo, half)
        bends[j, pose] = hi

    for pose in range(POSES):
        for j in np.flatnonzero(lowest[:, pose] + drops[pose] > ground + 1):
            settle(int(j), pose, 0, 80)
        if (lowest[:, pose] + drops[pose]).max() < ground - 1:
            settle(int(lowest[:, pose].argmax()), pose, -60, 0)
    # both feet leave the road just before each contact
    air = np.array([k["lift"] * tall if pose % 4 == 3 else 0 for pose in range(POSES)])
    base = np.asarray(premultiplied(body)).astype(np.float32)
    frames = []
    for pose in range(POSES):
        dy = float(drops[pose] - air[pose])
        c = canvas()
        b = np.roll(waved(base, pose, k["sway"], (sum(own.values()) / 2, hip_y), tall, False), round(dy), 0)
        for j, limb in enumerate(k["limbs"]):  # cloth hangs over both legs; bare or in trousers, the near leg is in front
            if limb[3] == 1 and not k.get("cloth") and b is not None:
                over(c, b)
                b = None
            draw(c, limb, pose, dy, bends[j, pose])
        if b is not None:
            over(c, b)
        frames.append(straight_alpha(c))
    return frames, middle, {"legs part at": round(1 - (split - box[1]) / tall, 3), "body bob": round(float(np.ptp(drops)) / tall, 3)}


def straight_alpha(p: np.ndarray) -> np.ndarray:
    out = p.clip(0, 255)
    out[..., :3] = np.where(out[..., 3:] > .5, out[..., :3] / np.maximum(out[..., 3:] / 255, 1e-3), 0).clip(0, 255)
    return out
