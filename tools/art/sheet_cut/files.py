"""The five files of a role (Brief version 3, §7), what a tool can measure of the gate, and the pictures for Virgo."""
from __future__ import annotations

import io
import json
import subprocess
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFont

from sheet import CELL, FEET, VIEWS, body_box

# name: (frames, cell size)
FILES = {"run": (8, 104), "se": (1, 192), "turn": (6, 192), "victory": (6, 192), "run-large": (8, 256)}
FIRST = ("run", "se")             # loaded before a race
MAX_FIRST_ALL, MAX_ROLE, MAX_ALL = 8_000_000, 240_000, 45_000_000  # NFR-183
MAX_FIRST = MAX_FIRST_ALL // 195

# The style guide's gate: how each point is settled, and what it asks.
GATE = {
    "1.1": ("tool", "head 38 to 43% of the height, tall hats and horns not counted"),
    "1.2": ("eye", "one unmistakable head shape; the role is named from its black outline alone"),
    "1.3": ("eye", "hair short, tucked or in low clumps"),
    "1.4": ("eye", "one choice of eyes, the same from every angle"),
    "1.5": ("eye", "ears and horns at the same places on SE and SW, clean overlap on W and E"),
    "2.1": ("eye", "one clear main garment in 2 to 3 tones"),
    "2.2": ("eye", "shoulders and collar clear of the head's outline"),
    "2.3": ("eye", "limbs short and chunky; hands and feet readable"),
    "2.4": ("eye", "wide, planted stance; the feet's line is measured under 4.3"),
    "3.1": ("eye", "one main item that widens the outline, there in all six directions"),
    "3.2": ("eye", "small gear compact, no clutter"),
    "3.3": ("tool", "dull base and one strong glowing colour"),
    "3.4": ("eye", "crisp charcoal outline, light from the upper front"),
    "4.1": ("tool", "SE, SW, W, NW, NE, E in this order, each facing its own way"),
    "4.2": ("eye", "the item changes hand and depth logically"),
    "4.3": ("tool", "one height and one ground line in all six"),
    "4.4": ("tool", "darkest tone as in finished roles; look at outline and readability too"),
    "run": ("eye", "the eight poses read as this character running: legs, knees and hem without holes or stumps"),
}


def shrink(cell: np.ndarray, size: int) -> Image.Image:
    im = Image.fromarray(cell, "RGBA").convert("RGBa").resize((size, size), Image.Resampling.LANCZOS)
    return im.convert("RGBA")


def strip(cells: list[np.ndarray], size: int) -> Image.Image:
    out = Image.new("RGBA", (size * len(cells), size))
    for i, c in enumerate(cells):
        out.paste(shrink(c, size), (i * size, 0))
    return out


def webp(im: Image.Image, quality: int) -> bytes:
    buf = io.BytesIO()
    im.save(buf, "WEBP", quality=quality, method=6)
    return buf.getvalue()


def pack(views: list[np.ndarray], poses: list[np.ndarray], victory: list[np.ndarray],
         sheet_colour: tuple[float, float, float] = (255, 0, 255)) -> dict[str, bytes]:
    """The files, in the best quality that fits the limits. A soft edge pixel close to the sheet's background goes to ink."""
    ims = {"run": strip(poses, 104), "se": strip(views[:1], 192), "turn": strip(views, 192),
           "victory": strip(victory, 192), "run-large": strip(poses, 256)}
    for n, im in ims.items():
        a = np.asarray(im).copy()
        near = (a[..., 3] > 0) & (a[..., 3] < 250) & (np.abs(a[..., :3].astype(int) - np.array(sheet_colour, int)).max(-1) < 24)
        a[near, :3] = a[near, :3] // 2
        ims[n] = Image.fromarray(a, "RGBA")
    for quality in (92, 88, 84, 80, 75, 70):
        out = {n: webp(im, quality) for n, im in ims.items()}
        if sum(len(out[n]) for n in FIRST) <= MAX_FIRST and sum(map(len, out.values())) <= MAX_ROLE:
            break
    return out


def frames(data: bytes, name: str) -> list[np.ndarray]:
    n, size = FILES[name]
    im = Image.open(io.BytesIO(data))
    if im.format != "WEBP" or im.size != (n * size, size) or im.mode != "RGBA":
        raise ValueError(f"{name}.webp is {im.format} {im.size[0]} x {im.size[1]} {im.mode}, not a WebP of {n * size} x {size} px with transparency")
    a = np.asarray(im)
    return [a[:, i * size:(i + 1) * size] for i in range(n)]


def facing(views: list[np.ndarray]) -> dict[str, float]:
    """For each pair that should mirror each other: how much more alike they are after mirroring. Below 0, one of them
    is turned the wrong way."""
    small = [np.asarray(shrink(np.asarray(Image.fromarray(v).resize((CELL, CELL))), 48)).astype(float) for v in views]
    flat = [np.where(s[..., 3:] > 60, s[..., :3], 128) for s in small]
    alike = lambda a, b: float(np.corrcoef(a.ravel(), b.ravel())[0, 1])
    at = {d: flat[i] for i, d in enumerate(VIEWS)}
    return {f"{a}/{b}": round(alike(at[a], at[b][:, ::-1]) - alike(at[a], at[b]), 3) for a, b in (("SE", "SW"), ("E", "W"), ("NE", "NW"))}


def head_share(se: np.ndarray) -> float:
    """Head over height, read off the SE view: the neck is where the outline is slimmest between a quarter and six tenths
    of the way down. A hint only, for a hat, a hood or a mane hides the neck."""
    x0, y0, x1, y1 = body_box(se[..., 3])
    width = (se[y0:y1, x0:x1, 3] > 127).sum(1).astype(float)
    width = np.convolve(np.pad(width, 2, mode="edge"), np.ones(5) / 5, "valid")
    a, b = round(len(width) * .25), round(len(width) * .6)
    return (a + int(np.argmin(width[a:b]))) / len(width)


def leg_change(poses: list[np.ndarray]) -> list[float]:
    """Between neighbouring poses: the share of the lowest 30% of the figure that differs."""
    ground = max(body_box(p[..., 3])[3] for p in poses)
    tall = ground - min(body_box(p[..., 3])[1] for p in poses)
    low = [p[ground - round(tall * .3):ground].astype(int) for p in poses]
    out = []
    for i in range(len(low)):
        a, b = low[i], low[(i + 1) % len(low)]
        there = (a[..., 3] > 127) | (b[..., 3] > 127)
        moved = there & (((a[..., 3] > 127) != (b[..., 3] > 127)) | (np.abs(a[..., :3] - b[..., :3]).max(-1) > 40))
        out.append(round(moved.sum() / max(1, there.sum()), 3))
    return out


def measure(data: dict[str, bytes], sheet_colour: list[float]) -> dict:
    """Everything AC-FE-13 lets a tool measure, read from the files themselves."""
    views, poses = frames(data["turn"], "turn"), frames(data["run-large"], "run-large")
    boxes = [body_box(v[..., 3]) for v in views]
    k = CELL / FILES["turn"][1]
    tall = [(b[3] - b[1]) * k for b in boxes]
    run = [body_box(p[..., 3]) for p in poses]
    run_tall = [b[3] - b[1] for b in run]
    edge = {}
    for name in FILES:
        a = np.concatenate([f.reshape(-1, 4) for f in frames(data[name], name)]).astype(float)
        soft = a[(a[:, 3] > 10) & (a[:, 3] < 245), :3]
        edge[name] = int((np.abs(soft - np.array(sheet_colour)).max(1) < 8).sum())
    se = views[0]
    solid = se[se[..., 3] > 200][:, :3] / 255
    value, low = solid.max(1), solid.min(1)
    strength = np.where(value > 0, (value - low) / np.maximum(value, .01), 0)
    bright = (value > .65) & (strength > .45)
    hue = np.asarray(Image.fromarray((solid[bright][None] * 255).astype(np.uint8)).convert("HSV"))[0, :, 0] if bright.any() else np.zeros(0)
    bins = np.bincount((hue // 21).astype(int) % 12, minlength=12) if len(hue) else np.zeros(12)
    lead = max(bins[i] + bins[(i + 1) % 12] for i in range(12)) / max(1, bins.sum())
    ink = np.sort(solid @ np.array([.2126, .7152, .0722]))
    return {
        "feet_spread_px": round(max(b[3] for b in boxes) * k - min(b[3] for b in boxes) * k, 1),
        "feet_off_line_px": round(max(abs(b[3] * k - FEET) for b in boxes), 1),
        "height_px": [round(t) for t in tall], "height_spread": round((max(tall) - min(tall)) / max(tall), 3),
        "facing": facing(views), "head_share": round(head_share(se), 3),
        "run_height_spread": round((max(run_tall) - min(run_tall)) / max(run_tall), 3),
        "legs_change": leg_change(poses), "edge_pixels_like_the_sheet": edge,
        "colour_strength": round(float(strength.mean()), 2), "accent_share": round(float(lead), 2),
        "darkest_tenth": round(float(ink[:max(1, len(ink) // 10)].mean()), 3),
        "bytes": {n: len(d) for n, d in data.items()},
    }


def faults(m: dict, painted: bool = False) -> list[str]:
    """The numbers of AC-FE-13 that a role must meet. A runner Virgo painted himself bends more than a built one."""
    out, bend = [], .12 if painted else .04
    if m["feet_spread_px"] > 3 or m["feet_off_line_px"] > 3:
        out.append(f"the six directions do not share one feet line: {m['feet_spread_px']} px apart, {m['feet_off_line_px']} px off y {FEET} (at most 3)")
    if m["height_spread"] > .04:
        out.append(f"the six directions differ {m['height_spread']:.1%} in height, more than 4%: {m['height_px']}")
    if m["run_height_spread"] > bend:
        out.append(f"the running poses differ {m['run_height_spread']:.1%} in height, more than {bend:.0%}")
    if slow := [i + 1 for i, v in enumerate(m["legs_change"]) if v < .05]:
        out.append(f"the legs hardly move after pose {', '.join(map(str, slow))}")
    if bad := {n: c for n, c in m["edge_pixels_like_the_sheet"].items() if c}:
        out.append(f"soft edge pixels in the sheet's background colour: {bad}")
    size = m["bytes"]
    if sum(size.values()) > MAX_ROLE:
        out.append(f"{sum(size.values()):,} B, more than {MAX_ROLE:,}")
    return out


def gate(m: dict) -> dict[str, dict]:
    """The gate's points: 'pass' or 'fail' where a number settles it, 'open' where a person must look."""
    out = {k: {"how": how, "asks": asks, "result": "open", "note": ""} for k, (how, asks) in GATE.items()}

    def say(k: str, good: bool | None, note: str) -> None:
        out[k].update(result={True: "pass", False: "fail", None: "open"}[good], note=note)
    share = m["head_share"]
    say("1.1", True if .37 <= share <= .44 else None, f"measured {share:.0%} at the slimmest row; a hat, hood or mane can mislead it")
    say("3.3", True if m["colour_strength"] <= .45 and m["accent_share"] >= .6 else None,
        f"colour strength {m['colour_strength']}, {m['accent_share']:.0%} of the bright strong pixels share one hue")
    turned = {k: v for k, v in m["facing"].items() if v < 0}
    say("4.1", False if min(m["facing"].values()) < -.05 else None if turned or min(m["facing"].values()) < .02 else True,
        ("one of each pair faces the wrong way: " + ", ".join(turned)) if turned else f"mirror test {m['facing']}")
    say("4.3", m["height_spread"] <= .04 and m["feet_spread_px"] <= 3, f"height {m['height_spread']:.1%} apart, feet {m['feet_spread_px']} px apart")
    say("4.4", None, f"darkest tenth {m['darkest_tenth']} (Virgo's samples 0.05 to 0.09)")
    return out


# --- pictures for Virgo ---------------------------------------------------------------------------------------------

def font(size: int):
    try:
        return ImageFont.truetype("/System/Library/Fonts/Supplemental/Arial Bold.ttf", size)
    except OSError:
        return ImageFont.load_default(size)


def board(rows: list[tuple[str, Image.Image, dict[str, bytes]]], out: Path) -> None:
    """A row a role: his figure, the six directions, victory, the eight poses, and all of it at race size."""
    z, r, high = 200, 69, 480
    sheet = Image.new("RGB", (9 * z + 20, 40 + high * len(rows)), "#3b4152")
    q = ImageDraw.Draw(sheet)
    q.text((10, 10), "His figure, then SE  SW  W  NW  NE  E, victory; below: the eight running poses; small: race size", font=font(17), fill="#fff")
    for n, (role, figure, data) in enumerate(rows):
        y = 40 + n * high
        figure = figure.convert("RGBA")
        figure.thumbnail((z, z), Image.Resampling.LANCZOS)
        sheet.paste(figure, (10 + (z - figure.width) // 2, y + z - figure.height), figure)
        views, poses = frames(data["turn"], "turn"), frames(data["run-large"], "run-large")
        won = frames(data["victory"], "victory")[0]
        q.text((14, y + z + 8), role, font=font(22), fill="#fff")
        for i, c in enumerate([*views, won]):
            im = Image.fromarray(c).resize((z, z), Image.Resampling.LANCZOS)
            sheet.paste(im, (10 + (i + 1) * z, y), im)
        for i, c in enumerate(poses):
            im = Image.fromarray(c).resize((z, z), Image.Resampling.LANCZOS)
            sheet.paste(im, (10 + (i + 1) * z, y + z), im)
        for i, c in enumerate([*views, won, *poses]):
            im = Image.fromarray(c).resize((r, r), Image.Resampling.LANCZOS)
            sheet.paste(im, (10 + i * 95, y + 2 * z + 4), im)
    out.parent.mkdir(parents=True, exist_ok=True)
    sheet.save(out, optimize=True)


def clip(rows: list[tuple[str, dict[str, bytes]]], road: Path, out: Path, seconds: float = 6.4) -> None:
    """The roles running along his road at race size, 640 ms a cycle, with the first of them large."""
    w, h, fps = 1280, 720, 25
    ground = Image.open(road).convert("RGB").resize((w, h), Image.Resampling.LANCZOS)
    sizes = []
    for _, data in rows:
        poses = frames(data["run-large"], "run-large")
        sizes.append([[Image.fromarray(p).resize((s, s), Image.Resampling.LANCZOS) for p in poses] for s in (69, 138)])
    run = subprocess.Popen(["ffmpeg", "-loglevel", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{w}x{h}", "-r", str(fps), "-i", "-",
                            "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "20", str(out)], stdin=subprocess.PIPE)
    for f in range(round(seconds * fps)):
        im = ground.copy()
        q = ImageDraw.Draw(im, "RGBA")
        places = []
        for i in range(max(10, len(rows))):  # the pack, then one large runner a role
            x = (i * 131 + f * 5) % (w + 160) - 80
            places.append((130 + 90 * (i % 5) + 14 * (i % 3) + .1 * x, x, i % len(rows), 0))
        for i in range(min(3, len(rows))):
            x = (200 + i * 400 + f * 5) % (w + 160) - 80
            places.append((500 + .1 * x, x, i, 1))
        for y, x, i, large in sorted(places):
            s = (69, 138)[large]
            q.ellipse((x - s * .2, y - s * .05, x + s * .2, y + s * .06), fill=(10, 10, 20, 120))
            p = sizes[i][large][(f * 1000 // fps // 80 + i * 3) % 8]
            im.paste(p, (round(x - s / 2), round(y - s * FEET / CELL)), p)
        run.stdin.write(im.tobytes())
    run.stdin.close()
    if run.wait():
        raise RuntimeError("ffmpeg could not write the clip")


def read_role(folder: Path) -> dict[str, bytes]:
    return {n: (folder / f"{n}.webp").read_bytes() for n in FILES}


def write_role(folder: Path, data: dict[str, bytes]) -> None:
    folder.mkdir(parents=True, exist_ok=True)
    for n, d in data.items():
        (folder / f"{n}.webp").write_bytes(d)


def write_notes(path: Path, notes: dict) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(notes, indent=1, ensure_ascii=False) + "\n", encoding="utf-8")
