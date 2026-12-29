"""The hand of the two base bodies, measured on Virgo's hand sheet (hand-pack.webp), and its poses. Plain numbers, no Blender.
x from the wrist to the fingers, y to the side of the thumb, z out of the palm; pixels of the turnaround sheet, SHEET_PX of them for one pixel
of the hand sheet. The skin is made open, where no finger touches another, and then bent, so every finger stays a finger in the fist too."""
import numpy as np

from shape3d import egg, join, rod, skin, smooth

SHEET_PX = .18
FINGERS = {  # knuckle, two joints and the end of the tip, open; how thick
    "index": ([(16.6, 5.0, -1.5), (24.5, 6.1, -1.0), (29.6, 6.7, -.2), (34.8, 6.9, 1.0)], 1.62), "middle": ([(17.2, .7, -1.7), (25.8, .9, -1.2), (31.6, .9, -.3), (37.2, .8, 1.0)], 1.64),
    "ring": ([(16.2, -3.3, -.8), (24.2, -4.0, -.9), (29.7, -4.4, .1), (35.1, -4.7, 1.5)], 1.62), "pinky": ([(14.5, -6.7, -1.0), (20.5, -8.2, -.3), (24.5, -9.2, .7), (28.9, -9.9, 2.0)], 1.46)}
THUMB = [(3.0, 4.0, 1.8), (9.4, 8.9, 3.4), (15.2, 11.4, 4.8), (20.6, 14.9, 6.2)]
WIDE = {"woman": (1.0, 1.0, 1.0), "man": (1.17, 1.10, 1.06)}  # at the wrist, the knuckles, the finger tips
HANDLE = np.array([13.9, 0, 4.7]), 3.2  # measured on fist-and-grip.webp, seen from its end: the middle of a level handle in the closed hand, and how thick it is
NAMES = [*FINGERS, "thumb"]
FULLER = {"relaxed": 1, "open": 1, "fist": 1.36, "grip": 1.28, "pointing": 1.36}  # bent fingers press together and get broader, as in his fists


def open_line():
    got = {}
    for n in NAMES:
        q = np.array(THUMB if n == "thumb" else FINGERS[n][0], float)
        r = 1.6 if n == "thumb" else FINGERS[n][1] * .9
        q[3] -= (q[3] - q[2]) / np.linalg.norm(q[3] - q[2]) * r
        got[n] = q
    return got


OPEN = open_line()


# --- poses: every finger bone's turn against the open hand
def about(axis, degrees):
    a, k = np.radians(degrees), np.array(axis, float) / np.linalg.norm(axis)
    K = np.array([[0, -k[2], k[1]], [k[2], 0, -k[0]], [-k[1], k[0], 0]])
    return np.eye(3) + np.sin(a) * K + (1 - np.cos(a)) * K @ K


def swing(a, b):
    """The shortest turn from direction a to direction b."""
    a, b = a / np.linalg.norm(a), b / np.linalg.norm(b)
    k = np.cross(a, b)
    s = np.linalg.norm(k)
    return np.eye(3) if s < 1e-9 else about(k, np.degrees(np.arctan2(s, a @ b)))


def bent(name, bends, spread=0.0):
    """Turns of the three bones: bent towards the palm, each on top of the one before; spread 1 brings the finger parallel to the others."""
    q = OPEN[name]
    side = about((0, 0, 1), -np.degrees(np.arctan2(q[1, 1] - q[0, 1], q[1, 0] - q[0, 0])) * spread)
    got, total = [], np.zeros(1)
    for b in bends:
        total = total + b
        got.append(about((0, 1, 0), -total[0]) @ side)
    return got


NAIL = np.array([.25, .85, -.5])  # where the nail of the open thumb looks


def pointed(targets, nail=None):
    """Turns of the thumb's bones so that its joints lie towards three places."""
    q, at, got, last = OPEN["thumb"], OPEN["thumb"][0], [], np.eye(3)
    for i, t in enumerate(targets):
        way = last @ (q[i + 1] - q[i])
        last = swing(way, np.array(t, float) - at) @ last
        got.append(last)
        at = at + last @ (q[i + 1] - q[i])
    if nail is not None:  # the thumb rolls so that its nail looks that way
        way = got[2] @ (q[3] - q[2])
        way /= np.linalg.norm(way)
        a, b = (v - way * (v @ way) for v in (got[2] @ NAIL, np.array(nail, float)))
        roll = np.degrees(np.arctan2(np.cross(a, b) @ way, a @ b))
        for i, much in enumerate((.25, .6, 1)):
            along = got[i] @ (q[i + 1] - q[i])
            got[i] = about(along, roll * much) @ got[i]
    return got


def chain(name, turns):
    q = OPEN[name]
    line = [q[0]]
    for i in range(3):
        line.append(line[-1] + turns[i] @ (q[i + 1] - q[i]))
    return np.array(line)


def round_handle(name, handle=HANDLE):
    """The bends that lay a finger round the handle: every bone touches it, none goes in."""
    (cx, _, cz), r = handle
    thick = FINGERS[name][1] * FULLER["grip"]
    best = (9e9, None)
    for a in range(20, 91, 5):
        for b in range(30, 116, 5):
            for c in range(10, 91, 5):
                q = chain(name, bent(name, (a, b, c), 1))[:, [0, 2]]
                t = np.linspace(0, 1, 9)[:, None]
                gap = [np.linalg.norm(q[i] + t * (q[i + 1] - q[i]) - (cx, cz), axis=1).min() - r - thick for i in range(3)]
                cost = sum(g * g if g > 0 else 25 * g * g for g in gap) + .00004 * (b - c - 20) ** 2 + .0002 * max(0, 150 - a - b - c) ** 2
                if cost < best[0]:
                    best = (cost, (a, b, c))
    return best[1]


RELAXED = {"index": (6, 16, 8), "middle": (9, 20, 10), "ring": (11, 22, 10), "pinky": (13, 24, 11)}
LEAN = {"index": .1, "middle": 0, "ring": .3, "pinky": .45}  # relaxed fingers come a little together
WRIST = {"relaxed": 7, "open": 0, "fist": 17, "grip": 15, "pointing": 10}  # degrees the hand leans back
CLOSED = {"index": (50, 86, 66), "middle": (54, 88, 66), "ring": (56, 90, 66), "pinky": (58, 90, 62)}
GRIP = {n: round_handle(n) for n in FINGERS}
STILL = [np.eye(3)] * 3
FIST_THUMB, GRIP_THUMB = pointed([(10.6, 8.9, 3.0), (15.2, 8.8, 7.4), (17.6, 3.3, 11.2)], (.3, .3, 1)), pointed([(9.0, 9.2, 5.8), (13.6, 9.3, 10.6), (17.6, 4.7, 13.0)], (.2, .3, 1))
POSES = {"relaxed": {n: bent(n, k, LEAN[n]) for n, k in RELAXED.items()} | {"thumb": pointed([(9.4, 9.0, 3.8), (15.4, 10.6, 5.4), (21.0, 12.6, 7.0)])},
         "open": {n: STILL for n in NAMES},
         "fist": {n: bent(n, k, 1) for n, k in CLOSED.items()} | {"thumb": FIST_THUMB},
         "grip": {n: bent(n, k, 1) for n, k in GRIP.items()} | {"thumb": GRIP_THUMB},
         "pointing": {n: bent(n, k, 1) for n, k in CLOSED.items()} | {"index": bent("index", (4, 2, 2), 1), "thumb": pointed([(10.8, 8.4, 2.6), (15.4, 6.0, 7.0), (17.0, 1.2, 11.0)], (.2, .2, 1))}}


def bend(p, W, turns, fuller=1.0):
    """The skin in another pose, from the open hand; fuller: how much broader the fingers get."""
    out = W["hand"][:, None] * p
    for n in NAMES:
        line = chain(n, turns[n])
        for i in range(3):
            q, way = p - OPEN[n][i], (OPEN[n][i + 1] - OPEN[n][i]) / np.linalg.norm(OPEN[n][i + 1] - OPEN[n][i])
            if n != "thumb" and fuller != 1:
                along = (q @ way)[:, None] * way
                q = along + (q - along) * fuller
            out = out + W[f"{n}_0{i + 1}"][:, None] * (q @ turns[n][i].T + line[i])
    return out


def from_relaxed(pose):
    """For the skeleton, whose rest is the relaxed hand: the turn of every finger bone against the bone before it."""
    got = {}
    for n in NAMES:
        before = np.eye(3)
        for i in range(3):
            whole = POSES[pose][n][i] @ POSES["relaxed"][n][i].T
            got[f"{n}_0{i + 1}"] = before.T @ whole
            before = whole
    return got


# --- the skin
def fields(p):
    f = egg(p, (-1.5, 0, .1), (7.5, 5.2, 4.9))
    for n, root in (("index", 2.4), ("middle", .7), ("ring", -1.1), ("pinky", -2.6)):
        x, y, z = OPEN[n][0]
        f = join(f, rod(p, (1.5, root, .1), (x - .3, y, z + .25), 3.5, 2.15 if n == "pinky" else 2.35)[0], 2.0)
    f = join(f, rod(p, (2.6, -2.6, 1.8), (11.0, -5.0, 1.5), 2.9, 2.5)[0], 2.0)  # the heel of the hand
    q = OPEN["thumb"]
    ball = rod(p, (3.2, 2.4, 1.7), q[1] + (-.6, -.7, .1), 3.4, 2.5)[0]
    fingers = {}
    for n in FINGERS:
        t, line = FINGERS[n][1], OPEN[n]
        fingers[n] = np.minimum.reduce([rod(p, line[i], line[i + 1], t * a, t * b)[0] for i, (a, b) in enumerate(((1.12, 1.0), (1.0, .95), (.95, .86)))])
    thumb = join(rod(p, q[1], q[2], 2.35, 1.95)[0], rod(p, q[2], q[3], 1.95, 1.5)[0], .5)
    return f, ball, fingers, thumb


def hand(who, step=.5):
    def field(p):
        palm, ball, fingers, thumb = fields(p)
        whole = join(palm, ball, 2.4)
        return join(join(whole, np.minimum.reduce(list(fingers.values())), 1.1), thumb, 1.3)
    p, f = skin(field, (-9, -13, -8), (39, 18.5, 11), step)
    palm, ball, fingers, thumb = fields(p)
    rank = np.stack([fingers[n] for n in FINGERS])
    nearest = rank.argmin(0)
    W, rest = {}, np.ones(len(p))
    for k, n in enumerate(NAMES):
        q = OPEN[n]
        way = [(q[i + 1] - q[i]) / np.linalg.norm(q[i + 1] - q[i]) for i in range(3)]
        if n == "thumb":
            mine = smooth(-2.2, 2.2, palm - np.minimum(ball, thumb)) * smooth(0, 5, (p - q[0]) @ way[0]) * (thumb < rank.min(0) + 1.5)
        else:
            mine = (nearest == k) * smooth(-1.9, 1.5, (p - q[0]) @ way[0]) * (thumb > rank.min(0))
        k1, k2 = (smooth(-1.3, 1.3, (p - q[i]) @ ((way[i - 1] + way[i]) / np.linalg.norm(way[i - 1] + way[i]))) for i in (1, 2))
        rest = rest - mine
        W[f"{n}_01"], W[f"{n}_02"], W[f"{n}_03"] = mine * (1 - k1), mine * k1 * (1 - k2), mine * k1 * k2
    W["hand"] = np.clip(rest, 0, 1)
    total = sum(W.values())
    W = {k: v / total for k, v in W.items()}
    a, b, c = WIDE[who]
    wide = np.interp(p[:, 0], (0, 16, 36), (a, b, c))[:, None]
    flat, p = p, bend(p, W, POSES["relaxed"])
    p[:, 1:] *= wide
    a_, b_, c_ = (flat[f[:, i]] for i in (0, 1, 2))
    normal, face = np.zeros_like(p), np.cross(b_ - a_, c_ - a_)
    for i in range(4):
        np.add.at(normal, f[:, i], face)
    normal /= np.maximum(np.linalg.norm(normal, axis=1), 1e-9)[:, None]
    if ((flat - flat.mean(0))[:, 2] * normal[:, 2]).sum() < 0:
        normal = -normal
    palm_ = smooth(-.12, .12, normal[:, 2])
    joints = {n: chain(n, POSES["relaxed"][n]) * np.stack([np.ones(4), *2 * [np.interp(OPEN[n][:, 0], (0, 16, 36), (a, b, c))]], 1) for n in NAMES}
    ink = smooth(-6.5, -4.5, p[:, 0])  # as thick as in his turnaround
    thin = ink * (.34 + .28 * (1 - smooth(4, 15, p[:, 0])))
    for n in NAMES:  # no line in the folds where a finger leaves the palm
        mine = sum(W[f"{n}_0{i}"] for i in (1, 2, 3))
        fold = np.clip(6 * mine * (1 - mine), 0, 1) * (normal[:, 2] > -.2 if n != "thumb" else normal[:, 1] < .25)
        thin = thin * (1 - .95 * fold)
        line, way = OPEN[n], np.diff(OPEN[n], axis=0)
        for i in (1, 2):  # nor inside a bent joint
            near = np.abs((p_ := flat - line[i]) @ (way[i] / np.linalg.norm(way[i])))
            thin = thin * (1 - .95 * (1 - smooth(.9, 1.9, near)) * smooth(-.1, .3, normal[:, 2]) * (mine > .5) * (np.linalg.norm(p_, axis=1) < 4))
    ring = np.concatenate([f[:, [i, (i + 1) % 4]] for i in range(4)])
    many = np.bincount(ring.ravel(), minlength=len(p))
    for _ in range(4):
        thin = .4 * thin + .6 * (np.bincount(ring[:, 0], thin[ring[:, 1]], len(p)) + np.bincount(ring[:, 1], thin[ring[:, 0]], len(p))) / many
    return {"p": p, "open": flat, "f": f, "W": W, "ink": ink, "thin": thin, "palm": palm_, "edge": smooth(.72, .86, np.abs(normal[:, 1])), "little": normal[:, 1] < 0, "joints": joints}


# --- his painted open hand on the skin: back and palm
SPOT = {"woman": ((126, 452.5), (293.5, 453.5), (450, 452)), "man": ((124.5, 968.5), (293.5, 970), (452, 968.5))}  # the wrist on the sheet
FINE, WIDTH, ABOVE, BELOW = 8, 60, 44, 7  # points of the picture for one pixel; its size in pixels round the wrist


def blurred(q, r):
    for axis in (0, 1):
        for _ in range(2):
            c = np.cumsum(np.pad(q, [(r + 1, r) if i == axis else (0, 0) for i in (0, 1)]), axis)
            n = q.shape[axis]
            q = (np.take(c, np.arange(n) + 2 * r + 1, axis) - np.take(c, np.arange(n), axis)) / (2 * r + 1)
    return q


def fitted(sheet, who):
    """The hand with the shape of his drawings: moved half way between his back and his palm view, which differ a little, then his colours laid on it."""
    s = hand(who)
    wide = np.interp(s["open"][:, 0], (0, 16, 36), WIDE[who])
    move = np.zeros((len(s["open"]), 3))
    *flat, edge = painted(sheet, who, s)
    move[:, 2] = (WIDTH / 2 - edge[2][:, 0] * WIDTH) / wide - s["open"][:, 2]
    for _, _, e, _ in flat:
        e = e * (WIDTH, ABOVE + BELOW)
        move[:, 0] += (ABOVE - e[:, 1] - s["open"][:, 0]) / 2
        move[:, 1] += ((e[:, 0] - WIDTH / 2) / wide - s["open"][:, 1]) / 2
    move *= smooth(-3, 2, s["open"][:, 0])[:, None]  # the wrist stays that of the arm
    ring = np.concatenate([s["f"][:, [i, (i + 1) % 4]] for i in range(4)])
    many = np.bincount(ring.ravel(), minlength=len(move))[:, None]
    for _ in range(6):  # neighbours together, so the skin stays smooth
        near = np.stack([np.bincount(ring[:, 0], move[ring[:, 1], i], len(move)) + np.bincount(ring[:, 1], move[ring[:, 0], i], len(move)) for i in range(3)], 1)
        move = move * .4 + near / many * .6
    s["open"] = s["open"] + move
    s["p"] = bend(s["open"], s["W"], POSES["relaxed"])
    s["p"][:, 1:] *= wide[:, None]
    s["painted"] = painted(sheet, who, s)
    # no drawing shows the sides of the fingers (they hide each other) and of the palm: there one plain tone, the middle one of his thumb side
    s["plain"] = s["edge"] * (1 - smooth(.3, .7, sum(s["W"][f"thumb_0{i}"] for i in (1, 2, 3))) * ~s["little"])
    return s


def painted(sheet, who, s):
    """His three drawings of the open hand without outline and dots, and where every point of the skin lies in them. The skin is moved so that its
    outline falls on his; nothing is drawn anew."""
    from PIL import Image, ImageDraw, ImageFilter
    from parts import label
    size = (WIDTH * FINE, (ABOVE + BELOW) * FINE)
    wide = np.interp(s["open"][:, 0], (0, 16, 36), WIDE[who])
    start = np.stack([s["open"][:, 1] * wide + WIDTH / 2, ABOVE - s["open"][:, 0]], 1) * FINE
    got = []

    def rim(m):
        q = m.copy()
        q[1:-1, 1:-1] &= ~(m[:-2, 1:-1] & m[2:, 1:-1] & m[1:-1, :-2] & m[1:-1, 2:])
        return np.stack(np.nonzero(q)[::-1], 1).astype(np.float32)

    def near(a, b):
        return b[np.concatenate([((q ** 2).sum(1)[:, None] + (b ** 2).sum(1)[None] - 2 * q @ b.T).argmin(1) for q in np.array_split(a, max(1, len(a) // 800))])]
    for turn, (x, y) in enumerate(SPOT[who]):
        if turn == 2:  # the thumb side
            start = np.stack([WIDTH / 2 - s["open"][:, 2] * wide, ABOVE - s["open"][:, 0]], 1) * FINE
        k = 1 / SHEET_PX / FINE
        im = sheet.transform(size, Image.Transform.AFFINE, (k, 0, x - size[0] / 2 * k, 0, k, y - ABOVE * FINE * k), Image.Resampling.BICUBIC)
        a = np.asarray(im).astype(int)
        on = (a.max(-1) - a.min(-1) > 34) | (a.max(-1) < 170)
        air = label(np.pad(~on, 1, constant_values=True))[0]
        many = label((air != air[0, 0])[1:-1, 1:-1])[0]
        his = many == many[(ABOVE - 6) * FINE, size[0] // 2]
        less = lambda m, r: np.asarray(Image.fromarray((m * 255).astype(np.uint8)).filter(ImageFilter.MinFilter(2 * r + 1))) > 0
        want, e, best = less(his, round(.45 * FINE)), start.copy(), (0, start)
        want[(ABOVE + 3) * FINE:] = False
        for go in range(24):
            m = Image.new("L", size)
            d = ImageDraw.Draw(m)
            for q in e[s["f"]].reshape(-1, 8).tolist():
                d.polygon(q, fill=255)
            have = np.asarray(m) > 0
            have = have & (np.arange(size[1])[:, None] < (ABOVE + 3) * FINE)
            fits = (have & want).sum() / (have | want).sum()
            if fits > best[0]:
                best = (fits, e.copy())
            p, q = rim(have), rim(want)
            at = np.concatenate([p, near(q, p)])
            go_ = np.concatenate([near(p, q) - p, q - near(q, p)])
            n, gx, gy = (np.zeros(have.shape) for _ in range(3))
            i = at.astype(int)
            np.add.at(n, (i[:, 1], i[:, 0]), 1), np.add.at(gx, (i[:, 1], i[:, 0]), go_[:, 0]), np.add.at(gy, (i[:, 1], i[:, 0]), go_[:, 1])
            r1, r2 = (10, 40) if go < 14 else (5, 24)
            w = blurred(n, r1) + .02 * blurred(n, r2) + 1e-7
            c = np.clip(e.round().astype(int), 0, [size[0] - 1, size[1] - 1])
            e = e + .6 * np.stack([((blurred(g, r1) + .02 * blurred(g, r2)) / w)[c[:, 1], c[:, 0]] for g in (gx, gy)], 1)
        assert best[0] > (.94 if turn < 2 else .90), (who, "his painted hand does not lie on the skin", best[0])
        dots = np.asarray(Image.fromarray(((a[..., 2] > a[..., 0] + 5) * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(9))) > 0
        got.append((a, less(his, round(.6 * FINE)) & ~dots, best[1] / size, best[0]))
    return got


if __name__ == "__main__":
    s = hand("woman")
    edges = np.sort(np.concatenate([s["f"][:, [i, (i + 1) % 4]] for i in range(4)]), 1)
    assert (np.unique(edges, axis=0, return_counts=True)[1] % 2 == 0).all(), "the skin has a hole"
    (cx, _, cz), r = HANDLE
    for n in NAMES:  # nothing goes into the handle
        q, thick = chain(n, POSES["grip"][n])[:, [0, 2]], 1.6 if n == "thumb" else FINGERS[n][1] * FULLER["grip"]
        t = np.linspace(0, 1, 9)[:, None]
        gap = [np.linalg.norm(q[i] + t * (q[i + 1] - q[i]) - (cx, cz), axis=1).min() - r - thick for i in range(3)]
        print(n, GRIP.get(n, ""), "from the handle:", np.round(gap, 2))
        assert min(gap) > -.45, n
    print(len(s["p"]), "points, closed")
