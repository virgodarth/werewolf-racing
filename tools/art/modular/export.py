#!/usr/bin/env python3
"""Every layer of both characters as its own picture, for project.py. Usage: export.py SHEETS FACE OUT"""
import json
import sys
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

import numpy as np
from PIL import Image

import slots as S
from slots import P

OUT = Path(sys.argv[3])


def save(body):
    seen, out = {}, OUT / body
    out.mkdir(parents=True, exist_ok=True)

    def take(rename=None, only=None, **kw):
        got = []
        S.figure(body, record=got, **kw)
        for n, im in got:
            if only and n not in only:
                continue
            n = (rename or {}).get(n, n)
            if n in seen or not im.getchannel("A").getbbox():
                continue
            x0, y0, x1, y1 = im.getchannel("A").getbbox()
            im.crop((x0, y0, x1, y1)).save(out / f"{n}.png")
            seen[n] = [x0 / S.Z, y0 / S.Z, x1 / S.Z, y1 / S.Z]
    take()
    take(wear=S.ALL, hair=True)
    take(wear=S.ALL, only={"hood_back", "hood"})
    take(hair=True, only={"hair"})
    take(wear=list(S.TWO), only=set(S.ICONS))
    held = {"aura_staff": "staff_bare", "fist_r": "fist_bare", "astrolabe_large": "astrolabe_bare", "hand_l_dressed": "hand_bare"}
    take(wear=["main hand", "off-hand"], only=set(held) | {"fist_over"}, rename=held, rest=True)
    for eyes, brows, mouth in (("neutral", "brow-neutral", None), ("blink", None, None), ("cast", "brow", "smile")):
        take(eyes=eyes, brows=brows, mouth=mouth, rename={"skin": f"skin_{eyes}"}, only=None if eyes == "neutral" else {"skin", f"eye-{eyes}_0", f"eye-{eyes}_1", "brow_0", "brow_1", "mouth-smile_0"})
    for s in ("violet", "cast"):
        take(sigil=s, only={f"sigil-{s}_0"})
    for s in "rl":  # a dark stocking between skirt and boot, for when she runs
        a = np.asarray(Image.open(out / f"shin_{s}.png")).astype(float)
        a[..., :3] = a[..., :3].mean(-1, keepdims=True) * np.array([.21, .19, .24])
        Image.fromarray(a.astype(np.uint8), "RGBA").save(out / f"stocking_{s}.png")
        seen[f"stocking_{s}"] = seen[f"shin_{s}"]
    return body, {"layers": seen, "joints": {n: S.joint(body, n) for n in P.JOINTS[body]}}


if __name__ == "__main__":
    with ProcessPoolExecutor(2) as pool:
        (OUT).mkdir(parents=True, exist_ok=True)
        got = dict(pool.map(save, P.AT))
    (OUT / "layers.json").write_text(json.dumps(got, indent=1))
    print({b: len(v["layers"]) for b, v in got.items()}, sorted(got["female"]["layers"]))
