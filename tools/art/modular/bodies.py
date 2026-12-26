"""The body design: what makes the woman a woman and the man a man at a glance, on the same skeleton.

A width profile along each part, times his painted width: (place from the joint, factor), ... Lengths and joints stay; only the
shoulders move a little out or in. The man's arms and legs are formed from the large painted ones, so they are as sharp as hers.
"""
import copy
import math

import numpy as np
from PIL import Image

import parts as P

PAINTED = copy.deepcopy(P.JOINTS)
SHOULDER = {"female": -2.0, "male": 5.5}  # assembly px, outwards
HERS = ("thigh", "shin", "foot", "forearm", "hand")  # the man's, formed from the large painting
FORM = {
    "female": {"upper_arm": ((0, .94), (.5, .90), (1, .92)), "forearm": ((0, .93), (.3, .95), (1, .88)), "hand": ((0, .92), (1, .94)),
               "thigh": ((0, 1.10), (.45, 1.07), (1, .98)), "shin": ((0, .97), (.35, 1.02), (1, .88)), "foot": ((0, .92), (1, .92))},
    "male": {"upper_arm": ((0, 1.12), (.45, 1.16), (1, 1.06)), "forearm": ((0, 1.40), (.3, 1.46), (1, 1.26)), "hand": ((0, 1.26), (1, 1.24)),
             "thigh": ((0, 1.02), (.5, 1.10), (1, 1.12)), "shin": ((0, 1.12), (.35, 1.26), (1, 1.14)), "foot": ((0, 1.14), (1, 1.12))}}
CORE = {  # width at heights of the assembly picture
    "female": {"trunk": ((348, .95), (385, .99), (418, .92), (447, 1.03)), "seat": ((440, 1.03), (462, 1.12), (490, 1.09)), "neck": ((326, .86), (350, .90)), "head": ((200, 1), (300, 1), (322, .94), (340, .88))},
    "male": {"trunk": ((342, 1.13), (375, 1.12), (418, 1.05), (447, 1.0)), "seat": ((440, 1.0), (465, 1.0), (492, 1.02)), "neck": ((322, 1.26), (350, 1.34)), "head": ((192, 1), (290, 1.01), (318, 1.07), (338, 1.10))}}
MIDDLE = {"female": {"trunk": 417, "seat": 414, "neck": 411, "head": 424}, "male": {"trunk": 613, "seat": 612, "neck": 608, "head": 618}}


FINER = 3  # the source is enlarged first, so that reshaping takes no sharpness away


def sampled(im, x, y):
    b = P.bled(np.asarray(im).astype(float))
    big = np.dstack([np.asarray(Image.fromarray(b[..., i].astype(np.float32)).resize((im.width * FINER, im.height * FINER), Image.Resampling.LANCZOS)) for i in range(4)]).astype(float)
    x, y = (x + .5) * FINER - .5, (y + .5) * FINER - .5
    a = P.at(big, x, y)
    a[..., 3] *= (x >= 0) & (y >= 0) & (x < big.shape[1] - 1) & (y < big.shape[0] - 1)
    return P.rgba_image(a)


def design(kind):
    """`painted`: his bodies as they are. `distinct`: woman and man apart. Sets the joints; form() makes the parts."""
    for b, joints in PAINTED.items():
        P.JOINTS[b].update(copy.deepcopy(joints))
        if kind == "distinct":
            for s, side in (("r", -1), ("l", 1)):
                for n in ("shoulder", "elbow", "wrist", "tip"):
                    x, y = joints[f"{n}_{s}"]
                    P.JOINTS[b][f"{n}_{s}"] = (x + side * SHOULDER[b], y)


def reshape(w):
    """Both figures reshaped in one smooth piece each, then cut: every outline runs on through the joints."""
    out = {}
    for b in FORM:
        yy, xx = P.grid(b)
        maps, near = [], []
        for limb, (p, q) in P.LINES.items():
            src = "female" if b == "male" and limb in HERS else b
            for s in "rl":
                a, e = (np.array(PAINTED[src][f"{n}_{s}"], float) for n in (p, q))
                A, E = (np.array(P.JOINTS[b][f"{n}_{s}"], float) for n in (p, q))
                U, u = E - A, e - a
                L, l = math.hypot(*U), math.hypot(*u)
                t = ((xx - A[0]) * U[0] + (yy - A[1]) * U[1]) / L ** 2
                across = (-(xx - A[0]) * U[1] + (yy - A[1]) * U[0]) / L
                k = np.interp(t, *zip(*FORM[b][limb]))
                along = np.where(t < 0, t * L / l, np.where(t > 1, 1 + (t - 1) * L / l, t))
                n = np.array([-u[1], u[0]]) / l
                maps.append((src, a[0] + along * u[0] + across / k * n[0], a[1] + along * u[1] + across / k * n[1]))
                c = t.clip(0, 1)
                near.append(np.hypot(xx - A[0] - c * U[0], yy - A[1] - c * U[1]))
        near = np.array(near)
        w8 = 1 / np.maximum(near - near.min(0) + 1.2, .01) ** 4  # the nearest limb leads, its neighbour takes over softly at the joint
        layer = np.zeros((*xx.shape, 4))
        for src in {m[0] for m in maps}:
            i = [n for n, m in enumerate(maps) if m[0] == src]
            total = w8[i].sum(0)
            mx, my = ((w8[i] * np.array([maps[n][c] for n in i])).sum(0) / total for c in (1, 2))
            got = np.asarray(sampled(P.rgba_image(w[src]), (mx - P.AT[src][0]) * P.K, (my - P.AT[src][1]) * P.K)).astype(float)
            cloth = np.any([P.inside(src, c, mx, my) for c in P.CORE[src]], axis=0)
            got[P.spread(cloth, 2), 3] = 0  # her shirt is not his arm
            share = (total / w8.sum(0))[..., None]
            layer += np.dstack([got[..., :3] * got[..., 3:] / 255, got[..., 3]]) * share
        layer[..., :3] = layer[..., :3] * 255 / np.maximum(layer[..., 3:], 1)
        core, figure = {}, P.rgba_image(layer)
        for name in ("neck", "seat", "trunk", "head"):
            mid = MIDDLE[b][name]
            mx = mid + (xx - mid) / np.interp(yy, *zip(*CORE[b][name]))
            core[name] = P.inside(b, name, mx, yy)
            got = np.asarray(sampled(P.rgba_image(w[b]), (mx - P.AT[b][0]) * P.K, (yy - P.AT[b][1]) * P.K)).copy()
            got[~P.spread(core[name], 1), 3] = 0
            figure.alpha_composite(Image.fromarray(got))
        a = np.asarray(figure).astype(float)
        body = np.any(list(core.values()), axis=0)
        seam = (a[..., 3] < 250) & P.spread(body, 3) & P.spread((layer[..., 3] > 200) & ~body, 3) & ~body
        fill = P.bled(np.dstack([layer[..., :3], np.where(body, 0, layer[..., 3])]))
        a[seam] = np.dstack([fill[..., :3], np.full(seam.shape, 255.)])[seam]  # skin right up to the cloth
        a[~P.biggest(a[..., 3] > 60), 3] = 0
        out |= P.partition(a, b, core)
    return out | {("female", "hair"): w["hair"]}
