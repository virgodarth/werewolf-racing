#!/usr/bin/env python3
"""Build forge prompts for the New Year market layers and animation sheets, and fit the takes (WI-20261223-02 AC-FE-38).

Usage:
  layer_prompt.py --asset NAME [--setting s1] --out <new -in dir>     write prompt.txt and ref-plate.png (style only)
  layer_prompt.py --asset NAME [--setting s1] --check-only            the call ceiling and disk rules alone
  layer_prompt.py --fit <take dir> --asset NAME --out <file.webp>     key, crop, scale, tile and save one asset
  layer_prompt.py --list
  layer_prompt.py --self-test

NAME is a layer (far-sky, far-roofs, mid, fence, near; far for S2 to S4) or an animation asset (crowd, lion, awning,
lantern, branch-peach, branch-mai, branch-kumquat, sun, cloud-1, cloud-2, cloud-3, petal, sparkle, lixi). Takes go
under the main checkout's art/work/layers-newyear/<setting>/<name>/ or art/work/anim-newyear/<name>/ (A-800), so
check_sheets.py --kinds counts them as layer or anim calls. The plate goes to the image model as a style reference
only (A-751, FR-265): never an edit base, and no prompt describes its composition.

Sizes are 1080p file pixels: 1.5 x the stage px of the design spec. A transparent asset is drawn on flat magenta
#FF00FF and keyed out; layers are scaled with a box filter (generated at about 2x, A-742), alpha cut at 50% so the
pixel edge stays crisp, and their left and right edges cross-faded over 32 px so the tile has no seam.
A refusal prints "<name> <detail>" and exits 1, writing nothing.
"""
from __future__ import annotations

import argparse
import contextlib
import io
import json
import shutil
import sys
import tempfile
from pathlib import Path

from PIL import Image

sys.path.insert(0, str(Path(__file__).parent))
import sheet_prompt as sp  # noqa: E402

REPO = sp.REPO
REF_REL = "docs/delivery/WI-20261223-02/design/reference"
PLATE = next((r / REF_REL / "virgo-tet-market-plate.webp" for r in (REPO, sp.MAIN)
              if (r / REF_REL / "virgo-tet-market-plate.webp").is_file()), REPO / REF_REL / "virgo-tet-market-plate.webp")
MAX_CALLS = 368  # NFR-111 (A-749): sheets, layers and animation sheets since the item's start line
SCALE = 1.5      # stage px to 1080p file px
KEY = (255, 0, 255)
SEAM = 32

STYLE = ("Pixel art, 2D side view, Vietnamese Tết market at golden-hour sunset, ochre plaster shophouses with "
         "terracotta tile roofs and teal wooden shutters, red paper lantern strings, peach blossom (hoa đào) and yellow "
         "apricot blossom (hoa mai), kumquat pots, striped stall awnings, bánh chưng and watermelons, warm light, clean "
         "1 px dark-brown outline #603B32, limited palette, flat colour with soft cel shading, crisp pixels, seamless "
         "horizontal tile.")
RENDER = ("Pixel art, clean 1 px dark-brown outline #603B32, limited palette, flat colour with soft cel shading, "
          "crisp pixels.")
NEGATIVE = ("photorealism, 3D rendering, realistic anatomy, dark atmosphere, horror, dull colours, excessive details, "
            "sharp angular shapes, inconsistent art styles, cluttered UI, heavy textures, cyberpunk, generic pan-Asian "
            "architecture, pagodas, torii gates, Chinese or Japanese signage, inaccurate Vietnamese costumes, watermarks, "
            "signatures, blurry assets, text, letters, numbers, UI elements, chibi figures, neon, night sky, darkening "
            "dusk-purple sky")
NO_FIGURES = "characters or animals in the layer"

# name: (kind, file height px, transparent, frames, cell (w, h) px or None, subject, extra negatives, byte line, part)
LAYERS = {
    "far-sky": (222, False, "a sunset sky gradient from soft violet at the top to warm peach at the bottom with a few "
                "small clouds near the top; no buildings, no sun"),
    "far-roofs": (222, True, "a row of distant terracotta tile roofs and gables of a Vietnamese street seen from far "
                  "away, low on the image, the sky above them left empty; no sun"),
    "far": (222, False, "a sunset sky from violet to peach over distant terracotta roofs and gables; no sun"),
    "mid": (228, True, "the ground floors and upper floors of ochre plaster shophouses with teal shutters, wooden "
            "market stall frames and counters with goods, tree trunks and flower and kumquat pots; along the bottom a "
            "plain shadowed wall band with nothing in front of it; red lantern strings without lanterns; no people, "
            "no fence, no awning canvas, no tree canopies"),
    "fence": (64, True, "one long low wooden village fence with two rails and posts, seen from the side, alone"),
    "near": (56, False, "a strip of grass with pink peach and yellow mai flowers, bánh chưng parcels and green "
             "watermelons along the ground"),
}
ANIMS = {
    "crowd": (6, (96, 72), "a group of 3 to 5 generic Vietnamese villagers in Tết dress (áo dài, áo bà ba, nón lá, a "
              "child) cheering and waving blank red pennants and red envelopes, facing front three-quarter, feet on "
              "the bottom edge", "flags with text or emblems, logos, a recognisable person", 300_000, "crowd"),
    "lion": (8, (165, 83), "a Vietnamese múa lân troupe facing right: a red, gold and jade lion head with a fur fringe "
             "and a small mirror, two dancers under a cloth body with their trousers showing, and a drummer with a "
             "trống on a strap, mid-dance", "Chinese dragon, long dragon body on poles, Japanese shishi", 150_000, "lion"),
    "awning": (4, (72, 24), "the scalloped front edge of a red and white striped canvas stall awning fluttering in "
               "the wind", "text on the awning", 60_000, "awnings"),
    "lantern": (1, (24, 33), "one round red paper lantern with gold caps and a gold tassel", "characters on the lantern",
                40_000, "lanterns"),
    "branch-peach": (1, (120, 105), "one peach blossom tree canopy, pink blossoms on dark branches, ending at a fork at "
                     "the bottom centre", "", 50_000, "branches"),
    "branch-mai": (1, (120, 105), "one hoa mai (yellow apricot blossom) tree canopy, yellow five-petal flowers on dark "
                   "branches, ending at a fork at the bottom centre", "", 50_000, "branches"),
    "branch-kumquat": (1, (120, 105), "one kumquat bush canopy with small orange fruit and green leaves, ending at a "
                       "fork at the bottom centre", "", 50_000, "branches"),
    "sun": (1, (66, 66), "a soft round sunset sun disc with a pixel halo", "", 30_000, "sunClouds"),
    "cloud-1": (1, (90, 27), "one small peach-pink pixel cloud", "", 10_000, "sunClouds"),
    "cloud-2": (1, (90, 27), "one small long peach-pink pixel cloud, a different shape", "", 10_000, "sunClouds"),
    "cloud-3": (1, (90, 27), "one small round peach-pink pixel cloud, another shape", "", 10_000, "sunClouds"),
    "petal": (2, (5, 5), "two tiny flower petals side by side: a pink peach petal and a yellow mai petal", "", 10_000,
              "petals"),
    "sparkle": (1, (3, 3), "one tiny gold four-point sparkle", "", 5_000, "sparkles"),
    "lixi": (2, (9, 12), "a red lucky envelope (lì xì) with a gold band, blank, shown twice: front, then flipped",
             "text on the envelope", 20_000, "lixi"),
}
BANDS = {"far-sky": (48, 196), "far-roofs": (48, 196), "far": (48, 196), "mid": (96, 248), "fence": (218.3, 261),
         "near": (619, 656)}


class Refused(Exception):
    pass


def work_dir(name: str, setting: str) -> Path:
    return sp.MAIN / ("art/work/layers-newyear" if name in LAYERS else "art/work/anim-newyear") / (
        f"{setting}/{name}" if name in LAYERS else name)


def prompt_text(name: str, setting: str = "s1") -> str:
    plate = ("The attached image is a STYLE REFERENCE ONLY: match its pixel-art rendering, palette and light, but do not "
             "copy, edit, trace or recreate its composition, its buildings or its layout. Draw a new street of your own.")
    if name in LAYERS:
        h, transparent, subject = LAYERS[name]
        top, bottom = BANDS[name]
        bg = (" Everything that is not the subject is solid flat magenta #FF00FF (it is cut out later)." if transparent
              else " Fill the whole image.")
        roofs = (" Keep the upper two thirds of the image empty magenta sky over most of the width." if name == "far-roofs"
                 else "")
        return (f"One wide horizontal strip for the {name} parallax layer of a 2D side-scrolling race, setting {setting} "
                f"(Chợ Tết, Tết market). It will be cut to a band {bottom - top:g} px tall and tiled side by side, so the "
                f"left and right edges must continue each other.\n\nSUBJECT\n{subject}.{roofs}{bg}\n\nSTYLE\n{STYLE}\n\n"
                f"{plate}\n\nNEGATIVE\n{NEGATIVE}, {NO_FIGURES}.\n\nNo painted words at all; a red banner, if any, is "
                f"blank. This is an original design.\n")
    frames, (w, h), subject, neg, _, _ = ANIMS[name]
    layout = (f"A horizontal row of exactly {frames} equal cells, side by side, the same subject in each cell as "
              f"successive animation frames of one loop, each cell's subject the same size and on the same baseline"
              if frames > 1 else "One single subject, centred, filling most of the image")
    return (f"A sprite for a 2D race game. {layout}. Shape about {w} by {h} (width by height) per cell.\n\nSUBJECT\n"
            f"{subject}.\n\nBACKGROUND\nSolid flat magenta #FF00FF everywhere around the subject (it is cut out "
            f"later); no ground, no shadow, no scenery.\n\nSTYLE\n{RENDER}\n\n{plate}\n\nNEGATIVE\n{NEGATIVE}"
            f"{', ' + neg if neg else ''}.\n\nNo painted words at all. This is an original design.\n")


def calls_in_span() -> int:
    return sp.span_calls()


def build(name: str, setting: str, out: Path | None) -> None:
    if name not in LAYERS and name not in ANIMS:
        raise Refused("unknown asset")
    if out is not None and out.exists():
        raise Refused(f"{out} exists")
    if (n := calls_in_span()) >= MAX_CALLS:
        raise Refused(f"the item's ledger span already holds {n} calls, {MAX_CALLS} allowed (NFR-111)")
    if (free := sp.free_bytes()) < 5 * sp.GIB:
        raise Refused(f"only {free / sp.GIB:.1f} GiB free, 5 GiB needed (A-700)")
    text = prompt_text(name, setting)
    if (w := sp.banned(text)):
        raise Refused(f"the prompt holds the banned words {w!r}")
    if out is None:
        return
    out.mkdir(parents=True)
    (out / "prompt.txt").write_text(text, encoding="utf-8")
    with Image.open(PLATE) as im:
        im.convert("RGB").save(out / "ref-plate.png")


# ---------- fit ----------

def key_out(im: Image.Image) -> Image.Image:
    """Magenta and near-magenta to transparent; alpha cut at 50%."""
    rgba = im.convert("RGBA")
    px = rgba.load()
    for y in range(rgba.height):
        for x in range(rgba.width):
            r, g, b, a = px[x, y]
            if r > 160 and b > 160 and g < 110 and abs(r - b) < 90:
                px[x, y] = (0, 0, 0, 0)
    return rgba


def crisp(im: Image.Image) -> Image.Image:
    a = im.getchannel("A").point(lambda v: 255 if v >= 128 else 0)
    im.putalpha(a)
    return im


def seamless(im: Image.Image, k: int = SEAM) -> Image.Image:
    """Cross-fade the last k columns into the first k, then drop them: the strip tiles."""
    w, h = im.size
    out = im.crop((0, 0, w - k, h))
    for i in range(k):
        t = (i + 0.5) / k  # 0 at the left edge: all from the right end, 1: all from the left
        left, right = im.crop((i, 0, i + 1, h)), im.crop((w - k + i, 0, w - k + i + 1, h))
        out.paste(Image.blend(right, left, t), (i, 0))
    return out


def fit_layer(raw: Image.Image, name: str) -> Image.Image:
    h_px, transparent, _ = LAYERS[name]
    im = key_out(raw) if transparent else raw.convert("RGBA")
    if transparent:
        box = im.getchannel("A").getbbox()
        if not box:
            raise ValueError(f"{name}: nothing left after the magenta key")
        im = im.crop((0, box[1], im.width, box[3]))
    target = {"far-roofs": round(h_px * 0.52)}.get(name, h_px)  # roofs bottom-aligned, sky clear above (A-762)
    w = min(4096, round(im.width * target / im.height))
    im = crisp(im.resize((w, target), Image.Resampling.BOX))
    im = crisp(seamless(im))
    if target != h_px:
        canvas = Image.new("RGBA", (im.width, h_px), (0, 0, 0, 0))
        canvas.alpha_composite(im, (0, h_px - target))
        im = canvas
    return im


def fit_anim(raw: Image.Image, name: str) -> Image.Image:
    frames, (cw, ch), *_ = ANIMS[name]
    im = key_out(raw)
    step = im.width / frames
    cells = [im.crop((round(i * step), 0, round((i + 1) * step), im.height)) for i in range(frames)]
    boxes = [c.getchannel("A").getbbox() for c in cells]
    if not all(boxes):
        raise ValueError(f"{name}: a cell is empty after the magenta key")
    # one box for every cell, so the frames keep their relative motion and baseline
    x0, y0 = min(b[0] for b in boxes), min(b[1] for b in boxes)
    x1, y1 = max(b[2] for b in boxes), max(b[3] for b in boxes)
    s = min(cw / (x1 - x0), ch / (y1 - y0))
    sw, sh = max(1, round((x1 - x0) * s)), max(1, round((y1 - y0) * s))
    strip = Image.new("RGBA", (cw * frames, ch), (0, 0, 0, 0))
    for i, c in enumerate(cells):
        part = crisp(c.crop((x0, y0, x1, y1)).resize((sw, sh), Image.Resampling.BOX))
        strip.alpha_composite(part, (i * cw + (cw - sw) // 2, ch - sh))  # bottom centre
    return strip


def fit(take: Path, name: str, out: Path) -> dict:
    job = json.loads((take / "job.json").read_text(encoding="utf-8"))
    raw_path = take / "generated.png"
    if job.get("status") != "done" or job.get("artifact", {}).get("sha256") != sp.cs.sha256(raw_path):
        raise ValueError(f"{take}/job.json is not a done call for this generated.png")
    with Image.open(raw_path) as raw:
        im = fit_layer(raw, name) if name in LAYERS else fit_anim(raw, name)
    out.parent.mkdir(parents=True, exist_ok=True)
    im.save(out, "WEBP", lossless=True, method=6)
    return {"file": out.name, "asset": name, "route": job.get("route"), "model": job.get("requestedModel"),
            "codex_cli_version": job.get("cliRun", {}).get("versionText"), "reservation_id": job["ledger"]["reservationId"],
            "prompt_sha256": job.get("promptSha256"), "raw_sha256": sp.cs.sha256(raw_path), "file_sha256": sp.cs.sha256(out),
            "date": job.get("receipt", {}).get("completedAt", "")[:10], "disclosure": "image model output",
            "plate": "Virgo's AI-made Tết market plate was attached as a style reference only (A-751); never an edit "
                     "base, not traced, not shipped (FR-265)"}


# ---------- self-test ----------

def self_test() -> int:
    ok = True

    def expect(label, cond):
        nonlocal ok
        print(f"{'ok  ' if cond else 'FAIL'} {label}")
        ok &= bool(cond)

    def run(*args) -> tuple[int, str]:
        buf = io.StringIO()
        with contextlib.redirect_stderr(buf), contextlib.redirect_stdout(buf):
            code = main([str(a) for a in args])
        return code, buf.getvalue()

    saved = sp.LEDGER, sp.SPAN_FILE, sp.free_bytes
    with tempfile.TemporaryDirectory() as td:
        t = Path(td)
        sp.LEDGER, sp.SPAN_FILE = t / "ledger.jsonl", t / "span.txt"
        sp.SPAN_FILE.write_text("0\n")
        sp.free_bytes = lambda: 50 * sp.GIB
        try:
            for name in (*LAYERS, *ANIMS):
                text = prompt_text(name)
                if not (all(s in text for s in ("STYLE REFERENCE ONLY", "do not", "copy, edit, trace", "NEGATIVE",
                                                "No painted words", "pagodas", "watermarks")) and not sp.banned(text)):
                    expect(f"prompt {name}: plate as style only, negatives, no painted words", False)
            expect("every prompt: plate as style only, the negative prompt, no painted words", ok)
            expect("layer prompts carry the style words and forbid figures; sheet prompts allow them",
                   all(STYLE in prompt_text(n) and NO_FIGURES in prompt_text(n) for n in LAYERS)
                   and all(NO_FIGURES not in prompt_text(n) and RENDER in prompt_text(n) for n in ANIMS))
            expect("sheet prompts name their frame count", "exactly 6 equal cells" in prompt_text("crowd")
                   and "exactly 8 equal cells" in prompt_text("lion"))
            expect("transparent assets ask for magenta", "#FF00FF" in prompt_text("mid") and "#FF00FF" not in prompt_text("far-sky"))
            expect("§4a byte lines: crowd 300,000, lion 150,000, branches 150,000 together, sun and clouds 60,000 together",
                   ANIMS["crowd"][4] == 300_000 and ANIMS["lion"][4] == 150_000
                   and sum(v[4] for k, v in ANIMS.items() if v[5] == "branches") == 150_000
                   and sum(v[4] for k, v in ANIMS.items() if v[5] == "sunClouds") == 60_000)
            out = t / "in"
            code, _ = run("--asset", "mid", "--out", out)
            expect("build writes prompt.txt and the plate as ref-plate.png", code == 0 and (out / "prompt.txt").is_file()
                   and Image.open(out / "ref-plate.png").size == Image.open(PLATE).size)
            expect("an existing --out is refused", run("--asset", "mid", "--out", out)[0] == 1)
            expect("an unknown asset is refused", run("--asset", "dragon", "--check-only")[0] == 1)
            sp.LEDGER.write_text("".join(json.dumps({"reservationId": f"r{i}", "status": "done", "jobDir": "x"}) + "\n"
                                         for i in range(367)))
            expect("call 368 of the span is allowed", run("--asset", "sun", "--check-only")[0] == 0)
            sp.LEDGER.write_text(sp.LEDGER.read_text() + json.dumps({"reservationId": "r367", "jobDir": "x"}) + "\n")
            code, o = run("--asset", "sun", "--check-only")
            expect("call 369 is refused", code == 1 and "368" in o)
            sp.SPAN_FILE.write_text("10\n")
            expect("rows before the start line do not count", run("--asset", "sun", "--check-only")[0] == 0)
            sp.free_bytes = lambda: 4 * sp.GIB
            expect("under 5 GiB free is refused", run("--asset", "sun", "--check-only")[0] == 1)
            sp.free_bytes = lambda: 50 * sp.GIB
            expect("takes go where --kinds counts them", "art/work/layers-newyear/s1/mid" in str(work_dir("mid", "s1"))
                   and str(work_dir("crowd", "s1")).endswith("art/work/anim-newyear/crowd"))

            # fit
            raw = Image.new("RGB", (1536, 1024), KEY)
            for x in range(0, 1536, 64):  # a fence: posts and two rails from y 600 to 760
                raw.paste((120, 80, 50), (x, 600, x + 16, 760))
            raw.paste((140, 95, 60), (0, 640, 1536, 660))
            raw.paste((140, 95, 60), (0, 720, 1536, 740))
            fence = fit_layer(raw, "fence")
            a = fence.getchannel("A")
            expect(f"fence: 64 px tall, its bottom row opaque, keyed sky gone {fence.size}", fence.height == 64
                   and a.crop((0, 63, fence.width, 64)).getextrema()[1] == 255 and a.getextrema()[0] == 0)
            expect("alpha is crisp (0 or 255 only)", set(a.get_flattened_data()) <= {0, 255})
            sky = Image.linear_gradient("L").resize((1536, 1024)).convert("RGB")
            far = fit_layer(sky, "far-sky")
            expect("far sky: 222 px tall, at most 4,096 wide, opaque", far.height == 222 and far.width <= 4096
                   and far.getchannel("A").getextrema() == (255, 255))
            noisy = Image.effect_noise((1536, 1024), 80).convert("RGB")
            tiled = fit_layer(noisy, "near")
            l, r = tiled.convert("RGB").crop((0, 0, 1, 56)), tiled.convert("RGB").crop((tiled.width - 1, 0, tiled.width, 56))
            diff = sum(abs(p - q) for x, y in zip(l.get_flattened_data(), r.get_flattened_data()) for p, q in zip(x, y)) / (56 * 3)
            raw_l, raw_r = noisy.crop((0, 0, 1, 1024)), noisy.crop((1535, 0, 1536, 1024))
            expect(f"near: the cross-fade joins the right edge to the left (mean step {diff:.1f})", diff < 20)
            roofs = Image.new("RGB", (1536, 1024), KEY)
            roofs.paste((150, 70, 50), (0, 300, 1536, 1024))
            fr = fit_layer(roofs, "far-roofs")
            clear = fr.getchannel("A").crop((0, 0, fr.width, 96))
            expect("far roofs: bottom-aligned, rows 0 to 95 (stage y 48 to 112) clear", fr.height == 222
                   and clear.getextrema() == (0, 0))
            sheet = Image.new("RGB", (1536, 1024), KEY)
            for i in range(6):
                sheet.paste((200, 30, 40), (i * 256 + 60, 300 + (i % 2) * 20, i * 256 + 180, 800))
            crowd = fit_anim(sheet, "crowd")
            expect(f"crowd sheet: 6 cells of 96 x 72 in one strip {crowd.size}", crowd.size == (576, 72))
            bottoms = [crowd.crop((i * 96, 0, i * 96 + 96, 72)).getchannel("A").getbbox()[3] for i in range(6)]
            tops = [crowd.crop((i * 96, 0, i * 96 + 96, 72)).getchannel("A").getbbox()[1] for i in range(6)]
            expect(f"cells keep one baseline and their relative motion (bottoms {bottoms}, tops {tops})",
                   len(set(bottoms)) == 1 and len(set(tops)) == 2)
            empty = Image.new("RGB", (1536, 1024), KEY)
            try:
                fit_anim(empty, "sun")
                expect("an empty take is refused", False)
            except ValueError:
                expect("an empty take is refused", True)
        finally:
            sp.LEDGER, sp.SPAN_FILE, sp.free_bytes = saved
    print("self-test", "PASS" if ok else "FAIL")
    return 0 if ok else 1


def main(argv=None) -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--asset")
    ap.add_argument("--setting", default="s1", choices=("s1", "s2", "s3", "s4", "s5"))
    ap.add_argument("--out", type=Path)
    ap.add_argument("--check-only", action="store_true")
    ap.add_argument("--fit", type=Path, metavar="TAKE_DIR")
    ap.add_argument("--list", action="store_true")
    ap.add_argument("--self-test", action="store_true")
    a = ap.parse_args(argv)
    if a.self_test:
        return self_test()
    sp.set_theme("newyear")
    if a.list:
        for n in (*LAYERS, *ANIMS):
            print(n, work_dir(n, a.setting))
        return 0
    try:
        if a.fit and a.asset and a.out:
            print(json.dumps(fit(a.fit, a.asset, a.out)))
            return 0
        if a.asset and (a.out is not None) != a.check_only:
            build(a.asset, a.setting, a.out)
            print(a.out or "ok")
            return 0
    except (Refused, ValueError, OSError, KeyError) as e:
        print(f"{a.asset} {e}", file=sys.stderr)
        return 1
    ap.print_usage(sys.stderr)
    return 2


if __name__ == "__main__":
    sys.exit(main())
