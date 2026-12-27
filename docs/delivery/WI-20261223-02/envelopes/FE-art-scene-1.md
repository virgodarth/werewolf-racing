## Stage return: WI-20261223-02/FE (art, scene) attempt 1

**Verdict:** NEEDS-DECISION
**Brief:** SB-WI-20261223-02-v3 · **Skill:** ui-ux-designer-agent (Claude Design route) under nextjs-principal-agent's FE/art lane · **Date:** 2026-12-24T05:25Z

T-FE-48. Branch `feat/WI-20261223-02-art-scene` (from `feat/WI-20261223-02-art` at 94cf8e7): 418fd3f and 322a77c. The S1 Chợ Tết layers (5) and the 13 scene sprite files (crowd ×3, lion, awning, lantern, 3 canopies, sun, 3 clouds) are artboards on a new Claude Design canvas, rendered from each artboard's own SVG, converted by `layer_export.py`, staged in LAYER_DIR, and `check_layers.py` exits 0 with tag-band share 100.00%. Staged well before the Q-202 decision time (28 Dec 12:00). Nothing under `public/`; background gate 1 is Virgo's.

### Findings
| ID | Severity | Location | Finding | Fix | AC/TC |
|---|---|---|---|---|---|
| FE-art-scene-1-01 | S3-medium | Claude Design canvas | The artboards were written by `tools/art/s1_artboards.py`: it composes the pixel art in code and writes each artboard as SVG rects at 2x. No artboard was drawn by hand in the Design editor. The canvas holds the art and every export is a render of the artboard's own SVG (ruling 2026-12-24T05:07Z), but whether code-composed artboards count as "drawn in Claude Design" (A-840) is Virgo's call | Virgo judges at background gate 1; any artboard can be edited on the canvas and re-rendered with `s1_artboards.py render` | AC-FE-39 |
| FE-art-scene-1-02 | S3-medium | the look | The art is simple flat pixel art (shophouses, lantern rows, trees, crowd groups, a múa lân troupe). It is plainer and lower in detail than the plate. Nobody has judged it yet | Virgo judges the board at background gate 1 | AC-FE-12, AC-FE-39 |
| FE-art-scene-1-03 | S3-medium | src/arena/arena.ts `place` (FE/code) | arena.ts anchors every non-lantern sprite at its bottom centre (`setOrigin(0.5, 1)`). The design spec's sheet table gives the sun and clouds a centre anchor and the awnings a top-centre anchor. The gate board follows arena.ts: the sun's bottom is at y 76, and the awnings hang upward from y 100 to 112 over the eave. Awnings are off at M1 and draw at rest | FE/code or the design lane picks one. The anchors stay as they are either way | AC-FE-09, AC-FE-12 |
| FE-art-scene-1-04 | S4-low | anim/parts.json `crowd` | Three crowd sheets (`crowd`, `crowd-2`, `crowd-3`), so neighbouring groups differ. arena.ts already picks `files[k % n]`. The design spec names one sheet. Bytes: 3,564 B against the 300,000 B line | Accept, or keep `crowd.webp` only | AC-FE-38 |
| FE-art-scene-1-05 | S4-low | tools/art/check_layers.py | `--exports` looked for the anim exports under `exports/anim/anim/`, so every sheet failed its sha256 check. Fixed in 418fd3f: anim exports are read from `exports/anim/<name>.png`, as documented. The self-test did not cover this path | None further | AC-FE-38, AC-FE-39 |
| FE-art-scene-1-06 | S4-low | the board | The gate board shows the layers and sprites in arena.ts's draw order, with the code-drawn track and the dusk tint. It has no runners, tags, race UI, fireworks or petals. AC-FE-12's full pack (200 runners, EN and VI, captures) comes from FE/code's harness with `LAYER_DIR` set | FE/code runs T-FE-14 on this LAYER_DIR | AC-FE-12 |

### Artifacts
| Path or ref | Kind | Note |
|---|---|---|
| https://claude.ai/artifact/HkTUSeWLiMNQyjszFPnnMM | design | Claude Design canvas "MA SÓI RACE: Chợ Tết S1 scene" (slug 87a383ec-301a-4c3d-ab6b-69c137092a58, version 1798089606-694f), private to Virgo. It holds 26 artboards: `Main`; `reference-plate`, which holds the plate under a red REFERENCE ONLY strip and nothing else; 10 layer tiles `s1-<layer>-a/b`, each 4,096 px wide at 2x with a hidden anchor guide; and 13 `anim-<name>` sheets |
| tools/art/s1_artboards.py | code | `draw` (artboards, the 1080p truth PNGs, anchors.json), `render` (rsvg-convert of each artboard's `<svg>`, tiles joined, halved render compared with the 1080p art), `board` (the gate board from the staged files), `--self-test` |
| tools/art/layer_export.py | code | crowd-2 and crowd-3 go into the `crowd` part |
| tools/art/check_layers.py | code | anim `--exports` path fix |
| tools/art/layer_prompt.py | code | crowd-2 and crowd-3 use the crowd note (its self-test iterates over `SHEETS`) |
| /Users/devvirgo/Workspace/primetech/werewolf-racing/art/work/staging/newyear-bg/ | screenshot | LAYER_DIR: `bg/index.json` `["s1"]`; `bg/s1/` 5 WebP layers, `anchors.json`, `provenance.json`; `anim/` 13 WebP, `parts.json` (keys awnings, branches, clouds, crowd, lanterns, lion, sun), `provenance.json`; `exports/` the 18 rendered PNGs and `artboards.sha256` (each artboard file's sha256, equal to the canvas's list_files sha256 for all 26) |
| /Users/devvirgo/Workspace/primetech/werewolf-racing/art/work/newyear-bg-gate/s1-art/ | screenshot | `s1-race.png`, `s1-finish.png` (1280 × 720 each), `s1-gate-board.png` (both views on one 1280 × 720 board), and the 1080p sources |
| /var/folders/qm/70rq53357tdfqpqsnq5ldfhm0000gp/T/delivery-inbox/RUN-WI-20261223-02-20261223T1239/evidence/fe/s1-bg-gate-board.png | screenshot | the gate board |

### Checks run
| Check | Command | Exit code | Result |
|---|---|---|---|
| AC-FE-38 at 322a77c | `$P/layer_prompt.py --self-test && $P/layer_export.py --self-test && $P/check_layers.py --self-test` | 0 | PASS (layer_prompt failed on `crowd-2` at 418fd3f; fixed in 322a77c) |
| s1_artboards self-test | `$P/s1_artboards.py --self-test` | 0 | the SVG renders at 2x; halving gives the art back exactly; no partial alpha; wrap; far roofs clear over 73%; no tag-band colour in 0.157 to 0.175; mid rows 144 to 163 opaque; fence on the track line; crowd anchors 59 to 71 apart |
| canvas = local | list_files sha256 vs `shasum -a 256` of the 26 project files | 0 | 26 of 26 equal (version 1798089606-694f) |
| render round trip | `s1_artboards.py render <root> <out>` | 0 | "round trip exact" for all 18 assets |
| AC-FE-39 (staged, before the gate) | `$P/check_layers.py $LD/bg $LD/anim --tag-band 0.99 --exports $LD/exports` | 0 | PASS; s1 tag-band share 100.00%; layers 17,614 B, sheets 9,934 B, all 27,548 B |
| tag band on the composite | luminance share outside 0.157 to 0.175 over 1080p y 150 to 271 of the race and finish views (layers and sprites) | - | 100.00% and 100.00%. The first run measured 94.77% and 94.50%: the sprite red `#D8312B` (luminance 0.170) was in the band. It is now `#E8423A`, and the palette check covers the sprites |
| plate and mockup hash (A-797) | dHash distance per staged file | - | Minimum 15 bits from the plate (far-sky, fence) and 23 from the mockup; the threshold is 10 |
| public untouched | `git status --short public/` | 0 | empty |

### Acceptance criteria status
| AC | Status | Evidence |
|---|---|---|
| AC-FE-38 | met | the AC command exits 0 at 322a77c |
| AC-FE-39 | not met | Staged and `check_layers.py` exits 0 with 100.00%, but nothing is placed until Virgo approves at background gate 1 (T-FE-38 places) |
| AC-FE-12 | n/a | FE/code (T-FE-14); this lane's board is the art preview only |
| others | n/a | not this task |

### Assumptions
- Export: each layer's two tile artboards are rendered separately at the artboard's 1x size (2x of 1080p) and joined left to right into one 8,192 px PNG. That PNG is "the export" whose sha256 the provenance records. The `artboard` field names both tiles, the canvas URL and version, and rsvg-convert 2.63.4.
- Anchors (stage px, tile 2,730.67): sun (920, 76); 6 clouds at y 52 to 72; 61 lantern cord tops at y 102 to 104, so about 29 are on screen; 13 branch forks (peach and mai at y 109 to 116, kumquat at 138.7) whose kinds follow the parts.json order peach, mai, kumquat (arena.ts picks `files[k % 3]`); 5 awnings at y 106.7; 42 crowd groups at y 166 with variant `k % 3`; lion lane y 170.
- The mid layer follows the 05:07Z ruling: 1080p y 108 to 272, opaque from row 144. The crowd strip (rows 87 to 140) is a flat dark wall (luminance 0.076).
- No painted text: banners are blank red.
- The plate was looked at once for style, at reduced size. It sits only on `reference-plate`, and no tool reads it except check_layers' hash check.

### Open questions
- **Background gate 1 (NEEDS-DECISION, Virgo):** approve or reject the S1 layers and the 13 sprite files on the board and the canvas. Judge FE-art-scene-1-01 (code-composed artboards) and 1-02 (the plainer look). Accept or reject the three crowd sheets (1-04).
- FE-art-scene-1-03: should the sun, clouds and awnings be anchored at centre or top as the spec says, or at the bottom as arena.ts does?

### Handoff notes for next lane
- FE/code: LAYER_DIR = `/Users/devvirgo/Workspace/primetech/werewolf-racing/art/work/staging/newyear-bg` (bg/ and anim/ as `layers.ts` expects). Run AC-FE-12 and AC-FE-09's lion and firework clause on it.
- To change the art: edit `tools/art/s1_artboards.py` or an artboard on the canvas. Then run `s1_artboards.py draw <root>`, update the changed artboards on the canvas, run `s1_artboards.py render <root> <root>/render`, run `layer_export.py --png <root>/render/<asset>.png --asset <asset> --artboard "<canvas url>#artboard-<path>; rendered from the artboard's own SVG with rsvg-convert … ; canvas version <v>" --stage $LD` for each of the 18 assets (the layers with `--setting s1`, exported in the order peach, mai, kumquat for the branches), copy `<root>/anchors.json` to `$LD/bg/s1/`, and run `check_layers.py … --exports $LD/exports`.
- I could not open the canvas in the in-app browser (it asks for a sign-in), so it was checked by file hashes, not by eye in the editor.
