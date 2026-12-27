## Stage return: WI-20261223-02/FE attempt 6

**Verdict:** NEEDS-DECISION
**Brief:** SB-WI-20261223-02-v3 · **Skill:** nextjs-principal-agent (FE/art) with ui-ux-designer-agent (Claude Design route) · **Date:** 2026-12-24T06:15Z

This is the FE/art scene record for T-FE-48, revision 2. Virgo did not approve revision 1 at background gate 1: "Redraw richer (Recommended)". FE-art-scene-1.md, revision 1, did not pass `run_ledger.py record`, so it was never recorded; this envelope replaces it.

Branch `feat/WI-20261223-02-art-scene` has four commits:
- 418fd3f and 322a77c: revision 1 and the tool fixes.
- 7b1ebe0: revision 2.

I redrew the S1 layers and the 13 sprite files on the same Claude Design canvas, rendered each artboard's own SVG, staged the files in LAYER_DIR, and checked them. `check_layers.py` exits 0. The tag-band share is 100.00% on the layers and 100.00% on the composited race and finish views. Nothing is under `public/`. Background gate 1 is Virgo's.

### Findings
| ID | Severity | Location | Finding | Fix | AC/TC |
|---|---|---|---|---|---|
| FE-art-scene-2-01 | S3-medium | the look, `s1-vs-plate.png` | Revision 2 has the plate's ingredients. The houses are two-storey, with barrel-tile roofs, ridge caps, front gables, big teal shutters, balconies and a tiled pent roof. Lanterns glow between the windows. The peach and mai trees each have three layered blossom canopies, and kumquat pots carry fruit. Stalls are piled with watermelons and bánh chưng, and chrysanthemum pots line the walls. The crowd is a denser chibi crowd with red flags. The sky has four dithered steps, cloud banks and a sun. The fence has posts and rails, and the foreground has flowers, bánh chưng and watermelons. My judgement: it now reads as a detailed Tết street, not as flat blocks. It is still plainer and less painterly than the plate. At the lowered horizon (FR-300), the street band from the far top to the fence (stage 48 to 181) is about half the plate's height on the 1280 × 720 stage, so every element is smaller than in the plate | Virgo judges at background gate 1. A larger street needs a horizon change, which is a requirements change, not art | AC-FE-12, AC-FE-39 |
| FE-art-scene-2-02 | S3-medium | Claude Design canvas | `tools/art/s1_art.py` composes the artboards in code and writes them as SVG rects at 2x. Nobody drew them by hand in the Design editor. The canvas holds the art, and each export is a render of its artboard's own SVG (ruling 2026-12-24T05:07Z) | Virgo judges against A-840 | AC-FE-39 |
| FE-art-scene-2-03 | S3-medium | src/arena/arena.ts `place` (FE/code) | Per the coordinator, the art follows arena.ts: the sun, clouds and awnings are anchored at their bottom centre. The design spec's sheet table says centre for the sun and clouds and top centre for the awnings. FE/code or design should settle the spec text | Note for FE/code | AC-FE-09, AC-FE-12 |
| FE-art-scene-2-04 | S4-low | colours in the tag band | Composited, revision 2 first measured 99.82% (race) and 99.72% (finish). The cause was far-roofs colours `#8A6A78` and `#A0605E` showing through the gaps between houses; `check_layers.py` measures only mid and fence, so it did not see them. `fix_band` now darkens any colour at relative luminance 0.157 to 0.175 in every layer and in the tag-band sprites. The palette check covers far-sky and far-roofs too | None further; consider adding the far layers to `check_layers.py`'s tag-band share | AC-FE-39 |
| FE-art-scene-2-05 | S4-low | bytes | Totals: layers 59,622 B, sheets 13,844 B, all 73,466 B. The largest file is mid.webp at 25,398 B. All files are lossless WebP. The art is flat pixel art, so the budget of about 1.5 MB is far from used | None | AC-FE-38 |

### Artifacts
| Path or ref | Kind | Note |
|---|---|---|
| https://claude.ai/artifact/HkTUSeWLiMNQyjszFPnnMM | design | Claude Design canvas "MA SÓI RACE: Chợ Tết S1 scene" (slug 87a383ec-301a-4c3d-ab6b-69c137092a58, version 1798092454-5a10, private to Virgo). It has 26 artboards: Main, the reference-plate artboard (the plate only, under a REFERENCE ONLY strip), 10 layer tiles and 13 sprite sheets. All 26 are byte-equal (sha256) to the files rendered |
| tools/art/s1_art.py | code | the revision 2 art (palette, roof, plaster, shutter, shopfront, tree, stall, crowd, lantern, canopy routines; `fix_band`; `compose`) |
| tools/art/s1_artboards.py | code | the artboards (SVG at 2x), `render` (rsvg-convert with a round-trip check), `board`, and the self-test |
| /Users/devvirgo/Workspace/primetech/werewolf-racing/art/work/staging/newyear-bg/ | screenshot | LAYER_DIR: `bg/index.json` `["s1"]`; `bg/s1/` 5 layers, `anchors.json`, `provenance.json`; `anim/` 13 sheets, `parts.json`, `provenance.json`; `exports/` 18 rendered PNGs and `artboards.sha256` |
| /Users/devvirgo/Workspace/primetech/werewolf-racing/art/work/newyear-bg-gate/s1-art/s1-vs-plate.png | screenshot | the plate and the revision 2 race view side by side, both at 1280 × 720 |
| /Users/devvirgo/Workspace/primetech/werewolf-racing/art/work/newyear-bg-gate/s1-art/s1-gate-board.png | screenshot | the race view and the finish view (dusk tint) on one 1280 × 720 board; also `s1-race.png`, `s1-finish.png` and the 1080p sources |
| /Users/devvirgo/Workspace/primetech/werewolf-racing/art/work/newyear-bg-gate/s1-art/s1-race-street-1080p.png | screenshot | the street band at 1080p, for detail |
| /var/folders/qm/70rq53357tdfqpqsnq5ldfhm0000gp/T/delivery-inbox/RUN-WI-20261223-02-20261223T1239/evidence/fe/s1-vs-plate-r2.png | screenshot | a copy of the side-by-side board |
| /var/folders/qm/70rq53357tdfqpqsnq5ldfhm0000gp/T/delivery-inbox/RUN-WI-20261223-02-20261223T1239/evidence/fe/s1-bg-gate-board-r2.png | screenshot | a copy of the gate board |

### Checks run
| Check | Command | Exit code | Result |
|---|---|---|---|
| AC-FE-38 at 7b1ebe0 | `$P/layer_prompt.py --self-test && $P/layer_export.py --self-test && $P/check_layers.py --self-test && $P/s1_artboards.py --self-test` | 0 | PASS |
| canvas = rendered files | `list_files` sha256 vs `shasum -a 256` of the 26 project files | 0 | 26 of 26 equal at version 1798092454-5a10 |
| render round trip | `$P/s1_artboards.py render <root> <root>/render` | 0 | "round trip exact" for 18 assets |
| AC-FE-39 (staged, before the gate) | `$P/check_layers.py $LD/bg $LD/anim --tag-band 0.99 --exports $LD/exports` | 0 | PASS; s1 tag-band share 100.00%; layers 59,622 B, sheets 13,844 B, all 73,466 B |
| tag band on the composite | share of pixels outside luminance 0.157 to 0.175 in 1080p y 150 to 271, race and finish views | 0 | 100.00% and 100.00% (99.82% and 99.72% before FE-art-scene-2-04) |
| plate and mockup hash (A-797) | dHash distance per staged file | 0 | minimum 15 bits from the plate and 23 from the mockup (limit 10) |
| public untouched | `git status --short public/` | 0 | empty |

### Acceptance criteria status
| AC | Status | Evidence |
|---|---|---|
| AC-FE-01 | n/a | FE/code |
| AC-FE-02 | n/a | FE/code |
| AC-FE-03 | n/a | FE/code |
| AC-FE-04 | n/a | retired |
| AC-FE-05 | n/a | retired |
| AC-FE-06 | n/a | retired |
| AC-FE-07 | n/a | retired |
| AC-FE-08 | n/a | retired |
| AC-FE-09 | n/a | FE/code |
| AC-FE-10 | n/a | retired |
| AC-FE-11 | n/a | FE/code; PILOT_DIR is staged |
| AC-FE-12 | n/a | FE/code (T-FE-14) runs the full pack on this LAYER_DIR; this lane gives the art board only |
| AC-FE-13 | n/a | FE/code |
| AC-FE-14 | n/a | FE/code |
| AC-FE-15 | n/a | FE/code |
| AC-FE-16 | n/a | FE/code |
| AC-FE-17 | n/a | FE/code |
| AC-FE-18 | n/a | FE/code |
| AC-FE-19 | n/a | FE/code |
| AC-FE-20 | n/a | FE/code |
| AC-FE-21 | n/a | FE/code |
| AC-FE-30 | n/a | no sheets in revision 3; the tools are kept for Christmas and the ledger (T-FE-31) |
| AC-FE-31 | n/a | no New Year sheets (NG-100) |
| AC-FE-32 | met | the AC command exits 0 at 893cfab |
| AC-FE-33 | n/a | superseded by AC-FE-52 |
| AC-FE-34 | not met | 8 of 195 rows; T-FE-35 and T-FE-37 |
| AC-FE-35 | n/a | no outfit sets |
| AC-FE-36 | not met | nothing placed; no gate |
| AC-FE-37 | met | the AC command exits 0 at 893cfab; it reruns at each placement |
| AC-FE-38 | met | the AC command exits 0 at 7b1ebe0 (with the s1_artboards self-test) |
| AC-FE-39 | not met | S1 revision 2 staged; `check_layers.py` exits 0 at 100.00%; placement waits for background gate 1 (T-FE-38 places) |
| AC-FE-52 | met | the AC command exits 0 at 893cfab; the gate is Virgo's |
| AC-FE-53 | not met | the 2 pilot leaders pass; 13 leaders at T-FE-37 |
| AC-FE-54 | not met | the 2 pilot aura roles pass; 19 at T-FE-37 |
| AC-FE-55 | not met | 8 of 195 sets have celebrate |
| AC-FE-61 | not met | 0 over the 8 pilot sets; the batches follow |


### Assumptions
- The export follows the 05:07Z ruling. rsvg-convert 2.63.4 renders each artboard's `<svg>` at the artboard's 1x size (2x of 1080p). A layer's two 4,096 px tiles are joined into one 8,192 px PNG, which is the export. `layer_export.py` halves it exactly.
- Each canopy kind (peach, mai, kumquat) gets the same number of anchors: 6 each per tile. The anchor list is interleaved so that anchor k has kind `(peach, mai, kumquat)[k % 3]`, matching the `parts.json` order, because arena.ts picks `files[k % 3]`.
- There are 40 crowd groups per tile, every 68.3 stage px (the spec allows 56 to 72), so pots and stall goods show between groups. Lantern anchors sit under each eave between the windows, at stage y 100.7: 54 per tile, about 25 on screen.
- In the mid layer, the ground floor behind the crowd is lit plaster with dark doorways. The spec allows "clearly light (plaster)" as well as dark there. Rows 144 to 163 are opaque.
- No painted text: the banners and câu đối scrolls are blank red. The plate was viewed only as a reference and is never read by the tools, except for `check_layers.py`'s hash check.
- This envelope is numbered attempt 6, after FE-art-5. FE-art-scene-1 was never recorded.

### Open questions
- **Background gate 1, revision 2 (NEEDS-DECISION, Virgo):** compare `s1-vs-plate.png`, then approve or reject the S1 layers and the 13 sprite files. The street is smaller than in the plate because of the lowered horizon (FR-300); see FE-art-scene-2-01. He also decides whether code-composed artboards are acceptable (2-02) and whether the three crowd sheets stay.

### Handoff notes for next lane
- FE/code: LAYER_DIR = `/Users/devvirgo/Workspace/primetech/werewolf-racing/art/work/staging/newyear-bg`. Run AC-FE-12 and AC-FE-09's lion and firework clause on it. The anchors follow arena.ts's bottom-centre origin.
- To change the art: edit `tools/art/s1_art.py`. Run `$P/s1_artboards.py draw <root>`, then send the changed artboards to the canvas (publish_files patch) and confirm their sha256 with `list_files`. Run `$P/s1_artboards.py render <root> <root>/render`. Run `layer_export.py --png <root>/render/<asset>.png --asset <asset> [--setting s1] --artboard "<canvas url>#artboard-<path>; rendered from the artboard's own SVG with rsvg-convert …; canvas version <v>" --stage $LD` for each asset (the branches in the order peach, mai, kumquat). Copy `<root>/anchors.json` to `$LD/bg/s1/`, then run `check_layers.py`.
- I could not open the canvas in the in-app browser (it asks for a sign-in). It was checked by file hashes and by the renders.
