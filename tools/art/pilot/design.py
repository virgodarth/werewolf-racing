"""The design picture of a role: Virgo's approved figure, large, from the front and from behind, with empty fists, and close-ups
of the face and the feet. Only his own paint is moved.  Usage: design.py SHEETS ROLE OUT.webp

roles.json "design": sheet; wipe: outlines that become background; heal: thin outlines filled from both sides; fist: [outline of
a painted closed fist, its middle, [new middle, ...]] mirrored to the other hand; front, back, face, feet: boxes to show.
"""
import json
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

HERE = Path(__file__).parent
sys.path.insert(0, str(HERE.parent / "sheet_cut"))
from patch import clear  # noqa: E402

KEY = (255, 0, 255)


def design(sheets: Path, d: dict) -> Image.Image:
    src = Image.open(sheets / d["sheet"]).convert("RGB")
    a = np.asarray(src).astype(np.float32).copy()
    clear({"s": a}, {"wipe": {"s": d.get("wipe", [])}, "heal": {"s": d.get("heal", [])}})
    im = Image.fromarray(a.astype(np.uint8))
    for outline, (cx, cy), places in d.get("fist", []):
        m = Image.new("L", src.size)
        ImageDraw.Draw(m).polygon([tuple(p) for p in outline], fill=255)
        m = m.filter(ImageFilter.GaussianBlur(.6))
        r = 40
        hand, mask = (i.crop((cx - r, cy - r, cx + r, cy + r)).transpose(Image.Transpose.FLIP_LEFT_RIGHT) for i in (src, m))
        for x, y in places:
            im.paste(hand, (x - r, y - r), mask)
    lean = lambda p: np.minimum(p[..., 0], p[..., 2]) - p[..., 1]
    p = np.asarray(im).astype(int).copy()
    p[(lean(p) > 110) & (p[..., 0] > 150)] = KEY  # what is left of the light round the items
    im = Image.fromarray(p.astype(np.uint8))
    out = Image.new("RGB", (2000, 1125), KEY)

    def show(box, x, y, w, h):
        c = im.crop(box)
        k = min(w / c.width, h / c.height)
        c = c.resize((round(c.width * k), round(c.height * k)), Image.Resampling.LANCZOS)
        out.paste(c, (x + (w - c.width) // 2, y + (h - c.height) // 2))
    show(d["front"], 20, 20, 900, 1085)
    show(d["back"], 930, 20, 560, 680)
    show(d["face"], 1500, 20, 480, 520)
    show(d["feet"], 1300, 760, 680, 340)
    return out


if __name__ == "__main__":
    role = json.loads((HERE / "roles.json").read_text())[sys.argv[2]]
    design(Path(sys.argv[1]), role["design"]).save(sys.argv[3], lossless=True)
