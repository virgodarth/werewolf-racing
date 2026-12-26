"""The guide body's pictures -> guide sheets and texts for one role of roles.json.  Usage: guides.py BODY OUT ROLE | --self-test

BODY: the folder doll.py wrote for the role. Makes 16 guides, 16 texts and a README; design.py makes the design picture.
"""
import json
import sys
from pathlib import Path

from PIL import Image

HERE = Path(__file__).parent
W, H, KEY = 2000, 1125, (255, 0, 255)
WAYS = {"E": "exactly to the RIGHT, side view", "SE": "to the FRONT RIGHT, three-quarter view, the face visible", "S": "straight to the VIEWER, front view",
        "NE": "AWAY to the BACK RIGHT, seen from behind, no face", "N": "straight AWAY from the viewer, back view, no face"}
SEEN = {"E": "The face is seen from the side: one eye, the nose and the chin.", "SE": "Both eyes are seen, the far one narrower.", "S": "The whole face is seen, both eyes the same size.",
        "NE": "No face, no eyes: only the back of the head and what is worn on it.", "N": "No face, no eyes: only the back of the head and what is worn on it."}
STEPS = {"run": "one running step after the other, a full cycle of 8", "walk": "one calm walking step after the other, a full cycle of 8",
         "idle-cast": "figures 1 to 4 standing and breathing (almost the same pose), figures 5 to 8 casting: crouch, lift, right fist raised, hold"}
EYES = ("In figure 3 the eyes are closed, a blink. In figures 7 and 8 they glow in the character's own light colour, "
        "with no halo and no light on the face.\n")  # from Virgo's assembly picture
RULES = """
1. FACE, HAIR AND HEAD: from picture 1, never from picture 2
- The character is <look>.
- The same face, hair and headwear in all 8 figures: same shapes, same colours, same small marks and patterns, sharp and finished like the close-up in picture 1.
- <seen>
- Picture 2 is only a plain figure with flat colours. Its simple face, ball-like hair and smooth cloth must NOT appear.

2. HANDS: two closed, empty fists
- Both hands are closed like a fist round a thin stick, the thumb over the fingers, but there is NOTHING in them.
- <items>
- Each fist is painted completely: four fingers, the thumb and the wrist. It stands clear of the body, and no sleeve covers it.
- No open hand, no pointing finger, no third hand.

3. FEET: both complete
- The character wears or has <feet>. Both feet are painted completely, from the ankle to the toes and the sole.
- The hem ends above the ankles. Nothing lies over the feet: no cloth, no shadow, no text, no edge of the picture.
- Only in side view and in running may one leg hide a small part of the other.

4. CAMERA AND PLACES: from picture 2
- 35 degrees from above, the same in all 8: the top of the head and the shoulders can be seen a little.
- Pose, direction, size and place of each figure as in picture 2, in the same order, in 2 rows of 4.
- Orange bands in picture 2 are on the RIGHT arm and leg, blue ones on the LEFT. They only show which side is which: do not paint them.
- A wide empty gap round every figure.

5. NOTHING ELSE IN THE PICTURE
- No words, labels, numbers, title, arrows, frame, logo or signature anywhere.
- Background: one flat pure magenta, #FF00FF. No ground, shadow, glow, smoke or sparkles.
- Only 8 figures: no close-ups, no extra heads, hands or items.
- Largest picture size available, landscape.

BEFORE YOU FINISH, look at each of the 8 figures: Is it the character of picture 1, and not the plain figure? Are both fists closed and empty? Are both feet complete? Is there no text? Paint again what is wrong.
"""


def sheet(body: Path, names, out):
    s = Image.new("RGB", (W, H), KEY)
    for i, n in enumerate(names):
        c = Image.open(body / f"{n}.png").convert("RGBA").resize((600, 600), Image.Resampling.LANCZOS)
        s.paste(c, (i % 4 * 490 + 230 - 300, i // 4 * 550 + 280 - 300), c)
    s.save(out, lossless=True)


def rules(r: dict, seen: str) -> str:
    left = r["leave_out"]
    items = left[0].upper() + left[1:] + "." if left.startswith("nothing") else f"The hands hold nothing. Leave out {left} in all 8 figures, also any light or smoke round it, even if picture 1 shows it."
    return RULES.replace("<look>", r["look"]).replace("<seen>", seen).replace("<items>", items).replace("<feet>", r["feet"])


def make(body: Path, out: Path, role: str) -> None:
    r = json.loads((HERE / "roles.json").read_text())[role]
    name = r["name"]
    out.mkdir(parents=True, exist_ok=True)
    sheet(body, [f"stand1-{d}" for d in ("S", "SE", "E", "NE", "N", "NW", "W", "SW")], out / "00-turnaround-guide.webp")
    (out / "00-turnaround.txt").write_text(f"""Picture 1 is WHO: the {name}, from the front and from behind, with the face and the feet up close.
Picture 2 is HOW: only the 8 directions, the camera and the places.

Paint exactly 8 full-body figures of the {name}, standing calmly, in 2 rows of 4:
Top row: 1. to the viewer  2. front right  3. right side  4. back right
Bottom row: 5. straight from behind  6. back left  7. left side  8. front left
{rules(r, "Figures 1, 2 and 8 show the face with both eyes. Figures 3 and 7 show it from the side with one eye. Figures 4, 5 and 6 show no face, only the back of the head.")}""", encoding="utf-8")
    n, rows = 0, []
    for where in ("E", "SE", "S", "NE", "N"):
        for move in STEPS:
            n += 1
            names = [f"{move}{i}-{where}" for i in range(1, 9)] if move != "idle-cast" else [f"{m}{i}-{where}" for m in ("idle", "cast") for i in range(1, 5)]
            stem = f"{n:02}-{move}-{where.lower()}"
            sheet(body, names, out / f"{stem}-guide.webp")
            (out / f"{stem}.txt").write_text(f"""Picture 1 is WHO: the {name}, seen from 8 sides at the right camera angle.
Picture 2 is HOW: only the 8 poses, the camera and the places.

Paint exactly 8 full-body figures of the {name}, all facing {WAYS[where]}.
The 8 figures are {STEPS[move]}. Copy the legs and arms of each figure from picture 2, in the same order. Hair, cape and cloth move softly with the body.
{EYES if move == "idle-cast" and where in ("E", "SE", "S") else ""}{rules(r, SEEN[where])}""", encoding="utf-8")
            rows.append(f"| {n:02} | {move} {where} | your finished turnaround | `{stem}-guide.webp` | `{stem}.txt` |")
    (out / "README.md").write_text(f"""# {role} {name}: 16 sheets at 35 degrees

Start with sheet 00 and send it before you paint the others: every later sheet copies it.

| Sheet | What | Picture 1 | Picture 2 | Text |
|---|---|---|---|---|
| 00 | standing, 8 directions | `design.webp` | `00-turnaround-guide.webp` | `00-turnaround.txt` |
{chr(10).join(rows)}

The directions SW, W and NW are not painted for the moves: they are SE, E and NE mirrored. The items go into the fists afterwards.
""", encoding="utf-8")


def self_test() -> int:
    import tempfile
    roles = json.loads((HERE / "roles.json").read_text())
    with tempfile.TemporaryDirectory() as t:
        body = Path(t) / "body"
        body.mkdir()
        for n in json.loads((HERE / "poses.json").read_text()):
            Image.new("RGBA", (64, 64), (9, 9, 9, 255) if n == "run1-E" else (0, 0, 0, 0)).save(body / f"{n}.png")
        make(body, Path(t) / "V002", "V002")
        out = Path(t) / "V002"
        names = {f.name for f in out.iterdir()}
        assert len(names) == 33 and sum(n.endswith("-guide.webp") for n in names) == 16, names
        assert Image.open(out / "01-run-e-guide.webp").convert("RGB").getpixel((230, 280)) == (9, 9, 9), "figure 1 of run E is the body's"
        eyes = sorted(f.name for f in out.glob("*.txt") if "a blink" in f.read_text())
        assert eyes == ["03-idle-cast-e.txt", "06-idle-cast-se.txt", "09-idle-cast-s.txt"], eyes
        assert "No face" in (out / "10-run-ne.txt").read_text() and "No face" not in (out / "01-run-e.txt").read_text()
    for role, r in roles.items():  # the three points are filled in for every role
        text = rules(r, SEEN["S"])
        assert "<" not in text and r["look"] in text and r["feet"] in text, role
        assert ("Leave out" in text) != r["leave_out"].startswith("nothing"), role
    print(f"self-test OK, {len(roles)} roles")
    return 0


if __name__ == "__main__":
    if sys.argv[1:] == ["--self-test"]:
        sys.exit(self_test())
    make(Path(sys.argv[1]), Path(sys.argv[2]), sys.argv[3])
