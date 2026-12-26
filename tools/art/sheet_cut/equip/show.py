"""Boards and a clip for Virgo.  Usage: show.py OLD NEW EQUIP OUT"""
import subprocess
import sys
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

OLD, NEW, EQ, OUT = map(Path, sys.argv[1:5])
OUT.mkdir(parents=True, exist_ok=True)
BACK, font = (66, 74, 92), ImageFont.truetype("/System/Library/Fonts/Supplemental/Arial.ttf", 24)
ITEMS = {"lantern": "Lantern", "moon_staff": "Moon staff", "war_axe": "War axe", "ruby_staff": "Ruby staff", "plague_lantern": "Plague lantern"}


def poses(d):
    o = lambda n: Image.open(d / f"{n}.webp").convert("RGBA")
    t, v, r = o("turn"), o("victory"), o("run-large")
    c = [t.crop((i * 192, 0, i * 192 + 192, 192)) for i in (0, 1, 5, 4)] + [v.crop((0, 0, 192, 192)), r.crop((0, 0, 256, 256))]
    return [x.convert("RGBa").resize((300, 300), Image.Resampling.LANCZOS).convert("RGBA") for x in c]


def board(rows, name):
    b = Image.new("RGB", (6 * 290 + 30, len(rows) * 320 + 10), BACK)
    q = ImageDraw.Draw(b)
    for j, (title, d) in enumerate(rows):
        q.text((14, j * 320 + 8), title, font=font, fill="white")
        for i, c in enumerate(poses(d)):
            b.paste(c, (i * 290 + 10, j * 320 + 22), c)
    b.save(OUT / name)


names = {"N180": "Moon Oracle", "V050": "Little Girl", "W082": "War Chief", "I131": "Vampire Lord", "I144": "Plague Lord"}
board([(f"{n}: {w}", b / r) for r, n in names.items() for w, b in (("before", OLD), ("now", NEW))], "before-after.png")
board([(f"{names[r]}: {t}", EQ / f"{r}-{i}") for r in ("V050", "N180") for i, t in ITEMS.items()], "equipment.png")
W, H, FPS = 1280, 640, 24
ff = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-", "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "17", str(OUT / "equipment.mp4")], stdin=subprocess.PIPE)
sets = {(r, i): (Image.open(EQ / f"{r}-{i}/run-large.webp").convert("RGBA"), Image.open(EQ / f"{r}-{i}/turn.webp").convert("RGBA")) for r in ("V050", "N180") for i in ITEMS}
for t in range(FPS * 10):
    i = list(ITEMS)[t // (FPS * 2) % 5]
    f = Image.new("RGB", (W, H), BACK)
    ImageDraw.Draw(f).text((W // 2, 30), ITEMS[i], font=font, fill="white", anchor="ma")
    for k, r in enumerate(("V050", "N180")):
        run, turn = sets[r, i]
        a = run.crop((t // 2 % 8 * 256, 0, t // 2 % 8 * 256 + 256, 256)).convert("RGBa").resize((400, 400), Image.Resampling.LANCZOS).convert("RGBA")
        b = turn.crop((192, 0, 384, 192)).convert("RGBa").resize((400, 400), Image.Resampling.LANCZOS).convert("RGBA")
        f.paste(b, (k * 640 - 40, 150), b)
        f.paste(a, (k * 640 + 260, 150), a)
    ff.stdin.write(f.tobytes())
ff.stdin.close()
sys.exit(ff.wait())
