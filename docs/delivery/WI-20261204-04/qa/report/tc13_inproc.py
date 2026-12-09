"""TC-13 in memory: example-sheet frames are never written to disk."""
import sys, io, json, tempfile
from pathlib import Path
import numpy as np
from PIL import Image
REPO = Path(__file__).resolve().parents[5]
sys.path.insert(0, str(REPO / "tools/art"))
import check_sprites as cs
fails = 0
def ok(n, c, extra=""):
    global fails
    print(("ok   " if c else "FAIL ") + n + (f" [{extra}]" if extra else "")); fails += (not c)

fr = cs.example_frames()
ok("112 example frames from 16 rows", len(fr) == 112 and len({n.split(" ")[0] for n, _ in fr}) == 16, len(fr))
sliced = sorted({n for n, _ in fr if "sliced" in n})
print("INFO boxes named as sliced:", sliced)
def to_cell(f):
    ys, xs = np.nonzero(f[..., 3] > 0); f = f[ys.min():ys.max()+1, xs.min():xs.max()+1]
    h, w = f.shape[:2]
    if h > 112 or w > 124:
        s = min(112 / h, 124 / w); im = Image.fromarray(f, "RGBA").resize((max(1, int(w*s)), max(1, int(h*s))), Image.Resampling.BOX); f = np.array(im); h, w = f.shape[:2]
    c = np.zeros((128, 128, 4), np.uint8); y0 = 119 - h + 1; x0 = (128 - w) // 2; c[y0:y0+h, x0:x0+w] = f; return c
# pick a frame from the first row that is well filled
name, src = next((n, f) for n, f in fr if n.startswith("left-y299") and (f[..., 3] > 0).sum() > 800)
cell = to_cell(src)
def shift(c, dx):
    o = np.zeros_like(c); o[:, dx:] = c[:, :128-dx]; return o
def scale80(c):
    ys, xs = np.nonzero(c[..., 3] > 0); crop = c[ys.min():ys.max()+1, xs.min():xs.max()+1]; h, w = crop.shape[:2]
    im = np.array(Image.fromarray(crop, "RGBA").resize((int(w*.8), int(h*.8)), Image.Resampling.NEAREST)); o = np.zeros_like(c)
    hh, ww = im.shape[:2]; o[119-hh+1:120, 64-ww//2:64-ww//2+ww] = im; return o
def hue90(c):
    im = Image.fromarray(c, "RGBA"); hsv = np.array(im.convert("RGB").convert("HSV")); hsv[..., 0] = (hsv[..., 0].astype(int) + 64) % 256
    rgb = np.array(Image.fromarray(hsv, "HSV").convert("RGB")); o = c.copy(); o[..., :3] = rgb; o[..., :3][o[..., 3] == 0] = 0; return o
def mirror(c): return c[:, ::-1].copy()
res = {}
for label, cc in (("shifted 2 px", shift(cell, 2)), ("scaled to 80%", scale80(cell)), ("hue rotated 90", hue90(cell)), ("mirrored", mirror(cell))):
    h = cs.dhash(cc); d, band = cs.nearest_example(h); res[label] = (d, band)
    if label != "mirrored":
        ok(f"{label} warns (k) within {cs.WARN_DIST} bits, names the source box", d <= cs.WARN_DIST and band.split(" ")[0] == name.split(" ")[0], f"{d} bits, nearest {band}")
    else:
        print(f"INFO mirrored copy: {d} bits from {band} (stated limit: not caught; result only recorded)")
d, band = cs.nearest_example(cs.dhash(cs.synth_figure(99, 0)))
ok("distinct synthetic character has no warning", d > cs.WARN_DIST, f"{d} bits")
# check_strip on an in-memory strip holding the shifted cell
strip = np.concatenate([shift(cell, 2)] + [cs.synth_figure(7, i) for i in range(1, 8)], axis=1)
r = cs.Result("V001"); cs.check_strip(r, "idle", strip)
ok("check_strip over a strip holding the shifted frame gives a (k) warning", any(w[0] == "k" for w in r.warns), r.warns[:1])
r = cs.Result("V001"); cs.check_strip(r, "idle", np.concatenate([cs.synth_figure(99, i) for i in range(8)], axis=1))
ok("distinct strip gives no (k) warning", not any(w[0] == "k" for w in r.warns))
# public guard: fake files, patched loader
with tempfile.TemporaryDirectory() as td:
    td = Path(td); sp = td / "sprites"; (sp / "V001").mkdir(parents=True)
    for a in cs.ANIMS: (sp / "V001" / f"{a}.png").write_bytes(b"")
    mem = {str(sp / "V001" / "idle.png"): strip}
    orig = cs.load_rgba
    cs.load_rgba = lambda p: mem.get(str(p), np.zeros((128, 1024, 4), np.uint8))
    errs = cs.public_guard(sp, td / "none")
    ok("--public-guard fails when the shifted frame is one cell under public/", any("V001 idle cell 0" in e for e in errs), errs[:1])
    mem[str(sp / "V001" / "idle.png")] = np.concatenate([cs.synth_figure(99, i) for i in range(8)], axis=1)
    ok("--public-guard passes a clean root", cs.public_guard(sp, td / "none") == [])
    cs.load_rgba = orig
# sheet changed by one byte (in memory) -> exit 2
class Fake:
    def __init__(s, b): s.b = b
    def read_bytes(s): return s.b
    def __fspath__(s): return str(cs.EXAMPLE)
raw = bytearray(cs.EXAMPLE.read_bytes()); raw[-20] ^= 1
real = cs.EXAMPLE; cs.EXAMPLE = Fake(bytes(raw))
try:
    cs.example_frames(); code = None
except SystemExit as e:
    code = e.code
cs.EXAMPLE = real
ok("a sheet with one changed byte makes the checker exit 2", code == 2, code)
sys.exit(1 if fails else 0)
