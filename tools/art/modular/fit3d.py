"""Fits the two base bodies to Virgo's drawing of each of the 8 directions.
Usage: Blender -b BODIES.blend -P fit3d.py -- OUTLINES.npz FIT.npz WHO DIRECTION...   (an existing FIT.npz keeps its stance and correction; only the colours are laid again)
First the stance he drew in that direction (turn of the body, arms, legs), then a small correction of the skin, as a shape key
"view DIRECTION". The standard skeleton and the rest shape stay as they are. Without equipment, standing."""
import math
import os
import sys

import bpy
import numpy as np
from mathutils import Quaternion, Vector as V

OUTLINES, FIT, WHO, *WANT = sys.argv[sys.argv.index("--") + 1:]
U, LINE, K, W, H = 1.955 / 381.5, 1.8, 2, 220, 392  # K: points of the grid for one pixel of the sheet
YAW = {"front": 0, "front-right": 45, "right": 90, "back-right": 135, "back": 180, "back-left": 225, "left": 270, "front-left": 315}
scene = bpy.data.scenes["Base bodies"]
rig = scene.objects[f"{WHO}_base"]
rig.animation_data_clear()
scene.frame_set(1)
target_all = np.load(OUTLINES)


def smaller(m, r):
    """A mask without its outer r points."""
    out = m.copy()
    n = math.ceil(r)
    for dy in range(-n, n + 1):
        for dx in range(-n, n + 1):
            if 0 < dx * dx + dy * dy <= r * r:
                out &= np.roll(np.roll(m, dy, 0), dx, 1)
    return out


def goal(name):
    m = target_all[f"{WHO}|{name}"]
    f = m.shape[0] // (H * K)
    m = m[:H * K * f, :W * K * f].reshape(H * K, f, W * K, f).mean((1, 3)) > .5
    return smaller(m, LINE * K)  # the skin inside his line


# --- the skin as numbers: points, their bones, and enough samples on every face
for p in rig.pose.bones:
    p.matrix_basis.identity()
own = [o for o in rig.children if o.type == "MESH" and " of the " not in o.name]
names = [b.name for b in rig.data.bones]
index = {n: i for i, n in enumerate(names)}
rest, bone, much, sample, share, start, sample_faces = [], [], [], [], [], {}, []
count = 0
for o in own:
    n = len(o.data.vertices)
    p = np.zeros(n * 3, np.float32)
    o.data.vertices.foreach_get("co", p)
    p = p.reshape(-1, 3)
    b, w = np.zeros((n, 5), int), np.zeros((n, 5))
    group = {g.index: index.get(g.name, -1) for g in o.vertex_groups}
    for i, v in enumerate(o.data.vertices):
        q = sorted(((g.weight, group[g.group]) for g in v.groups if group[g.group] >= 0), reverse=True)[:5]
        for k, (x, j) in enumerate(q):
            b[i, k], w[i, k] = j, x
    w /= w.sum(1)[:, None]
    start[o.name] = (count, count + n)
    quad = np.array([(list(f.vertices) + [f.vertices[2]])[:4] for f in o.data.polygons])
    sample_faces.append(quad + count)
    size = np.maximum(np.linalg.norm(p[quad[:, 0]] - p[quad[:, 2]], axis=1), np.linalg.norm(p[quad[:, 1]] - p[quad[:, 3]], axis=1)) / U * K
    for m in range(1, 12):
        pick = quad[np.clip(np.ceil(size / 1.1), 1, 11).astype(int) == m]
        if len(pick):
            t = (np.arange(m) + .5) / m
            a, c = (g.ravel() for g in np.meshgrid(t, t))
            sample.append(np.repeat(pick, len(a), 0) + count)
            share.append(np.tile(np.stack([(1 - a) * (1 - c), a * (1 - c), a * c, (1 - a) * c], 1), (len(pick), 1)))
    rest.append(p), bone.append(b), much.append(w)
    count += n
rest, bone, much, sample, share = (np.concatenate(q) for q in (rest, bone, much, sample, share))
link = np.unique(np.sort(np.concatenate([sample[:, [i, (i + 1) % 4]] for i in range(4)]), 1), axis=0)
link = link[link[:, 0] != link[:, 1]]
ties = np.maximum(np.bincount(link.ravel(), minlength=len(rest)), 1)[:, None]


def together(a, times):
    """Neighbouring points move alike, so the skin cannot tear."""
    for _ in range(times):
        near = np.stack([np.bincount(link[:, 0], a[link[:, 1], i], len(a)) + np.bincount(link[:, 1], a[link[:, 0], i], len(a)) for i in range(a.shape[1])], 1)
        a = a * .4 + near / ties * .6
    return a


sample_faces = np.concatenate(sample_faces)
head = np.array([b.head_local for b in rig.data.bones])
parent = [index[b.parent.name] if b.parent else -1 for b in rig.data.bones]

SIDE, AHEAD, UP = (1, 0, 0), (0, -1, 0), (0, 0, 1)
KNOBS = [("yaw", None, None, 30), ("spine_01", SIDE, None, 6), ("head", SIDE, None, 8), ("head", UP, None, 14)]
for s in "rl":
    KNOBS += [(f"{b}_{s}", a, None, r) for b, a, r in (("upperarm", AHEAD, 16), ("upperarm", SIDE, 22), ("lowerarm", AHEAD, 18), ("lowerarm", SIDE, 24), ("hand", AHEAD, 22), ("hand", SIDE, 22), ("thigh", SIDE, 16), ("thigh", AHEAD, 10), ("calf", SIDE, 16), ("foot", UP, 30), ("foot", SIDE, 10))]


def frames(x):
    """Turn and shift of every bone for the knob values x (degrees)."""
    q = {}
    for (b, axis, _, _), v in zip(KNOBS, x):
        if axis and v:
            q[b] = Quaternion(axis, math.radians(v)) @ q.get(b, Quaternion())
    R, T = np.zeros((len(names), 3, 3)), np.zeros((len(names), 3))
    for i, n in enumerate(names):
        r = np.array(q[n].to_matrix()) if n in q else np.eye(3)
        t = head[i] - r @ head[i]
        if parent[i] >= 0:
            t = R[parent[i]] @ t + T[parent[i]]
            r = R[parent[i]] @ r
        R[i], T[i] = r, t
    return R, T, q


def posed(p, R, T):
    out = np.zeros_like(p)
    for k in range(bone.shape[1]):
        out += much[:, k:k + 1] * (np.einsum("nij,nj->ni", R[bone[:, k]], p) + T[bone[:, k]])
    return out


def flat(p, yaw):
    """Pixels of the grid: to the right and down, the lowest point on the ground."""
    c, s = math.cos(math.radians(yaw)), math.sin(math.radians(yaw))
    x = p[:, 0] * c - p[:, 1] * s
    z = p[:, 2]
    return np.stack([(x / U + W / 2) * K, (4 + 381.5 - z / U) * K], 1)


def mask(e, thin=1):
    m = np.zeros((H * K, W * K), bool)
    q = (e[sample[::thin]] * share[::thin, :, None]).sum(1).astype(int)
    q = q[(q[:, 0] >= 0) & (q[:, 0] < W * K) & (q[:, 1] >= 0) & (q[:, 1] < H * K)]
    m[q[:, 1], q[:, 0]] = True
    m[1:-1, 1:-1] |= (m[:-2, 1:-1] & m[2:, 1:-1]) | (m[1:-1, :-2] & m[1:-1, 2:])  # single empty points
    return m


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


def push(e, want, go):
    """How every point has to move in the picture so that the outline lies on his."""
    have = mask(e)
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
    near, wide = (5, 16) if go < 20 else (3, 12)
    total = blur(n, near) + .02 * blur(n, wide) + 1e-7
    fx, fy = ((blur(g, near) + .02 * blur(g, wide)) / total for g in (gx, gy))
    i = np.clip(e.round().astype(int), 0, [W * K - 1, H * K - 1])
    return np.stack([fx[i[:, 1], i[:, 0]], fy[i[:, 1], i[:, 0]]], 1), agree(have, want)


store = {}
old = dict(np.load(FIT)) if os.path.exists(FIT) else {}
for name in WANT:
    want = goal(name)
    x = np.array([YAW[name]] + [0.0] * (len(KNOBS) - 1))
    lift = [0.0, 0.0]

    def score(x, thin=7, keep=False):
        R, T, _ = frames(x)
        e = flat(posed(rest, R, T), x[0])
        m = mask(e, thin)
        if thin > 1:
            m = blur(m.astype(float), 1) > .12
        ys, xs = np.nonzero(m)
        wy, wx = np.nonzero(want)
        dy, dx = wy.max() - ys.max(), round((np.median(wx) - np.median(xs)))
        best = max(((agree(np.roll(np.roll(m, dy, 0), dx + q, 1), want), dx + q) for q in (-3, 0, 3)), key=lambda q: q[0])
        cost = sum((v / k[3]) ** 2 for k, v in zip(KNOBS[1:], x[1:])) * .0006  # small turns only where they help
        return (best[0] - cost, best[1], dy) if keep else best[0] - cost
    now = first = score(x)
    kept = f"{WHO}|{name}|knobs" in old
    if kept:
        x = old[f"{WHO}|{name}|knobs"]
    for step in () if kept else (1.0, .5, .25, .12):
        for _ in range(2):
            for i, (_, _, _, reach) in enumerate(KNOBS):
                for sign in (1, -1):
                    y = x.copy()
                    y[i] += sign * step * reach * .6
                    limit = 25 if i == 0 else reach * 1.6
                    if abs(y[i] - (YAW[name] if i == 0 else 0)) > limit:
                        continue
                    v = score(y)
                    if v > now:
                        x, now = y, v
                        break
    _, dx, dy = score(x, 7, True)
    # the skin: moves in the plane of the picture only
    R, T, turned = frames(x)
    c, s = math.cos(math.radians(x[0])), math.sin(math.radians(x[0]))
    move = np.zeros_like(rest)
    if kept:
        move, (dx, dy) = np.concatenate([old[f"{WHO}|{name}|{n}"] for n in start]).astype(float), old[f"{WHO}|{name}|shift"] * K
    best = (0, None)
    for go in range(1 if kept else 44):
        p = posed(rest + move, R, T)
        e = flat(p, x[0]) + [dx, dy]
        d, fits = push(e, want, go)
        if fits > best[0]:
            best = (fits, move.copy())
        d = d * .55 / K * U
        world = np.stack([d[:, 0] * c, -d[:, 0] * s, -d[:, 1]], 1)
        local = np.zeros_like(world)
        for k in range(bone.shape[1]):  # back into the rest
            local += much[:, k:k + 1] * np.einsum("nji,nj->ni", R[bone[:, k]], world)
        move = together(move + local, 5 if go < 20 else 3)
    fits, move = best
    if not kept:  # an even line: small waves of the fitting go
        for _ in range(3):
            calm = together(move, 4)
            _, now_ = push(flat(posed(rest + calm, R, T), x[0]) + [dx, dy], want, 40)
            if now_ < fits - .0012:
                break
            move = calm
        fits = push(flat(posed(rest + move, R, T), x[0]) + [dx, dy], want, 40)[1]
    # his drawing on the skin: where every point lies in it, and whether it can be seen
    p = posed(rest + move, R, T)
    e = flat(p, x[0]) + [dx, dy]
    deep = p[:, 0] * s + p[:, 1] * c  # small is near
    quads = sample_faces
    n = np.cross(p[quads[:, 2]] - p[quads[:, 0]], p[quads[:, 3]] - p[quads[:, 1]])
    normal = np.zeros_like(p)
    for k in range(4):
        np.add.at(normal, quads[:, k], n)
    normal /= np.maximum(np.linalg.norm(normal, axis=1), 1e-12)[:, None]
    facing = -(normal[:, 0] * s + normal[:, 1] * c)
    seen = np.clip((facing + .10) / .12, 0, 1)  # all that looks this way takes his drawing, up to its edge; made for this direction only
    seen = np.clip(together(seen[:, None], 3)[:, 0], 0, 1)
    side_way = np.stack([normal[:, 0] * c - normal[:, 1] * s, -normal[:, 2]], 1)  # the line round a part is only wanted where the paper begins
    side_way /= np.maximum(np.linalg.norm(side_way, axis=1), 1e-9)[:, None]
    big = target_all[f"{WHO}|{name}"]
    inner = np.ones(len(e))
    for far in (2.6, 3.6):
        i = np.clip(((e + side_way * far * K) * big.shape[0] / (H * K)).astype(int), 0, [big.shape[1] - 1, big.shape[0] - 1])
        inner *= big[i[:, 1], i[:, 0]]
    look = np.stack([e[:, 0] / (W * K), 1 - e[:, 1] / (H * K), seen, inner], 1)
    size = np.linalg.norm(move, axis=1) / U
    print(f"FIT {WHO} {name:12s} as built {first * 100:5.1f}%  his stance {now * 100:5.1f}%  corrected {fits * 100:5.1f}%  body turned {x[0]:.0f}, skin moved {np.median(size):.1f} px in the middle, {np.percentile(size, 99):.1f} px at most", flush=True)
    store[f"{WHO}|{name}|knobs"], store[f"{WHO}|{name}|shift"] = x, np.array([dx / K, dy / K])
    for n, (a, b) in start.items():
        store[f"{WHO}|{name}|{n}"], store[f"{WHO}|{name}|{n}|look"] = (q[a:b].astype(np.float32) for q in (move, look))
np.savez_compressed(FIT, **store)
