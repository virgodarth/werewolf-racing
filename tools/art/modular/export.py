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
            P.big(im.crop((x0 - 4, y0 - 4, x1 + 4, y1 + 4)), 2, passes=2).save(out / f"{n}.png")  # twice the size: crisp up close
            x0, y0, x1, y1 = x0 - 4, y0 - 4, x1 + 4, y1 + 4
            seen[n] = [x0 / S.Z, y0 / S.Z, x1 / S.Z, y1 / S.Z]
    take()
    take(wear=S.ALL, hair=True)
    take(wear=S.ALL, only={"hood_back", "hood"})
    take(hair=True, only={"hair"})
    take(wear=list(S.TWO), only=set(S.ICONS), rest=True)
    take(wear=["arms", "feet"], only={"arm_r_up", "arm_l_up", "leg_r_bare", "leg_l_bare"})
    held = {"aura_staff": "staff_bare", "fist_r": "fist_bare", "astrolabe_large": "astrolabe_bare", "hand_l_dressed": "hand_bare"}
    take(wear=["main hand", "off-hand"], only=set(held) | {"axe_bare", "fist_over", "arm_r_stump", "arm_l_stump", "arm_r_fore", "arm_r_stumpfore"}, rename=held, rest=True)
    for eyes in ("neutral", "blink", "cast", "half", "wide", "smile"):
        take(eyes=eyes, rename={"skin": "skin_eyes"}, only={"skin", f"eye-{eyes}_0", f"eye-{eyes}_1"})
    for brows in ("brow-neutral", "brow-angry", "brow-raised", "brow-sad"):
        take(brows=brows, rename={"skin": "skin_brows"}, only={"skin", f"{brows}_0", f"{brows}_1"})
    for mouth in ("smile", "open"):
        take(mouth=mouth, rename={"skin": "skin_mouth"}, only={"skin", f"mouth-{mouth}_0"})
    for s in ("violet", "cast"):
        take(sigil=s, only={f"sigil-{s}_0"})
    for s in "rl":  # a dark stocking between skirt and boot, for when she runs
        a = np.asarray(Image.open(out / f"leg_{s}_bare.png")).astype(float)
        a[..., :3] = a[..., :3].mean(-1, keepdims=True) * np.array([.21, .19, .24])
        Image.fromarray(a.astype(np.uint8), "RGBA").save(out / f"stocking_{s}.png")
        seen[f"stocking_{s}"] = seen[f"leg_{s}_bare"]
    return body, {"layers": seen, "joints": {n: S.joint(body, n) for n in P.JOINTS[body]}}


if __name__ == "__main__":
    with ProcessPoolExecutor(2) as pool:
        (OUT).mkdir(parents=True, exist_ok=True)
        got = dict(pool.map(save, P.AT))
    (OUT / "layers.json").write_text(json.dumps(got, indent=1))
    print({b: len(v["layers"]) for b, v in got.items()}, sorted(got["female"]["layers"]))
