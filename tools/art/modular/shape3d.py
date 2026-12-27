"""Sculpted parts for model3d.py: hand, foot and head with neck and ears, each one smooth skin. Units: pixels of Virgo's sheet.
A part is a field (negative inside); `skin` lays points on its surface. Hands and feet are the same shape for woman and man, only
placed and sized differently, so they can be exchanged."""
import numpy as np


def smooth(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def rod(p, a, b, ra, rb):
    """Distance to a rounded stick from a to b, ra thick at a and rb at b; and how far along it a point is."""
    a, b = np.asarray(a, float), np.asarray(b, float)
    t = np.clip((p - a) @ (b - a) / ((b - a) @ (b - a)), 0, 1)
    return np.linalg.norm(p - a - t[..., None] * (b - a), axis=-1) - (ra + (rb - ra) * t), t


def egg(p, c, r):
    q = (p - np.asarray(c, float)) / np.asarray(r, float)
    n = np.linalg.norm(q, axis=-1)
    return (n - 1) * np.min(r)


def join(a, b, k):
    """Both shapes, with a soft fillet of width k between them."""
    h = np.clip(.5 + .5 * (b - a) / k, 0, 1)
    return b + (a - b) * h - k * h * (1 - h)


def skin(field, low, high, step):
    """Points and four-cornered faces on the surface of a field (surface nets)."""
    axes = [np.arange(l, h + step, step) for l, h in zip(low, high)]
    grid = np.stack(np.meshgrid(*axes, indexing="ij"), -1)
    f = np.concatenate([field(g) for g in np.array_split(grid, 8)])
    n = np.array(f.shape) - 1
    corner = [(i, j, k) for i in (0, 1) for j in (0, 1) for k in (0, 1)]
    at = lambda c: f[c[0]:c[0] + n[0], c[1]:c[1] + n[1], c[2]:c[2] + n[2]]
    total, count = np.zeros((*n, 3)), np.zeros(n)
    for a in corner:
        for axis in range(3):
            if a[axis] == 0:
                b = tuple(1 if q == axis else a[q] for q in range(3))
                fa, fb = at(a), at(b)
                cross = (fa < 0) != (fb < 0)
                t = np.where(cross, fa / np.where(cross, fa - fb, 1), 0)
                for q in range(3):
                    total[..., q] += cross * (a[q] + (t if q == axis else 0))
                count += cross
    on = count > 0
    number = -np.ones(n, int)
    number[on] = np.arange(on.sum())
    where = np.stack(np.nonzero(on), -1)
    points = np.array(low) + (where + total[on] / count[on][:, None]) * step
    faces = []
    for axis in range(3):
        u, v = (axis + 1) % 3, (axis + 2) % 3
        s = [slice(1, n[q]) for q in range(3)]
        s[axis] = slice(0, n[axis])
        a = f[tuple(s)]
        t = list(s)
        t[axis] = slice(1, n[axis] + 1)
        b = f[tuple(t)]
        cross = (a < 0) != (b < 0)
        i = np.stack(np.nonzero(cross), -1)
        i[:, u] += 1
        i[:, v] += 1
        ring = []
        for du, dv in ((0, 0), (-1, 0), (-1, -1), (0, -1)):
            q = i.copy()
            q[:, u] += du
            q[:, v] += dv
            ring.append(number[q[:, 0], q[:, 1], q[:, 2]])
        quad = np.stack(ring, -1)
        turn = (a < 0)[cross]
        quad[~turn] = quad[~turn][:, ::-1]
        faces.append(quad)
    faces = np.concatenate(faces)
    assert (faces >= 0).all()
    for _ in range(2):  # a little smoother
        mean, c = np.zeros_like(points), np.zeros(len(points))
        for k in range(4):
            np.add.at(mean, faces[:, k], points[faces[:, (k + 1) % 4]])
            np.add.at(mean, faces[:, (k + 1) % 4], points[faces[:, k]])
            np.add.at(c, faces[:, k], 1)
            np.add.at(c, faces[:, (k + 1) % 4], 1)
        points = points * .5 + mean / c[:, None] * .5
    return points, faces


# --- the hand: x from the wrist to the fingers, y to the side of the thumb, z out of the palm
FINGERS = {"index": (7.6, 18.6, 14.6, 2.55, (6, 10, 8)), "middle": (2.5, 19.6, 16.4, 2.6, (9, 14, 10)), "ring": (-2.6, 19.0, 15.2, 2.5, (13, 18, 12)), "pinky": (-7.4, 17.4, 12.2, 2.25, (18, 22, 14))}
THUMB = [(4.6, 5.0, 1.6), (10.6, 10.6, 3.6), (16.2, 13.4, 4.6), (21.2, 14.2, 5.0)]


def chains():
    """The joints of every finger, relaxed as he draws them: each a little more bent than the one before."""
    got = {"thumb": np.array(THUMB, float)}
    for name, (y, x, long, _, bends) in FINGERS.items():
        p, a, line = np.array([x, y, 0.0]), 0.0, []
        line.append(p)
        for part, bend in zip((.44, .31, .25), bends):
            a += np.radians(bend)
            p = p + long * part * np.array([np.cos(a), (y * .008), np.sin(a)])
            line.append(p)
        got[name] = np.array(line)
    return got


def hand(step=.72):
    line = chains()

    def palm(p):
        f = egg(p, (-1, 0, 0), (7.5, 6.1, 5.6))
        for name, (y, x, *_) in FINGERS.items():
            d, _ = rod(p, (1.5, y * .45, 0), (x - .6, y, -.1), 4.7, 3.5)
            f = join(f, d, 2.6)
        ball, _ = rod(p, (4, 3.6, 1.6), (10.5, 8.0, 3.0), 4.6, 4.0)
        heel, _ = rod(p, (4, -4, 1.4), (12, -6.2, 1.2), 3.8, 3.4)
        return join(join(f, ball, 2.6), heel, 2.2)

    def finger(p, name):
        thick = (4.0, 3.5, 3.05, 2.5) if name == "thumb" else tuple(FINGERS[name][3] * k for k in (1.08, 1.0, .94, .80))
        q = line[name]
        d = np.stack([rod(p, q[i], q[i + 1], thick[i], thick[i + 1])[0] for i in range(3)])
        return d.min(0)

    def field(p):
        f = np.minimum.reduce([finger(p, n) for n in FINGERS])
        return join(join(palm(p), f, 2.0), finger(p, "thumb"), 2.0) + .5
    p, f = skin(field, (-9.5, -14, -9), (40, 20, 18), step)
    # which finger, and how far along it
    d = {n: finger(p, n) for n in line}
    names = list(FINGERS)
    rank = np.stack([d[n] for n in names])
    nearest = rank.argmin(0)
    two = np.sort(rank, 0)
    crease = np.where(p[:, 0] > 19, 1 - smooth(.10, .75, two[1] - two[0]), 0) * smooth(19, 22, p[:, 0])  # the line between two fingers
    W = {"hand": np.ones(len(p))}
    for n, q in line.items():
        way = [(q[i + 1] - q[i]) / np.linalg.norm(q[i + 1] - q[i]) for i in range(3)]
        root = (p - q[0]) @ way[0]
        if n == "thumb":
            mine = smooth(-1.4, 1.4, palm(p) - d[n]) * smooth(0, 5, root)
        else:
            mine = (nearest == names.index(n)) * smooth(-2.2, 2.2, root) * (d["thumb"] > rank.min(0))
        k1 = smooth(-1.8, 1.8, (p - q[1]) @ ((way[0] + way[1]) / np.linalg.norm(way[0] + way[1])))
        k2 = smooth(-1.6, 1.6, (p - q[2]) @ ((way[1] + way[2]) / np.linalg.norm(way[1] + way[2])))
        W["hand"] = W["hand"] - mine
        W[f"{n}_01"], W[f"{n}_02"], W[f"{n}_03"] = mine * (1 - k1), mine * k1 * (1 - k2), mine * k1 * k2
    W["hand"] = np.clip(W["hand"], 0, 1)
    total = sum(W.values())
    warm = smooth(.55, 1, W["index_03"] + W["middle_03"] + W["ring_03"] + W["pinky_03"] + W["thumb_03"]) * .5
    return {"p": p, "f": f, "W": {k: v / total for k, v in W.items()}, "ink": smooth(-5.5, -2.5, p[:, 0]), "line": crease, "warm": warm, "joints": line}


# --- the foot: x outwards, y forward, z down, from the ankle; measured on his side and front view
TOES = [(-6.6, 33.2, 3.9), (-1.1, 33.4, 2.95), (3.4, 31.8, 2.75), (7.4, 29.4, 2.6), (10.9, 26.2, 2.45)]
SOLE_ = 29.4  # the sole under the ankle joint


def foot(step=.85):
    def toe(p, i):
        x, y, r = TOES[i]
        return rod(p, (x * .92 + .6, 20, SOLE_ - r - 2.0), (x, y - r - .9, SOLE_ - r - 1.0), r * .95 + 1, r + 1.05)[0]

    def field(p):
        leg = rod(p * (1.13, 1, 1), (0, 0, -4), (0, .2, 9), 9.35, 9.2)[0]
        heel = egg(p, (.0, -2.6, 21.4), (8.4, 8.6, 8.8))
        mid = rod(p * (.80, 1, 1), (.0, 1.5, 14.5), (1.4, 18.5, 22.6), 7.9, 5.9)[0]
        ball = egg(p, (1.8, 19.5, 23.6), (12.4, 9, 6.4))
        ankle = np.minimum(egg(p, (6.6, -.5, 5.5), (2.4, 3.0, 3.2)), egg(p, (-6.8, 1, 4.0), (2.2, 3.0, 3.2)))
        under = rod(p * (.86, 1, 1), (0, -2, 23.2), (1.6, 20, 24.0), 6.8, 6.0)[0]
        f = join(join(join(join(join(leg, heel, 5), mid, 6), under, 3), ball, 4), ankle, 3)
        f = join(f, np.minimum.reduce([toe(p, i) for i in range(5)]), 1.6) + 1.5
        return np.maximum(f, p[..., 2] - SOLE_ + 1.4)  # it stands flat
    p, f = skin(field, (-15, -14, -15), (18, 36, 31), step)
    d = np.sort(np.stack([toe(p, i) for i in range(5)]), 0)
    crease = (1 - smooth(.15, .8, d[1] - d[0])) * smooth(26.0, 28.0, p[:, 1])
    return {"p": p, "f": f, "ink": smooth(-9, -5.5, p[:, 2]) * (1 - .45 * smooth(25, 30, p[:, 1])), "line": crease * .85, "warm": smooth(25, 31, p[:, 1]) * .5}


# --- the head with neck and ears; rows: down from the crown, half width, back, front
def head(rows, step=1.5):
    r, a, back, front = np.asarray(rows, float).T
    EAR, tilt = np.array([48.5, 44.6, 84.6]), np.radians(12)

    def field(p, apart=False):
        x, s, z = p[..., 0], p[..., 1], p[..., 2]
        half, b, f = (np.interp(z, r, q) for q in (a, back, front))
        chin = np.clip((z - 90) / 30, 0, 1)
        half = half * (1 - .26 * chin * np.clip((s - 66) / 34, 0, 1))
        nose = 7.6 * np.exp(-(x / np.where(z < 95, 4.4, 4.4 + .5 * (z - 95))) ** 2 - np.where(z < 95, np.abs(z - 95) / 7.5, np.abs(z - 95) / 8.5) ** 1.5) * (s > 80)
        q = (s - (b + f) / 2 - nose * (s > 80)) / ((f - b) / 2)
        n = (np.abs(x / half) ** 2.12 + np.abs(q) ** 2.12) ** (1 / 2.12)
        size = np.minimum(half, (f - b) / 2)
        skull = np.where((z > r[0]) & (z < r[-1]), (n - 1) * size, 9.0 + np.maximum(r[0] - z, z - r[-1]))
        t = z - 128
        neck = np.maximum((np.sqrt((x / np.minimum(12.0 + .34 * np.maximum(t, 0) ** 1.75, 27)) ** 2 + ((s - 52.2 + .16 * t) / 13.4) ** 2) - 1) * 12.5, np.maximum(98 - z, z - 143))
        if apart:
            return skull, neck
        f_ = join(skull, neck, 5.5)
        u, v, w = np.abs(x) - EAR[0], s - EAR[1], z - EAR[2]  # the ear leans back and stands off a little
        v, w = v * np.cos(tilt) + w * np.sin(tilt), w * np.cos(tilt) - v * np.sin(tilt)
        u = u + .42 * v
        ear = (np.sqrt((u / 6.2) ** 2 + (v / (8.2 - .10 * w)) ** 2 + (w / 13.6) ** 2) - 1) * 6
        bowl = (np.sqrt(((u - 5.6) / 4.4) ** 2 + ((v - .8) / 5.0) ** 2 + ((w + .5) / 8.6) ** 2) - 1) * 4.4
        ear = -join(-ear, bowl, 1.2)
        return join(f_, ear, 1.8)
    p, f = skin(field, (-60, -4, -4), (60, 114, 149), step)
    skull, neck = field(p, True)
    low = smooth(58, 66, p[:, 1]) * (p[:, 2] > 108)
    jaw = (1 - smooth(.5, 1.7, np.abs(skull - neck - 1.2))) * low  # the line and the shadow under the chin
    under = smooth(-.5, 1.5, skull - neck) * (p[:, 2] > 104) * (1 - .6 * smooth(122, 136, p[:, 2])) * .75
    inner = smooth(1, .5, np.hypot((p[:, 1] - 46) / 6.5, (p[:, 2] - 85) / 9.5)) * smooth(46, 48.5, np.abs(p[:, 0])) * smooth(43.5, 45, p[:, 1]) * .6
    return {"p": p, "f": f, "ink": 1 - smooth(133, 137, p[:, 2]), "line": jaw, "warm": np.maximum(inner, under)}


if __name__ == "__main__":
    for name, s in (("hand", hand()), ("foot", foot())):
        edges = np.sort(np.concatenate([s["f"][:, [i, (i + 1) % 4]] for i in range(4)]), 1)
        _, n = np.unique(edges, axis=0, return_counts=True)
        assert (n % 2 == 0).all(), f"{name}: the skin has a hole"
        print(name, len(s["p"]), "points, closed")
