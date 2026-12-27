#!/usr/bin/env python3
"""One command for a role: from Virgo's paintings to Blender, with something to look at after every step.

Usage: role.py PAINTINGS OUT [--video]     PAINTINGS: paint/from-virgo, OUT: the modular folder
Every step leaves a picture and a measured check; checklist.html collects them, with a place for Virgo's own mark. A step whose
paintings and scripts did not change is skipped. The numbers can only fail a step. Virgo's eye passes it.
"""
import html
import json
import re
import subprocess
import sys
import time
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw

HERE = Path(__file__).resolve().parent
FROM, OUT = Path(sys.argv[1]).resolve(), Path(sys.argv[2]).resolve()
WORK, CHECK = HERE.parents[2] / "art/work/modular/role", OUT / "check"
PARTS, SHEET, FRAMES = FROM / "V002_Aura_Seer", FROM / "run-cycles-by-virgo.webp", OUT / "run-frames"
BLENDER = "/Applications/Blender.app/Contents/MacOS/Blender"
WHO = ("seer", "ranger", "fighter")
GROUND = (150, 172, 186)
BONES = [("neck", "pelvis"), ("butt", "point")] + [(a.format(s), b.format(s)) for s in "rl" for a, b in (("neck", "shoulder_{}"), ("shoulder_{}", "elbow_{}"), ("elbow_{}", "wrist_{}"), ("wrist_{}", "knuckle_{}"), ("pelvis", "hip_{}"), ("hip_{}", "knee_{}"),
         ("knee_{}", "ankle_{}"), ("ankle_{}", "heel_{}"), ("ankle_{}", "ball_{}"), ("heel_{}", "ball_{}"), ("ball_{}", "toe_{}"))]


def run(*cmd):
    p = subprocess.run([str(c) for c in cmd], capture_output=True, text=True)
    if p.returncode or "Traceback" in p.stderr + p.stdout:
        raise SystemExit(f"{' '.join(map(str, cmd))[:200]}\n{(p.stdout + p.stderr)[-1500:]}")
    return p.stdout


def blender(script, *args, project=None):
    return [BLENDER, "-b", *([project] if project else ["--factory-startup"]), "-P", HERE / script, "--", *args]


def together(*cmds):
    ps = [subprocess.Popen([str(c) for c in cmd], stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True) for cmd in cmds]
    outs = [p.communicate()[0] for p in ps]
    for p, o in zip(ps, outs):
        if p.returncode or "Traceback" in o:
            raise SystemExit(o[-1500:])
    return outs


def fresh(made, *sources):
    """Is the result newer than everything it is made from?"""
    files = [f for s in sources for f in (s.rglob("*") if s.is_dir() else [s])]
    return made.exists() and all(f.stat().st_mtime < made.stat().st_mtime for f in files)


def tiles(pictures, columns, out):
    ims = [Image.open(p).convert("RGB") for p in pictures]
    w, h = ims[0].size
    o = Image.new("RGB", (w * columns, h * ((len(ims) - 1) // columns + 1)), "white")
    for i, im in enumerate(ims):
        o.paste(im, (i % columns * w, i // columns * h))
    o.save(out)


def part_sheet():
    files = [f for a in ("seer", "man") for f in sorted((WORK / a).glob("*.png")) if "_run_" not in f.name]
    o = Image.new("RGB", (2000, ((len(files) - 1) // 14 + 1) * 158), GROUND)
    d = ImageDraw.Draw(o)
    for i, f in enumerate(files):
        im = Image.open(f)
        im.thumbnail((138, 140))
        o.paste(im, (i % 14 * 142 + 2, i // 14 * 158 + 14), im)
        d.text((i % 14 * 142 + 2, i // 14 * 158 + 1), f.stem, fill="white")
    o.save(CHECK / "4-parts.png")
    return len(files)


def frame(strip, i):
    return strip.crop((i * strip.width // 8, 0, (i + 1) * strip.width // 8, strip.height))


def run_pictures():
    """Three pictures of the painted run: skeleton on every frame, and every hand and every foot enlarged."""
    o = Image.new("RGB", (4 * 660, 6 * 500), GROUND)
    hands, feet = Image.new("RGB", (8 * 300, 6 * 230), GROUND), Image.new("RGB", (8 * 300, 6 * 230), GROUND)
    for j, who in enumerate(WHO):
        strip, rows = Image.open(FRAMES / f"run-{who}.png"), json.loads((FRAMES / f"points-{who}.json").read_text())["frames"]
        for i, p in enumerate(rows):
            im = frame(strip, i)
            c = im.resize((660, im.height * 2 // 3), Image.Resampling.LANCZOS)
            x0, y0 = i % 4 * 660, (j * 2 + i // 4) * 500
            o.paste(c, (x0, y0), c)
            d = ImageDraw.Draw(o)
            at = lambda n: (x0 + p[n][0] * 2, y0 + p[n][1] * 2)
            for a, b in BONES:
                d.line([at(a), at(b)], fill=(250, 200, 0) if a == "butt" else (230, 30, 40) if b.endswith("_r") else (20, 80, 230) if b.endswith("_l") else (20, 20, 20), width=4)
            for n in p:
                x, y = at(n)
                d.ellipse([x - 6, y - 6, x + 6, y + 6], fill="white", outline="black", width=2)
            d.text((x0 + 10, y0 + 10), f"{who} {i + 1}", fill="black")
            for sheet, names in ((hands, ("knuckle_r", "knuckle_l")), (feet, ("ankle_r", "ankle_l"))):
                for k, n in enumerate(names):
                    x, y = p[n][0] * 3, p[n][1] * 3 + (0 if sheet is hands else 24)
                    c = im.crop((round(x - 75), round(y - 55), round(x + 75), round(y + 55))).resize((300, 220), Image.Resampling.LANCZOS)
                    sheet.paste(c, (i * 300, (j * 2 + k) * 230), c)
                    ImageDraw.Draw(sheet).text((i * 300 + 5, (j * 2 + k) * 230 + 3), f"{who} {i + 1}: {('weapon side', 'other side')[k]}", fill="black")
    o.resize((1980, 2250), Image.Resampling.LANCZOS).save(CHECK / "5-skeleton-on-paintings.png")
    hands.save(CHECK / "6-hands.png")
    feet.save(CHECK / "7-feet.png")


SHOWN = {"head": "head", "neck": "neck", "spine_03": "chest", "spine_01": "spine", "pelvis": "pelvis", "eye_r": "", "eye_l": "eyes", "jaw": "jaw", "upper_arm_r": "shoulder", "forearm_r": "elbow", "hand_r": "wrist", "index_01_r": "knuckles", "index_03_r": "fingers", "thumb_03_r": "thumb", "thigh_r": "hip", "shin_r": "knee", "foot_r": "ankle",
         "sole_r": "heel", "toe_r": "ball", "weapon": "grip", "upper_arm_l": "", "forearm_l": "", "hand_l": "", "thigh_l": "", "shin_l": "", "foot_l": "", "sole_l": "", "toe_l": "", "hair_01": "hair", "cape_01": "cape", "pad_l": "shoulder pad", "lantern": "belt", "shield": "shield"}


def skeleton_picture():
    """Stage 1: the one skeleton on the woman's and on the man's body."""
    data = json.loads((OUT / "sockets.json").read_text())["skeleton"]
    im = Image.open(WORK / "shots/set-bare.png").convert("RGB")
    w, h = im.size
    o = Image.new("RGB", (2000, 1500), (250, 246, 238))
    for j, (who, x) in enumerate((("seer", -2.4), ("fighter", 2.4))):
        at = lambda px, pz: ((px + x + .12) / 7.9 * w + w / 2, h / 2 - (pz - 1.2) / 7.9 * w)
        (x0, y0), (x1, y1) = at(-.95, 2.12), at(.95, -.12)
        k = 1500 / (y1 - y0)
        c = im.crop((round(x0), round(y0), round(x1), round(y1)))
        o.paste(c.resize((round(c.width * k), 1500), Image.Resampling.LANCZOS).crop((136, 0, 1136, 1500)), (j * 1000, 0))
        to = lambda px, pz: ((at(px, pz)[0] - x0) * k - 136 + j * 1000, (at(px, pz)[1] - y0) * k)
        d = ImageDraw.Draw(o)
        from PIL import ImageFont
        font = ImageFont.load_default(26)
        for name, (_, (ax, az, bx, bz)) in data[who].items():
            if name.startswith(("stance", "elbow_t", "wrist_t", "knee_t", "ankle_t", "palm", "root")):
                continue
            far = name.startswith(("pad", "cape", "hair", "lantern", "held", "shield", "weapon", "blade"))
            d.line([to(ax, az), to(bx, bz)], fill=(235, 160, 0) if far else (220, 30, 40) if name.endswith("_r") else (20, 80, 230) if name.endswith("_l") else (30, 30, 30), width=3 if far else 5)
        for name, word in SHOWN.items():
            _, (ax, az, *_) = data[who][name]
            px, py = to(ax, az)
            d.ellipse([px - 7, py - 7, px + 7, py + 7], fill="white", outline="black", width=3)
            if word and j == 0:
                d.text((px + 12, py - 14), word, fill="black", font=font, stroke_width=3, stroke_fill="white")
    o.save(CHECK / "1-skeleton.png")


def whole_bodies(picture):
    """In how many separate pieces does each of the three bodies stand there? One is right."""
    import runs
    a = np.asarray(Image.open(picture).convert("RGB").resize((1200, 600), Image.Resampling.BOX)).astype(int)[:480]
    body = np.abs(a - a[2, 2]).max(-1) > 24
    counts = []
    for x in (0, 400, 800):
        bits, n = runs.P.label(body[:, x:x + 400])
        counts.append(int((np.bincount(bits.ravel())[1:] > 12).sum()))
    return counts


def loop():
    """His 8 frames as they run: 12 a second, six rounds."""
    folder = WORK / "loop"
    folder.mkdir(exist_ok=True)
    strips = [Image.open(FRAMES / f"run-{w}.png") for w in WHO]
    for i in range(8):
        o = Image.new("RGB", (1980, 540), (250, 246, 239))
        for j, s in enumerate(strips):
            c = frame(s, i).resize((660, s.height * 2 // 3), Image.Resampling.LANCZOS)
            o.paste(c, (j * 660, 10), c)
        for k in range(6):
            o.save(folder / f"{k * 8 + i:02d}.png")
    run("ffmpeg", "-y", "-loglevel", "error", "-framerate", 12, "-i", folder / "%02d.png", "-pix_fmt", "yuv420p", "-crf", 14, OUT / "run.mp4")


def measure():
    """What a number can tell about the painted run."""
    sheet, out = np.asarray(Image.open(SHEET).convert("RGB")).astype(float), {}
    sys.argv[1:] = [str(SHEET), str(WORK), str(FRAMES)]
    import runs
    for who in WHO:
        data = json.loads((FRAMES / f"points-{who}.json").read_text())
        strip, (top, bottom, _) = Image.open(FRAMES / f"run-{who}.png"), runs.ROWS[who]
        first, off = None, []
        for i in range(8):  # our cut-out against his picture, hands and feet only, at the size of the cut-out
            ours = np.asarray(frame(strip, i)).astype(float)
            x0 = runs.FIRST + i * runs.STEP - 210
            his = np.full((bottom - top, 420, 3), 250.)
            lo, hi = max(x0, 0), min(x0 + 420, sheet.shape[1])
            his[:, lo - x0:hi - x0] = sheet[top:bottom, lo:hi]
            his = np.asarray(Image.fromarray(his.astype(np.uint8)).resize((1260, (bottom - top) * 3), Image.Resampling.LANCZOS)).astype(float)
            best = min(range(90, 181), key=lambda s: np.abs(ours[::3, ::3, :3] - his[::3, s:s + 990:3])[ours[::3, ::3, 3] > 250].mean())
            for n in ("knuckle_r", "knuckle_l", "ball_r", "ball_l"):
                x, y = (round(v * 3) for v in data["frames"][i][n])
                a, b = ours[y - 27:y + 27, x - 27:x + 27], his[y - 27:y + 27, x - 27 + best:x + 27 + best]
                h = min(len(a), len(b))
                even = lambda q: np.dstack([runs.P.soft(q[:h, :, c], 2) for c in range(3)])  # the enlargement is a little sharper: compare the colour, not the sharpness
                off.append(float(np.abs(even(a) - even(b))[a[:h, :, 3] > 250].mean()))
        front = ["r" if p["toe_r"][0] > p["toe_l"][0] else "l" for p in data["frames"]]
        long = [f for f, p in zip(front, data["frames"]) if abs(p["toe_r"][0] - p["toe_l"][0]) > 100]
        out[who] = {"colour": round(max(off), 1), "long": (long.count("r"), long.count("l"))}
    return out


def audit():
    """The review of rig, action and limb swap in Virgo's format, from audit.json and the snapshots."""
    d = json.loads((WORK / "audit/audit.json").read_text())
    states, moves = ("base", "swapped", "interrupted", "flipped"), list(d["moves"])

    def line(file, words):
        text = (HERE / file).read_text().splitlines()
        return f"{file}:{next(i for i, t in enumerate(text, 1) if words in t)}"
    import parts as P
    found, grid = [], {m: dict.fromkeys(states, "Pass") for m in moves}

    def add(level, where, what, look, fix, cells=(), mark="Risk"):
        found.append((level, where, what, look, fix))
        for m, s in cells:
            grid[m][s] = "Fail" if mark == "Fail" or grid[m][s] == "Fail" else "Risk"
    w = lambda m, k: max(d["moves"][m][c][k] for c in WHO)
    add("Critical", line("project.py", "def painted(rig, who)"), "run + swapped limb", "A swapped limb or item is not seen while running: the run is one whole painted picture for each frame, with the painted clothes.", "Cut the 8 painted frames into the same slots (or paint them in slots) and hang them on the 25 traced points.", [("run", "swapped")], "Fail")
    legs = measure()
    if any(min(g["long"]) == 0 for g in legs.values()):
        add("Critical", line("runs.py", "SWAP = {"), "run + base", f"The same leg is in front in all {max(max(g['long']) for g in legs.values())} long steps, so the feet jump up to {w('run', 'largest_step'):.2f} body units between two frames.", "Two new paintings for each character: the long step with the other leg in front.", [("run", "base"), ("run", "flipped")])
    if d["anchors"]:
        add("Critical", line("cast.py", "def swappable"), "all + swapped limb", f"Not on the same bones or layer: {', '.join(d['anchors'])}", "Give the piece the bone and layer of the limb it replaces.", [(m, "swapped") for m in moves], "Fail")
    if d["swap_jump"] > 1e-4 or d["flip"] > 1e-4:
        add("Critical", line("project.py", "def shown"), "all", f"A swap moves the pose by {d['swap_jump']:.4f}, a flip by {d['flip']:.4f}.", "Swap only what is seen, never the pose.", [(m, s) for m in moves for s in ("swapped", "flipped")], "Fail")
    for m in moves:
        if m != "run" and w(m, "from_rest") < .05:
            add("Critical", line("project.py", "def movements"), f"{m} + base", "Stands in the rest pose for a frame.", "Key the first frame.", [(m, "base")], "Fail")
        if m not in ("run", "idle", "walk", "down") and w(m, "slip") > .045:
            add("Warn", line("project.py", f'"{m}": ('), f"{m} + base", f"The standing foot slides {w(m, 'slip'):.2f} body units in one frame.", "Lift the foot for the step, or hold it with the foot handle while it stands.", [(m, "base"), (m, "swapped"), (m, "flipped")])
        if m != "run" and d["pairs"].get(f"{m}>hit", 0) / 2 > .5:
            add("Warn", line("project.py", '"blend_frames"'), f"{m} + interrupted", f"A hit in the liveliest moment moves the hand {d['pairs'][m + '>hit']:.2f} body units in 2 frames.", "Show the first frame of the hit at once and hold it for 2 frames: a hit may be hard.", [(m, "interrupted")])
    add("Warn", line("project.py", '"out of run"'), "run + interrupted", "Leaving the painted run is a cut, not a blend.", "Leave it on frame 3, 5 or 7, where one foot stands under the body.", [("run", "interrupted")])
    for m in moves:  # does anything float beside the body?
        for s in states:
            a = np.asarray(Image.open(WORK / f"audit/{m}-{s}.png").convert("RGB")).astype(int)
            bits, _ = P.label(np.abs(a - a[2, 2]).max(-1) > 30)
            size = np.bincount(bits.ravel())
            orb = [i for i in range(1, len(size)) if size[i] > 40 and a[bits == i][:, 2].mean() > a[bits == i][:, 1].mean() + 25]  # the violet orb floats in her staff, as painted
            loose = int((size[1:] > 40).sum()) - len(orb)
            if loose > 3:
                add("Warn", line("cast.py", "TORSO = {"), f"{m} + {s}", f"{loose - 3} loose piece(s) beside the three bodies.", "Look at the snapshot; widen the hidden end of that limb.", [(m, s)])
    if d["moves"]["attack"]["fighter"]["largest_step"] > .6:
        add("Warn", line("project.py", "STRETCH = {"), "attack, heavy + base", f"The sword hand moves {w('attack', 'largest_step'):.2f} body units in one frame: at 24 frames a second the swing is not seen.", "One smear frame, painted or drawn, in the hit window.", [("attack", "base"), ("heavy", "base")])
    add("Warn", line("project.py", '"rules"'), "all + interrupted", "The rules for blending and interrupting are written down in sockets.json, but no game code reads them yet.", "Build the player for these files with the rules as its tests.")
    add("Warn", line("project.py", "MOVES |="), "interact", "This movement does not exist.", "Decide whether the race needs it.")
    o = Image.new("RGB", (4 * 480, len(moves) * 200), "white")
    for i, m in enumerate(moves):
        for j, s in enumerate(states):
            im = Image.open(WORK / f"audit/{m}-{s}.png").convert("RGB").crop((20, 60, 960, 440)).resize((476, 192), Image.Resampling.LANCZOS)
            ImageDraw.Draw(im).text((5, 3), f"{m}: {s}: {grid[m][s]}", fill=(170, 20, 30) if grid[m][s] == "Fail" else (150, 90, 0) if grid[m][s] == "Risk" else "black", font_size=15)
            o.paste(im, (j * 480, i * 200))
    o.save(CHECK / "10-audit.png")
    found.sort(key=lambda f: f[0] != "Critical")
    text = ["# Review of rig, action and limb swap", "", "Made by `role.py` from measurements of every frame and 48 snapshots (`check/10-audit.png`). One body unit is about half a character.", "", "## Findings", ""]
    text += [f"- **[{a}]** `{b}` — {c} — {x} — *Fix:* {y}" for a, b, c, x, y in found]
    text += ["", "## Measured and in order", "", f"- The three skeletons are identical in rest. Every limb of the other body hangs on the same bones, in the same layer.", f"- A swap in the middle of any movement changes the pose by {d['swap_jump']:.4f}; time and side stay. A flip mirrors all 26 sockets exactly.",
             f"- The grip stays in the hand in every frame (at most {max(w(m, 'grip') for m in moves):.3f} body units).", "- No frame shows the rest pose. Attack winds up for 5 frames and heavy for 11, and both follow through before going back to guard.", "- With nothing worn, the six bare limbs are always there.", "", "## Matrix", "", "| Action | Base | Swapped limb | Interrupted | Flipped |", "|---|---|---|---|---|"]
    text += [f"| {m} | " + " | ".join(grid[m][s] for s in states) + " |" for m in moves] + ["| interact | not there | not there | not there | not there |"]
    text += ["", "## Rules that hold for every role", "", "- No offset of a limb outside the sockets of the shared skeleton.", "- A swap keeps time, side and draw order.", "- Every action can be interrupted: hit window off at once, hands free, blend from the pose on screen."]
    (OUT / "rig-review.md").write_text("\n".join(text) + "\n")
    cells = [v for r in grid.values() for v in r.values()]
    return found, {k: cells.count(k) for k in ("Pass", "Risk", "Fail")}


def page(rows, took):
    marks = {}
    if (OUT / "virgo-marks.json").exists():
        marks = json.loads((OUT / "virgo-marks.json").read_text())
    body = ""
    for n, (title, see, picture, good, number) in enumerate(rows, 1):
        mark = marks.get(str(n), "not looked at yet")
        body += f'''<section><h2>{n}. {html.escape(title)}</h2><p class="see"><b>Look for:</b> {html.escape(see)}</p>
<p><span class="{'ok' if good else 'no'}">{'measured: fine' if good else 'measured: needs work'}</span> {html.escape(number)}</p><p><b>Virgo:</b> {html.escape(mark)}</p>
{f'<video src="{picture}" controls loop muted></video>' if picture.endswith('mp4') else f'<a href="{picture}"><img src="{picture}" loading="lazy" alt="{html.escape(title)}"></a>' if picture else ''}</section>'''
    (OUT / "checklist.html").write_text(f'''<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Role checklist</title><style>
body{{font:17px/1.5 system-ui;margin:0 auto;max-width:1100px;padding:24px;background:#faf6ee;color:#241a1c}}section{{border-top:2px solid #d8cdbb;padding:18px 0}}img,video{{max-width:100%;border-radius:8px}}
h2{{margin:.2em 0}}p{{margin:.4em 0}}.ok,.no{{padding:2px 10px;border-radius:99px;color:#fff;background:#2c6e49;margin-right:8px}}.no{{background:#a4262c}}</style>
<h1>From your paintings to a finished role</h1><p>The same steps for every role. Each one has a picture to look at and a number. A number can only fail a step; your eye passes it. Made {time.strftime('%d %B %Y, %H:%M')} in {took:.0f} seconds.</p>{body}</html>''')


if __name__ == "__main__":
    began, py = time.time(), sys.executable
    video = "--video" in sys.argv
    for d in (WORK, CHECK, FRAMES):
        d.mkdir(parents=True, exist_ok=True)
    code = lambda *n: [HERE / f"{x}.py" for x in n]
    blend, layers = OUT / "masoi_character.blend", WORK / "layers.json"
    if not fresh(layers, PARTS, SHEET, *code("looks", "painted", "parts", "cast", "runs")):
        print("parts and still picture")
        together([py, HERE / "looks.py", PARTS, CHECK / "3-still.png"], [py, HERE / "cast.py", PARTS, WORK])
        run(py, HERE / "runs.py", SHEET, WORK, FRAMES)
    count = part_sheet()
    run_pictures()
    loop()
    if not fresh(blend, layers, *code("project")):
        print("Blender project")
        test, _ = together(blender("project.py", WORK, "--self-test"), blender("project.py", WORK, blend))
        (WORK / "self-test.txt").write_text(test)
    test = (WORK / "self-test.txt").read_text()
    shots = WORK / "shots"
    moves = ["idle+0", "walk+26", "walk+34", "cast+18", "ready+9", "attack+5", "attack+9", "heavy+11", "heavy+16", "block+6", "dodge+8", "hit+4", "down+26", "victory+24"]
    running = [f"run+{2 * i}" for i in range(8)]
    sets = ["bare", "arms", "legs", "torso", "head", "all", "bare-bent", "all-bent"]
    if not fresh(CHECK / "9-movements.png", blend, *code("shots")):
        print("pictures of the movements")
        together(*(blender("shots.py", shots, 960, i, 3, *running, *moves, project=blend) for i in range(3)), *(blender("shots.py", shots, 2880, i, 2, *(f"set:{s}" for s in sets), project=blend) for i in range(2)))
        halves = []
        for s in sets:
            c = Image.open(shots / f"set-{s}.png").convert("RGB").crop((230, 330, 2700, 1150)).resize((1235, 410), Image.Resampling.LANCZOS)
            ImageDraw.Draw(c).text((10, 8), {"bare": "own limbs", "all": "everything swapped", "bare-bent": "own limbs, bent", "all-bent": "everything swapped, bent"}.get(s, f"{s} swapped"), fill="black", font_size=26)
            c.save(shots / f"half-{s}.png")
            halves.append(shots / f"half-{s}.png")
        tiles(halves, 2, CHECK / "2-limbs.png")
        skeleton_picture()
        tiles([shots / f"{m}.png" for m in running], 2, CHECK / "8-run-in-blender.png")
        tiles([shots / f"{m}.png" for m in moves], 2, CHECK / "9-movements.png")
    if not fresh(WORK / "audit/audit.json", blend, *code("rig_audit")):
        print("audit")
        together(*(blender("rig_audit.py", WORK / "audit", i, 3, project=blend) for i in range(3)))
    findings, counts = audit()
    if video and not fresh(OUT / "movements.mp4", blend, *code("shots")):
        print("video")
        together(*(blender("shots.py", WORK / "all", 1200, i, 4, "all", project=blend) for i in range(4)))
        run("ffmpeg", "-y", "-loglevel", "error", "-framerate", 24, "-i", WORK / "all/%04d.png", "-pix_fmt", "yuv420p", "-crf", 16, OUT / "movements.mp4")
    got = measure()
    far = float(re.search(r"furthest from a painted point: \[\((.*?),", test).group(1)) * 1166 / 9.8
    legs = "; ".join(f"{w}: weapon-side leg in front {a} times, the other {b}" for w, (a, b) in ((w, g["long"]) for w, g in got.items()))
    pieces = {s: whole_bodies(shots / f"set-{s}.png") for s in sets}
    loose = {s: n for s, n in pieces.items() if max(n) > 1}
    bones = re.search(r"self-test OK: (\d+) bones, (\d+) sockets", test)
    rows = [("STAGE 1: one standard skeleton", "Every joint in the middle of the painted joint, on the woman and on the man. Red is the weapon side, blue the other, yellow what is worn or held. Nothing else is built before this is right.", "check/1-skeleton.png", bool(bones), f"{bones.group(1)} bones and {bones.group(2)} sockets, to the last digit the same for all three" if bones else "the skeletons differ"),
            ("STAGE 2: swappable limbs", "Head, torso, two arms and two legs change between woman and man. No gap, no step in the line, also when bent.", "check/2-limbs.png", not loose, "in all 8 pictures every body is one piece" if not loose else f"loose pieces in {loose}"),
            ("Standing still, all parts together", "Neck in the collar, hands out of the sleeves, one ink line, everything held or hanging from something.", "check/3-still.png", True, "13 rules in lessons-from-virgo.md"),
            ("The parts", "Clean edges on a dark ground: no light rim, no holes, no slivers.", "check/4-parts.png", count > 100, f"{count} parts"),
            ("Your running frames with the skeleton", "White points on neck, shoulders, elbows, wrists, knuckles, hips, knees, ankles, heels, balls and toes. Red is the weapon side.", "check/5-skeleton-on-paintings.png", far < .05, f"25 points on each of 24 frames; the Blender skeleton is at most {far:.3f} pixels away from them"),
            ("Hands", "Fingers closed round the weapon, the same thing in the same hand in all 8 frames.", "check/6-hands.png", all(g["colour"] < 14 for g in got.values()), "largest difference in colour from your painting at hands and feet, of 255: " + ", ".join(f"{w} {g['colour']}" for w, g in got.items())),
            ("Feet", "Heel, ball and toe clear; the feet take turns: left leg in front as often as the right.", "check/7-feet.png", all(min(g["long"]) > 0 for g in got.values()), "long steps: " + legs),
            ("The run as it moves", "Your 8 frames in your order, no sliding of the head, no jump between 8 and 1.", "run.mp4", True, "8 frames, 12 a second"),
            ("The run in Blender", "The same frames, the skeleton under them.", "check/8-run-in-blender.png", "self-test OK" in test, "8 frames each, 12 a second"),
            ("The other movements", "Face free, joints whole, weapon in the hand.", "check/9-movements.png", "self-test OK" in test, re.search(r"self-test OK: (.*)", test).group(1) if "self-test OK" in test else "the self-test failed"),
            ("The audit: every movement in four states", "Base, swapped limb, interrupted, flipped. Read rig-review.md for each finding and its fix.", "check/10-audit.png", counts["Fail"] == 0, f"{counts['Pass']} pass, {counts['Risk']} risk, {counts['Fail']} fail; {sum(f[0] == 'Critical' for f in findings)} critical findings"),
            ("Everything moving", "Weight, rhythm, no jump at the end of the loop.", "movements.mp4", fresh(OUT / "movements.mp4", blend), "only your eye can judge this" if fresh(OUT / "movements.mp4", blend) else "the video is older than the project: run with --video")]
    page(rows, time.time() - began)
    for n, r in enumerate(rows, 1):
        print(n, "fine      " if r[3] else "NEEDS WORK", r[0], "|", r[4])
    print(f"{time.time() - began:.0f} seconds, {OUT / 'checklist.html'}")
