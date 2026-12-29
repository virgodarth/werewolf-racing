"""Virgo's shoulder movements (shoulder-movement.webp) made ready for pose3d.py: per picture where the skin of the moved arm is, where the shirt is, and the
colours of the skin alone. Nothing is drawn anew. Usage: python pose_sheet.py SHEET OUT_FOLDER"""
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter

from outlines import filled
from parts import label

K = 2  # points for one pixel of the sheet
# box on the sheet; a point on the moved arm, one on the shirt; the row where the straps begin; below the last row he lets the figure fade out
PICTURES = {("woman", "up", "front"): ((140, 95, 450, 545), (385, 320), (285, 470), 347, 512), ("woman", "up", "back"): ((605, 95, 915, 545), (690, 340), (770, 450), 346, 512),
            ("woman", "back", "front"): ((1100, 330, 1410, 550), (1320, 420), (1215, 470), 350, 505), ("woman", "back", "back"): ((1545, 335, 1840, 550), (1620, 430), (1700, 470), 352, 500),
            ("man", "up", "front"): ((130, 590, 455, 1065), (395, 830), (285, 980), 848, 1030), ("man", "up", "back"): ((605, 590, 925, 1065), (675, 860), (770, 980), 850, 1030),
            ("man", "back", "front"): ((1105, 840, 1430, 1065), (1330, 930), (1220, 990), 853, 1020), ("man", "back", "back"): ((1520, 840, 1840, 1065), (1610, 920), (1690, 990), 853, 1020),
            # the man's other arm hangs in the same pictures: muscular too, and Virgo wants the muscles always (2026-12-27). It is the right arm, so the picture is mirrored
            ("man", "rest", "front"): ((130, 590, 455, 1065), (185, 960), (285, 980), 848, 1030), ("man", "rest", "back"): ((605, 590, 925, 1065), (868, 960), (770, 980), 850, 1030)}


def grown(m, r):
    return np.asarray(Image.fromarray((m * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(2 * r + 1) if r > 0 else ImageFilter.MinFilter(1 - 2 * r))) > 0


def piece(m, at):
    """The connected part of a mask nearest to a point."""
    many = label(m)[0]
    y, x = np.nonzero(m)
    i = ((x - at[0]) ** 2 + (y - at[1]) ** 2).argmin()
    return many == many[y[i], x[i]]


def crop(sheet, key):
    """One of his pictures, enlarged, with the arm in question as the left arm."""
    im = sheet.crop(PICTURES[key][0])
    im = im.resize((im.width * K, im.height * K), Image.Resampling.BICUBIC)
    return im.transpose(Image.Transpose.FLIP_LEFT_RIGHT) if key[1] == "rest" else im


if __name__ == "__main__":
    sheet, out = Image.open(sys.argv[1]).convert("RGB"), Path(sys.argv[2])
    out.mkdir(parents=True, exist_ok=True)
    masks, page = {}, Image.new("RGB", (4 * 680, 3 * 980), "white")
    for k, ((who, pose, side), (box, arm, shirt, top, low)) in enumerate(PICTURES.items()):
        im = crop(sheet, (who, pose, side))
        a = np.asarray(im).astype(int)
        spot = lambda p: ((box[2] - p[0] if pose == "rest" else p[0] - box[0]) * K, (p[1] - box[1]) * K)
        warm = a[..., 0] - a[..., 2]
        light = a.max(-1)
        skin = piece(grown((warm > 57) & (light > 135), -1), spot(arm))
        skin = grown(grown(skin, 5), -4)  # his fold lines belong to it
        cloth = piece(grown((warm < 55) & (warm > 2) & (light > 60) & (light < 205) & (a.min(-1) < 170) & (np.arange(a.shape[0])[:, None] > (top - box[1]) * K), -2), spot(shirt))
        cloth = grown(grown(cloth, 5), -3)
        air = label(np.pad(~cloth, 1, constant_values=True))[0]
        holes = (air != air[0, 0])[1:-1, 1:-1]
        cloth |= holes & ~skin & ((warm < 60))
        rows = np.arange(a.shape[0])[:, None] < (low - box[1]) * K
        name = f"{who}|{pose}|{side}"
        masks[name + "|skin"], masks[name + "|cloth"], masks[name + "|low"] = skin & rows, cloth & rows, np.array((low - box[1]) * K)
        masks[name + "|tone"] = np.median(a[grown(skin, -3) & (light > 215)], 0)
        inside = grown(skin, -1)
        colours = filled(a, inside)
        colours[colours.sum(-1) == 0] = np.median(a[inside], 0)
        Image.fromarray(colours.clip(0, 255).astype(np.uint8)).save(out / f"{who}-{pose}-{side}.png")
        show = np.where(skin[..., None], a, np.where(cloth[..., None], (a * .5 + (0, 60, 90)), 235)).clip(0, 255).astype(np.uint8)
        q = Image.fromarray(show)
        page.paste(q, ((k % 4) * 680, (k // 4) * 980)), page.paste(Image.open(out / f"{who}-{pose}-{side}.png").resize((q.width // 3, q.height // 3)), ((k % 4) * 680 + 440, (k // 4) * 980 + 640))
    np.savez_compressed(out / "poses.npz", **masks)
    page.save(out / "poses-check.png")
    print(len(PICTURES), "pictures")
