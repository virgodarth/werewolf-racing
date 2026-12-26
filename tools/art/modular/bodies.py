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
SHOULDER = {"female": -2.0, "male": 5.0}  # assembly px, outwards
HERS = ("thigh", "shin", "foot", "forearm", "hand")  # the man's, formed from the large painting
FORM = {
    "female": {"upper_arm": ((0, .94), (.5, .90), (1, .92)), "forearm": ((0, .93), (.3, .95), (1, .88)), "hand": ((0, .92), (1, .94)),
               "thigh": ((0, 1.10), (.45, 1.07), (1, .98)), "shin": ((0, .97), (.35, 1.02), (1, .88)), "foot": ((0, .92), (1, .92))},
    "male": {"upper_arm": ((0, 1.16), (.45, 1.18), (1, 1.04)), "forearm": ((0, 1.40), (.3, 1.46), (1, 1.26)), "hand": ((0, 1.26), (1, 1.24)),
             "thigh": ((0, 1.02), (.5, 1.10), (1, 1.12)), "shin": ((0, 1.12), (.35, 1.26), (1, 1.14)), "foot": ((0, 1.14), (1, 1.12))}}
CORE = {  # width at heights of the assembly picture
    "female": {"trunk": ((348, .95), (385, .99), (418, .90), (447, 1.04)), "seat": ((440, 1.03), (462, 1.09), (490, 1.07)), "neck": ((326, .86), (350, .90)), "head": ((200, 1), (300, 1), (322, .94), (340, .88))},
    "male": {"trunk": ((342, 1.13), (375, 1.12), (418, 1.05), (447, 1.0)), "seat": ((440, 1.0), (465, 1.0), (492, 1.02)), "neck": ((322, 1.26), (350, 1.34)), "head": ((192, 1), (290, 1.01), (318, 1.07), (338, 1.10))}}
MIDDLE = {"female": {"trunk": 417, "seat": 414, "neck": 411, "head": 424}, "male": {"trunk": 613, "seat": 612, "neck": 608, "head": 618}}


def sampled(im, x, y):
    a = np.asarray(im.convert("RGBa")).astype(float)
    inside = (x >= 0) & (y >= 0) & (x < a.shape[1] - 1) & (y < a.shape[0] - 1)
    x, y = x.clip(0, a.shape[1] - 1.01), y.clip(0, a.shape[0] - 1.01)
    i, j = x.astype(int), y.astype(int)
    fx, fy = (x - i)[..., None], (y - j)[..., None]
    a = ((a[j, i] * (1 - fx) + a[j, i + 1] * fx) * (1 - fy) + (a[j + 1, i] * (1 - fx) + a[j + 1, i + 1] * fx) * fy) * inside[..., None]
    a[..., :3] = np.minimum(a[..., :3], a[..., 3:])
    return Image.fromarray(a.round().astype(np.uint8), "RGBa").convert("RGBA")


def design(kind):
    """`painted`: his bodies as they are. `distinct`: woman and man apart. Sets the joints; form() makes the parts."""
    for b, joints in PAINTED.items():
        P.JOINTS[b].update(copy.deepcopy(joints))
        if kind == "distinct":
            for s, side in (("r", -1), ("l", 1)):
                for n in ("shoulder", "elbow", "wrist", "tip"):
                    x, y = joints[f"{n}_{s}"]
                    P.JOINTS[b][f"{n}_{s}"] = (x + side * SHOULDER[b], y)


def form(parts):
    out = dict(parts)
    size = parts["female", "whole"].size
    yy, xx = np.mgrid[:size[1], :size[0]].astype(float)
    for b, forms in FORM.items():
        for limb, profile in forms.items():
            p, q = P.LINES[limb]
            for s in "rl":
                src = "female" if b == "male" and limb in HERS else b
                a, e = ((np.array(PAINTED[src][f"{n}_{s}"], float) - P.AT[src]) * P.K for n in (p, q))
                A, E = ((np.array(P.JOINTS[b][f"{n}_{s}"], float) - P.AT[b]) * P.K for n in (p, q))
                U, u = E - A, e - a
                t = ((xx - A[0]) * U[0] + (yy - A[1]) * U[1]) / (U @ U)
                across = (-(xx - A[0]) * U[1] + (yy - A[1]) * U[0]) / math.hypot(*U)
                k = np.interp(t, *zip(*profile))
                along = np.where(t < 0, t * math.hypot(*U) / math.hypot(*u), np.where(t > 1, 1 + (t - 1) * math.hypot(*U) / math.hypot(*u), t))
                n = np.array([-u[1], u[0]]) / math.hypot(*u)
                out[b, f"{limb}_{s}"] = sampled(parts[src, f"{limb}_{s}"], a[0] + along * u[0] + across / k * n[0], a[1] + along * u[1] + across / k * n[1])
        for name, profile in CORE[b].items():
            k = np.interp(yy / P.K + P.AT[b][1], *zip(*profile))
            mid = (MIDDLE[b][name] - P.AT[b][0]) * P.K
            out[b, name] = sampled(parts[b, name], mid + (xx - mid) / k, yy)
        cover = np.asarray(out[b, "seat"])[..., 3] > 200
        for s in "rl":  # the hidden top of a thigh stays inside the shorts
            a = np.asarray(out[b, f"thigh_{s}"]).copy()
            a[(yy / P.K + P.AT[b][1] < 478) & ~cover, 3] = 0
            out[b, f"thigh_{s}"] = Image.fromarray(a)
    return out
