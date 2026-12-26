"""Cloth, hair and face textures for the 3D test, cut from Virgo's own portraits. Usage: paint.py SHEETS OUT"""
import sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter

src, out = Path(sys.argv[1]), Path(sys.argv[2])
out.mkdir(parents=True, exist_ok=True)
K = 2000 / 1932  # the boxes of V050 were read off a view 1932 px wide
CUTS = {
    "V050": (K, {"hood": (985, 245, 1105, 325), "cape": (985, 245, 1105, 325), "dress": (812, 1180, 868, 1320),
                 "under": (880, 1520, 950, 1545), "hair": (840, 360, 895, 435), "sleeve": (665, 985, 735, 1040)},
             {"eye": (962, 572, 1100, 700), "brow": (940, 528, 1062, 566), "mouth": (876, 742, 944, 790), "nose": (866, 690, 916, 724)}, (930, 640)),
    "N180": (1, {"hood": (575, 150, 660, 235), "cape": (575, 150, 660, 235), "dress": (600, 150, 660, 210),
                 "under": (412, 775, 440, 835), "hair": (668, 452, 694, 496), "sleeve": (575, 150, 660, 235)},
             {"eye": (508, 296, 588, 354), "brow": (505, 276, 582, 300), "mouth": (468, 372, 506, 392), "nose": (460, 340, 486, 366)}, (490, 330)),
}
for role, (k, cloth, face, skin) in CUTS.items():
    im = Image.open(src / f"{role}-portrait.webp").convert("RGB")
    cut = lambda b: im.crop([round(v * k) for v in b])
    for name, box in cloth.items():
        c = cut(box).resize((512, 512), Image.Resampling.LANCZOS)
        if role == "V050" and name in ("hood", "cape"):  # one wide cloth with a few of his patches on it
            w = Image.new("RGB", (1024, 1024))
            for i in range(4):
                q = c.transpose(Image.Transpose.FLIP_LEFT_RIGHT) if i % 2 else c
                w.paste(q.transpose(Image.Transpose.FLIP_TOP_BOTTOM) if i > 1 else q, (i % 2 * 512, i // 2 * 512))
            patch = cut((1106, 318, 1232, 452))
            for x, y, size, a in (((60, 300, 230, 10), (380, 520, 220, -25), (620, 220, 240, 35), (800, 560, 220, 0)) if name == "hood" else ((60, 200, 200, 15), (330, 520, 220, -10), (660, 260, 200, 30), (800, 640, 200, 0))):
                s = patch.resize((size, size), Image.Resampling.LANCZOS)
                m = Image.new("L", (size, size))
                ImageDraw.Draw(m).polygon([(size * u, size * v) for u, v in ((.0, .27), (.62, .0), (1, .66), (.40, 1))], fill=255)
                m = m.filter(ImageFilter.GaussianBlur(2))
                w.paste(s.rotate(a, Image.Resampling.BICUBIC), (x, y), m.rotate(a))
            c = w
        if name == "hair":  # only the streaks along the hair, no blotches across it
            c = Image.blend(c, c.resize((512, 1), Image.Resampling.BOX).resize((512, 512)), .85)
        c.save(out / f"{role}-{name}.png")
    S = 1024
    tone = im.getpixel((round(skin[0] * k), round(skin[1] * k)))
    f = Image.new("RGB", (S, S), tone)
    blush = Image.new("L", (S, S))
    d = ImageDraw.Draw(blush)
    for x in (.27, .73):
        d.ellipse([S * (x - .09), S * .66, S * (x + .09), S * .75], fill=95 if role == "V050" else 45)
    f.paste((226, 130, 112), mask=blush.filter(ImageFilter.GaussianBlur(26)))

    def put(name, cx, cy, width, mirrored=False):
        c = cut(face[name])
        c = c.resize((round(S * width), round(S * width * c.height / c.width)), Image.Resampling.LANCZOS)
        c = c.transpose(Image.Transpose.FLIP_LEFT_RIGHT) if mirrored else c
        m = Image.new("L", c.size)
        ImageDraw.Draw(m).ellipse([c.width * .03, c.height * .05, c.width * .97, c.height * .95], fill=255)
        f.paste(c, (round(S * cx - c.width / 2), round(S * cy - c.height / 2)), m.filter(ImageFilter.GaussianBlur(7)))

    glad = f.copy()  # victory: closed, laughing eyes and an open mouth
    d = ImageDraw.Draw(glad)
    for x in (.31, .69):
        for w, c in ((26, (45, 30, 30)), (10, (25, 16, 18))):
            d.arc([S * (x - .10), S * .52, S * (x + .10), S * .68], 200, 340, fill=c, width=w)
        d.arc([S * (x - .09), S * .40, S * (x + .09), S * .50], 210, 330, fill=(96, 66, 58) if role == "V050" else (150, 146, 160), width=13)
    d.chord([S * .42, S * .70, S * .58, S * .88], 0, 180, fill=(120, 38, 40), outline=(45, 25, 28), width=7)
    d.chord([S * .455, S * .80, S * .545, S * .875], 0, 180, fill=(214, 110, 104))
    glad.save(out / f"{role}-glad.png")
    for side, flip in ((1, False), (-1, True)):
        put("eye", .5 + side * .19, .57, .27, flip)
        put("brow", .5 + side * .19, .43, .22, flip)
    put("nose", .5, .69, .07)
    put("mouth", .5, .79, .13)
    f.save(out / f"{role}-face.png")
