#!/usr/bin/env python3
"""Pack 8 frames into one 1024 x 128 strip (SB-WI-20261204-04-v1 AC-FE-03).

Usage:
  pack_strips.py --frames <dir> --anim <idle|run|victory|defeat> --out <role dir> [--scale N]
  pack_strips.py --self-test

The frames (numbered RGBA PNGs, sorted by name) keep their motion relative to
each other: one shared offset puts the union of their alpha boxes on the
baseline (lowest pixel on row 119) and centres it on x = 64. --scale N first
enlarges every frame N times with nearest sampling (code-drawn art). Alpha is
then cleaned (1-3 -> 0, 249-254 -> 255, RGB 0 under alpha 0) and the strip is
written as lossless WebP and PNG with identical pixels. Exactly 8 frames, or
exit 1; a frame that does not fit rows 8-119 of the cell also exits 1.
"""
from __future__ import annotations

import argparse
import sys
from pathlib import Path

import numpy as np
from PIL import Image

CELL, FRAMES, BASE, TOP = 128, 8, 119, 8
ANIMS = ("idle", "run", "victory", "defeat")


def clean_alpha(a: np.ndarray) -> np.ndarray:
    a = a.copy()
    al = a[..., 3]
    al[(al >= 1) & (al <= 3)] = 0
    al[(al >= 249) & (al <= 254)] = 255
    a[..., :3][al == 0] = 0
    return a


def _bounds(frames: list[np.ndarray]) -> tuple[int, int, int, int]:
    ys, xs = np.nonzero(np.any([f[..., 3] > 0 for f in frames], axis=0))
    if ys.size == 0:
        raise ValueError("every frame is empty")
    return ys.min(), ys.max(), xs.min(), xs.max()


def pack(frames: list[np.ndarray], like: list[np.ndarray] | None = None) -> np.ndarray:
    """like: frames whose sideways place to use instead of the frames' own, so a dressed figure stands exactly where the
    original stands in its cell (WI-20261225-01). The soles stay on row 119."""
    if len(frames) != FRAMES:
        raise ValueError(f"need exactly {FRAMES} frames, got {len(frames)}")
    frames = [clean_alpha(f) for f in frames]
    h = max(f.shape[0] for f in frames)
    w = max(f.shape[1] for f in frames)
    canvas = [np.zeros((h, w, 4), np.uint8) for _ in frames]
    for c, f in zip(canvas, frames):
        c[:f.shape[0], :f.shape[1]] = f
    y0, y1, x0, x1 = _bounds(canvas)
    if y1 - y0 + 1 > BASE - TOP + 1 or x1 - x0 + 1 > CELL:
        raise ValueError(f"frames span {x1 - x0 + 1}x{y1 - y0 + 1} px, cell allows {CELL}x{BASE - TOP + 1}")
    dy = BASE - y1
    dx = int(round(64 - (x0 + x1 + 1) / 2))
    if like is not None:
        _, _, ax, bx = _bounds([clean_alpha(f) for f in like])
        dx = int(round(64 - (ax + bx + 1) / 2))
        if x0 + dx < 0 or x1 + dx >= CELL:
            raise ValueError(f"placed like the original, the frames reach x {x0 + dx} to {x1 + dx}; the cell allows 0 to {CELL - 1}")
    strip = np.zeros((CELL, CELL * FRAMES, 4), np.uint8)
    for i, c in enumerate(canvas):
        sub = c[y0:y1 + 1, x0:x1 + 1]
        ty, tx = y0 + dy, x0 + dx
        strip[ty:ty + sub.shape[0], i * CELL + tx:i * CELL + tx + sub.shape[1]] = sub
    return clean_alpha(strip)


def write(strip: np.ndarray, out: Path, anim: str) -> tuple[Path, Path]:
    out.mkdir(parents=True, exist_ok=True)
    im = Image.fromarray(strip, "RGBA")
    png, webp = out / f"{anim}.png", out / f"{anim}.webp"
    im.save(png, optimize=True)
    im.save(webp, lossless=True, quality=100, method=6, exact=True)
    with Image.open(webp) as w:
        if not np.array_equal(np.array(w.convert("RGBA")), strip):
            raise ValueError("lossless WebP round trip changed pixels")
    return webp, png


def load_frames(d: Path, scale: int) -> list[np.ndarray]:
    out = []
    for p in sorted(d.glob("*.png")):
        with Image.open(p) as im:
            im = im.convert("RGBA")
            if scale > 1:
                im = im.resize((im.width * scale, im.height * scale), Image.Resampling.NEAREST)
            out.append(np.array(im))
    return out


def self_test() -> int:
    import tempfile
    sys.path.insert(0, str(Path(__file__).parent))
    import check_sprites as cs

    ok = True

    def expect(name, cond):
        nonlocal ok
        print(f"{'ok  ' if cond else 'FAIL'} {name}")
        ok &= bool(cond)

    with tempfile.TemporaryDirectory() as td:
        t = Path(td)
        # frames on a larger canvas, off-centre, with stray alpha and colour under alpha 0
        frames = []
        for i in range(FRAMES):
            f = np.zeros((200, 160, 4), np.uint8)
            f[50:162, 20:148] = cs.synth_figure(7, i)[8:120]   # 112 rows, off-centre
            f[10, 10] = (50, 60, 70, 2)          # stray alpha 2
            f[60, 70, 3] = 251                   # near-opaque
            f[0, 0] = (200, 0, 0, 0)             # colour under alpha 0
            frames.append(f)
        try:
            pack(frames[:7])
            expect("refuses 7 frames", False)
        except ValueError:
            expect("refuses 7 frames", True)
        strip = pack(frames)
        expect("strip is 1024 x 128", strip.shape == (128, 1024, 4))
        out = t / "V001"
        webp, png = write(strip, out, "run")
        res = cs.Result("V001")
        cs.check_strip(res, "run", cs.load_rgba(png))
        expect("output passes (b) to (e): " + str(res.fails), all(res.clause_ok(c) for c in "bcde"))
        expect("webp and png pixels identical (a)", np.array_equal(cs.load_rgba(webp), cs.load_rgba(png)))
        # nearest 2x of a 56 px figure
        tiny = [np.array(Image.fromarray(cs.synth_figure(7, i)).resize((64, 64), Image.Resampling.NEAREST))
                for i in range(FRAMES)]
        d = t / "tiny"
        d.mkdir()
        for i, f in enumerate(tiny):
            Image.fromarray(f).save(d / f"f{i:02d}.png")
        s2 = pack(load_frames(d, 2))
        r2 = cs.Result("V001")
        cs.check_strip(r2, "run", s2)
        expect("2x nearest frames pass (b) to (e): " + str(r2.fails), all(r2.clause_ok(c) for c in "bcde"))
        frames = [np.pad(f, ((0, 0), (60, 60), (0, 0))) for f in frames]
        hat = [f.copy() for f in frames]
        for f in hat:
            f[140:162, 84:96] = (9, 9, 9, 255)  # something new beside the figure
        a, b = pack(hat, like=frames), pack(frames)
        expect("like= keeps the original's place when something is added beside it",
               np.array_equal(a[:120][b[:120, :, 3] > 0], np.where((a != b).any(-1, keepdims=True) & (a[..., :1] == 9), a, b)[:120][b[:120, :, 3] > 0])
               and not np.array_equal(pack(hat), a))
        try:
            far = [np.roll(f, 60, axis=1) for f in frames]
            pack(far, like=[np.roll(f, -20, axis=1) for f in frames])
            expect("like= refuses frames that leave the cell", False)
        except ValueError:
            expect("like= refuses frames that leave the cell", True)
        big = [np.full((130, 40, 4), 255, np.uint8) for _ in range(FRAMES)]
        try:
            pack(big)
            expect("refuses a frame taller than the cell", False)
        except ValueError:
            expect("refuses a frame taller than the cell", True)
    print("self-test", "PASS" if ok else "FAIL")
    return 0 if ok else 1


def main(argv=None) -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--frames", type=Path)
    ap.add_argument("--anim", choices=ANIMS)
    ap.add_argument("--out", type=Path)
    ap.add_argument("--scale", type=int, default=1)
    ap.add_argument("--self-test", action="store_true")
    a = ap.parse_args(argv)
    if a.self_test:
        return self_test()
    if not (a.frames and a.anim and a.out) or a.scale < 1:
        ap.print_usage(sys.stderr)
        return 2
    try:
        webp, png = write(pack(load_frames(a.frames, a.scale)), a.out, a.anim)
    except ValueError as e:
        print(f"error: {e}", file=sys.stderr)
        return 1
    print(f"{webp} {webp.stat().st_size} B, {png} {png.stat().st_size} B")
    return 0


if __name__ == "__main__":
    sys.exit(main())
