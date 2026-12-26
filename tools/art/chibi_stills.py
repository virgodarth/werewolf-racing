#!/usr/bin/env python3
"""Chibi stills for Normal's look (WI-20261225-03, ADR-016): one 256 x 256 px picture a role.

Usage:
  chibi_stills.py --make-stand-ins    draw the 195 stand-ins and their rows in the manifest
  chibi_stills.py --check-stand-ins   AC-FE-12: exit 0 only when all 195 are there, meet the file rule, are the
                                      same bytes when made again and match the manifest
  chibi_stills.py --cut-catalogue     cut the 175 figures from Virgo's catalogue picture into art/work/, and draw the
                                      board that shows each beside its role's stand-in
  chibi_stills.py --approve V001 | first-8 | 1 ...
                                      once Virgo's words are in art-gates.md: put the cut roles in the game's folder
  chibi_stills.py --check --approved V018 | first-8 | 1 | all
                                      AC-FE-13: files, numbers, gate notes, manifest, index and approval
  chibi_stills.py --check-scene s1 | s1,s2 | landmarks | all
                                      AC-FE-14: sizes, kerb lines, loop seams, stone brightness, bytes and approval
  chibi_stills.py --self-test

A stand-in is what a role shows until Virgo approves its drawn still (FR-353). It is today's rig from
public/art/sprites/<id>/ (read only) with a larger head, a face turned to the viewer, one calm stride and night
light: code-drawn, no image model. Look and numbers come from the trial in
docs/discovery/werewolf-chase/wi-20261225-03/samples/upgrade/upgrade2.py. Rendering is done by agent-sprite-forge.

File rule (design spec, "The characters"): 256 x 256 px, feet at the bottom centre on y 240, a standing adult
200 px tall, transparent, no tile, no shadow, nothing at the edge. Children, giants and wolves keep their size.
"""
from __future__ import annotations

import argparse
import colorsys
import functools
import hashlib
import io
import json
import math
import re
import subprocess
import sys
import tempfile
import xml.etree.ElementTree as ET
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

REPO = Path(__file__).resolve().parents[2]
FORGE_VERSION = "0.6.0"  # another version may draw other bytes
RIG_ANIMATE = (Path.home() / ".claude/plugins/cache/agent-sprite-forge/agent-sprite-forge" / FORGE_VERSION
               / "skills/codeart2d/scripts/rig_animate.py")
SPRITES = REPO / "public/art/sprites"
OUT = REPO / "public/art/themes/normal"
MANIFEST = REPO / "art/themes/normal/manifest.json"
ROSTER = REPO / "docs/discovery/werewolf-chase/role-roster-195.json"
WORKERS = 5

SIZE, FEET = 256, 240
MAX_BYTES = 25_000  # NFR-183, one still
SS = 1.5            # drawn at 1.5 times the file's size, then reduced
ZOOM = 8            # rig_animate zoom: 8 px a rig unit
SHRINK = SS * 4.17 / ZOOM  # 4.17 px of the file a rig unit makes a bareheaded adult 200 px tall

NS = "{http://www.w3.org/2000/svg}"
ET.register_namespace("", NS[1:-1])
INK = "#14101C"
GROUND = 61.0  # feet, in rig units
BODY, WIDE, HEAD = 0.70, 1.36, 2.2  # body height, extra body width, head size over body
LIMBS = {f"{part}_{side}" for part in ("arm", "fore", "thigh", "shin", "foot") for side in "fb"}
CORE = LIMBS | {"root", "hips", "torso", "head"}
# One calm stride, in degrees; minus is forward. A held item is turned back, so it stays upright in the hand.
POSE = {"thigh_f": -17, "foot_f": 17, "thigh_b": 15, "shin_b": 8, "foot_b": -23,
        "arm_f": -38, "fore_f": -30, "arm_b": 26, "fore_b": -16}
ITEM = 1.35  # held items over their first size

# Roles changed by hand after looking at the contact sheet.
# "pose": other angles; "held": items the rig hangs elsewhere; "item": held item's size; "at": held item moved;
# "head": head's size; "eyes_up": eyes higher; "eyes": "keep" the rig's own; "drop": shapes of the
# head to leave out, by place in the rig; "add": shapes put on the head, as (kind, z, attributes). Lengths are in the rig's units, angles in degrees.
REACH = {"arm_f": -76, "fore_f": -12}  # arm straight out: a tall item stands clear of the face
GLASSES = [("circle", 43, {"class": "c-out", "cx": 34.9, "cy": 15, "r": 1.7, "fill": INK}),
           ("circle", 43, {"class": "c-out", "cx": 38.6, "cy": 15, "r": 1.5, "fill": INK}),
           ("ellipse", 44, {"cx": 34.4, "cy": 14.4, "rx": .5, "ry": .4, "fill": "#ffffff"}),
           ("ellipse", 44, {"cx": 38.2, "cy": 14.4, "rx": .45, "ry": .4, "fill": "#ffffff"})]
FIX: dict[str, dict] = {
    **{i: {"pose": REACH} for i in "N171 N174 N186 N187 N188".split()},
    **{i: {"pose": REACH, "at": at} for i, at in {
        "V004": (1.5, 5), "V020": (0, 3), "V024": (0, 5), "V007": (1, 7), "V046": (2, 1), "V048": (2, 4), "V052": (2, 5),
        "V053": (3, 5), "V066": (3, 5), "W080": (3, 2), "W084": (2, 2), "W090": (3, 2), "W097": (3, 5),
        "W124": (4, 5), "I143": (1, 5), "I145": (2, 5), "I149": (2, 4), "I160": (3, 6),
        "N179": (2, 5)}.items()},
    "I162": {"head": 1.15},  # a giant, not shorter than the others
    "V009": {"eyes_up": 1}, "V016": {"eyes_up": .6}, "V030": {"eyes_up": .8}, "V045": {"eyes_up": 1.7},
    "I166": {"eyes_up": 1},
    "V031": {"drop": [2]},
    "W085": {"eyes": "keep"},  # its monocle
    "V028": {"pose": REACH, "held": ["staff"], "item": 1, "at": (6.5, 1)},
    "V060": {"drop": [2, 3], "add": GLASSES},
    "I139": {"pose": REACH, "at": (2.5, 2), "drop": [2], "add": GLASSES},
    "W092": {"pose": {"club": 50}, "at": (-1, 4)},
    "V070": {"drop": [6], "add": [  # one eye behind the loupe, the other open
        ("ellipse", 43, {"cx": 34.4, "cy": 15.2, "rx": .9, "ry": 1.4, "fill": INK}),
        ("ellipse", 44, {"cx": 34.2, "cy": 14.6, "rx": .37, "ry": .5, "fill": "#ffffff"})]},
}
# What still looks weak; copied to the manifest's open points.
OPEN: dict[str, str] = {
    "V004": "eyes covered by the band, as in the rig",
    "V012": "stands on two legs, as in the rig; four legs in the catalogue picture",
    "I134": "only the helm's slit shows, as in the rig",
    "I167": "small pale figure; face weak at race size",
    "I170": "no face, as in the rig; weak at race size",
    "N175": "face is two glowing eyes; arms do not read",
    "N194": "black on a dark road; only eyes, rim and chest read",
}


def roles() -> list[str]:
    return [r["id"] for r in json.loads(ROSTER.read_text(encoding="utf-8"))["roles"]]


def source(role: str, ids: list[str]) -> str:
    """Where the role's drawn still will come from: Virgo's catalogue leaves out I141 to I160 (A-891)."""
    if "I141" <= role <= "I160":
        return f"public/art/sprites/{role}/{role}.rig.svg"
    place = [i for i in ids if not "I141" <= i <= "I160"].index(role)
    return f"style-catalogue.webp row {place // 20 + 1}, place {place % 20 + 1}"


# --- rig ----------------------------------------------------------------------------------------------------------

def pivot(g: ET.Element) -> tuple[float, float]:
    x, y = map(float, g.get("data-pivot").split())
    return x, y


def scaled(k_x: float, k_y: float, at: tuple[float, float], to: tuple[float, float]) -> tuple[float, ...]:
    """x' = m0 x + m1, y' = m2 y + m3: scale, with the point `at` landing on `to`."""
    return k_x, to[0] - k_x * at[0], k_y, to[1] - k_y * at[1]


def chibi(root: ET.Element, fix: dict) -> dict:
    """Body scaled about the feet, head about the neck, held items about the hand. Returns the pose's tracks."""
    root.set("data-outline", INK)
    for st in root.iter(f"{NS}style"):
        st.text = re.sub(r"(\.c-out\s*\{[^}]*stroke:)[^;}]+", r"\g<1>" + INK, st.text)
    parent = {c: p for p in root.iter() for c in p}
    bones = {g.get("id"): g for g in root.iter() if g.get("data-pivot")}
    head = bones["head"]
    neck = pivot(head)
    body = scaled(SHRINK * BODY * WIDE, SHRINK * BODY, (32, GROUND), (32, GROUND))
    move = lambda m, p: (m[0] * p[0] + m[1], m[2] * p[1] + m[3])
    big = SHRINK * BODY * HEAD * fix.get("head", 1)
    head_m = scaled(big, big, neck, move(body, neck))
    # hoods, hair and veils hung on the torso above the neck grow with the head
    on_head = {"head"} | {i for i, g in bones.items() if i not in CORE and pivot(g)[1] <= neck[1] - 1
                          and parent[g].get("id") in ("torso", "hips", "root")}
    held = {i for i, g in bones.items() if i not in CORE and parent[g].get("id") in ("fore_f", "fore_b")}
    held |= set(fix.get("held", ()))

    def walk(e: ET.Element, m: tuple[float, ...]) -> None:
        for c in list(e):
            mm = m
            if c.get("id") in on_head:
                mm = head_m
            elif c.get("id") in held:
                k = SHRINK * fix.get("item", ITEM)
                mm = scaled(k, k, pivot(c), move(m, pivot(c)))
            if c.tag == f"{NS}g":
                if c.get("data-pivot"):
                    x, y = move(mm, pivot(c))
                    c.set("data-pivot", f"{x:.3f} {y:.3f}")
                walk(c, mm)
            elif c.tag != f"{NS}style":
                t = f"matrix({mm[0]:.4f} 0 0 {mm[2]:.4f} {mm[1]:.4f} {mm[3]:.4f})"
                c.set("transform", f"{t} {c.get('transform')}" if c.get("transform") else t)
                c.set("style", f"stroke-width:{SHRINK * (.95 if mm is head_m else .85) / math.sqrt(mm[0] * mm[2]):.3f}")

    face(root, head, fix)
    walk(root, body)
    pose = {**POSE, **fix.get("pose", {})}
    tracks = {i: {"rotate": [[0, a]]} for i, a in pose.items()}
    for i in sorted(held):
        side = parent[bones[i]].get("id")[-1]
        arm = pose[f"arm_{side}"] + pose[f"fore_{side}"] if f"fore_{side}" == parent[bones[i]].get("id") else 0
        tracks[i] = {"rotate": [[0, pose.get(i, 0) - arm]]}
        if "at" in fix and side != "b":  # the shift is given on the page and applied in the turned arm's axes
            turn = -math.radians(arm)
            dx, dy = (SHRINK * v for v in fix["at"])
            tracks[i]["translate"] = [[0, [round(dx * math.cos(turn) - dy * math.sin(turn), 3),
                                           round(dx * math.sin(turn) + dy * math.cos(turn), 3)]]]
    return tracks


def box(e: ET.Element) -> tuple[float, float, float, float] | None:
    """x, y, width, height. A path's box holds its control points, which is near enough for a face."""
    v = lambda a: float(e.get(a, 0))
    kind = e.tag.removeprefix(NS)
    if kind == "rect":
        return v("x"), v("y"), v("width"), v("height")
    if kind == "circle":
        return v("cx") - v("r"), v("cy") - v("r"), 2 * v("r"), 2 * v("r")
    if kind == "ellipse":
        return v("cx") - v("rx"), v("cy") - v("ry"), 2 * v("rx"), 2 * v("ry")
    if kind == "path" and not re.search(r"[^MLCQSTZ\d\s.,-]", e.get("d")):  # absolute x y pairs only
        n = [float(t) for t in re.findall(r"-?[\d.]+", e.get("d"))]
        return min(n[::2]), min(n[1::2]), max(n[::2]) - min(n[::2]), max(n[1::2]) - min(n[1::2])
    return None


def middle(e: ET.Element) -> tuple[float, float]:
    x, y, w, h = box(e)
    return x + w / 2, y + h / 2


def classes(e: ET.Element) -> set[str]:
    return set((e.get("class") or "").split())


def add(head: ET.Element, kind: str, z: float, **attrs) -> None:
    ET.SubElement(head, f"{NS}{kind}", {"data-z": f"{z:g}",
                                        **{k: v if isinstance(v, str) else f"{v:.2f}" for k, v in attrs.items()}})


def face(root: ET.Element, head: ET.Element, fix: dict) -> None:
    """The one side-view eye becomes a pair, so the face looks at the viewer. Beasts keep one eye, made larger."""
    for i in sorted(fix.get("drop", ()), reverse=True):
        head.remove(head[i])
    for kind, z, attrs in fix.get("add", ()):
        add(head, kind, z, **attrs)
    shapes = [e for e in head if box(e)]
    skull = shapes[0]
    beast = bool(classes(skull) & {"c-fur", "c-feather"})
    wide = lambda e, names: classes(e) & names and box(e)[2] > 4.2
    skin = next((e for e in shapes if wide(e, {"c-face"} if beast else {"c-skin", "c-face", "c-mask"})), None)
    if skin is None and not beast and skull.tag.removeprefix(NS) in ("circle", "ellipse"):
        skin = skull
    if fix.get("eyes") == "keep":
        return
    if skin is None:
        beast_eye(root, head, shapes)
        return
    x, y, w, h = box(skin)
    for e in shapes:  # a square of shade on a bald head reads as a patch once the head is large
        if e.tag == f"{NS}rect" and classes(e) == {"c-skin-sh"} and middle(e)[0] < x + w / 2 and middle(e)[1] < y + h * .6:
            head.remove(e)
    marks = [e for e in shapes if classes(e) & {"c-ink", "c-hollow", "c-eye", "c-gem", "c-stripe"}
             and .9 <= box(e)[2] <= 3 and .55 <= box(e)[3] <= 3.6
             and x + w * .5 < middle(e)[0] and y + h * .3 < middle(e)[1] < y + h * .72]
    if not marks:
        return
    mark = marks[0]
    colour = next(iter(classes(mark) & {"c-eye", "c-gem"}), None)
    z = max(float(m.get("data-z") or 41) for m in marks) + 1
    at = middle(mark)
    for e in shapes:  # the mark, and the small dark socket some rigs put under it
        b = box(e)
        if e in marks or (b[2] <= 2.5 and b[0] <= at[0] <= b[0] + b[2] and b[1] <= at[1] <= b[1] + b[3] and e in list(head)):
            head.remove(e)
    r, cx, cy = w / 2, x + w / 2, y + h / 2 - fix.get("eyes_up", 0)
    near, far = (cx + r * .12, cx + r * .68) if r > 4.5 else (cx - r * .38, cx + r * .48)  # a face inside a hood
    r = max(r, 4.6) if r > 3.5 else 4
    for px, k in ((near, 1.0), (far, .82)):
        if mark.tag == f"{NS}path" and not colour:  # drawn shut: calm or laughing
            half, top = r * .24 * k, cy + r * .02
            add(head, "path", z, fill=INK, d=f"M{px - half:.2f} {cy + r * .24:.2f} Q{px:.2f} {top - r * .14:.2f} "
                f"{px + half:.2f} {cy + r * .24:.2f} Q{px:.2f} {top + r * .16:.2f} {px - half:.2f} {cy + r * .24:.2f} Z")
            continue
        eye(head, px, cy + r * .16, r * k, z, colour)


def eye(head: ET.Element, x: float, y: float, r: float, z: float, colour: str | None = None) -> None:
    add(head, "ellipse", z, cx=x, cy=y, rx=r * .155, ry=r * .25, fill=INK)
    if colour:
        add(head, "ellipse", z, cx=x, cy=y + r * .03, rx=r * .10, ry=r * .17, **{"class": colour})
    add(head, "ellipse", z, cx=x - r * .04, cy=y - r * .10, rx=r * .065, ry=r * .085, fill="#ffffff")


def beast_eye(root: ET.Element, head: ET.Element, shapes: list[ET.Element]) -> None:
    css = " ".join(st.text for st in root.iter(f"{NS}style"))
    name = "c-eye" if any("c-eye" in classes(e) for e in shapes) else "c-ink"
    for e in shapes:
        x, y, w, h = box(e)
        if name not in classes(e) or w > 2.6 or x > 42:  # past 42 it is the nose
            continue
        cx, cy = middle(e)
        z = float(e.get("data-z") or 44)
        head.remove(e)
        rx, ry = max(w * .62, 1.15), max(h * .7, 1.05)
        add(head, "ellipse", z, cx=cx, cy=cy, rx=rx + .4, ry=ry + .4, fill=INK)
        add(head, "ellipse", z, cx=cx, cy=cy, rx=rx, ry=ry, **{"class": name})
        colour = re.search(rf"\.{name}\s*\{{[^}}]*?fill:(#[0-9a-fA-F]{{6}})", css)
        if colour and rgb(colour[1]).max() < .5:
            add(head, "ellipse", z, cx=cx - .3, cy=cy - .3, rx=.45, ry=.45, fill="#ffffff")


GLOW = ("flame", "gem", "rune", "glow", "orb", "crystal", "spark", "magic", "potion", "moon", "ember", "spirit",
        "soul", "light", "eye", "lamp", "fire", "star")


def accents(root: ET.Element) -> list[str]:
    """Glowing parts take the design's amber, cyan or violet, whichever is nearest to their own hue."""
    out = set()
    used = {k for e in root.iter() for k in (e.get("class") or "").split()}

    def swap(m: re.Match) -> str:
        name, colour = m[1], m[2]
        if name not in used or name.endswith("-sh") or not any(g in name for g in GLOW):
            return m[0]
        hue, sat, val = colorsys.rgb_to_hsv(*rgb(colour))
        if val < .45 or sat < .12:
            return m[0]
        new = "#ffb13d" if hue < .2 or hue > .94 else "#4fe6d4" if hue < .62 else "#b678ff"
        out.add(new)
        return m[0].replace(colour, new)

    for st in root.iter(f"{NS}style"):
        st.text = re.sub(r"\.(c-[\w-]+)\s*\{[^}]*?fill:(#[0-9a-fA-F]{6})", swap, st.text)
    return sorted(out)


def rgb(colour: str) -> np.ndarray:
    return np.array([int(colour[i:i + 2], 16) / 255 for i in (1, 3, 5)])


# --- light --------------------------------------------------------------------------------------------------------

def grey(m: np.ndarray) -> Image.Image:
    return Image.fromarray((np.clip(m, 0, 1) * 255).astype("uint8"))


@functools.lru_cache(1)
def grain(n: int) -> np.ndarray:
    """Soft brush texture from a fixed seed, so a second run gives the same bytes."""
    rng = np.random.default_rng(7)
    layer = lambda k: np.asarray(grey(rng.random((k, k))).resize((n, n), Image.Resampling.BICUBIC)) / 255 - .5
    return layer(14) * .16 + layer(48) * .08


def light(im: Image.Image, glow: list[str]) -> Image.Image:
    """Cool shade at the lower right, pale moonlit rim at the upper left, ink around the figure, halo on glows."""
    n, u = im.width, SS
    a = np.asarray(im.convert("RGBA")).astype(float) / 255
    alpha = a[..., 3]
    shift = lambda m, dx, dy: np.roll(np.roll(m, round(dy * u), 0), round(dx * u), 1)
    inner = np.asarray(grey(alpha > .6).filter(ImageFilter.MinFilter(2 * round(2.5 * u) + 1))) / 255
    rim = (np.clip(inner - shift(inner, 3, 3), 0, 1) * .62)[..., None]
    shade = np.asarray(grey(inner - shift(inner, -13, -10)).filter(ImageFilter.GaussianBlur(4 * u))) / 255 * inner * .62
    shade = shade[..., None]
    lum = a[..., :3].mean(-1, keepdims=True)
    c = (lum + (a[..., :3] - lum) * .80) * .93  # muted
    yy, xx = np.mgrid[0:n, 0:n] / n
    c = c * (1.16 - .30 * yy - .10 * xx + grain(n))[..., None]
    c = c * (1 - shade) + np.array([.13, .14, .30]) * shade
    c = c * (1 - rim) + np.array([.80, .90, 1.]) * rim
    out = Image.new("RGBA", im.size, INK)
    out.putalpha(grey(alpha > .5).filter(ImageFilter.MaxFilter(2 * round(1.2 * u) + 1)).filter(ImageFilter.GaussianBlur(.5 * u)))
    out.alpha_composite(Image.fromarray((np.clip(np.dstack([c, alpha]), 0, 1) * 255).astype("uint8"), "RGBA"))
    lit = {g: (np.abs(a[..., :3] - rgb(g)).sum(-1) < .05) & (alpha > .9) for g in glow}
    if not any(m.any() for m in lit.values()):
        return out
    any_lit = np.any(list(lit.values()), axis=0)
    halo = np.asarray(grey(any_lit).filter(ImageFilter.MaxFilter(3)).filter(ImageFilter.GaussianBlur(5 * u))) / 255
    col = sum((np.asarray(grey(m).filter(ImageFilter.MaxFilter(3)).filter(ImageFilter.GaussianBlur(6 * u))) / 255)[..., None]
              * rgb(g) for g, m in lit.items())
    k = np.clip(halo * 1.5, 0, .62)
    tint = col / np.maximum(col.max(-1, keepdims=True), 1e-3)
    core = np.asarray(out).astype(float) / 255
    base = np.where(core[..., 3:] > .02, core[..., :3], tint)
    c = base + (tint - base) * (k * .55)[..., None]
    c = np.where(any_lit[..., None], np.clip(a[..., :3] * 1.05 + .06, 0, 1), c)
    return Image.fromarray((np.clip(np.dstack([c, np.maximum(core[..., 3], k * .8)]), 0, 1) * 255).astype("uint8"), "RGBA")


# --- files --------------------------------------------------------------------------------------------------------

def draw(role: str) -> bytes:
    """The role's stand-in as WebP bytes."""
    fix = FIX.get(role, {})
    tree = ET.parse(SPRITES / role / f"{role}.rig.svg")
    root = tree.getroot()
    tracks = chibi(root, fix)
    glow = accents(root)
    with tempfile.TemporaryDirectory() as tmp:
        rig, anim, out = Path(tmp, f"{role}.rig.svg"), Path(tmp, f"{role}.anim.json"), Path(tmp, "out")
        tree.write(rig)
        anim.write_text(json.dumps({
            "schema": "codeart2d.rig_anim.v1", "rig": rig.name, "states": {"idle": "still"}, "entry_reference": "still",
            "clips": {"still": {"frames": 1, "loop": False, "duration_ms": 100, "ease": "linear", "tracks": tracks}}}))
        r = subprocess.run([sys.executable, str(RIG_ANIMATE), "--rig", str(rig), "--anim", str(anim), "--route", "vector",
                            "--zoom", str(ZOOM), "--outline", "none", "--output-dir", str(out)], capture_output=True, text=True)
        frames = sorted(out.glob("frames/*.png"))  # exit 4 publishes the frame with a loop check failed: no loop here
        if len(frames) != 1:
            raise RuntimeError(f"{role}: rig_animate exit {r.returncode}: {(r.stderr or r.stdout).strip()[-300:]}")
        im = Image.open(frames[0]).convert("RGBA")
    solid = im.getchannel("A").point(lambda v: 255 * (v > 127)).getbbox()
    n, feet = round(SIZE * SS), round(FEET * SS)
    left, top = round(32 * ZOOM - n / 2), solid[3] - feet
    if solid[0] < left or solid[1] < top or solid[2] > left + n:
        raise RuntimeError(f"{role}: the figure does not fit: {solid} in x {left} to {left + n}, y from {top}")
    im = light(im.crop((left, top, left + n, top + n)), glow).resize((SIZE, SIZE), Image.Resampling.LANCZOS)
    buf = io.BytesIO()
    im.save(buf, "WEBP", quality=88, method=6)
    return buf.getvalue()


def file_problems(role: str, data: bytes) -> list[str]:
    """The file rule, as far as a program can see it."""
    im = Image.open(io.BytesIO(data))
    if im.format != "WEBP" or im.size != (SIZE, SIZE) or im.mode != "RGBA":
        return [f"{role}: {im.format} {im.size} {im.mode}, not a {SIZE} x {SIZE} px WebP with transparency"]
    out = []
    a = np.asarray(im.getchannel("A"))
    if max(a[0].max(), a[-1].max(), a[:, 0].max(), a[:, -1].max()) > 0:
        out.append(f"{role}: something touches the edge")
    rows = np.flatnonzero((a > 127).any(1))
    if not len(rows) or abs(rows[-1] + 1 - FEET) > 2:
        out.append(f"{role}: feet on y {rows[-1] + 1 if len(rows) else 'none'}, not {FEET}")
    if len(data) > MAX_BYTES:
        out.append(f"{role}: {len(data)} B, more than {MAX_BYTES}")
    return out


def need_forge() -> None:
    if not RIG_ANIMATE.is_file():
        sys.exit(f"error: agent-sprite-forge {FORGE_VERSION} is missing: no {RIG_ANIMATE}\n"
                 "Install that version of the plugin; another version may draw other bytes.")


def draw_all(ids: list[str]) -> dict[str, bytes]:
    need_forge()
    with ProcessPoolExecutor(WORKERS) as ex:
        return dict(zip(ids, ex.map(draw, ids)))


def row(role: str, ids: list[str], data: bytes) -> dict:
    return {"role_id": role, "source": source(role, ids), "status": "stand-in",
            "sha256": hashlib.sha256(data).hexdigest(), "open_points": OPEN.get(role, "")}


def read_manifest() -> list[dict]:
    return json.loads(MANIFEST.read_text(encoding="utf-8")) if MANIFEST.is_file() else []


def make_stand_ins() -> int:
    ids = roles()
    made = draw_all(ids)
    if bad := [p for i in ids for p in file_problems(i, made[i])]:
        print("\n".join(bad), file=sys.stderr)
        return 1
    folder = OUT / "stand-in"
    folder.mkdir(parents=True, exist_ok=True)
    for i, data in made.items():
        (folder / f"{i}.webp").write_bytes(data)
    kept = {r["role_id"]: r for r in read_manifest() if r["status"] != "stand-in"}  # a drawn still owns its row
    MANIFEST.parent.mkdir(parents=True, exist_ok=True)
    MANIFEST.write_text(json.dumps([kept.get(i) or row(i, ids, made[i]) for i in ids], indent=1) + "\n", encoding="utf-8")
    if not (OUT / "index.json").exists():
        (OUT / "index.json").write_text("[]\n", encoding="utf-8")
    print(f"{len(made)} stand-ins, {sum(map(len, made.values())):,} B")
    return 0


def check_stand_ins() -> int:
    ids, folder, bad = roles(), OUT / "stand-in", []
    files = {f.stem: f.read_bytes() for f in sorted(folder.glob("*.webp"))}
    bad += [f"{i}: no stand-in" for i in ids if i not in files]
    bad += [f"{f.name}: not a role's stand-in" for f in sorted(folder.glob("*")) if f.suffix != ".webp" or f.stem not in ids]
    for i, data in files.items():
        bad += file_problems(i, data)
    made = draw_all(ids)
    bad += [f"{i}: other bytes when made again" for i in ids if i in files and files[i] != made[i]]
    rows = read_manifest()
    if [r["role_id"] for r in rows] != ids:
        bad.append(f"{MANIFEST.name}: {len(rows)} rows, not one for each of the {len(ids)} roles in roster order")
    for r in rows:
        if r["status"] == "stand-in" and r["role_id"] in files and r != row(r["role_id"], ids, files[r["role_id"]]):
            bad.append(f"{r['role_id']}: its manifest row differs from its file")
    print("\n".join(bad) if bad else f"OK: {len(files)} stand-ins, {sum(map(len, files.values())):,} B, "
          "same bytes when made again, manifest matches")
    return 1 if bad else 0


# --- Virgo's catalogue picture --------------------------------------------------------------------------------------

DOCS = REPO / "docs/delivery/WI-20261225-03"
ITEM_DOCS = REPO / "docs/discovery/werewolf-chase/wi-20261225-03"
CUTS = REPO / "art/work/normal-look/cuts"  # git-ignored
CELL_X, CELL_Y, CUT = 65.84, 73.0, (66, 61)  # the catalogue's grid, and one figure without its label, px


def catalogue_cut(role: str, ids: list[str], catalogue: Image.Image) -> Image.Image:
    """The figure at the role's place. The printed numbers are often wrong, so only the place counts (A-891)."""
    line, place = map(int, re.findall(r"\d+", source(role, ids)))
    x, y = round(47 + CELL_X * (place - 1) - CUT[0] / 2), round(158 + CELL_Y * (line - 1) - 67)
    return catalogue.crop((x, y, x + CUT[0], y + CUT[1]))


def cut_catalogue() -> int:
    ids = roles()
    catalogue = Image.open(ITEM_DOCS / "reference/style-catalogue.webp").convert("RGB")
    drawn = [i for i in ids if not "I141" <= i <= "I160"]
    CUTS.mkdir(parents=True, exist_ok=True)
    w, h, columns = 236, 142, 10
    board = Image.new("RGB", (columns * w, 34 + math.ceil(len(drawn) / columns) * h), "#3b4152")
    q, font = ImageDraw.Draw(board), ImageFont.truetype("/System/Library/Fonts/Supplemental/Arial Bold.ttf", 14)
    q.text((8, 8), "WI-20261225-03: each figure of Virgo's catalogue picture beside the stand-in of its role", font=font, fill="#fff")
    for k, role in enumerate(drawn):
        cut = catalogue_cut(role, ids, catalogue)
        cut.resize((CUT[0] * 8, CUT[1] * 8), Image.Resampling.LANCZOS).save(CUTS / f"{role}.png")
        x, y = k % columns * w, 34 + k // columns * h
        board.paste(cut.resize((122, 113), Image.Resampling.LANCZOS), (x + 4, y))
        stand_in = Image.open(OUT / "stand-in" / f"{role}.webp").convert("RGBA").resize((113, 113), Image.Resampling.LANCZOS)
        board.paste(stand_in, (x + 122, y), stand_in)
        q.text((x + 118, y + 124), role, font=font, fill="#fff", anchor="mm")
    out = DOCS / "review/catalogue-cuts.png"
    board.save(out, optimize=True)
    print(f"{len(drawn)} cuts in {CUTS}, board {out}")
    return 0


# --- the scene ------------------------------------------------------------------------------------------------------
# What a piece must be, from src/arena/road-scene.ts. File px, 1.5 for each stage px. The plan of the 16 pieces is
# docs/delivery/WI-20261225-03/design/scene-plan.md.

SCENE = {"s1": ["road", "s1-far", "s1-near", "fog-road", "fog-near"],
         **{f"s{n}": [f"s{n}-far", f"s{n}-near"] for n in range(2, 6)},
         "landmarks": ["arch-start", "bridge", "arch-finish"]}
SCENE_BYTES = 3_500_000           # NFR-183, all pieces
KERBS, KERB = 770, 18             # far kerb's upper edge to near kerb's lower edge; one kerb
ROW_LINES = (160, 259, 362, 464)  # stage px, ROAD.lines in src/arena/road.ts; the far kerb's upper edge is at 54
STONE = 0x7A                      # the lightest stone, so the golden ring keeps 3:1 on it
GATES = DOCS / "art-gates.md"
WORDS = ITEM_DOCS / "virgo-answers.md"  # his answers, word for word


def height_rule(piece: str, width: int) -> int:
    """A repeating piece's height: what shows, plus a tenth of its width for the slope."""
    return width // 10 + (KERBS if piece in ("road", "fog-road") else 273 if piece.endswith("far") else 230)


def seam(a: np.ndarray) -> float:
    """The mean colour step across a join, over the step between neighbouring columns inside the piece."""
    c = a.astype(float)
    c[..., :3] *= c[..., 3:] / 255  # an empty pixel has no colour
    drop = a.shape[1] // 10
    step = lambda p, q: np.abs(p - q)[(p[:, 3] > 0) & (q[:, 3] > 0)].mean()
    inside = np.mean([step(c[:, x], c[:, x + 1]) for x in range(0, a.shape[1] - 1, 7)])
    return step(c[drop:, -1], c[:-drop, 0]) / max(inside, .05)


def scene_problems(piece: str, data: bytes) -> list[str]:
    im = Image.open(io.BytesIO(data))
    if im.format != "WEBP":
        return [f"{piece}: {im.format}, not a WebP"]
    a = np.asarray(im.convert("RGBA"))
    h, w = a.shape[:2]
    if piece in SCENE["landmarks"]:
        foot = np.flatnonzero((a[-6:, :, 3] > 127).any(0))
        if len(foot) and abs((foot[0] + foot[-1] + 1) / 2 - w / 2) <= w * .05 and h >= 150:
            return []
        return [f"{piece}: {w} x {h} px does not stand on its bottom centre, or is under 150 px high"]
    least = height_rule(piece, w)
    if w % 10 or w > 1920 or h < least or (piece in ("road", "fog-road") and h != least):
        return [f"{piece}: {w} x {h} px; the width is a multiple of 10 up to 1920, the height {least}"]
    out = []
    y, x = np.mgrid[0:h, 0:w]
    r = y - .1 * x  # height below the kerb's line that starts at the top left corner
    if piece.endswith("far"):
        if a[..., 3].min() < 255:
            out.append(f"{piece}: not opaque")
    elif a[..., 3][r < -2].max() > 8:
        out.append(f"{piece}: something stands over the kerb's line")
    if piece == "road":
        stone = (r > KERB + 3) & (r < KERBS - KERB - 3)
        for line in ROW_LINES:
            stone &= np.abs(r - (line - 54) * 1.5) > 9
        lightest = np.percentile((a[..., :3] @ np.array([.2126, .7152, .0722]))[stone], 99.9)
        if lightest > STONE:
            out.append(f"road: its lightest stones are {lightest:.0f} of 255, more than {STONE}")
    if (ratio := seam(a)) > 1.5:
        out.append(f"{piece}: a visible seam, {ratio:.2f} times the step inside the piece (at most 1.5)")
    return out


def approved(gates: str, words: str) -> set[str]:
    """What has a row `| name | YYYY-MM-DD | "his words" |` whose quote stands in Virgo's recorded answers."""
    out, plain = set(), " ".join(words.split())
    for line in gates.splitlines():
        cell = [c.strip() for c in line.strip().strip("|").split("|")]
        if not line.lstrip().startswith("|") or len(cell) != 3 or not re.fullmatch(r"\d{4}-\d\d-\d\d", cell[1]):
            continue
        quote = re.search(r'"(.+?)"', cell[2])
        if quote and f'"{" ".join(quote[1].split())}"' in plain:
            out.add(cell[0])
    return out


def check_scene(groups: list[str]) -> int:
    if unknown := [g for g in groups if g not in SCENE]:
        raise ValueError(f"unknown: {', '.join(unknown)}; use {', '.join(SCENE)} or all")
    yes = approved(GATES.read_text(encoding="utf-8") if GATES.exists() else "", WORDS.read_text(encoding="utf-8"))
    files = {f.stem: f.read_bytes() for f in sorted((OUT / "scene").glob("*.webp"))}
    bad = [f"{g}: {GATES.name} quotes no words of Virgo for it" for g in groups if g not in yes]
    for piece in (p for g in groups for p in SCENE[g]):
        bad += scene_problems(piece, files[piece]) if piece in files else [f"{piece}: no file"]
    bad += [f"{p}.webp: not a scene piece" for p in files if p not in sum(SCENE.values(), [])]
    if (total := sum(map(len, files.values()))) > SCENE_BYTES:
        bad.append(f"{total:,} B, more than {SCENE_BYTES:,}")
    print("\n".join(bad) if bad else f"OK: {', '.join(groups)}; {len(files)} pieces, {total:,} B")
    return 1 if bad else 0


# --- the painted characters (AC-FE-13) ------------------------------------------------------------------------------
# tools/art/sheet_cut makes them; its numpy helpers are loaded only when needed.

GATE_NOTES = REPO / "art/themes/normal/gate"
DRAFTS = REPO / "art/work/normal-look/roles"
FIRST_8 = ["V001", "V018", "V050", "W076", "W082", "I131", "I144", "N180"]
# Faults Virgo saw or was told of before he approved the role.
KNOWN = {"V018": {"3.1": "no staff in idle W and E", "1.3": "long braids", "4.1": "SW mirrored from SE"},
         "N180": {"1.3": "long loose hair"},
         "I131": {"4.1": "SE mirrored from SW", "run": "three running poses, one held twice"},
         "I144": {"run": "two running poses, each held twice"},
         "W082": {"4.1": "SE mirrored from SW", "3.4": "a faint star mark on the belt in victory"}}


def batches() -> dict[str, list[str]]:
    rest = [i for i in roles() if i not in FIRST_8]
    return {"first-8": FIRST_8, "1": rest[:47], "2": rest[47:94], "3": rest[94:141], "4": rest[141:]}


def chosen(text: str) -> list[str]:
    """Roles named one by one, by batch, or all."""
    known, ids = batches(), roles()
    out = set()
    for part in text.split(","):
        if part != "all" and part not in known and part not in ids:
            raise ValueError(f"unknown: {part}; use role ids, {', '.join(known)} or all")
        out |= set(ids if part == "all" else known.get(part, [part]))
    return [i for i in ids if i in out]


def his_figure(role: str) -> Image.Image:
    """Virgo's catalogue figure, or today's design for I141 to I160."""
    if "I141" <= role <= "I160":
        return Image.open(OUT / "stand-in" / f"{role}.webp")
    cut = catalogue_cut(role, roles(), Image.open(ITEM_DOCS / "reference/style-catalogue.webp").convert("RGB"))
    return cut.resize((CUT[0] * 4, CUT[1] * 4), Image.Resampling.LANCZOS)


def height_of(role: str) -> int:
    """The body's height in the 256 px cell, hat included. In the catalogue picture a standing adult is 48 px: 200 here."""
    if "I141" <= role <= "I160":
        rows = np.flatnonzero((np.asarray(his_figure(role).getchannel("A")) > 127).any(1))
        return int(np.clip(rows[-1] + 1 - rows[0], 130, 228))
    cut = np.asarray(catalogue_cut(role, roles(), Image.open(ITEM_DOCS / "reference/style-catalogue.webp").convert("RGB"))).astype(int)
    middle = cut[:, 20:46]
    top = int(np.argmax((np.abs(middle - middle[0].mean(0)).sum(-1) > 70).sum(1) >= 3))
    return int(np.clip((CUT[1] - 9 - top) * 200 / 48, 130, 228))


def sheet_files():
    folder = str(Path(__file__).parent / "sheet_cut")
    if folder not in sys.path:
        sys.path.insert(0, folder)
    import files
    return files


def approved_roles() -> set[str]:
    yes = approved(GATES.read_text(encoding="utf-8") if GATES.exists() else "", WORDS.read_text(encoding="utf-8"))
    return {i for i in roles() if i in yes} | {i for b, members in batches().items() if b in yes for i in members}


def digest_of(data: dict[str, bytes]) -> str:
    return hashlib.sha256(b"".join(data[n] for n in sorted(data))).hexdigest()


def role_row(role: str, ids: list[str], data: dict[str, bytes], notes: dict) -> dict:
    return {"role_id": role, "source": f"{source(role, ids)}; sheet {notes['sheet']['file']}", "status": "approved",
            "sha256": digest_of(data), "open_points": "; ".join(KNOWN.get(role, {}).values())}


def role_problems(role: str, data: dict[str, bytes]) -> list[str]:
    """The numbers read from the files themselves, and every point of the gate settled."""
    files = sheet_files()
    path = GATE_NOTES / f"{role}.json"
    if not path.is_file():
        return [f"{role}: no gate notes {path.name}"]
    notes = json.loads(path.read_text(encoding="utf-8"))
    if notes["files_sha256"] != digest_of(data):
        return [f"{role}: its gate notes are about other files; cut and look again"]
    try:
        bad = files.faults(files.measure(data, notes["sheet"]["background"]), "run" in notes["sheet"])
        if "run" in KNOWN.get(role, {}):
            bad = [b for b in bad if not b.startswith("the legs hardly move")]
        for name in files.FILES:
            files.frames(data[name], name)
    except ValueError as e:
        return [f"{role}: {e}"]
    for point in files.GATE:
        result = notes["gate"].get(point, {}).get("result")
        if result != "pass" and not (result == "fail" and point in KNOWN.get(role, {})):
            bad.append(f"gate {point} is {result or 'missing'}: {files.GATE[point][1]}")
    return [f"{role}: {b}" for b in bad]


def approve(text: str) -> int:
    """Nothing reaches the game's folder before Virgo's words are recorded (R-005)."""
    files, ids, wanted = sheet_files(), roles(), chosen(text)
    if missing := [i for i in wanted if i not in approved_roles()]:
        raise RuntimeError(f"{GATES.name} quotes no words of Virgo for {', '.join(missing)} that {WORDS.name} holds")
    cut = {i: files.read_role(DRAFTS / i) for i in wanted}
    if bad := [p for i, data in cut.items() for p in role_problems(i, data)]:
        print("\n".join(bad), file=sys.stderr)
        return 1
    rows = {r["role_id"]: r for r in read_manifest()}
    for i, data in cut.items():
        for old in (OUT / i).glob("*"):
            old.unlink()
        files.write_role(OUT / i, data)
        rows[i] = role_row(i, ids, data, json.loads((GATE_NOTES / f"{i}.json").read_text(encoding="utf-8")))
    MANIFEST.write_text(json.dumps([rows[i] for i in ids], indent=1) + "\n", encoding="utf-8")
    (OUT / "index.json").write_text(json.dumps([i for i in ids if rows[i]["status"] == "approved"]) + "\n", encoding="utf-8")
    print(f"in the game's folder: {', '.join(wanted)}")
    return 0


def check_roles(wanted: list[str]) -> int:
    files, ids, yes, bad = sheet_files(), roles(), approved_roles(), []
    there = {d.name: d for d in sorted(OUT.iterdir()) if d.is_dir() and d.name not in ("stand-in", "scene")}
    rows = {r["role_id"]: r for r in read_manifest()}
    bad += [f"{i}: no files in {OUT.name}" for i in wanted if i not in there]
    first = whole = 0
    for i, folder in there.items():
        if i not in ids:
            bad.append(f"{i}: not a role")
            continue
        if i not in yes:
            bad.append(f"{i}: {GATES.name} quotes no words of Virgo for it or its batch")
        names = {f.name for f in folder.iterdir()}
        if names != {f"{n}.webp" for n in files.FILES}:
            bad.append(f"{i}: holds {', '.join(sorted(names))}, not exactly the five files")
            continue
        data = files.read_role(folder)
        first += sum(len(data[n]) for n in files.FIRST)
        whole += sum(map(len, data.values()))
        if i in wanted:
            bad += role_problems(i, data)
        if not rows[i]["status"] == "approved" or rows[i]["sha256"] != digest_of(data):
            bad.append(f"{i}: its manifest row differs from its files")
        bad += [f"{i}: no {n} in review/{i}" for n in ("board.png", "run.mp4") if not (DOCS / "review" / i / n).is_file()]
    listed = json.loads((OUT / "index.json").read_text(encoding="utf-8"))
    if listed != [i for i in ids if i in there]:
        bad.append("index.json does not list exactly the roles in the folder")
    if first > files.MAX_FIRST_ALL:
        bad.append(f"{first:,} B before a race, more than {files.MAX_FIRST_ALL:,}")
    if whole > files.MAX_ALL:
        bad.append(f"{whole:,} B for all roles, more than {files.MAX_ALL:,}")
    known = [f"{i}: known fault, {why}" for i in wanted for why in KNOWN.get(i, {}).values() if i in there]
    print("\n".join(bad) if bad else "\n".join([*known, f"OK: {len(wanted)} roles checked; {len(there)} in the folder, {first:,} B before a race, {whole:,} B in all"]))
    return 1 if bad else 0


def main(argv=None) -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    what = ap.add_mutually_exclusive_group(required=True)
    what.add_argument("--make-stand-ins", action="store_true")
    what.add_argument("--check-stand-ins", action="store_true")
    what.add_argument("--cut-catalogue", action="store_true")
    what.add_argument("--approve", metavar="ROLES")
    what.add_argument("--check", action="store_true")
    what.add_argument("--check-scene", metavar="PLACES")
    what.add_argument("--self-test", action="store_true")
    ap.add_argument("--approved", metavar="ROLES", help="with --check")
    a = ap.parse_args(argv)
    if a.check != bool(a.approved):
        ap.error("--check needs --approved, and --approved needs --check")
    try:
        if a.approve:
            return approve(a.approve)
        if a.check:
            return check_roles(chosen(a.approved))
        if a.check_scene:
            return check_scene(list(SCENE) if a.check_scene == "all" else a.check_scene.split(","))
        return (self_test if a.self_test else cut_catalogue if a.cut_catalogue else
                make_stand_ins if a.make_stand_ins else check_stand_ins)()
    except (RuntimeError, OSError, ValueError) as e:
        print(f"error: {e}", file=sys.stderr)
        return 1


def self_test() -> int:
    """The parts that do not need the plugin: roles, faces, geometry and the file rule."""
    ids = roles()
    assert len(ids) == 195 and (set(FIX) | set(OPEN)) <= set(ids)
    assert source("V001", ids) == "style-catalogue.webp row 1, place 1"
    assert source("I161", ids) == "style-catalogue.webp row 8, place 1"
    assert source("N195", ids) == "style-catalogue.webp row 9, place 15"
    assert source("I141", ids) == "public/art/sprites/I141/I141.rig.svg"

    m = scaled(2, 3, (32, GROUND), (32, GROUND))
    assert (m[0] * 32 + m[1], m[2] * GROUND + m[3]) == (32, GROUND), "the feet stay in place"
    assert box(ET.Element(f"{NS}path", d="M1 2 L4 6 Z")) == (1, 2, 3, 4)
    assert box(ET.Element(f"{NS}path", d="M1 2 h3")) is None

    def head(role: str) -> list[ET.Element]:
        root = ET.parse(SPRITES / role / f"{role}.rig.svg").getroot()
        chibi(root, FIX.get(role, {}))
        return list(next(g for g in root.iter() if g.get("id") == "head"))
    white = lambda role: sum(e.get("fill") == "#ffffff" for e in head(role))
    assert white("V001") == 2, "one side-view eye becomes a pair"
    assert white("V017") == 0 and sum(e.get("fill") == INK for e in head("V017")) == 2, "shut eyes stay shut"
    assert sum("c-eye" in classes(e) for e in head("W076")) == 1, "a wolf keeps one eye"

    def file(feet: int = FEET, left: int = 80, size: int = SIZE) -> bytes:
        im = Image.new("RGBA", (size, size))
        im.paste((90, 90, 90, 255), (left, 40, 176, feet))
        buf = io.BytesIO()
        im.save(buf, "WEBP", lossless=True)
        return buf.getvalue()
    assert file_problems("X", file()) == []
    assert "feet" in file_problems("X", file(feet=230))[0]
    assert "edge" in file_problems("X", file(left=0))[0]
    assert "not a 256" in file_problems("X", file(size=128))[0]

    im = Image.new("RGBA", (384, 384))
    im.paste((120, 90, 60, 255), (150, 60, 230, 360))
    grain.cache_clear()
    first = light(im, []).tobytes()
    grain.cache_clear()
    assert first == light(im, []).tobytes(), "the same picture on a second run"

    picture = Image.fromarray(np.arange(1344 * 756, dtype="uint32").view("uint8").reshape(756, 1344, 4)[..., :3].copy())
    at = lambda role: catalogue_cut(role, ids, picture).getpixel((0, 0))
    assert at("V001") == picture.getpixel((14, 91)) and at("N195") == picture.getpixel((round(47 + 65.84 * 14 - 33), 675))

    def piece(name: str, w: int = 450, ramp: int = 0, base: int = 60, over: int = 0) -> bytes:
        """A made-up rough piece that repeats along the slope; with a ramp its two ends differ."""
        h = height_rule(name, w)
        y, x = np.mgrid[0:h, 0:w]
        c = base + np.random.default_rng(1).integers(0, 12, w)[x] + 8 * np.sin((y - .1 * x) / 9) + ramp * x / w
        clear = (y - .1 * x < -over) & (not name.endswith("far"))
        buf = io.BytesIO()
        Image.fromarray(np.dstack([c, c, c, np.where(clear, 0, 255)]).astype("uint8"), "RGBA").save(buf, "WEBP", lossless=True)
        return buf.getvalue()
    for name in ("road", "s1-far", "s3-near", "fog-road", "fog-near"):
        assert scene_problems(name, piece(name)) == [], name
        assert "seam" in scene_problems(name, piece(name, ramp=40))[-1], name
    assert "lightest stones" in scene_problems("road", piece("road", base=130))[0]
    assert "over the kerb" in scene_problems("s1-near", piece("s1-near", over=20))[0]
    assert "multiple of 10" in scene_problems("s1-far", piece("s1-far", w=455))[0]
    sizes = [len(b) for b in batches().values()]
    assert sizes == [8, 47, 47, 47, 46] and sorted(sum(batches().values(), [])) == sorted(ids)
    assert chosen("first-8,I141")[-2:] == ["I144", "N180"] and len(chosen("all")) == 195
    assert height_of("V050") < height_of("V001"), "a child is shorter"
    words = 'He said: "Yes, use this place"'
    assert approved('| s1 | 2027-01-02 | "Yes, use this place" |', words) == {"s1"}
    assert approved('| s1 | 2027-01-02 | "Yes, all of it" |\n| s2 | 2027-01-02 | approved |', words) == set()
    print("self-test OK")
    return 0


if __name__ == "__main__":
    sys.exit(main())
