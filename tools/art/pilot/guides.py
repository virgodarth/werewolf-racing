"""The doll's pictures -> guide sheets and texts for one role.  Usage: guides.py DOLL SHEETS OUT ROLE "NAME" "HANDS" """
import sys
from pathlib import Path

from PIL import Image

DOLL, SHEETS, OUT = map(Path, sys.argv[1:4])
ROLE, NAME, HANDS = sys.argv[4:7]
W, H, KEY = 2000, 1125, (255, 0, 255)
WAYS = {"E": "exactly to the RIGHT, side view", "SE": "to the FRONT RIGHT, three-quarter view, the face visible", "S": "straight to the VIEWER, front view",
        "NE": "AWAY to the BACK RIGHT, seen from behind, no face", "N": "straight AWAY from the viewer, back view, no face"}
STEPS = {"run": "one running step after the other, a full cycle of 8", "walk": "one calm walking step after the other, a full cycle of 8",
         "idle-cast": "figures 1 to 4 standing and breathing (almost the same pose), figures 5 to 8 casting: crouch, lift, right fist raised, hold"}
RULES = f"""
RULES
- CAMERA: 35 degrees from above, the same in all 8, as in picture 2. The top of the head and the shoulders can be seen a little.
- Same character, same size and same colours in all 8. Heads on one line in each row, feet as in picture 2.
- BOTH HANDS ARE CLOSED EMPTY FISTS. {HANDS}
- Orange limbs in picture 2 are the RIGHT arm and leg, blue ones the LEFT. Do not paint these colours and do not copy the doll.
- A wide empty gap round every figure. Both feet fully visible.
- No words, no labels, no numbers, no arrows.
- Background: one flat pure magenta, #FF00FF. No glow, smoke, ground, shadow or frame.
- Largest picture size available, landscape.
"""


def sheet(names, out):
    s = Image.new("RGB", (W, H), KEY)
    for i, n in enumerate(names):
        c = Image.open(DOLL / f"{n}.png").convert("RGBA").resize((600, 600), Image.Resampling.LANCZOS)
        s.paste(c, (i % 4 * 490 + 230 - 300, i // 4 * 550 + 280 - 300), c)
    s.save(out, lossless=True)


OUT.mkdir(parents=True, exist_ok=True)
sheet([f"stand1-{d}" for d in ("S", "SE", "E", "NE", "N", "NW", "W", "SW")], OUT / "00-turnaround-guide.webp")
(OUT / "00-turnaround.txt").write_text(f"""Picture 1 is the character, {NAME}: same face, hair, clothes, colours and painted finish.
Picture 2 shows only the 8 DIRECTIONS, the camera and the places. Do not copy the doll.

Paint exactly 8 full-body figures of the character, standing calmly, in 2 rows of 4, turning like the doll in picture 2:
Top row: 1. to the viewer  2. front right  3. right side  4. back right
Bottom row: 5. straight from behind  6. back left  7. left side  8. front left
{RULES}""", encoding="utf-8")
n, rows = 0, []
for where in ("E", "SE", "S", "NE", "N"):
    for move in STEPS:
        n += 1
        names = [f"{move}{i}-{where}" for i in range(1, 9)] if move != "idle-cast" else [f"{m}{i}-{where}" for m in ("idle", "cast") for i in range(1, 5)]
        stem = f"{n:02}-{move}-{where.lower()}"
        sheet(names, OUT / f"{stem}-guide.webp")
        (OUT / f"{stem}.txt").write_text(f"""Picture 1 is the character, {NAME}, seen from 8 sides at the right camera angle: same face, hair, clothes, colours and painted finish.
Picture 2 shows only the 8 POSES, the camera and the places. Do not copy the doll.

Paint exactly 8 full-body figures of the character in 2 rows of 4, all facing {WAYS[where]}.
The 8 figures are {STEPS[move]}. Copy the legs and arms of each figure from picture 2, in the same order. Hair, cape and cloth move softly with the body.
{RULES}""", encoding="utf-8")
        rows.append(f"| {n:02} | {move} {where} | your finished turnaround | `{stem}-guide.webp` | `{stem}.txt` |")
eq, act = (Image.open(SHEETS / f"{ROLE}{x}.webp").convert("RGB") for x in ("-equipment", ""))
d = Image.new("RGB", (1500, 1000), KEY)
d.paste(eq.crop((15, 75, 625, 1000)).resize((640, 970), Image.Resampling.LANCZOS), (10, 15))
for i, b in enumerate(((600, 600, 945, 1084), (75, 600, 460, 1084))):  # E and NE of the approved sheet
    c = act.crop(b)
    d.paste(c, (680 + i * 400, 300))
d.save(OUT / "design.webp", lossless=True)
(OUT / "README.md").write_text(f"""# {ROLE} {NAME}: 16 sheets at 35 degrees

Start with sheet 00 and send it before you paint the others: every later sheet copies it.

| Sheet | What | Picture 1 | Picture 2 | Text |
|---|---|---|---|---|
| 00 | standing, 8 directions | `design.webp` | `00-turnaround-guide.webp` | `00-turnaround.txt` |
{chr(10).join(rows)}

The directions SW, W and NW are not painted for the moves: they are SE, E and NE mirrored. The items go into the fists afterwards.
""", encoding="utf-8")
print(len(list(OUT.iterdir())))
