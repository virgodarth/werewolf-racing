"""One painted sheet on flat magenta -> eight clean figures on one scale (WI-20261225-03 T-FE-19). No hand tracing.

The sheet: 8 full figures in 2 rows of 4: SE, SW, W, NW / NE, E, running to the right, victory. Any size, slightly uneven
magenta, JPEG noise. A sheet that cannot be used is refused with SheetError, in words that can go back to Virgo.
"""
from __future__ import annotations

from dataclasses import dataclass

import numpy as np
from PIL import Image, ImageFilter

ORDER = ("SE", "SW", "W", "NW", "NE", "E", "RUN", "VICTORY")
VIEWS = ORDER[:6]
CELL, FEET = 256, 240  # the working cell every file is scaled from
KEY_NEAR = 60          # a pixel this close to the fitted background is background


class SheetError(Exception):
    """Why the sheet has to go back."""


@dataclass
class Figure:
    name: str
    im: np.ndarray  # RGBA, straight alpha, float 0 to 255
    height: float   # of the body: thin and tall items are not counted
    foot: tuple[float, float]  # x between the feet, y of the ground


def label(mask: np.ndarray) -> tuple[np.ndarray, int]:
    """Connected parts, corners touching counts. Runs of each row joined to those above."""
    parent = [0]

    def find(i: int) -> int:
        while parent[i] != i:
            parent[i] = parent[parent[i]]
            i = parent[i]
        return i

    out = np.zeros(mask.shape, np.int32)
    above: list[tuple[int, int, int]] = []
    for y, line in enumerate(mask):
        step = np.flatnonzero(np.diff(np.concatenate(([0], line.view(np.int8), [0]))))
        here = []
        for a, b in zip(step[::2].tolist(), step[1::2].tolist()):
            mine = 0
            for c, d, i in above:
                if c <= b and d >= a:
                    root = find(i)
                    if mine and root != mine:
                        parent[max(root, mine)] = min(root, mine)
                    mine = min(mine, root) if mine else root
            if not mine:
                mine = len(parent)
                parent.append(mine)
            here.append((a, b, mine))
            out[y, a:b] = mine
        above = here
    roots = np.array([find(i) for i in range(len(parent))])
    names, small = np.unique(roots, return_inverse=True)
    return small[out].astype(np.int32), len(names) - 1


def grow(mask: np.ndarray, r: int) -> np.ndarray:
    return np.asarray(Image.fromarray(mask.astype(np.uint8) * 255).filter(ImageFilter.MaxFilter(2 * r + 1))) > 0


def opened(mask: np.ndarray, size: int) -> np.ndarray:
    """The mask without anything thinner than `size` px: staffs, blades, tail tips."""
    size |= 1
    pad = np.pad(mask, size)
    im = Image.fromarray(pad.astype(np.uint8) * 255).filter(ImageFilter.MinFilter(size)).filter(ImageFilter.MaxFilter(size))
    return np.asarray(im)[size:-size, size:-size] > 0


def body_box(alpha: np.ndarray) -> tuple[int, int, int, int]:
    """Left, top, right, bottom of the body without thin items, so a raised staff does not make a figure taller."""
    solid = alpha > 127
    rows = np.flatnonzero(solid.any(1))
    if not len(rows):
        return 0, 0, 0, 0

    def without(share: float, least: float) -> np.ndarray:
        thick = opened(solid, max(3, round((rows[-1] - rows[0] + 1) * share)))
        parts, n = label(thick)
        if not n:
            return solid
        size = np.bincount(parts.ravel(), minlength=n + 1)[1:]
        return np.isin(parts, np.flatnonzero(size > least * size.max()) + 1)

    body = without(.055, .04)  # a crystal on a staff is not the body
    feet = without(.03, .005)  # slim legs are
    ys, xs = np.flatnonzero(body.any(1)), np.flatnonzero(body.any(0))
    return int(xs[0]), int(ys[0]), int(xs[-1]) + 1, int(np.flatnonzero(feet.any(1))[-1]) + 1


def background(a: np.ndarray) -> np.ndarray:
    """The magenta at every pixel, fitted as a smooth surface so an uneven one still comes off clean."""
    h, w = a.shape[:2]
    edge = max(4, min(h, w) // 100)
    ring = np.concatenate([a[:edge].reshape(-1, 3), a[-edge:].reshape(-1, 3), a[:, :edge].reshape(-1, 3), a[:, -edge:].reshape(-1, 3)])
    mid = np.median(ring, 0)
    if min(mid[0], mid[2]) < 170 or mid[1] > 100 or min(mid[0], mid[2]) - mid[1] < 110:
        raise SheetError(f"the background is not flat magenta: its colour is #{''.join(f'{int(v):02X}' for v in mid)}, not near #FF00FF")
    off = np.abs(ring - mid).max(1)
    if np.mean(off > KEY_NEAR) > .05:
        raise SheetError("the background is not flat magenta all round: a frame, a shade or a figure reaches the edge")
    step = max(1, min(h, w) // 200)
    y, x = np.mgrid[0:h, 0:w]
    terms = lambda yy, xx: np.stack([np.ones_like(xx), xx, yy, xx * xx, yy * yy, xx * yy], -1)
    y, x = y / h - .5, x / w - .5
    ys, xs, few = y[::step, ::step], x[::step, ::step], a[::step, ::step]
    near = np.abs(few - mid).max(-1) < KEY_NEAR
    fit = np.linalg.lstsq(terms(ys[near], xs[near]), few[near], rcond=None)[0]
    return (terms(y, x) @ fit).clip(0, 255)


def box_mean(a: np.ndarray, r: int) -> np.ndarray:
    for axis in (0, 1):
        wide = np.pad(a, [(r + 1, r) if i == axis else (0, 0) for i in (0, 1)], mode="edge").cumsum(axis, dtype=np.float64)
        n = wide.shape[axis]
        a = (wide.take(range(2 * r + 1, n), axis) - wide.take(range(n - 2 * r - 1), axis)) / (2 * r + 1)
    return a


def key_out(a: np.ndarray, smoke: bool | str = False) -> tuple[np.ndarray, np.ndarray]:
    """RGBA without the magenta, and the fitted background. Only a thin band at the background's edge is made soft, so
    violet cloth and crystals inside a figure keep their colour. `smoke`: a role with coloured smoke or glow round its light
    and nothing pink of its own."""
    bg = background(a)
    h, w = a.shape[:2]
    lean = np.minimum(a[..., 0], a[..., 2]) - a[..., 1]           # how magenta a colour is
    full = np.minimum(bg[..., 0], bg[..., 2]) - bg[..., 1]
    near = (np.abs(a - bg).max(-1) < KEY_NEAR) | (lean > .45 * full)
    parts, n = label(near)
    size = np.bincount(parts.ravel(), minlength=n + 1)
    size[0] = 0
    clear = np.isin(parts, np.flatnonzero(size > max(3, h * w / 400_000)))  # smaller spots are noise
    # a light painted on magenta leaves a pink glow, pale or strong: it goes as far as it hangs on the background
    pale = clear | ((np.minimum(a[..., 0], a[..., 2]) > 200) & (lean > 30)) | ((a[..., 0] > 225) & (lean > 60)) | (bool(smoke) & (a[..., 0] > 150) & (lean > 18))
    if smoke == "pale":  # white smoke that hangs on the background, for a role with no white edge of its own
        pale |= (a.min(-1) > 120) & (np.ptp(a, axis=-1) < 95)
    glow, n = label(pale)
    clear = np.isin(glow, np.setdiff1d(np.unique(glow[clear]), [0]))
    r = max(2, round(min(h, w) / 220))
    band = grow(clear, r) & ~clear
    core = ~clear & ~band
    share = box_mean(core * 1., 2 * r)
    own = np.where(share > .01, box_mean(np.where(core, lean, 0), 2 * r) / np.maximum(share, .01), 0).clip(0)  # the paint's own violet nearby
    alpha = np.where(band, 1 - (lean - own) / np.maximum(full - own, 40), core * 1.).clip(0, 1)
    colour = np.where(alpha[..., None] > .02, (a - (1 - alpha[..., None]) * bg) / np.maximum(alpha[..., None], .02), 0).clip(0, 255)
    spill = np.where(band, (np.minimum(colour[..., 0], colour[..., 2]) - colour[..., 1] - own - 6).clip(0), 0)
    colour[..., 0] -= spill
    colour[..., 2] -= spill
    if smoke:  # nothing pink of its own: what still leans to magenta is background shut in between hair and cloth
        left = np.minimum(colour[..., 0], colour[..., 2]) - colour[..., 1]
        left = np.where(left > 14, left, 0)
        colour[..., 0] -= left
        colour[..., 2] -= left
    return np.dstack([colour.clip(0, 255), alpha * 255]), bg


def split(rgba: np.ndarray) -> tuple[list[np.ndarray], list[str]]:
    """The eight figures in the sheet's order, each on its own canvas, and notes on loose parts left out."""
    h, w = rgba.shape[:2]
    solid = rgba[..., 3] > 100
    parts, n = label(solid)
    if not n:
        raise SheetError("no figure on the sheet")
    size = np.bincount(parts.ravel(), minlength=n + 1)
    size[0] = 0
    ys, xs = np.nonzero(parts)
    ids = parts[ys, xs]
    box = np.zeros((n + 1, 4), int)
    box[:, :2] = 10 ** 9
    np.minimum.at(box[:, 0], ids, xs), np.minimum.at(box[:, 1], ids, ys)
    np.maximum.at(box[:, 2], ids, xs + 1), np.maximum.at(box[:, 3], ids, ys + 1)
    big = [int(i) for i in np.argsort(-size) if size[i] > .25 * size.max()]
    wide = [i for i in big if box[i, 2] - box[i, 0] > .3 * w or box[i, 3] - box[i, 1] > .62 * h]
    if len(big) < 8 and wide:
        raise SheetError(f"{len(big)} separate figures, not 8: some touch each other, near x {box[wide[0], 0]} to {box[wide[0], 2]}, "
                         f"y {box[wide[0], 1]} to {box[wide[0], 3]}. Leave a wide empty gap round each figure")
    if len(big) != 8:
        raise SheetError(f"{len(big)} figures on the sheet, not 8")
    cy = lambda i: (box[i, 1] + box[i, 3]) / 2
    rows = sorted(big, key=cy)
    if max(cy(i) for i in rows[:4]) > min(cy(i) for i in rows[4:]) - .1 * h:
        raise SheetError("the figures do not stand in 2 rows of 4")
    order = sorted(rows[:4], key=lambda i: box[i, 0]) + sorted(rows[4:], key=lambda i: box[i, 0])
    for name, i in zip(ORDER, order):
        if box[i, 0] <= 1 or box[i, 1] <= 1 or box[i, 2] >= w - 1 or box[i, 3] >= h - 1:
            raise SheetError(f"figure {ORDER.index(name) + 1} ({name}) is cut off at the sheet's edge")
    owner, notes = {i: i for i in big}, []
    tall, reach = {b: box[b, 3] - box[b, 1] for b in big}, box.copy()  # reach grows: a light floats beside its staff, not the body
    for i in np.argsort(-size[1:]) + 1:
        if i in owner or size[i] < h * w / 200_000:
            continue
        gap = [max(reach[b, 0] - box[i, 2], box[i, 0] - reach[b, 2], reach[b, 1] - box[i, 3], box[i, 1] - reach[b, 3], 0) for b in big]
        k = int(np.argmin(gap))
        if gap[k] <= .06 * tall[big[k]]:
            owner[i] = b = big[k]
            reach[b] = [*np.minimum(reach[b, :2], box[i, :2]), *np.maximum(reach[b, 2:], box[i, 2:])]
        else:
            notes.append(f"a loose mark at x {box[i, 0]}, y {box[i, 1]} was left out ({box[i, 2] - box[i, 0]} x {box[i, 3] - box[i, 1]} px)")
    out = []
    for i in order:
        mine = np.isin(parts, [k for k, b in owner.items() if b == i])
        x0, y0, x1, y1 = np.nonzero(mine.any(0))[0][0], np.nonzero(mine.any(1))[0][0], np.nonzero(mine.any(0))[0][-1] + 1, np.nonzero(mine.any(1))[0][-1] + 1
        x0, y0, x1, y1 = max(0, x0 - 4), max(0, y0 - 4), min(w, x1 + 4), min(h, y1 + 4)
        cut = rgba[y0:y1, x0:x1].copy()
        cut[..., 3] *= grow(mine[y0:y1, x0:x1], 2)  # the soft edge belongs to the figure, a neighbour does not
        cut[cut[..., 3] < 1] = 0
        out.append(cut)
    return out, notes


def feet_x(alpha: np.ndarray, box: tuple[int, int, int, int]) -> float:
    """Middle between the outer edges of what stands on the ground."""
    x0, y0, x1, y1 = box
    low = np.flatnonzero((alpha[y1 - max(2, round((y1 - y0) * .12)):y1, x0:x1] > 127).any(0))
    return x0 + (low[0] + low[-1] + 1) / 2 if len(low) else (x0 + x1) / 2


def read_sheet(im: Image.Image, target: float, smoke: bool | str = False) -> tuple[list[Figure], np.ndarray, list[str]]:
    """The figures, the sheet's background colour, and notes. `target` is the height the role will have in a 256 px cell."""
    a = np.asarray(im.convert("RGB")).astype(np.float32)
    rgba, bg = key_out(a, smoke)
    cuts, notes = split(rgba)
    figures = []
    for name, cut in zip(ORDER, cuts):
        box = body_box(cut[..., 3])
        figures.append(Figure(name, cut, box[3] - box[1], (feet_x(cut[..., 3], box), box[3])))
    tall = float(np.median([f.height for f in figures[:6]]))
    if tall < target * .98:
        raise SheetError(f"the figures are {tall:.0f} px tall; the game needs at least {target:.0f}. Ask for the largest size, "
                         "or send the original download")
    return figures, np.median(bg.reshape(-1, 3), 0), notes


def read_row(im: Image.Image, count: int, smoke: bool | str = False) -> list[Figure]:
    """`count` figures standing side by side on their own picture: views painted again, or a short run."""
    rgba, _ = key_out(np.asarray(im.convert("RGB")).astype(np.float32), smoke)
    parts, n = label(rgba[..., 3] > 100)
    size = np.bincount(parts.ravel(), minlength=n + 1)
    size[0] = 0
    big = np.flatnonzero(size > .25 * size.max())
    if len(big) != count:
        raise SheetError(f"{len(big)} figures on the picture, not {count}")
    out = []
    for i in sorted(big, key=lambda i: np.nonzero(parts == i)[1].min()):
        ys, xs = np.nonzero(parts == i)
        y0, y1, x0, x1 = max(ys.min() - 4, 0), ys.max() + 5, max(xs.min() - 4, 0), xs.max() + 5
        cut = rgba[y0:y1, x0:x1].copy()
        cut[~grow(parts[y0:y1, x0:x1] == i, 2)] = 0
        box = body_box(cut[..., 3])
        out.append(Figure("", cut, box[3] - box[1], (feet_x(cut[..., 3], box), box[3])))
    return out


def to_cell(im: np.ndarray, k: float, at: tuple[float, float], size: int = CELL) -> np.ndarray:
    """The canvas scaled by k with `at` on the middle of the ground line. Premultiplied, so no edge colour bleeds in."""
    side = CELL / k
    x0, y0 = at[0] - side / 2, at[1] - FEET / k
    pad = int(np.ceil(max(0, -x0, -y0, x0 + side - im.shape[1], y0 + side - im.shape[0]))) + 1
    p = np.pad(im, ((pad, pad), (pad, pad), (0, 0)))
    pic = premultiplied(p).resize((size, size), Image.Resampling.LANCZOS, box=(x0 + pad, y0 + pad, x0 + pad + side, y0 + pad + side))
    return straight(pic)


def premultiplied(im: np.ndarray) -> Image.Image:
    p = im.astype(np.float32).copy()
    p[..., :3] *= p[..., 3:] / 255
    return Image.fromarray(np.rint(p).clip(0, 255).astype(np.uint8), "RGBa")


def straight(im: Image.Image) -> np.ndarray:
    out = np.asarray(im.convert("RGBA")).copy()
    out[out[..., 3] == 0] = 0
    return out
