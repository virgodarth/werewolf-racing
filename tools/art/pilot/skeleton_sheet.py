"""The base skeleton as one labelled sheet.  Usage: skeleton_sheet.py BONES FEMALE MALE OUT.png   (folders made by doll.py ... sheet)"""
import json
import sys
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

BONES, FEMALE, MALE = map(Path, sys.argv[1:4])
W, H, BACK, INK = 2000, 1180, (24, 27, 38), (232, 236, 244)
font = lambda n: ImageFont.truetype("/System/Library/Fonts/Supplemental/Arial.ttf", n)
sheet = Image.new("RGB", (W, H), BACK)
q = ImageDraw.Draw(sheet)
q.text((40, 28), "BASE SKELETON & RIG", font=font(40), fill=INK)
q.text((40, 80), "one skeleton for the female and the male body; painting guide only", font=font(22), fill=(150, 160, 180))


def ghost(folder, name, size, alpha):
    im = Image.open(folder / f"{name}.png").convert("RGBA").resize((size, size), Image.Resampling.LANCZOS)
    blue = Image.new("RGBA", im.size, (112, 150, 190, 0))
    blue.putalpha(im.getchannel("A").point(lambda a: a * alpha // 255))
    return blue


def figure(x, y, size, d, body=FEMALE):
    for im in (ghost(body, f"stand1-{d}", size, 95), Image.open(BONES / f"stand1-{d}.png").convert("RGBA").resize((size, size), Image.Resampling.LANCZOS)):
        sheet.paste(im, (x, y), im)


size, x0, y0 = 1080, 60, 110
figure(x0, y0, size, "S")
joints = json.loads((BONES / "poses.json").read_text())["stand1-S"]["joints"]
k = size / 640
left, right = [], []
for n, (x, y) in joints.items():
    if n.startswith("belt"):  # beside the pelvis, .15 of a unit out
        x += (-1 if n.endswith("_r") else 1) * .15 / 2.4 * 640
    (left if n.endswith("_r") or n in ("spine", "pelvis", "socket_back") else right).append((y0 + y * k, x0 + x * k, n))
for side, at in ((left, 60), (right, x0 + size - 150)):
    last = 0
    for y, x, n in sorted(side):
        ty = max(y, last + 34)
        last = ty
        w = q.textlength(n, font=font(22))
        end = at + w + 8 if side is left else at - 8
        q.line([(end, ty), (x, y)], fill=(255, 196, 92), width=2)
        q.text((at, ty - 13), n, font=font(22), fill=INK)
for i, (d, t) in enumerate((("S", "front"), ("E", "side"), ("N", "back"))):
    x = 1180 + i * 265
    figure(x - 90, 112, 440, d)
    q.text((x + 130, 108), t, font=font(22), fill=INK, anchor="ma")
for i, (f, t) in enumerate(((FEMALE, "female"), (MALE, "male"))):
    x = 1200 + i * 390
    im = Image.open(f / "stand1-SE.png").convert("RGBA").resize((640, 640), Image.Resampling.LANCZOS)
    sheet.paste(im, (x - 130, 540), im)
    q.text((x + 190, 1130), t, font=font(24), fill=INK, anchor="ma")
sheet.save(sys.argv[4])
