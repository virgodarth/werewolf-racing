"""The audit of the two base bodies against Virgo's sheet and tables. Usage: python audit3d.py SHEET OUTLINES.npz SHOTS OUT
It measures the finished pictures of Blender, not the numbers of the fitting. Pass marks: outline 99 % overlap for the body and for the hands alone, colour 95 % close."""
import csv
import json
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

import outlines as L

SHEET, OUTLINES, SHOTS, OUT = Image.open(sys.argv[1]).convert("RGB"), np.load(sys.argv[2]), Path(sys.argv[3]), Path(sys.argv[4])
HERE, K, W, H = Path(__file__).resolve().parent, L.K, L.W, L.H
VIEWS, WHO = list(L.SPAN), ("woman", "man")
data = json.loads((SHOTS / "audit.json").read_text())
rows, fails = [], []


def judge(area, what, value, good, note=""):
    rows.append((area, what, value, "pass" if good else "FAIL", note))
    if not good:
        fails.append(f"{area}: {what} ({value})")


def grown(m, r):
    return np.asarray(Image.fromarray((m * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(2 * r + 1))) > 0


def rim(m):
    return m & ~(np.asarray(Image.fromarray((m * 255).astype(np.uint8)).filter(ImageFilter.MinFilter(3))) > 0)


def drawing(who, view):
    top, tall = L.TOP[who]
    f, (x0, x1) = tall / 381.5, L.SPAN[view]
    mid = (x0 + x1) / 2
    return SHEET.transform((W * K, H * K), Image.Transform.AFFINE, (f / K, 0, mid - W / 2 * f, 0, f / K, top - 4 * f), Image.Resampling.BICUBIC)


# 1. his drawings, direction by direction
page = Image.new("RGB", (8 * W * 2, 4 * H * 2), (249, 246, 238))
wrong = Image.new("RGB", (8 * W * 2, 2 * H * 2), "white")
draw, font = ImageDraw.Draw(page), ImageFont.load_default(20)
numbers = {}
for j, who in enumerate(WHO):
    for i, view in enumerate(VIEWS):
        his, pic = OUTLINES[f"{who}|{view}"], drawing(who, view)
        for plain in (False, True):
            im = Image.open(SHOTS / f"{who}-{view}{'-plain' if plain else ''}.png").convert("RGBA")
            mine = np.asarray(im.getchannel("A")) > 128
            best, dx, dy = max(((his & (m := np.roll(np.roll(mine, x, 1), y, 0))).sum() / (his | m).sum(), x, y) for x in (range(-56, 57, 4) if plain else range(-3, 4)) for y in ((0,) if plain else range(-3, 4)))
            m = np.roll(np.roll(mine, dx, 1), dy, 0)
            line = (rim(his) & grown(rim(m), K)).sum() / rim(his).sum()
            numbers[who, view, plain] = best * 100, line * 100
            if plain:
                continue
            paper = Image.new("RGBA", im.size, (249, 246, 238, 255))
            paper.alpha_composite(im)
            both = his & m
            soft = lambda q: np.asarray(q.convert("RGB").filter(ImageFilter.GaussianBlur(3 * K))).astype(int)  # colour, not single strokes
            a, b = soft(pic), np.roll(np.roll(soft(paper), dx, 1), dy, 0)
            far = np.abs(a - b).max(-1)[both]
            colour = (far <= 32).mean() * 100
            judge("Outline", f"{who}, {view}: overlap with his drawing", f"{best * 100:.1f} %", best >= .99, f"his outline within 1 px for {line * 100:.0f} %; plain 3D body {0:.0f}")
            judge("Colour", f"{who}, {view}: his own colours sit in the right place", f"{colour:.0f} %", colour >= 95, "his drawing itself is laid on the body here, so this proves the place, not the painting")
            if view not in ("right", "left"):  # the hands by themselves: in the whole body they hardly count
                band = np.zeros_like(his)
                band[238 * K:278 * K] = True
                cols = np.nonzero(his[262 * K:264 * K].any(0) & his[272 * K:276 * K].any(0))[0]  # shorts and thighs
                band[:, cols.min() - 4 * K:cols.max() + 4 * K] = False
                a_, b_ = his & band, m & band
                judge("Hands", f"{who}, {view}: overlap of the hands alone", f"{(a_ & b_).sum() / (a_ | b_).sum() * 100:.0f} %", (a_ & b_).sum() / (a_ | b_).sum() >= .99)
            page.paste(pic.resize((W * 2, H * 2)), (i * W * 2, 2 * j * H * 2)), page.paste(paper.convert("RGB").resize((W * 2, H * 2)), (i * W * 2, (2 * j + 1) * H * 2))
            draw.text((i * W * 2 + 8, 2 * j * H * 2 + 4), f"his {view}", (90, 70, 60), font), draw.text((i * W * 2 + 8, (2 * j + 1) * H * 2 + 4), f"3D {best * 100:.1f} %", (90, 70, 60), font)
            d = np.full((*his.shape, 3), 255, np.uint8)
            d[both], d[his & ~m], d[m & ~his] = (225, 225, 225), (30, 80, 230), (230, 40, 40)
            wrong.paste(Image.fromarray(d).resize((W * 2, H * 2)), (i * W * 2, j * H * 2))
rows = [(*r[:4], r[4].replace("plain 3D body 0", f"plain 3D body, only turned: {numbers[r[1].split(',')[0], r[1].split(', ')[1].split(':')[0], True][0]:.0f} %")) if r[0] == "Outline" else r for r in rows]

# 2. his tables
want = {}
for file, column in (("standard_skeleton.csv", "ID / Name"), ("standard_sockets.csv", "Socket Name")):
    for row in csv.DictReader((HERE / file).open(encoding="utf-8")):
        names = row[column]
        if ".." in names:
            a, z = names.split("..")
            names = ", ".join(f"{a[:-2]}{i:02d}" for i in range(1, int(z[-2:]) + 1))
        names, parents = names.split(", "), row["Parent"].split(" / ")
        for i, n in enumerate(names):
            p = parents[i] if len(parents) > 1 else parents[0].replace("_l/r", n[-2:])
            if row.get("Category") == "Dynamic" and i and n.split("_")[0] == names[i - 1].split("_")[0]:
                p = names[i - 1]
            want[n] = None if p == "World" else p
bones, sockets = data["bones"], data["sockets"]
have = {n: b["parent"] for n, b in bones.items()} | sockets
bad = [n for n in want if n not in have or have[n] != want[n]] + [n for n in have if n not in want]
judge("Skeleton", "names and parents as in his tables", f"{len(want) - len(bad)} of {len(want)}", not bad, ", ".join(bad))
judge("Skeleton", "woman and man on the same bones", "yes" if data["same"] else "no", data["same"])
at = lambda n: np.array(bones[n]["head"])
part = lambda n, a, z: float((at(n) - at(a)) @ (at(z) - at(a)) / ((at(z) - at(a)) @ (at(z) - at(a))))
for n, a, z, low, high in (("upperarm_twist_01", "upperarm", "lowerarm", .33, .50), ("upperarm_twist_02", "upperarm", "lowerarm", .60, .70), ("lowerarm_twist_01", "lowerarm", "hand", .50, .75), ("lowerarm_twist_02", "lowerarm", "hand", .20, .30),
                           ("thigh_twist_01", "thigh", "calf", .45, .55), ("thigh_twist_02", "thigh", "calf", .25, .33), ("calf_twist_01", "calf", "foot", .45, .55), ("calf_twist_02", "calf", "foot", .70, .80)):
    k = part(f"{n}_l", f"{a}_l", f"{z}_l")
    judge("Skeleton", f"{n} along the limb", f"{k * 100:.0f} %", low - 1e-6 <= k <= high + 1e-6, f"his table: {low * 100:.0f} to {high * 100:.0f} %")
even = max(np.abs(at(n) * (-1, 1, 1) - at(n[:-1] + "r")).max() for n in bones if n.endswith("_l"))
judge("Skeleton", "left and right are mirror images", f"{even / (1.955 / 381.5):.2f} px apart", even < .003)
out = {k: v for k, v in data["depth"].items() if v > -.5}  # a finger is only 2.6 px thick
judge("Skeleton", "joints lie inside the body", f"{len(data['depth']) - len(out)} of {len(data['depth'])}", not out, ", ".join(f"{k} {v:+.1f} px" for k, v in out.items()))

# 3. bends and exchanged limbs
for swap, words in (("none", "own limbs"), ("all", "all limbs exchanged"), ("right", "only the right limbs exchanged")):
    still = {k.split("|", 2)[2]: v for k, v in data["gaps"].items() if k.startswith("game view|none")}
    g = {k: v - still[k.split("|", 2)[2]] for k, v in data["gaps"].items() if k.split("|")[1] == swap}
    k = max(g, key=g.get)
    judge("Seams", f"wrists and ankles closed, {words}", f"{g[k]:.2f} px more than standing", g[k] < .8, f"{len(g)} seams in 4 poses; worst: {k.replace('|', ', ')}")
low, high = min(data["stretch"].items(), key=lambda q: q[1][0]), max(data["stretch"].items(), key=lambda q: q[1][1])
judge("Bends", "skin stretch at joints", f"{low[1][0]:.2f} to {high[1][1]:.2f} times", high[1][1] < 2.2, f"most: {high[0].replace('|', ', ')}; least: {low[0].replace('|', ', ')}")

# 4. the hands beside his hand sheet
if (OUT / "hands.json").exists():
    for who, pose, side, v, own in json.loads((OUT / "hands.json").read_text()):
        judge("Hand sheet", f"{who}, {pose}, {side}", f"{v:.0f} %", v >= 99, f"his own back and palm view of this hand agree {own:.0f} %" if own and side != "thumb side" else "")

# 5. the moved shoulder beside his sheet of it
if (OUT / "shoulders.json").exists():
    for what, (arm, shirt, painting) in json.loads((OUT / "shoulders.json").read_text()).items():
        judge("Shoulder", f"{what}: outline of arm and armpit", f"{arm:.0f} %", arm >= 99, f"his painting is laid on this skin with an error of {100 - painting:.1f} %; partly because his arms are longer and stronger here than in the turnaround")

OUT.mkdir(parents=True, exist_ok=True)
page.save(OUT / "audit-his-and-3d.png"), wrong.save(OUT / "audit-differences.png")
fitted, plain = ([numbers[w, v, p][0] for w in WHO for v in VIEWS] for p in (False, True))
text = f"""# Audit of the two base bodies

{sum(r[3] == 'pass' for r in rows)} of {len(rows)} checks pass. Outline overlap with the sheet: {min(fitted):.1f} to {max(fitted):.1f} %, {np.mean(fitted):.1f} % on average, with the correction for each direction.
The plain 3D body, only turned, reaches {min(plain):.0f} to {max(plain):.0f} %: the drawings of the eight directions differ from each other, so one rigid shape cannot do better (front against back 88 to 90 %).

| Area | Check | Result | | Note |
|---|---|---|---|---|
""" + "\n".join(f"| {a} | {b} | {c} | {d} | {e} |" for a, b, c, d, e in rows) + "\n\nPictures: `audit-his-and-3d.png` (his drawing above, 3D below), `audit-differences.png` (blue: only in his drawing, red: only in 3D).\n"
(OUT / "audit.md").write_text(text)
print(text.split("|")[0])
print("\n".join(f"{a:9s} {d:4s} {b}: {c}  {e[:150]}" for a, b, c, d, e in rows))
