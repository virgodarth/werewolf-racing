"""Masks on a grid of points, for fit3d.py and pose3d.py. numpy only, so that it runs inside Blender."""
import math

import numpy as np


def smaller(m, r):
    """A mask without its outer r points."""
    out = m.copy()
    n = math.ceil(r)
    for dy in range(-n, n + 1):
        for dx in range(-n, n + 1):
            if 0 < dx * dx + dy * dy <= r * r:
                out &= np.roll(np.roll(m, dy, 0), dx, 1)
    return out


def agree(a, b):
    return (a & b).sum() / (a | b).sum()


def edge(m):
    q = m.copy()
    q[1:-1, 1:-1] &= ~(m[:-2, 1:-1] & m[2:, 1:-1] & m[1:-1, :-2] & m[1:-1, 2:])
    y, x = np.nonzero(q)
    return np.stack([x, y], 1).astype(np.float32)


def nearest(a, b):
    out = []
    for q in np.array_split(a, max(1, len(a) // 800)):
        out.append(((q ** 2).sum(1)[:, None] + (b ** 2).sum(1)[None] - 2 * q @ b.T).argmin(1))
    return b[np.concatenate(out)]


def blur(a, r):
    for axis in (0, 1):
        for _ in range(2):
            s = np.cumsum(np.pad(a, [(r + 1, r) if i == axis else (0, 0) for i in (0, 1)]), axis)
            n = a.shape[axis]
            a = (np.take(s, np.arange(n) + 2 * r + 1, axis) - np.take(s, np.arange(n), axis)) / (2 * r + 1)
    return a


def flow(have, want, e, near, wide, K):
    """How every point e has to move in the picture so that the outline of `have` lies on that of `want`."""
    a, b = edge(have), edge(want)
    d = nearest(a, b) - a
    inside = smaller(want, 2 * K)[a[:, 1].astype(int), a[:, 0].astype(int)]  # an edge in the middle of his drawing is the rim of a gap: close it
    if inside.any():
        empty = (want & ~have).astype(float)
        yy, xx = np.mgrid[:want.shape[0], :want.shape[1]]
        n_ = blur(empty, 5) + 1e-9
        i = a[inside].astype(int)
        d[inside] = np.stack([(blur(empty * q, 5) / n_)[i[:, 1], i[:, 0]] for q in (xx, yy)], 1) - a[inside]
    back = nearest(b, a)  # his narrow places pull too
    at = np.concatenate([a, back])
    d = np.concatenate([d, b - back])
    keep = np.linalg.norm(d, axis=1) < 14 * K
    at, d = at[keep].astype(int), d[keep]
    n = np.zeros(have.shape)
    np.add.at(n, (at[:, 1], at[:, 0]), 1)
    gx, gy = np.zeros(have.shape), np.zeros(have.shape)
    np.add.at(gx, (at[:, 1], at[:, 0]), d[:, 0]), np.add.at(gy, (at[:, 1], at[:, 0]), d[:, 1])
    total = blur(n, near) + .02 * blur(n, wide) + 1e-7
    fx, fy = ((blur(g, near) + .02 * blur(g, wide)) / total for g in (gx, gy))
    i = np.clip(e.round().astype(int), 0, [want.shape[1] - 1, want.shape[0] - 1])
    return np.stack([fx[i[:, 1], i[:, 0]], fy[i[:, 1], i[:, 0]]], 1), agree(have, want)
