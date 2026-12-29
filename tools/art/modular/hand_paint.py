"""Virgo's painted fist and grip (fist-and-grip.webp, hand-pack.webp) laid on the closed 3D hand. The 3D hand is rendered from his side (hand_shots.py); every place of that
picture looks for its like in his drawing, and the skin takes his colours from there. Nothing is drawn anew.
Usage: python hand_paint.py FIST_AND_GRIP HAND_PACK PICTURES OUT_FOLDER"""
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter

import hand3d as H
from large import like
from outlines import filled

NEW, OLD, SHOTS, OUT = Image.open(sys.argv[1]).convert("RGB"), Image.open(sys.argv[2]).convert("RGB"), Path(sys.argv[3]), Path(sys.argv[4])
W, T, B, K = 60, 44, 6, 12  # as in hand_shots.py; points of the finished picture for one pixel of the body
# the wrist in his picture and how many of its pixels make one of the body
LARGE, SMALL = 14.1, 1 / H.SHEET_PX
PICTURES = {("woman", "fist", "palm"): (NEW, (374, 412), LARGE), ("woman", "grip", "palm"): (NEW, (985, 418), LARGE), ("woman", "grip", "thumb"): (NEW, (1612, 425), LARGE),
            ("man", "fist", "palm"): (NEW, (376, 945), LARGE), ("man", "grip", "palm"): (NEW, (986, 950), LARGE), ("man", "grip", "thumb"): (NEW, (1606, 950), LARGE),
            ("woman", "fist", "back"): (OLD, (1094, 449.5), SMALL), ("woman", "fist", "thumb"): (OLD, (1382, 449.5), SMALL), ("woman", "grip", "back"): (OLD, (1560.5, 449.5), SMALL),
            ("man", "fist", "back"): (OLD, (1094, 966), SMALL), ("man", "fist", "thumb"): (OLD, (1383.5, 966), SMALL), ("man", "grip", "back"): (OLD, (1562, 966), SMALL)}

# the fingers of his palm views, measured on fist-and-grip.webp: middle of the top, middle of the lower end, half the width inside his line. The index ends where his thumb covers it, the middle finger is the part beside his thumb;
# the thumb runs from its last joint to its tip
FINGERS = {("woman", "fist"): {"pinky": ((285, 165), (321, 270), 24), "ring": ((337, 131), (362, 266), 25), "middle": ((399, 107), (399, 254), 19), "index": ((470, 102), (466, 152), 28), "thumb": ((512, 202), (430, 171), 14)},
           ("man", "fist"): {"pinky": ((283, 694), (318, 803), 26), "ring": ((335, 658), (362, 800), 26), "middle": ((398, 637), (398, 785), 17), "index": ((475, 632), (470, 680), 30), "thumb": ((520, 730), (430, 699), 15)},
           ("woman", "grip"): {"pinky": ((890, 140), (916, 248), 23), "ring": ((953, 111), (968, 270), 26), "middle": ((1008, 98), (1008, 267), 21), "index": ((1085, 101), (1080, 150), 30), "thumb": ((1128, 208), (1052, 170), 14)},
           ("man", "grip"): {"pinky": ((890, 668), (914, 782), 24), "ring": ((952, 641), (966, 803), 27), "middle": ((1010, 625), (1009, 798), 22), "index": ((1092, 630), (1086, 684), 31), "thumb": ((1132, 736), (1062, 707), 11)}}


def by_finger(key, s, flat, on, e):
    """In the palm view every finger takes his drawing of the same finger, along and across it, so that none of his lines lands on its neighbour."""
    who, pose, _ = key
    _, wrist, one = PICTURES[key]
    his = lambda q: (np.array(q, float) - wrist) / one + (W / 2, T)
    for n, (a, b, half) in FINGERS[who, pose].items():
        mine = (s["W"][f"{n}_03"] > .5) if n == "thumb" else sum(s["W"][f"{n}_0{i}"] for i in (1, 2, 3)) > .5
        q = flat[mine & on]
        way = his(b) - his(a)
        order = np.argsort(q @ way)
        few = max(3, len(q) // 12)
        start, end = q[order[:few]].mean(0), q[order[-few:]].mean(0)
        own = end - start
        side = lambda d: np.array([-d[1], d[0]]) / np.linalg.norm(d)
        far = np.percentile(abs((q - start) @ side(own)), 96)
        along = ((flat[mine] - start) @ own / (own @ own)).clip(0, 1)[:, None]
        across = ((flat[mine] - start) @ side(own) / far).clip(-1, 1)[:, None]
        e[mine] = his(a) + along * way + across * half / one * side(way)
    return e


def cut(key, k):
    """His picture, k points for one pixel of the body, the wrist in the same place as in ours; without his dots."""
    im, (x, y), one = PICTURES[key]
    if k * 1.5 < one:
        im = im.filter(ImageFilter.GaussianBlur(one / k * .4))
    f = one / k
    a = np.asarray(im.transform((W * k, (T + B) * k), Image.Transform.AFFINE, (f, 0, x - W * k / 2 * f, 0, f, y - T * k * f), Image.Resampling.BICUBIC)).astype(int)
    if im is not NEW and PICTURES[key][0] is OLD:
        dots = np.asarray(Image.fromarray(((a[..., 2] > a[..., 0] + 5) * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(2 * max(1, k // 2) + 1))) > 0
        a = np.where(dots[..., None], filled(a, ~dots), a)
    return a.astype(float)


def ours(key, k):
    im = Image.open(SHOTS / ("-".join(key) + ".png")).convert("RGBA")
    paper = Image.new("RGBA", im.size, (249, 246, 238, 255))
    paper.alpha_composite(im)
    return np.asarray(paper.convert("RGB").resize((W * k, (T + B) * k), Image.Resampling.LANCZOS)).astype(float)


if __name__ == "__main__":
    OUT.mkdir(parents=True, exist_ok=True)
    hands = {who: H.fitted(OLD, who) for who in ("woman", "man")}
    grow = lambda g, k, to: np.asarray(Image.fromarray(g.astype(np.float32)).resize((W * to, (T + B) * to), Image.Resampling.BICUBIC)).astype(float) * to / k
    page = Image.new("RGB", (6 * 360, 2 * 600), "white")
    got = {}
    for i, key in enumerate(PICTURES):
        who, pose, view = key
        gx, gy = like(ours(key, 3), cut(key, 3), 9, 4, 5)
        gx, gy = like(ours(key, 6), cut(key, 6), 5, 4, 5, (grow(gx, 3, 6), grow(gy, 3, 6)))
        a = cut(key, K)
        paper = (a[..., 0] - a[..., 2] < 25) & (a.max(-1) > 215) | (a.max(-1) < 5)
        paper |= (a[..., 0] - a[..., 1] < 32) & (a.max(-1) < 200) & (a.max(-1) > 95)  # his wooden handle
        near_ = np.asarray(Image.fromarray((paper * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(2 * round(1.1 * K) + 1))) > 0
        paper |= (near_ | (view == "back")) & (a.max(-1) < 205)  # nor his outline, and from the back not the lines between the fingers: the body has its own
        his = Image.fromarray(np.where(paper[..., None], filled(a, ~paper), a).clip(0, 255).astype(np.uint8))  # skin carried on past his outline: a point just beside it must not turn white
        s = hands[who]
        p = H.bend(s["open"], s["W"], H.POSES[pose], H.FULLER[pose])
        p[:, 1:] *= np.interp(s["open"][:, 0], (0, 16, 36), H.WIDE[who])[:, None]
        p = p @ H.about((0, 1, 0), H.WRIST[pose]).T
        flat, deep = np.stack([(p[:, 1] if view != "thumb" else -p[:, 2]) + W / 2, T - p[:, 0]], 1), {"palm": -p[:, 2], "back": p[:, 2], "thumb": -p[:, 1]}[view]
        f = s["f"]
        n = np.zeros_like(p)
        face = np.cross(p[f[:, 2]] - p[f[:, 0]], p[f[:, 3]] - p[f[:, 1]])
        for c in range(4):
            np.add.at(n, f[:, c], face)
        n /= np.maximum(np.linalg.norm(n, axis=1), 1e-9)[:, None]
        if (n * (p - p.mean(0))).sum() < 0:
            n = -n
        facing = {"palm": n[:, 2], "back": -n[:, 2], "thumb": n[:, 1]}[view]
        near = np.full(((T + B) * 6, W * 6), 9e9)  # what lies in front
        u = np.array([((a + .5) / 4, (b + .5) / 4) for a in range(4) for b in range(4)])
        share = np.stack([(1 - u[:, 0]) * (1 - u[:, 1]), u[:, 0] * (1 - u[:, 1]), u[:, 0] * u[:, 1], (1 - u[:, 0]) * u[:, 1]], 1)
        at = (np.einsum("fvc,sv->fsc", flat[f], share).reshape(-1, 2) * 6).astype(int)
        z = np.einsum("fv,sv->fs", deep[f], share).ravel()
        ok = (at >= 0).all(1) & (at[:, 0] < W * 6) & (at[:, 1] < (T + B) * 6)
        np.minimum.at(near, (at[ok, 1], at[ok, 0]), z[ok])
        j = np.clip((flat * 6).astype(int), 0, [W * 6 - 1, (T + B) * 6 - 1])
        seen = deep < near[j[:, 1], j[:, 0]] + 1.0
        away = np.stack([gx[j[:, 1], j[:, 0]], gy[j[:, 1], j[:, 0]]], 1) / 6
        e = flat + away
        if view == "palm":
            e = by_finger(key, s, flat, seen & (facing > .12), e)
        e /= (W, T + B)
        weight = np.clip((facing - .12) / .25, 0, 1) * seen * H.smooth(-3, 0, s["open"][:, 0])
        if view != "palm":  # the thumb is painted from the palm side, where he shows it whole
            weight *= 1 - s["W"]["thumb_02"] - s["W"]["thumb_03"]
        elif pose == "grip":  # beside the handle his outline would run over its middle bone
            weight *= 1 - s["W"]["thumb_02"]
        got["|".join(key)] = np.stack([e[:, 0], 1 - e[:, 1], weight], 1).astype(np.float32)
        a = np.asarray(his).astype(int)
        flesh = ((a[..., 0] - a[..., 2]) > 45) & (a.max(-1) > 225)
        got["|".join(key) + "|tone"] = np.median(a[flesh], 0)
        his.save(OUT / f"{who}-{pose}-{view}.png")
        # to look at: his picture brought into the shape of ours
        from large import sample
        yy, xx = np.mgrid[:(T + B) * 6, :W * 6].astype(float)
        warped = Image.fromarray(sample(cut(key, 6), xx + gx, yy + gy).clip(0, 255).astype(np.uint8))
        x, y = (i % 6) * 360, (i // 6) * 600
        page.paste(warped, (x, y)), page.paste(Image.fromarray(ours(key, 6).clip(0, 255).astype(np.uint8)), (x, y + 300))
    np.savez_compressed(OUT.parent / "hands.npz", **got)
    page.save(OUT / "hands-check.png")
    print(len(PICTURES), "hand pictures")
