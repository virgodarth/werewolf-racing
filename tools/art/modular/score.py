#!/usr/bin/env python3
"""The scorecard of the modular character: eleven steps, each with a number, a pass mark and a picture to look at.

Usage: score.py SHEETS FACE MOVES.json OUT ["note on this round"] | score.py SHEETS FACE - --self-test
Writes OUT/step-1.jpg .. step-11.jpg, OUT/scores.json (every round) and OUT/score-sheet.html, where Virgo gives his own scores.
A number can only fail a step. Only Virgo passes it: 80 or more here and 4 or 5 of 5 from him, in every step.
"""
import base64
import io
import json
import sys
from concurrent.futures import ProcessPoolExecutor
from functools import lru_cache
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

import slots as S
from slots import P

PASS, PAPER = 80, (250, 246, 238)
SMALL = S.SHEETS / "V002-assembly.webp"
SEER = dict(wear=S.ALL, hair=True)
ARMOUR = ["shoulders 2", "arms 2", "legs 2", "feet", "waist", "back"]
FONT = "/System/Library/Fonts/Supplemental/Arial Bold.ttf"
STEPS = [  # name, what Virgo looks for, what is measured
    ("Skeleton", "Do the joints sit where your drawing has them?", "distance of each joint from the green dots in your step 1, in % of the body's height"),
    ("Base bodies", "Are the woman and the man your painting?", "colour and outline difference from your painted bodies"),
    ("Swappable limbs", "Can you see a gap or a step where a limb bends or is swapped?", "how closed every joint stays when it bends 20 degrees or gets the other body's limb"),
    ("Face and hair", "Does the hair fit the head? Do the eyes look at home?", "colour and outline difference from your painted woman with hair"),
    ("Equipment fit", "Does every item sit on the body as you painted it?", "colour and outline difference from your painted full equipment"),
    ("Sharpness", "Is anything blurry next to your painting?", "how crisp the drawn lines of every piece are, compared with your large painting"),
    ("Clean edges", "Loose specks, haze or cut-off bits?", "number of loose specks, and share of haze"),
    ("Movement", "Does it walk, run and cast like a living figure?", "feet on the ground, loops that close, no sudden jumps, and a natural wrist in all 12 movements"),
    ("Woman or man", "Do you see at once who is the woman and who is the man, even as black shapes?", "shoulders against hips of both, and how different the two black shapes are"),
    ("Combat poses", "Can you name each action from its black shape alone?", "how different each action's black shape is from every other"),
    ("Game size", "Do you know her at once when she is small, and as a black shape?", "how much of the outline stands out from the road"),
]


def score(value, bad, good):
    return float(np.clip((value - bad) / (good - bad), 0, 1) * 100)


def paper(im, colour=PAPER):
    out = Image.new("RGBA", im.size, (*colour, 255))
    out.alpha_composite(im)
    return out.convert("RGB")


def words(im, at, t, size=24, fill=(52, 42, 48), anchor="la"):
    ImageDraw.Draw(im).text(at, t, font=ImageFont.truetype(FONT, size), fill=fill, anchor=anchor)


def row(pictures, titles, tall=560):
    """Pictures side by side with a title under each."""
    ims = [im.convert("RGB").resize((round(im.width * tall / im.height), tall), Image.Resampling.LANCZOS) for im in pictures]
    out = Image.new("RGB", (sum(i.width + 16 for i in ims) + 16, tall + 56), PAPER)
    x = 16
    for im, t in zip(ims, titles):
        out.paste(im, (x, 8))
        words(out, (x + im.width // 2, tall + 16), t, 22, anchor="ma")
        x += im.width + 16
    return out


def differ(ours, his):
    """(score, colour difference in %, shared outline in %, picture: red where they differ)."""
    a, b = (np.asarray(im).astype(float) for im in (ours, his))
    A, B = a[..., 3] > 128, b[..., 3] > 128
    both = A | B
    d = np.abs(P.soft(np.asarray(paper(ours)).astype(float), 1) - P.soft(np.asarray(paper(his)).astype(float), 1)).mean(-1) / 2.55
    colour, shared = d[both].mean(), (A & B).sum() / both.sum() * 100
    heat = np.asarray(paper(ours).convert("L").convert("RGB")).astype(float) * .45 + 130
    k = np.clip(d / 22, 0, 1)[..., None] * both[..., None]
    pic = Image.fromarray((heat * (1 - k) + np.array([224, 28, 40]) * k).clip(0, 255).astype(np.uint8))
    return min(score(colour, 16, 3), score(shared, 84, 97)), colour, shared, pic


def canvas():
    return Image.new("RGBA", ((P.SIZE[0] + 2 * S.PAD[0]) * S.Z, (P.SIZE[1] + 2 * S.PAD[1]) * S.Z))


def small_painting(body):
    a = P.key(Image.open(SMALL).convert("RGB").crop((0, 0, 1344, 710)))
    x0, y0 = P.AT[body]
    a = a[y0:y0 + P.SIZE[1], x0:x0 + P.SIZE[0]].copy()
    yy, xx = np.mgrid[:P.SIZE[1], :P.SIZE[0]] + np.array([y0, x0])[:, None, None]
    a[(yy > 617) | ((xx < 330) & (yy < 434) if body == "female" else (xx < 526) | (xx > 698)) | ((xx > 516) & (body == "female")), 3] = 0
    out = canvas()
    S.lay(out, P.rgba_image(a), (0, 0), S.PAD, 1)
    return out


def large_painting(hair):
    """His base figure, or his equipped figure, on the canvas of the woman."""
    nx, ny = S.joint("female", "neck")
    a = S.sheet().copy()
    out = canvas()
    if hair:
        a, _, _ = P.large_figure(S.SHEETS)
        cool = S.sheet()
        a = np.where((a[..., :1] - a[..., 2:3]) > 34, a, cool)
        a[:, :600, 3] = a[:, 1035:, 3] = a[1000:, :, 3] = 0
        a[~P.biggest(a[..., 3] > 60), 3] = 0
        (sx, ox, sy, oy), (x, y) = P.LARGE, P.JOINTS["female"]["neck"]
        S.lay(out, P.rgba_image(a), (ox + sx * x, oy + sy * y), (nx, ny), 1 / sx, 1 / sy)
        return out
    a[..., 3] *= S.solid()
    glow = S.sheet(True)
    light = (S.area("orb", "astrolabe", "lantern") > 0)[..., None]
    a = np.where(light, glow, a)
    a[:, 640:, 3] = a[1000:, :, 3] = 0
    a[~P.biggest(S.spread(a[..., 3] > 60, 3)), 3] = 0
    top = np.arange(a.shape[0])[:, None] < 424
    side = (np.arange(a.shape[1]) > 172) & (np.arange(a.shape[1]) < 505)
    head = a.copy()
    head[~(top & side), 3] = 0
    a[top & side, 3] = 0
    S.lay(out, P.rgba_image(a), S.NECK, (nx, ny), S.BODY)
    S.lay(out, P.rgba_image(head), S.EYE, (nx - 5, ny - 50), S.HEAD)
    return out


def around(q, px, most=True):
    f = ImageFilter.MaxFilter if most else ImageFilter.MinFilter
    return np.asarray(Image.fromarray(q.clip(0, 255).astype(np.uint8)).filter(f(2 * px + 1))).astype(float)


def fine(im):
    """How crisp the drawn lines are: the steepest step in a line against its whole contrast. A blurred line has a slow slope."""
    a = np.asarray(im).astype(float)
    inside = around((a[..., 3] > 250) * 255., 1, False) > 0
    g = a[..., :3].mean(-1)
    step = np.zeros_like(g)
    step[:, 1:] = np.abs(np.diff(g, axis=1))
    step[1:] = np.maximum(step[1:], np.abs(np.diff(g, axis=0)))
    step[~inside] = 0
    whole = around(np.where(inside, g, 0), 3) - around(np.where(inside, g, 255), 3, False)
    lines = inside & (whole > 55) & (step >= around(step, 1)) & (step > 6)
    return float((step[lines] / whole[lines]).mean()) if lines.sum() > 25 else None


# --- the steps: each gives (score, facts, picture) --------------------------------------------------------------------------
def step1():
    S.choose("painted")
    im = Image.open(SMALL).convert("RGB")
    a = np.asarray(im).astype(int)[190:625, 60:282]
    green = (a[..., 1] - a[..., 0] > 45) & (a[..., 1] - a[..., 2] > 14) & (a[..., 1] > 130)
    bits, n = P.label(green)
    dots = [(np.nonzero(bits == i)[1].mean() + 60, np.nonzero(bits == i)[0].mean() + 190) for i in range(1, n + 1) if 25 < (bits == i).sum() < 400]
    ours = {k: np.array(v, float) for k, v in P.JOINTS["female"].items() if not k.startswith(("tip", "toe"))}
    ours["root"] = (ours["ankle_r"] + ours["ankle_l"]) / 2
    best = None
    for dx in np.arange(-275, -235, .5):  # his figure stands to the left on the same sheet
        for dy in np.arange(-12, 13, 1):
            near = [min(np.hypot(*(p + (dx, dy) - d)) for d in dots) for k, p in ours.items() if k != "root"]
            if best is None or np.median(near) < best[0]:
                best = (np.median(near), dx, dy)
    _, dx, dy = best
    off = {k: min(np.hypot(*(p + (dx, dy) - d)) for d in dots) / 410 * 100 for k, p in ours.items() if k != "root"}
    k = 4
    pic = im.crop((60, 190, 282, 625)).resize((222 * k, 435 * k), Image.Resampling.LANCZOS)
    d = ImageDraw.Draw(pic)
    for n_, p in ours.items():
        if n_ != "root":
            x, y = ((p + (dx, dy)) - (60, 190)) * k
            colour = (255, 255, 0) if off[n_] < 3 else (255, 60, 40)
            d.line([(x - 16, y), (x + 16, y)], fill=colour, width=5), d.line([(x, y - 16), (x, y + 16)], fill=colour, width=5)
    worst = max(off, key=off.get)
    mean = float(np.mean(list(off.values())))
    return score(mean, 7, 1.5), f"{len(off)} joints, {mean:.1f}% off on average, worst {worst} {off[worst]:.1f}%", row([pic], ["yellow cross: our joint   green dot: yours"], 900)


def step2():
    S.choose("painted")
    pics, names, got = [], [], []
    for b in P.AT:
        ours, his = S.figure(b), small_painting(b)
        s, c, o, heat = differ(ours, his)
        got.append((s, c, o))
        pics += [paper(his), paper(ours), heat]
        names += ["your painting", "ours", "red: different"]
    return min(g[0] for g in got), "; ".join(f"{b}: colour {c:.1f}% off, outline {o:.0f}% shared" for b, (_, c, o) in zip(("woman", "man"), got)), row(pics, names)


@lru_cache
def rests(body, x, y, r):
    al = np.asarray(P.build(S.bodies(), body))[..., 3]
    yy, xx = np.mgrid[:al.shape[0], :al.shape[1]]
    return max((al[np.hypot(xx - x, yy - y) < r] > 128).mean(), .5)


def step3():
    parts = S.bodies()
    held, shots = {}, []
    ways = {"upper_arm": 20, "forearm": 20, "hand": 20, "thigh": 14, "shin": 20, "foot": 14}
    for b, other in (("female", "male"), ("male", "female")):
        tries = {f"{n}_{s} {'+' if a > 0 else '-'}": ({f"{n}_{s}": a * t}, {}) for n, t in ways.items() for s in "rl" for a in (1, -1)}
        tries |= {"arms swapped": ({}, {f"{n}_{s}": other for n in ("upper_arm", "forearm", "hand") for s in "rl"}), "legs swapped": ({}, {f"{n}_{s}": other for n in ("thigh", "shin", "foot") for s in "rl"}), "head swapped": ({}, {"head": other})}
        for name, (turns, swap) in tries.items():
            im = P.build(parts, b, turns, swap)
            al = np.asarray(im)[..., 3]
            yy, xx = np.mgrid[:al.shape[0], :al.shape[1]]
            limbs = [next(iter(turns))] if turns else [q for q in swap if q != "head"] + (["neck"] if "head" in swap else [])
            low, spot = 1.0, None
            for limb in limbs:
                j = "neck" if limb == "neck" else f"{P.LINES[limb[:-2]][0]}_{limb[-1]}"
                at = np.array(P.JOINTS[b][j], float)
                if swap and limb != "neck":  # a swapped arm hangs from this body's shoulder with its own lengths
                    top = f"{'shoulder' if limb.startswith(('upper', 'fore', 'hand')) else 'hip'}_{limb[-1]}"
                    at = np.array(P.JOINTS[b][top]) + np.array(P.JOINTS[other][j]) - P.JOINTS[other][top]
                x, y = (at - P.AT[b]) * P.K
                r = P.WIDE.get(limb[:-2], 12) * P.K * .62
                disc = np.hypot(xx - x, yy - y) < r
                own = other if swap else b  # how much of the ring the limb fills when nothing is bent or swapped
                u, v = (np.array(P.JOINTS[own][j]) - P.AT[own]) * P.K
                closed = min((al[disc] > 128).mean() / rests(own, u, v, r), 1.0)
                if closed <= low:
                    low, spot = closed, (x, y, r)
            held[f"{b} {name}"] = low
            shots.append((low, f"{'woman' if b == 'female' else 'man'}: {name}", im, spot))
    shots.sort(key=lambda q: q[0])
    pics, names = [], []
    for low, name, im, (x, y, r) in shots[:7]:
        pic = paper(im)
        ImageDraw.Draw(pic).ellipse([x - r * 2, y - r * 2, x + r * 2, y + r * 2], outline=(224, 28, 40), width=5)
        pics.append(pic), names.append(f"{low * 100:.0f}%")
    v = sorted(held.values())
    weak = float(np.mean(v[:len(v) // 4]))
    return score(weak, .86, .985), f"{len(v)} bends and swaps; the weakest quarter stays {weak * 100:.1f}% closed; weakest: {shots[0][1]} {shots[0][0] * 100:.0f}%", row(pics, names, 460)


def step4():
    ours, his = S.figure("female", hair=True), large_painting(True)
    s, c, o, heat = differ(ours, his)
    y1 = int((S.joint("female", "neck")[1] + 120) * S.Z)
    look = lambda **k: paper(S.figure("female", **k)).crop((220, 60, 560, 420))
    eyes = [look(eyes="neutral", brows="brow-neutral"), look(eyes="blink", brows="brow-neutral"), look(eyes="cast", brows="brow", mouth="smile")]
    crop = lambda im: im.crop((60, 20, 690, y1))
    return s, f"colour {c:.1f}% off, outline {o:.0f}% shared", row([crop(paper(his)), crop(paper(ours)), crop(heat), *eyes], ["your painting", "ours", "red: different", "neutral", "blink", "casting"], 520)


def step5():
    ours, his = S.figure("female", **SEER), large_painting(False)
    s, c, o, heat = differ(ours, his)
    return s, f"colour {c:.1f}% off, outline {o:.0f}% shared", row([paper(his), paper(ours), heat, paper(S.figure("male", S.ALL[:8] + S.ALL[9:])), paper(S.figure("male", ARMOUR))], ["your painting", "ours", "red: different", "the same on the man", "second choices"], 620)


def step6():
    his = fine(large_painting(False))
    face = np.asarray(large_painting(True)).copy()
    nx, ny = (round(v * S.Z) for v in S.joint("female", "neck"))
    face[:ny - 150], face[ny - 10:], face[:, :nx - 40], face[:, nx + 110:] = 0, 0, 0, 0
    head = fine(Image.fromarray(face))
    rec = {}
    for body, kw in (("female", dict(wear=S.ALL, hair=True)), ("male", dict(wear=list(S.TWO))), ("male", {}), ("female", {})):
        got = []
        S.figure(body, record=got, **kw)
        for n, im in got:
            key = n if n in ("hair", "head_hooded") or n not in P.ORDER else ("man " if body == "male" else "woman ") + n
            rec.setdefault(key, im)
    fines = {n: fine(im) for n, im in rec.items()}
    # skin is compared with his large painted skin at the same place, cloth and metal with his large equipped figure
    bare = np.asarray(large_painting(True))
    rel = {}
    for n, v in fines.items():
        ref = his
        if n.startswith(("woman ", "man ")) and n.split()[1] != "head":
            mask = np.asarray(rec["woman " + n.split()[1].replace("upper_arm", "forearm")]).copy()  # her hair lies over the upper arms there
            mask[..., :3] = bare[..., :3]
            mask[..., 3] = np.minimum(mask[..., 3], bare[..., 3])
            ref = fine(Image.fromarray(mask))
        elif n.endswith(" head"):
            ref = head
        if v and ref:
            rel[n] = v / ref
    order = sorted(rel, key=rel.get)
    pics, names = [], []
    for n in order[:5] + order[-2:]:
        im = rec[n]
        x0, y0, x1, y1 = im.getchannel("A").getbbox()
        cx, cy, r = (x0 + x1) // 2, (y0 + y1) // 2, 55
        pics.append(paper(im).crop((cx - r, cy - r, cx + r, cy + r)).resize((330, 330), Image.Resampling.NEAREST)), names.append(f"{n} {rel[n] * 100:.0f}%")
    weak = float(np.mean([rel[n] for n in order[:max(len(order) // 5, 1)]]))
    return score(weak, .45, .85), f"{len(rel)} pieces against your painting (100%); the softest fifth has {weak * 100:.0f}%; softest: {', '.join(f'{n} {rel[n] * 100:.0f}%' for n in order[:6])}", row(pics, names, 330)


def step7():
    pics, names, total, hazy = [], [], 0, []
    for title, b, kw in (("woman", "female", {}), ("with hair", "female", dict(hair=True)), ("full", "female", SEER), ("man", "male", {}), ("man, full", "male", dict(wear=[s for s in S.ALL if s != "head"])), ("man, armour", "male", dict(wear=ARMOUR))):
        im = S.figure(b, **kw)
        al = np.asarray(im)[..., 3]
        bits, n = P.label(al > 24)
        size = np.bincount(bits.ravel())
        size[0] = 0
        main = size.argmax()
        pic = paper(im)
        d = ImageDraw.Draw(pic)
        count = 0
        for i in range(1, n + 1):
            if i != main and size[i] > 3:
                ys, xs = np.nonzero(bits == i)
                d.ellipse([xs.min() - 14, ys.min() - 14, xs.max() + 14, ys.max() + 14], outline=(224, 28, 40), width=4)
                count += 1
        firm = np.asarray(Image.fromarray(((al > 215) * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(7))) > 0
        haze = ((al > 16) & ~firm).sum() / (al > 215).sum() * 100
        d.bitmap((0, 0), Image.fromarray((((al > 16) & ~firm) * 255).astype(np.uint8)), fill=(224, 28, 40))
        total += count
        hazy.append(haze)
        pics.append(pic), names.append(f"{title}: {count} specks")
    return max(0, min(100 - total * 4, score(max(hazy), 2.5, .2))), f"{total} loose specks in 6 looks; haze at most {max(hazy):.2f}%", row(pics, names, 520)


def step8(path):
    data = json.loads(Path(path).read_text())
    tall = data["height"]
    facts, marks = [], []
    pic = Image.new("RGB", (1500, 560), PAPER)
    d = ImageDraw.Draw(pic)
    k = 0
    for name, rows in data["moves"].items():
        if not name.startswith("female") or name.split()[1] not in ("idle", "walk", "run", "cast"):
            continue
        z = np.array([[f[1] for f in r["foot"]] for r in rows]) / tall * 100
        b = np.array([r["bones"] for r in rows]) / tall * 100
        low = z.min(1)
        move = name.split()[1]
        lift = np.abs(low).max() if move != "run" else max(-low.min(), 0)
        step = np.linalg.norm(np.diff(b, axis=0), axis=-1).max(1)
        jump = float(np.max(np.abs(np.diff(step))))
        loop = float(np.linalg.norm(b[-1] - b[0], axis=-1).max() / max(step.max(), .01))
        got = min(score(lift, 3, .4), score(jump, 9, 2.5), score(loop, 4, 1.6))
        marks.append(got)
        facts.append(f"{move}: foot {lift:.1f}% off the ground, biggest jolt {jump:.1f}%, {got:.0f}")
        x0, y0 = 40 + 370 * k, 60
        d.rectangle([x0, y0, x0 + 330, y0 + 420], outline=(170, 160, 150), width=2)
        d.line([(x0, y0 + 380), (x0 + 330, y0 + 380)], fill=(120, 100, 90), width=3)
        for foot, colour in ((0, (212, 92, 40)), (1, (44, 110, 190))):
            d.line([(x0 + 330 * i / (len(z) - 1), y0 + 380 - z[i, foot] * 26) for i in range(len(z))], fill=colour, width=5)
        words(pic, (x0 + 165, 20), move, 26, anchor="ma")
        k += 1
    bend = {n: max(abs((r["wrist"] + 180) % 360 - 180) for r in rows) for n, rows in data["moves"].items()}
    far = max(bend, key=bend.get)
    marks.append(score(bend[far], 75, 46))  # a wrist bends about 45 degrees to each side
    facts.append(f"the wrist that holds the staff bends at most {bend[far]:.0f} degrees ({far.replace('female', 'woman').replace('male', 'man')})")
    words(pic, (40, 505), "height of the right foot (orange) and the left foot (blue); brown line: the ground", 24)
    return min(marks), "; ".join(facts), pic


def widths(body):
    """Shoulders and hips in % of the body's height, from the parts themselves."""
    c, k = S.bodies(), P.K
    solid = lambda *n: np.any([np.asarray(c[body, q])[..., 3] > 128 for q in n], axis=0)
    whole = solid(*P.ORDER)
    ys = np.nonzero(whole.any(1))[0]
    across = lambda m, y: np.ptp(np.nonzero(m[int(y)])[0]) / np.ptp(ys) * 100
    y = (P.JOINTS[body]["shoulder_r"][1] - P.AT[body][1]) * k
    hip = (P.JOINTS[body]["hip_r"][1] - P.AT[body][1]) * k
    return across(solid("trunk", "upper_arm_r", "upper_arm_l"), y), max(across(solid("seat"), hip + d) for d in range(-10, 40, 4))


def shape(im, size=300):
    """The black shape, brought to one height and one middle."""
    a = np.asarray(im.convert("RGBA"))[..., 3] > 128
    ys, xs = np.nonzero(a)
    cut_ = Image.fromarray(a[ys.min():ys.max() + 1, xs.min():xs.max() + 1])
    cut_ = cut_.resize((max(1, round(cut_.width * size / cut_.height)), size))
    out = Image.new("1", (size * 3, size))
    out.paste(cut_, (size * 3 // 2 - cut_.width // 2, 0))
    return np.asarray(out)


apart = lambda a, b: 1 - (a & b).sum() / (a | b).sum()


def black(mask):
    return Image.fromarray(np.where(mask[..., None], np.uint8(18), np.array(PAPER, np.uint8)).astype(np.uint8))


def step9():
    pics, names, facts = [], [], []
    for kind in ("painted", "distinct"):
        S.choose(kind)
        w, m = S.figure("female", eyes="neutral", brows="brow-neutral"), S.figure("male")
        (ws, wh), (ms, mh) = widths("female"), widths("male")
        gap, far = ms / mh - ws / wh, apart(shape(w), shape(m))
        facts.append((gap, far))
        a, b = shape(w), shape(m)
        both = np.full((*a.shape, 3), PAPER, np.uint8)
        both[a & b], both[a & ~b], both[b & ~a] = (90, 84, 92), (206, 60, 110), (40, 104, 200)
        crop = lambda q: q.crop((300, 0, 600, 300))
        pics += [paper(w), paper(m), crop(Image.fromarray(both))]
        names += [f"woman, {'as painted' if kind == 'painted' else 'new design'}", "man", f"shapes {far * 100:.0f}% different"]
    (g0, f0), (g1, f1) = facts
    return min(score(g1, .15, .50), score(f1, .08, .22)), f"shoulders against hips: man {g1:.2f} above the woman (your painting {g0:.2f}); black shapes {f1 * 100:.0f}% different (your painting {f0 * 100:.0f}%)", row(pics, names, 520)


def step10():
    base = Path(sys.argv[3])
    acts = ["ready", "attack", "heavy", "block", "dodge", "hit", "down", "victory"]
    pics, names, worst = [], [], {}
    halves = {}
    for n in acts:
        im = Image.open(base.with_name(f"{base.stem}-{n}.png")).convert("RGBA")
        bits, _ = P.label(np.asarray(im)[..., 3] > 60)
        size = np.bincount(bits.ravel())
        size[0] = 0
        two = sorted(np.argsort(size)[-2:], key=lambda i: np.nonzero(bits == i)[1].mean())
        for who, i in zip(("woman", "man"), two):
            a = np.asarray(im).copy()
            a[bits != i, 3] = 0
            halves[who, n] = Image.fromarray(a)
    for who in ("woman", "man"):
        shapes = {n: shape(halves[who, n]) for n in acts}
        for n in acts:
            worst[who, n] = min((apart(shapes[n], shapes[o]), o) for o in acts if o != n)
    line = lambda who, dark: row([(black(np.asarray(halves[who, n])[..., 3] > 128) if dark else paper(halves[who, n])).crop(halves[who, n].getchannel("A").getbbox()) for n in acts], acts, 250)
    lines = [line("woman", False), line("woman", True), line("man", False), line("man", True)]
    pic = Image.new("RGB", (max(q.width for q in lines), sum(q.height for q in lines)), PAPER)
    y = 0
    for q in lines:
        pic.paste(q, (0, y))
        y += q.height
    (who, n), (low, other) = min(worst.items(), key=lambda q: q[1])
    weak = float(np.mean(sorted(v[0] for v in worst.values())[:4]))
    return score(weak, .10, .34), f"8 actions; the four hardest to tell apart differ by {weak * 100:.0f}%; hardest: {who} {n} against {other} ({low * 100:.0f}%)", pic


def step11():
    roads = {"night road": (58, 56, 70), "earth road": (112, 92, 72), "day road": (168, 160, 146)}
    pics, names, got = [], [], []
    for body, kw in (("female", SEER), ("male", dict(wear=ARMOUR))):
        im = S.figure(body, **kw)
        im = im.crop(im.getchannel("A").getbbox())
        t = im.convert("RGBa").resize((round(im.width * 120 / im.height), 120), Image.Resampling.LANCZOS).convert("RGBA")
        al = np.asarray(t)[..., 3] > 128
        inner = np.asarray(Image.fromarray(al.astype(np.uint8) * 255).filter(ImageFilter.MinFilter(9))) > 0
        rim = al & ~inner
        edged = S.rim(t)
        t = edged
        al = np.asarray(t)[..., 3] > 128
        inner = np.asarray(Image.fromarray(al.astype(np.uint8) * 255).filter(ImageFilter.MinFilter(9))) > 0
        rim = al & ~inner
        g = np.asarray(t.convert("RGB")).astype(float) @ [.299, .587, .114]
        for name, c in roads.items():
            got.append((np.abs(g - np.dot(c, [.299, .587, .114]))[rim] > 26).mean())
            pics.append(paper(edged, c)), names.append(name)
        black = Image.new("RGBA", t.size, (18, 16, 20, 255))
        black.putalpha(t.getchannel("A"))
        pics.append(paper(black)), names.append("black shape")
    weak = min(got)
    return score(weak, .25, .60), f"at 120 px, {weak * 100:.0f}% of the outline stands out on the worst road", row(pics, names, 360)


def run(i):
    try:
        return i, (step8(sys.argv[3]) if i == 8 else globals()[f"step{i}"]())
    except Exception as e:  # a step that cannot be measured has not passed
        raise RuntimeError(f"step {i}: {e!r}") from e


def page(out, rounds):
    """The sheet where Virgo looks and gives his scores."""
    now = rounds[-1]
    cards = []
    for i, (name, ask, how) in enumerate(STEPS, 1):
        s = now["steps"][i - 1]
        past = " &rarr; ".join(str(round(q["score"])) for r in rounds[-6:] for q in r["steps"] if q["name"] == name)
        img = base64.b64encode((out / f"step-{i}.jpg").read_bytes()).decode()
        ok = s["score"] >= PASS
        stars = "".join(f'<label><input type="radio" name="s{i}" value="{k}"><span>{k}</span></label>' for k in range(1, 6))
        cards.append(f'''<section><header><h2>{i}. {name}</h2><b class="{'ok' if ok else 'no'}">{s["score"]:.0f}<small>/100 {'measured: fine' if ok else 'not yet'}</small></b></header>
<img src="data:image/jpeg;base64,{img}" alt="{name}"><p class="facts">Measured: {how}.<br>{s["facts"]}.<br>Rounds: {past}</p>
<p class="ask">{ask}</p><div class="stars" role="radiogroup" aria-label="Your score for {name}">{stars}<input class="note" id="n{i}" placeholder="What is wrong? (optional)" aria-label="Note for {name}"></div></section>''')
    html = f'''<!DOCTYPE html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Score sheet, round {now["round"]}</title><style>
body{{font:16px/1.5 system-ui;background:#faf6ee;color:#342a30;max-width:1100px;margin:0 auto;padding:24px 16px 140px}}h1{{margin:0}}section{{background:#fff;border:1px solid #e2d8c8;border-radius:12px;padding:16px;margin:20px 0}}
header{{display:flex;justify-content:space-between;align-items:baseline;gap:12px}}h2{{margin:0;font-size:22px}}header b{{font-size:26px}}small{{font-size:14px;font-weight:500}}.ok{{color:#1c6b3a}}.no{{color:#a8231c}}img{{display:block;max-width:100%;max-height:78vh;margin:10px auto;border-radius:8px}}
.facts{{color:#6a5c60;font-size:14px;margin:0}}.ask{{font-weight:700;margin:12px 0 6px}}.stars{{display:flex;gap:8px;align-items:center;flex-wrap:wrap}}.stars label{{cursor:pointer}}.stars input[type=radio]{{position:absolute;opacity:0}}
.stars span{{display:grid;place-items:center;width:44px;height:44px;border:2px solid #b9a98f;border-radius:8px;font-weight:700}}.stars input:checked+span{{background:#4b3f86;border-color:#4b3f86;color:#fff}}.stars input:focus-visible+span{{outline:3px solid #d98e1f}}.note{{flex:1;min-width:200px;height:44px;padding:0 12px;border:2px solid #b9a98f;border-radius:8px;font:inherit}}
footer{{position:fixed;inset:auto 0 0;background:#342a30;color:#fff;padding:12px 16px;display:flex;gap:12px;align-items:center;justify-content:center;flex-wrap:wrap}}button{{font:inherit;font-weight:700;min-height:44px;padding:0 20px;border:0;border-radius:8px;background:#f2c14e;color:#342a30;cursor:pointer}}textarea{{width:min(560px,90vw);height:44px;font:13px/1.4 ui-monospace,monospace}}</style>
<h1>Score sheet, round {now["round"]}</h1><p>{now["note"]}</p><p><b>1</b> wrong &nbsp; <b>2</b> weak &nbsp; <b>3</b> almost &nbsp; <b>4</b> good &nbsp; <b>5</b> exactly right. A step is done with 80 or more measured <b>and</b> 4 or 5 from you. The numbers never approve anything by themselves.</p>{"".join(cards)}
<footer><span id="left"></span><button id="copy">Copy my scores</button><textarea id="out" readonly aria-label="Your scores as text"></textarea></footer><script>
const names={json.dumps([s[0] for s in STEPS])},$=q=>document.querySelector(q);
function text(){{let t='My scores, round {now["round"]}:',n=0;names.forEach((a,i)=>{{const v=$('input[name=s'+(i+1)+']:checked'),m=$('#n'+(i+1)).value.trim();if(v||m){{t+='\\n'+(i+1)+'. '+a+': '+(v?v.value:'-')+'/5'+(m?' - '+m:'')}}if(v)n++}});$('#left').textContent=n+' of '+names.length+' scored';$('#out').value=t}}
document.addEventListener('input',text);text();$('#copy').onclick=()=>{{const o=$('#out');o.focus();o.select();let ok=false;try{{ok=document.execCommand('copy')}}catch(e){{}}if(!ok&&navigator.clipboard)navigator.clipboard.writeText(o.value).catch(()=>{{}});$('#copy').textContent='Copied: paste it in the chat'}};</script></html>'''
    (out / "score-sheet.html").write_text(html)


if __name__ == "__main__":
    if sys.argv[4 if len(sys.argv) > 4 else 3] == "--self-test":
        good = S.figure("female", **SEER)
        his = large_painting(False)
        fair = differ(good, his)[0]
        moved = Image.new("RGBA", good.size)
        moved.paste(good, (24, 0))
        assert differ(moved, his)[0] < fair - 25, "an item set 12 px beside its place must cost points"
        assert fine(good.filter(ImageFilter.GaussianBlur(2))) < .75 * fine(good), "blur must cost points"
        assert differ(his, his)[0] == 100
        print("self-test OK: a shifted and a blurred character lose points")
    else:
        out = Path(sys.argv[4])
        out.mkdir(parents=True, exist_ok=True)
        with ProcessPoolExecutor(3) as pool:
            got = dict(pool.map(run, range(1, len(STEPS) + 1)))
        for i, (_, _, pic) in got.items():
            pic = pic if pic.width <= 2000 else pic.resize((2000, round(pic.height * 2000 / pic.width)), Image.Resampling.LANCZOS)
            pic.save(out / f"step-{i}.jpg", quality=86)
        log = out / "scores.json"
        rounds = json.loads(log.read_text()) if log.exists() else []
        rounds.append({"round": len(rounds) + 1, "note": sys.argv[5] if len(sys.argv) > 5 else "", "steps": [{"name": STEPS[i - 1][0], "score": round(got[i][0], 1), "facts": got[i][1]} for i in range(1, len(STEPS) + 1)]})
        log.write_text(json.dumps(rounds, indent=1))
        page(out, rounds)
        for s in rounds[-1]["steps"]:
            print(f"{'ok ' if s['score'] >= PASS else 'NO '} {s['score']:5.0f}  {s['name']}: {s['facts']}")
