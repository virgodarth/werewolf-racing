#!/usr/bin/env python3
"""The four steps of the modular character on one board, from the real parts. Usage: board.py SHEETS FACE OUT.png"""
import sys

from PIL import Image, ImageDraw, ImageFont

import slots as S
from slots import P, Z

W, H, PAPER, INK = 3300, 2340, (250, 246, 238, 255), (52, 42, 48)
out = Image.new("RGBA", (W, H), PAPER)
pen = ImageDraw.Draw(out)
face = "/System/Library/Fonts/Supplemental/Arial Bold.ttf"
text = lambda x, y, t, size=30, fill=INK: pen.text((x, y), t, font=ImageFont.truetype(face, size), fill=fill, anchor="ma")


def put(im, x, y, tall):
    im = im.convert("RGBa").resize((round(im.width * tall / im.height), tall), Image.Resampling.LANCZOS).convert("RGBA")
    out.alpha_composite(im, (round(x - im.width / 2), y))


def head(im):
    x, y = S.joint("female", "neck")
    return im.crop((round((x - 75) * Z), round((y - 152) * Z), round((x + 95) * Z), round((y + 18) * Z)))


# 1. the skeleton in his body
base = S.figure("female")
ghost = Image.blend(Image.new("RGB", base.size, (176, 216, 232)), base.convert("RGB"), .28).convert("RGBA")
ghost.putalpha(base.getchannel("A"))
d = ImageDraw.Draw(ghost)
at = {n: tuple(v * Z for v in S.joint("female", n)) for n in P.JOINTS["female"]}
at["pelvis"] = tuple((p + q) / 2 for p, q in zip(at["hip_r"], at["hip_l"]))
at["head"] = (at["neck"][0] + 6 * Z, at["neck"][1] - 66 * Z)
at["spine_01"] = tuple((a * .55 + b * .45) for a, b in zip(at["pelvis"], at["neck"]))
chain = [("pelvis", "spine_01"), ("spine_01", "neck"), ("neck", "head")] + [(f"{a}_{s}", f"{b}_{s}") for s in "rl" for a, b in P.LINES.values()]
chain += [(q, f"{e}_{s}") for s in "rl" for q, e in (("neck", "shoulder"), ("pelvis", "hip"))]
for a, b in chain:
    d.line([at[a], at[b]], fill=(38, 112, 128), width=9)
    d.line([at[a], at[b]], fill=(196, 240, 244), width=5)
for x, y in at.values():
    d.ellipse([x - 10, y - 10, x + 10, y + 10], fill=(64, 208, 112), outline=(20, 92, 52), width=3)
text(330, 40, "1. STANDARD SKELETON", 40)
put(ghost, 330, 110, 940)
text(330, 1060, "one skeleton for the woman and the man", 26)
# 2. limbs: loose, bent, exchanged
text(1500, 40, "2. SWAPPABLE LIMBS", 40)
c = S.bodies()
apart = {"head": (0, -34), "neck": (0, -16), "trunk": (0, 0), "seat": (0, 16)} | {f"{n}_{s}": (v * (-1 if s == "r" else 1), w) for s in "rl" for n, (v, w) in
         {"upper_arm": (16, 0), "forearm": (26, 14), "hand": (34, 30), "thigh": (9, 32), "shin": (12, 48), "foot": (14, 62)}.items()}
for k, b in enumerate(("female", "male")):
    loose = Image.new("RGBA", S.figure(b).size)
    for n in P.ORDER:
        S.lay(loose, c[b, n], (0, 0), (S.PAD[0] + 26 + apart[n][0], S.PAD[1] + 30 + apart[n][1]), .78 / P.K)
    put(loose, 900 + 340 * k, 110, 940)
arms = {f"{n}_{s}" for n in ("upper_arm", "forearm", "hand") for s in "rl"}
for k, (b, other, what) in enumerate((("female", "male", arms), ("male", "female", {"head"}))):
    im = Image.new("RGBA", loose.size)
    im.alpha_composite(P.build(c, b, swap={n: other for n in what}), (S.PAD[0] * Z, S.PAD[1] * Z))
    put(im, 1640 + 340 * k, 110, 940)
text(1070, 1060, "16 loose limbs each, cut at the joints", 26)
text(1810, 1060, "her body, his arms   |   his body, her head", 26)
# 3. the face
text(2720, 40, "3. FACIAL SOCKETS", 40)
looks = [("blank", {}), ("neutral", dict(eyes="neutral", brows="brow-neutral")), ("blink", dict(eyes="blink", brows="brow-neutral")), ("casting", dict(eyes="cast", brows="brow", mouth="smile", sigil="cast")),
         ("+ sigil", dict(eyes="neutral", brows="brow-neutral", sigil="violet")), ("+ hair", dict(eyes="neutral", brows="brow-neutral", sigil="violet", hair=True))]
for i, (name, kw) in enumerate(looks):
    x, y = 2330 + 390 * (i % 3), 130 + 470 * (i // 3)
    put(head(S.figure("female", **kw)), x, y, 380)
    text(x, y + 392, name, 28)
# 4. the slots
text(W // 2, 1150, "4. MULTI-SLOT EQUIPMENT SYSTEM", 40)
seer = dict(hair=True, eyes="neutral", brows="brow-neutral", sigil="violet")
put(S.figure("female", S.ALL, **seer), 330, 1220, 1020)
put(S.figure("male", [s for s in S.ALL if s != "head"]), 2960, 1220, 1020)
text(330, 2262, "all 12 slots filled", 28)
text(2960, 2262, "the same items on the man", 28)
for i, s in enumerate(S.ALL):
    x, y = 800 + 340 * (i % 6), 1225 + 535 * (i // 6)
    put(S.figure("female", [s]), x, y, 470)
    text(x, y + 472, s, 28)
out.convert("RGB").save(sys.argv[3])
