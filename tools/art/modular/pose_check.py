"""His pictures of the moved shoulder beside the 3D. Usage: python pose_check.py SHEET POSES_FOLDER SHOTS OUT.png"""
import json
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFont

from pose_sheet import K, PICTURES

SHEET, FOLDER, SHOTS, OUT = Image.open(sys.argv[1]).convert("RGB"), Path(sys.argv[2]), Path(sys.argv[3]), Path(sys.argv[4])
masks = np.load(FOLDER / "poses.npz")
page, font, told = Image.new("RGB", (4 * 660, 2 * 1560), (249, 246, 238)), ImageFont.load_default(24), {}
draw = ImageDraw.Draw(page)
for (who, move, view), (box, _, _, _, low) in PICTURES.items():
    his = SHEET.crop(box)
    his = his.resize((his.width * K, his.height * K), Image.Resampling.BICUBIC)
    im = Image.open(SHOTS / f"{who}-{move}-{view}.png").convert("RGBA")
    mine = Image.new("RGBA", im.size, (249, 246, 238, 255))
    mine.alpha_composite(im)
    x, y = (0 if view == "front" else 2) * 660, 0 if who == "woman" else 1560
    if move == "back":
        y += 940
    cut = (0, 0, min(his.width, 650), min(his.height, 910 if move == "up" else 450))
    page.paste(his.crop(cut), (x, y)), page.paste(mine.convert("RGB").crop(cut), (x + 660, y))
    draw.text((x + 8, y + 4), f"yours: arm {move}, {view}", (90, 60, 50), font), draw.text((x + 668, y + 4), f"3D, {who}", (90, 60, 50), font)
    arm, shirt, painting = np.load(FOLDER / f"{who}-{move}-{view}.npz")["fits"] * 100
    told[f"{who}, arm {'raised' if move == 'up' else 'swung back'}, {view}"] = [arm, shirt, painting]
page.save(OUT)
OUT.with_suffix(".json").write_text(json.dumps(told))
print("\n".join(f"{k}: arm {a:.0f} %, shirt {b:.0f} %, painting on the skin {c:.0f} %" for k, (a, b, c) in told.items()))
