#!/usr/bin/env python3
"""Clean pictures for an image-to-3D generator, from Virgo's own painting. Usage: inputs.py SHEETS FACE OUT
One thing a picture, on plain white, arms away from the body, nothing in the hands."""
import sys
from pathlib import Path

from PIL import Image

HERE = Path(__file__).parent
OUT = Path(sys.argv[3])
sys.path.insert(0, str(HERE.parent / "modular"))
import slots as S  # noqa: E402
from slots import P  # noqa: E402


def white(im, name, size=1536, margin=.07):
    im = im.crop(im.getchannel("A").getbbox())
    k = size * (1 - 2 * margin) / max(im.size)
    im = P.big(im, k, passes=2)
    out = Image.new("RGBA", (size, size), (255, 255, 255, 255))
    out.alpha_composite(im, ((size - im.width) // 2, (size - im.height) // 2))
    out.convert("RGB").save(OUT / f"{name}.png")


if __name__ == "__main__":
    OUT.mkdir(parents=True, exist_ok=True)
    white(S.figure("female", eyes="neutral", brows="brow-neutral"), "1-body-woman")
    white(S.figure("male"), "2-body-man")
    white(S.figure("female", [s for s in S.ALL if s not in ("main hand", "off-hand", "belt")], hair=True), "3-seer-dressed")
    print("saved", sorted(f.name for f in OUT.glob("*.png")))
