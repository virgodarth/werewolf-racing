"""Virgo's outlines from the turnaround sheet, one clean mask per body and direction, for fit3d.py and the audit. Usage: python outlines.py SHEET OUT.npz [LARGE_FOLDER of large.py [PREVIEW.png]]"""
import os
import sys

import numpy as np
from PIL import Image, ImageFilter

import parts as P


def filled(a, on):
    """The colours inside `on` carried a little outwards."""
    out, have = a.astype(float) * on[..., None], on.astype(float)
    for r in (1, 2, 4, 8, 16):
        soft = lambda q: _box(q, r)
        w = soft(on.astype(float))
        take = (have < .5) & (w > .02)
        out[take] = (np.stack([soft(a[..., i] * on) for i in range(3)], -1) / np.maximum(w, 1e-9)[..., None])[take]
        have[take] = 1
    return out


def _box(q, r):
    for axis in (0, 1):
        s = np.cumsum(np.pad(q, [(r + 1, r) if i == axis else (0, 0) for i in (0, 1)]), axis)
        n = q.shape[axis]
        q = (np.take(s, np.arange(n) + 2 * r + 1, axis) - np.take(s, np.arange(n), axis)) / (2 * r + 1)
    return q

K, W, H = 4, 220, 392  # enlargement; size of a mask in pixels of the sheet; the crown lies at row 4, the sole at 385.5
TOP = {"woman": (153, 381.5), "man": (649, 386)}
SPAN = {"front": (97, 287), "front-right": (299, 482), "right": (501, 623), "back-right": (663, 815), "back": (834, 1020), "back-left": (1038, 1190), "left": (1228, 1350), "front-left": (1364, 1549)}


def blue(im):
    """The woman's eyes: grey in his front-left view, blue in all others. Virgo wants them blue (2026-12-27): his grey takes the blue of his front view."""
    a = np.asarray(im).astype(float)
    y, x = np.mgrid[:a.shape[0], :a.shape[1]] / K
    light, tint = a.max(-1), a.max(-1) - a.min(-1)
    eye = (y > 70) & (y < 102) & (tint < 42) & (light > 45) & (light < 215) & (np.abs(a[..., 0] - a[..., 1]) < 26)
    air = P.label(np.pad(a.min(-1) > 225, 1, constant_values=True))[0]
    air = (air == air[0, 0])[1:-1, 1:-1]  # not at the edge of the head
    eye &= ~(np.asarray(Image.fromarray((air * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(25))) > 0)
    eye = np.asarray(Image.fromarray((eye * 255).astype(np.uint8)).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.MaxFilter(7)).filter(ImageFilter.GaussianBlur(1.2))) / 255.0
    ramp = np.array([(40, 30, 74), (72, 62, 160), (78, 120, 222), (120, 196, 248), (232, 246, 255)], float)  # dark to light, from his front view
    new = np.stack([np.interp(light, (40, 90, 135, 180, 225), ramp[:, i]) for i in range(3)], -1)
    return Image.fromarray((a * (1 - eye[..., None]) + new * eye[..., None]).clip(0, 255).astype(np.uint8))


def masks(sheet, pictures=None, large=None):
    got = {}
    for who, (top, tall) in TOP.items():
        f = tall / 381.5
        for name, (x0, x1) in SPAN.items():
            mid = (x0 + x1) / 2
            im = sheet.transform((W * K, H * K), Image.Transform.AFFINE, (f / K, 0, mid - W / 2 * f, 0, f / K, top - 4 * f), Image.Resampling.BICUBIC)
            a = np.asarray(im).astype(int)
            m = ((a.max(-1) - a.min(-1)) > 36) | (a.max(-1) < 140)
            cols = np.arange(W * K) / K * f + mid - W / 2 * f
            m &= (cols > x0) & (cols < x1)
            line = np.asarray(Image.fromarray((m * 255).astype(np.uint8)).filter(ImageFilter.MedianFilter(5))).copy()
            line[int(386 * K):] = 0  # the ground below the soles
            # everything the paper outside cannot reach belongs to the body
            air, _ = P.label(np.pad(line == 0, 1, constant_values=True))
            inside = (air != air[0, 0])[1:-1, 1:-1]
            assert not inside[0, 0] and .1 < inside.mean() < .5, (who, name, inside.mean())
            # the gaps between arms and body are paper too: light, without colour, and not small
            paper = inside & ~m
            core = np.asarray(Image.fromarray((paper * 255).astype(np.uint8)).filter(ImageFilter.MinFilter(5))) > 0
            core[:130 * K] = False  # not the white of the eyes
            bits, n = P.label(core)
            for k in range(1, n + 1):
                spot = bits == k
                if spot.sum() > 60 and a[spot].min(-1).mean() > 225 and (a[spot].max(-1) - a[spot].min(-1)).mean() < 22:
                    inside &= ~((np.asarray(Image.fromarray((spot * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(7))) > 0) & paper)
            got[f"{who}|{name}"] = inside
            if pictures and large and os.path.exists(f"{large}/{who}-{name}.png"):  # his large painting in this shape: sharper
                im = Image.open(f"{large}/{who}-{name}.png").convert("RGB").resize(im.size, Image.Resampling.LANCZOS)
                a = np.asarray(im).astype(int)
            elif pictures and who == "woman" and name == "front-left":
                im = blue(im)
                a = np.asarray(im).astype(int)
            if pictures:  # his colours, without the line round the body: the 3D body draws that itself
                core = np.asarray(Image.fromarray((inside * 255).astype(np.uint8)).filter(ImageFilter.MinFilter(2 * round(2.3 * K) + 1))) > 0
                hand = np.zeros_like(core)
                hand[232 * K:275 * K] = True  # thinner round the fingers
                core |= hand & (np.asarray(Image.fromarray((inside * 255).astype(np.uint8)).filter(ImageFilter.MinFilter(2 * round(1.4 * K) + 1))) > 0)
                sure = np.asarray(Image.fromarray((inside * 255).astype(np.uint8)).filter(ImageFilter.MinFilter(3))) > 0
                Image.fromarray(np.where(sure[..., None], a, (58, 26, 28)).clip(0, 255).astype(np.uint8)).save(f"{pictures}/{who}-{name}-line.png")  # with his line, for the line of the 3D body
                Image.fromarray(filled(a, core).clip(0, 255).astype(np.uint8)).save(f"{pictures}/{who}-{name}.png")
    return got


if __name__ == "__main__":
    folder = sys.argv[2].rsplit("/", 1)[0] + "/views"
    os.makedirs(folder, exist_ok=True)
    got = masks(Image.open(sys.argv[1]).convert("RGB"), folder, sys.argv[3] if len(sys.argv) > 3 else None)
    np.savez_compressed(sys.argv[2], **got)
    print(len(got), "outlines", {k: round(v.mean(), 3) for k, v in got.items()})
    if len(sys.argv) > 4:
        page = Image.new("L", (8 * W * 2, 2 * H * 2))
        for i, m in enumerate(got.values()):
            page.paste(Image.fromarray((m * 255).astype(np.uint8)).resize((W * 2, H * 2)), ((i % 8) * W * 2, i // 8 * H * 2))
        page.save(sys.argv[4])
