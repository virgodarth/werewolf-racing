#!/usr/bin/env python3
"""Write the Claude Design brief for one New Year layer or animation artboard (WI-20261223-02 AC-FE-38, A-840).

Usage:
  layer_prompt.py --asset NAME [--setting s1] --out <brief.md>
  layer_prompt.py --list
  layer_prompt.py --self-test

NAME is a layer (far-sky, far-roofs, mid, fence, near; far for S2 to S4) or an animation asset (crowd, lion, awning,
lantern, branch-peach, branch-mai, branch-kumquat, sun, cloud-1, cloud-2, cloud-3). The brief follows design spec 2.1's
artboard guidance: the artboard at 2x the 1080p size on a 2 px grid, the band, the anchors to leave free, the style
words, the avoid list, the text and colour rules, and the plate kept on its own reference artboard, never traced.
No image model is called (NFR-140); the ui-ux-designer-agent directs Claude Design, and layer_export.py converts the
export. A refusal prints "<name> <detail>" and exits 1, writing nothing.
"""
from __future__ import annotations

import argparse
import contextlib
import io
import sys
import tempfile
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
import check_layers as cl  # noqa: E402
import layer_export as le  # noqa: E402
import sheet_prompt as sp  # noqa: E402

SUBJECT = {"s1": "Chợ Tết, a Tết market street", "s2": "Chợ hoa, a flower market: peach, mai and kumquat pots on tiered "
           "stands, flower carts", "s3": "Bến sông, a riverside: a river behind a low bank, a bamboo bridge, flower boats",
           "s4": "Làng quê, village fields: rice fields, bamboo, spaced terracotta houses", "s5": "Phố đèn lồng, a lantern "
           "street with lantern-lined eaves"}
STYLE = ("Pixel art on a 2 px grid (1 px at 1080p), drawn as SVG rects or a pixel-grid component, side view. A Vietnamese "
         "Tết scene at golden-hour sunset: ochre plaster shophouses, terracotta tile roofs, teal shutters, red lantern "
         "strings (cords only; lantern bodies are sprites), peach and mai trunks (canopies are sprites), kumquat pots, stall "
         "frames (awnings are sprites), bánh chưng and watermelons. Clean 1 px dark-brown outline #603B32, a limited "
         "palette, flat colour with soft cel shading.")
RENDER = "Pixel art on a 2 px grid, clean 1 px dark-brown outline #603B32, a limited palette, flat colour, soft cel shading."
AVOID = ("photorealism, gradients smoother than 4 steps, heavy texture, pagodas, torii, Chinese or Japanese signage, "
         "pan-Asian elements, a night or darkening dusk sky (the dusk is a code tint), the sun (a sprite), watermarks, logos")
PLATE = ("The plate sits on a separate, labelled reference artboard, never inside this artboard: do not trace it, lay it "
         "under the work or copy its composition; compose this street afresh from its subject (FR-265, A-751).")
TEXT = ("No painted text, except \"Chúc Mừng Năm Mới\" and \"Tết\" on a banner or sign, which Virgo checks letter by "
        "letter at the background gate (FR-266); convert live text to shapes before export. The safer default is a "
        "blank red banner.")
COLOURS = ("Keep the crowd strip and the fence band dark (wood, shadow) or clearly light (plaster); avoid large flat areas "
           "at relative luminance 0.157 to 0.175, where neither tag plate nor rim reaches 3:1 (NFR-134, 99% target).")
LAYER_NOTE = {
    "far-sky": "The sunset sky alone: violet at the top to peach at the bottom in at most 4 steps; a few clouds may be "
               "left out, they are sprites. No roofs, no sun.",
    "far-roofs": "Distant terracotta roofs and gables on transparency, low on the artboard: the roofline stays at or "
                 "below artboard y 302 (1080p y 223) over at least 60% of the width, so the sky band holds the sun and "
                 "the fireworks (A-762).",
    "far": "Sky and distant roofs in one image (S2 to S4), no sun.",
    "mid": "House fronts, stall frames, tree trunks and pots on transparency above the rooflines. The crowd strip "
           "(1080p y 248 to 302) is a flat shadowed wall for the crowd sprites. The art reaches the track: artboard rows "
           "288 to 327 (1080p y 305 to 325, behind the fence below its rail) are fully opaque (run-ledger ruling). No fence, "
           "lantern bodies, sun, canopies or awning canvas.",
    "fence": "The wooden village fence alone on transparency: top rail on artboard y 88 (1080p y 305), posts to the "
             "bottom edge, which sits on the track's top edge.",
    "near": "Grass with pink peach and yellow mai flowers, bánh chưng and watermelons along the ground, opaque.",
}
SHEET_NOTE = {
    "crowd": ("generic Vietnamese villagers in Tết dress (áo dài, áo bà ba, nón lá, a child), 3 to 5 per group, cheering, "
              "waving blank red pennants or lì xì; none is a role or a runner (A-753)", "lettered flags, emblems"),
    "lion": ("a Vietnamese múa lân troupe facing right: a red, gold and jade lion head with a fur fringe and a mirror, two "
             "dancers under the cloth body, a drummer with a trống", "a Chinese dragon, a long dragon body on poles, shishi"),
    "awning": ("the scalloped edge of a red and white striped canvas stall awning, fluttering", "text"),
    "lantern": ("a round red paper lantern with gold caps and a tassel, pivot at top centre", "characters on it"),
    "branch-peach": ("a peach blossom canopy, pink blossoms on dark branches, ending at a fork at bottom centre", ""),
    "branch-mai": ("a hoa mai canopy, yellow five-petal flowers on dark branches, ending at a fork at bottom centre", ""),
    "branch-kumquat": ("a kumquat canopy, small orange fruit and green leaves, ending at a fork at bottom centre", ""),
    "sun": ("a soft sunset sun disc with a pixel halo", ""),
    "cloud-1": ("one small peach-pink pixel cloud", ""), "cloud-2": ("one long peach-pink pixel cloud", ""),
    "cloud-3": ("one round peach-pink pixel cloud", ""),
}
ANCHORS = ("An anchor guide layer, hidden on export, marks the sun (920, 104), clouds (y 52 to 100), lantern cord tops "
           "(y 113 to 145), branch forks (y 107 to 203), awnings (y 135 to 147), crowd feet (y 201.3) and the lion lane "
           "(y 205.3), in stage px; its points go to anchors.json, so leave those places free of anything that would cover "
           "the sprites.")


class Refused(Exception):
    pass


def brief(name: str, setting: str = "s1") -> str:
    if name in cl.HEIGHTS:
        h = cl.HEIGHTS[name] * 2
        if name in ("far-sky", "far-roofs") and setting not in ("s1", "s5"):
            raise Refused("far-sky and far-roofs are for S1 and S5; use far")
        lines = [f"# Artboard: {setting} {name}", "",
                 f"- **Subject.** {SUBJECT[setting]}. {LAYER_NOTE[name]}",
                 f"- **Size.** Two tiles of 4,096 × {h} px each (8,192 × {h} at 2x of 1080p), on transparency; the left "
                 "and right edges of the pair tile seamlessly.",
                 f"- **Style.** {STYLE}", f"- **Avoid.** {AVOID}, characters or animals in the layer.",
                 f"- **Plate.** {PLATE}", f"- **Text.** {TEXT}", f"- **Colours.** {COLOURS}", f"- **Anchors.** {ANCHORS}"]
    elif name in le.SHEETS:
        (w, h), frames = le.SHEETS[name]
        subject, avoid = SHEET_NOTE[name.split("-")[0] if name.startswith("crowd") else name]  # crowd-2, crowd-3 share the crowd note
        size = (f"up to {w * 2} × {h * 2} px" if name.startswith("branch") else
                f"{frames} equal cells of {w * 2} × {h * 2} px in one row, {w * 2 * frames} × {h * 2} px")
        lines = [f"# Artboard: anim {name}", "",
                 f"- **Subject.** {subject}{'; ' + str(frames) + ' frames of one loop' if frames > 1 else ''}.",
                 f"- **Size.** {size}, at 2x of 1080p, on transparency; subject on the same baseline in every cell.",
                 f"- **Style.** {RENDER} Rendering words only: no street, houses or stalls.",
                 f"- **Avoid.** {AVOID}{', ' + avoid if avoid else ''}.", f"- **Plate.** {PLATE}", f"- **Text.** {TEXT}"]
    else:
        raise Refused("unknown asset")
    text = "\n".join(lines) + "\n\nExport as PNG at 1x of this artboard; layer_export.py halves it to 1080p.\n"
    if (w_ := sp.banned(text)):
        raise Refused(f"the brief holds the banned words {w_!r}")
    return text


def self_test() -> int:
    ok = True

    def expect(label, cond):
        nonlocal ok
        print(f"{'ok  ' if cond else 'FAIL'} {label}")
        ok &= bool(cond)

    names = [*cl.HEIGHTS, *le.SHEETS]
    briefs = {n: brief(n, "s1" if n != "far" else "s2") for n in names}
    expect("every brief keeps the plate on its own artboard, untraced, and the text rule", all(
        "separate, labelled reference artboard" in b and "do not trace it" in b and "Chúc Mừng Năm Mới" in b
        for b in briefs.values()))
    expect("every brief carries the avoid list", all("pagodas" in b and "dusk" in b for b in briefs.values()))
    expect("layer briefs name 2x sizes from the 1080p bands", "4,096 × 328" in briefs["mid"] and "4,096 × 128" in briefs["fence"]
           and "4,096 × 382" in briefs["far-roofs"])
    expect("the mid brief asks for the opaque band behind the fence", "rows 288 to 327" in briefs["mid"]
           and "fully opaque" in briefs["mid"])
    expect("the roofs brief keeps the sky band clear (A-762)", "artboard y 302" in briefs["far-roofs"])
    expect("sheet briefs give cells at 2x", "6 equal cells of 144 × 108" in briefs["crowd"]
           and "8 equal cells of 240 × 120" in briefs["lion"])
    expect("layer briefs forbid figures; sheet briefs leave out scene words", all("characters or animals" in briefs[n]
           for n in cl.HEIGHTS) and all("no street" in briefs[n] for n in le.SHEETS))
    expect("no brief mentions an image model or a forge call", not any("forge" in b or "codex" in b for b in briefs.values()))
    try:
        brief("far-sky", "s3")
        expect("far-sky outside S1 and S5 is refused", False)
    except Refused:
        expect("far-sky outside S1 and S5 is refused", True)
    with tempfile.TemporaryDirectory() as td:
        out = Path(td) / "b.md"
        with contextlib.redirect_stdout(io.StringIO()):
            code = main(["--asset", "fence", "--out", str(out)])
        expect("--out writes the brief", code == 0 and out.read_text(encoding="utf-8") == briefs["fence"])
        with contextlib.redirect_stderr(io.StringIO()):
            expect("an unknown asset exits 1", main(["--asset", "dragon", "--out", str(out)]) == 1)
    print("self-test", "PASS" if ok else "FAIL")
    return 0 if ok else 1


def main(argv=None) -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--asset")
    ap.add_argument("--setting", default="s1", choices=tuple(SUBJECT))
    ap.add_argument("--out", type=Path)
    ap.add_argument("--list", action="store_true")
    ap.add_argument("--self-test", action="store_true")
    a = ap.parse_args(argv)
    if a.self_test:
        return self_test()
    if a.list:
        print("\n".join([*cl.HEIGHTS, *le.SHEETS]))
        return 0
    if not (a.asset and a.out):
        ap.print_usage(sys.stderr)
        return 2
    try:
        text = brief(a.asset, a.setting)
    except Refused as e:
        print(f"{a.asset} {e}", file=sys.stderr)
        return 1
    a.out.parent.mkdir(parents=True, exist_ok=True)
    a.out.write_text(text, encoding="utf-8")
    print(a.out)
    return 0


if __name__ == "__main__":
    sys.exit(main())
