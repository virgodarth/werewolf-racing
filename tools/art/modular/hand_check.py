"""The 3D hands against Virgo's hand sheet: 4 poses, 3 sides, woman and man. Usage: python hand_check.py HAND_SHEET OUT.png [PICTURES of hand_shots.py]
Without PICTURES it draws the outline of the numbers only (quick); with them it measures Blender's pictures."""
import json
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

import hand3d as H
from parts import label

SHEET, OUT = Image.open(sys.argv[1]).convert("RGB"), Path(sys.argv[2])
SHOTS = Path(sys.argv[3]) if len(sys.argv) > 3 else None
WRIST = {"woman": {"open": ((126, 452.5), (293.5, 453.5), (450, 452)), "relaxed": ((617, 452), (774.5, 453), (926, 452)), "fist": ((1094, 449.5), (1240.5, 449.5), (1382, 449.5)), "grip": ((1560.5, 449.5), (1725, 449.5), (1882, 449.5))},
         "man": {"open": ((124.5, 968.5), (293.5, 970), (452, 968.5)), "relaxed": ((615.5, 968.5), (775.5, 970), (927, 968.5)), "fist": ((1094, 966), (1240.5, 966), (1383.5, 966)), "grip": ((1562, 966), (1725, 966), (1880, 965))}}
K, W, T, B = 4, 60, 44, 6  # points for one pixel; width; above and below the wrist, in pixels of the body


def his(who, pose, i):
    x, y = WRIST[who][pose][i]
    k = 1 / H.SHEET_PX / K
    im = SHEET.transform((W * K, (T + B) * K), Image.Transform.AFFINE, (k, 0, x - W * K / 2 * k, 0, k, y - T * K * k), Image.Resampling.BICUBIC)
    a = np.asarray(im).astype(int)
    on = (a.max(-1) - a.min(-1) > 34) | (a.max(-1) < 170)
    empty = label(np.pad(~on, 1, constant_values=True))[0]
    on = (empty != empty[0, 0])[1:-1, 1:-1]
    many = label(on)[0]
    keep = many == many[(T - 6) * K, W * K // 2]
    return im, keep


def mine(who, pose, i, s):
    W_ = s["W"]
    a = np.interp(s["open"][:, 0], (0, 16, 36), H.WIDE[who])[:, None]
    p = H.bend(s["open"], W_, H.POSES[pose])
    p[:, 1:] *= a
    lean = H.about((0, 1, 0), H.WRIST[pose])
    p = p @ lean.T
    m = Image.new("L", (W * K, (T + B) * K))
    d = ImageDraw.Draw(m)
    e = np.stack([(p[:, 1] if i < 2 else -p[:, 2]) + W / 2, T - p[:, 0]], 1) * K
    for q in e[s["f"]].reshape(-1, 8).tolist():
        d.polygon(q, fill=255)
    if pose == "grip":
        (x, _, z), r = lean @ H.HANDLE[0], H.HANDLE[1]
        if i < 2:
            d.rectangle([(W / 2 - 14) * K, (T - x - r) * K, (W / 2 + 14) * K, (T - x + r) * K], fill=255)
    return np.asarray(m.filter(ImageFilter.MaxFilter(5))) > 0  # his line


def main():
    page, draw, font, told = Image.new("RGB", (12 * W * K, 4 * (T + B) * K), "white"), None, ImageFont.load_default(18), {}
    draw = ImageDraw.Draw(page)
    for j, who in enumerate(("woman", "man")):
        s = H.hand("woman") if SHOTS is None else None
        for a, pose in enumerate(("open", "relaxed", "fist", "grip")):
            for i, side in enumerate(("back", "palm", "thumb side")):
                pic, h = his(who, pose, i)
                if SHOTS:
                    im = Image.open(SHOTS / f"{who}-{pose}-{side.split()[0]}.png").convert("RGBA").resize(pic.size, Image.Resampling.LANCZOS)
                    m = np.asarray(im.getchannel("A")) > 128
                    show = Image.new("RGBA", im.size, (249, 246, 238, 255))
                    show.alpha_composite(im)
                    show = show.convert("RGB")
                else:
                    m, show = mine(who, pose, i, s), None
                h, m = h.copy(), m.copy()
                h[(T + 1) * K:], m[(T + 1) * K:] = 0, 0  # from the wrist up
                if pose == "grip":  # the ends of the handle are not the hand
                    lo, hi = ((W // 2 - 10) * K, (W // 2 + 12) * K) if i < 2 else ((W // 2 - 13) * K, (W // 2 + 11) * K)
                    h[:, :lo], m[:, :lo], h[:, hi:], m[:, hi:] = 0, 0, 0, 0
                v = max((h & (r := np.roll(np.roll(m, dx, 1), dy, 0))).sum() / (h | r).sum() for dx in range(-6, 7, 2) for dy in range(-4, 5, 2))
                told[who, pose, side] = v * 100
                if show is None:
                    d = np.full((*h.shape, 3), 255, np.uint8)
                    d[h & m], d[h & ~m], d[m & ~h] = (215, 215, 215), (30, 80, 230), (230, 40, 40)
                    show = Image.fromarray(d)
                x = (a * 3 + i) * W * K
                page.paste(pic, (x, 2 * j * (T + B) * K)), page.paste(show, (x, (2 * j + 1) * (T + B) * K))
                draw.text((x + 6, (2 * j + 1) * (T + B) * K + 2), f"{v * 100:.0f}%", (40, 40, 40), font)
    page.save(OUT)
    own = {}  # how far his own back and palm view of one hand agree: more than that no single hand can reach
    for who in ("woman", "man"):
        for pose in ("open", "relaxed", "fist"):
            a, b = (his(who, pose, i)[1].copy() for i in (0, 1))
            a[(T + 1) * K:], b[(T + 1) * K:] = 0, 0
            own[who, pose] = max((a & (r := np.roll(np.roll(b, dx, 1), dy, 0))).sum() / (a | r).sum() for dx in range(-8, 9, 2) for dy in range(-6, 7, 2)) * 100
    OUT.with_suffix(".json").write_text(json.dumps([[*k, v, own.get(k[:2])] for k, v in told.items()]))
    for who in ("woman", "man"):
        print(who, "  ".join(f"{p} {'/'.join(f'{told[who, p, q]:.0f}' for q in ('back', 'palm', 'thumb side'))}" for p in ("open", "relaxed", "fist", "grip")))
    print(f"mean {np.mean(list(told.values())):.1f}")
    return told


if __name__ == "__main__":
    main()
