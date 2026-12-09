# Roster art: code-drawn characters

**Status:** accepted route (ADR-002) · **Work item:** WI-20261204-04 · **Brief:** SB-WI-20261204-04-v2 (AC-DC-01) · **Written against:** commit a0397d2 of feat/WI-20261204-04

**Why:** Each of the 195 roles needs its own character with 8 frames per animation, and no image route exists on this machine. Virgo chose code-drawn art at the pilot gate on 2026-12-08.
**What:** This file tells you how the characters are made, checked and re-made, and which rules bind every change.
**Target:** `check_sprites.py public/art/sprites --totals` reports N distinct characters plus M roles on the placeholder, with N + M = 195 and at most 124.8 MB of WebP.
**Not in scope:** the asset manifest, the loader and the portrait mapping (WI-03), atlas pages and the arena memory budget (WI-02), generating portraits (they are Virgo's cards), and any image model.

## Route

Every character is a hand-written SVG rig, rendered by the active Claude session with the codeart2d `rig_animate.py --route pixel` script of the agent-sprite-forge plugin. No image model runs (ADR-002, option OPT-1; Brief A-83).

1. Write a visual concept from the roster entry in `art/concepts/visual-concepts.json` (A-84).
2. Hand-write the role's SVG rig: shapes, proportions, costume, palette and props.
3. Write the anim file with `tools/art/code_anims.py` from the shared motion template (A-100).
4. Render the four 8-frame clips on a 64 px canvas, without `--strict-qc` (A-99).
5. Pack each clip at 2x into a 1024 x 128 strip with `tools/art/code_pack.py`, which calls `pack_strips.py --scale 2`.
6. Check the set with `tools/art/check_sprites.py`.

The 14 core biped bone names are the same in every rig, so one timing table drives every role. That shares motion and skeleton, not drawn parts. A role that does not fit a biped (quadruped, floating, winged) gets a hand-written anim file, which `code_pack.py` accepts in place of `code_anims.py` output.

Batches of 25 roles, listed in `art/batches/batches.json` (A-86), are staged in `art/work/staging/batch-<k>/`. A batch copies to `public/art/sprites/` only after Virgo's own message approves its contact sheet. Pilot sets, raw renders, boards and contact sheets stay git-ignored because they hold crops of the example characters (A-98).

**Figure: code-drawn route for one role**

```mermaid
%%{init: {"theme": "neutral", "flowchart": {"htmlLabels": true}}}%%
flowchart LR
    C["Concept (A-84)"] --> G["SVG rig, one per role"]
    G --> X["rig_animate --route pixel, 64 px"]
    T["Motion template (A-100)"] --> A["code_anims.py: anim file"]
    A --> X
    X --> P["code_pack.py: 4 strips + provenance"]
    P --> K["check_sprites.py"]
    K --> H{"Virgo's batch gate"}
    H -->|"approved"| N["public/art/sprites"]
```

## Disclosure

Every result is code-drawn and you must not present it as anything else. `provenance.json` in each set folder records route `code`, model `none` and the disclosure text `code-drawn, no image model`. Clause (i) of the checker fails a set without it.

The characters are flat-shaded cut-out figures, plainer than the example sheet (R-10). They follow the sheet's subject matter, side view and framing, not its painted detail (C-02, requirements v4).

The roster is Virgo's own original expansion. No text in a concept, rig, anim file or this folder may present a role as belonging to any published edition (FR-38).

## Make or re-make a role

Prerequisites: a git-ignored virtualenv with the pinned tools, and the plugin's `rig_animate.py`.

```bash
python3 -m venv .venv-art
.venv-art/bin/pip install -r tools/art/requirements.txt
```

`tools/art/requirements.txt` pins numpy 2.5.5, Pillow 13.0.0 and resvg-py 0.5.0.

To re-make an existing role, start from the rig and anim file committed beside its strips (A-93): `public/art/sprites/<id>/<id>.rig.svg` and `<id>.anim.json`. To add a new role, write a concept and a rig first.

1. Edit the rig, or the anim file, with the one change you need. Keep the rig's height inside the 64 px canvas.
2. Generate the anim file for a biped: `.venv-art/bin/python tools/art/code_anims.py <id> --rig <rig.svg> --out <anim.json>`. It exits 1 when a template bone is missing from the rig.
3. Render into a new folder under `art/work/render/batch-<k>/<id>-<n>/` with `rig_animate.py --route pixel`. The tools refuse an existing output folder, so use a fresh number each run.
4. Pack into the staging folder: `.venv-art/bin/python tools/art/code_pack.py <id> <render dir> --out art/work/staging/batch-<k>/<id>`. It exits 1 when the set folder exists, a clip is missing or `pack_strips.py` fails.
5. Check the batch: `.venv-art/bin/python tools/art/check_sprites.py art/work/staging/batch-<k> --batch <k>`. Exit 0 is required.
6. Copy to `public/art/sprites/<id>/` only after the gate is recorded in `art/batches/batches.json`.

Rules for failures:

- A repeated frame or a frame too tall for the cell: edit the anim file or lower the rig's height, then re-render. Never pad or duplicate a frame (Q-05).
- A plugin QA failure: do not use `--strict-qc`. `code_pack.py` stores the result in `provenance.json` under `plugin_qa`, and the batch report quotes it per role (A-99). Fix a seam failure that visibly jumps at 1.0x by adjusting the clip's last keyframe. Do not fix `l_corners` failures one by one.
- A role looks like an example character or like another role: change the silhouette, palette or prop, or override the shared motion. The checker cannot see this, so Virgo's batch gate decides (Q-06).
- A role Virgo rules onto the placeholder stays listed under `placeholder_by_ruling` and is never counted as a character. Re-attempt it in the next batch and once more after batch 8 (Q-12).

To remove a role's art, delete its folder under `public/art/sprites/` and its entry in `art/batches/batches.json`. The role falls back to the placeholder runner (FR-31). Its concept stays, and its rig stays in git history.

## Frame table

Layout: `public/art/sprites/<id>/{idle,run,victory,defeat}.{webp,png}` for each of the 195 roles (A-87).

| Property | Value |
|---|---|
| Animations per role | 4: idle, run, victory, defeat |
| Frames per animation | 8 (A-82, FR-49) |
| Frames per role | 32 |
| Frames for 195 roles | 6,240 |
| Strip size | 1024 x 128 px, 8 cells of 128 px |
| Native render canvas | 64 px, scaled 2x with nearest sampling |
| Cell centre | x = 64 |
| Empty rows | 0 to 7 and 120 to 127 |
| Contact row | Row 119, at least one cell per strip has alpha 128 or more |
| Formats | Lossless WebP and PNG with identical pixels |
| Per-role files | Four strip pairs, `provenance.json`, `<id>.rig.svg`, `<id>.anim.json` |

## Byte budget

| Limit | Value | Effect |
|---|---|---|
| Per role | 64,000 bytes of WebP across the four strips | Warning only (A-88, Virgo at the pilot gate) |
| All 195 roles | 124.8 MB of lossless WebP | Hard limit: `--totals` exits 1 above it |

Measured code-drawn sets are 5.6 to 6.7 KB of WebP per role. The whole set folder, with rig, anim file and provenance, is about 37 KB, so 195 roles add about 7.2 MB to git (A-98). Git holds gate-approved art only, with no Git LFS.

## Checker rules

`tools/art/check_sprites.py` is the gate. A failure prints `<role_id> <clause> <detail>` and exits 1. Warnings print `WARN` and never fail. Usage errors exit 2. Clause letters follow AC-FE-02.

| Clause | Rule |
|---|---|
| a | Four strips exist as WebP and PNG with identical pixels |
| b | Every strip is 1024 x 128 px |
| c | Rows 0 to 7 and 120 to 127 are empty, and row 119 has contact in at least one cell per strip |
| d | No alpha 1 to 3 or 249 to 254, and RGB is 0 wherever alpha is 0 |
| e | Alpha-weighted centroid x of every cell is within 64 ± 16 px (Virgo, pilot gate) |
| f | In run and idle, each cell's bounding-box height is within ±10% of the strip median |
| g | No two cells are pixel-identical, and run cells i and i+4 have an alpha IoU below 0.95 |
| h | Per-role WebP total, with a warning above 64,000 bytes |
| i | `provenance.json` holds route, model, spec and strip sha256 values and the disclosure |
| j | A concept exists, and no concept or spec file holds a banned word (see Rights rules) |
| k | Lookalike guard: warns within Hamming distance 10 of an example frame. Warning only |
| l | `--gates` proves each batch's gate entry exists, in order, with its quote found in `handoff.md` |

Numbers for (c), (f), (g) and (k) are provisional (A-97) until Virgo confirms them at the batch 1 gate.

Commands:

```bash
.venv-art/bin/python tools/art/check_sprites.py art/work/staging/batch-1 --batch 1
.venv-art/bin/python tools/art/check_sprites.py public/art/sprites --gates --public-guard
.venv-art/bin/python tools/art/check_sprites.py public/art/sprites --totals
.venv-art/bin/python tools/art/check_sprites.py --concepts-only --batch 1
.venv-art/bin/python tools/art/check_sprites.py --portraits public/art/portraits
.venv-art/bin/python tools/art/check_sprites.py --self-test
```

`--totals` exits 1 when N + M is not 195 or the total exceeds 124.8 MB. `--public-guard` fails on a distance of 4 or less from an example frame. Clause (k) uses a pinned table of the example sheet's 16 character rows (A-101): the checker exits 2 when the sheet's sha256 differs or the table does not give 112 frames. The checker cannot see facing, a mirrored copy, a changed pose or likeness between roles. Virgo's gate rejects those.

Plugin QA is not a gate. Our clauses are (A-99).

## Rights rules

These rules apply to every concept, rig and anim file (A-92):

- Use no publisher or edition wording, and no claim of endorsement, in Vietnamese or English. Clause (j) rejects the banned words listed in `BANNED` in `tools/art/check_sprites.py`, in any case.
- Look at the example sheet only for subject matter, side view and framing. Never copy, trace or recreate one of its characters.
- Use no publisher image. Virgo's card files feed portraits only (A-91), never a sprite.
- Keep the 16 example characters out of git. Contact sheets and boards that show them stay in git-ignored `art/work/`.
- Call no image model.
- Keep the sheet's characters as style reference until Virgo rules otherwise. They do not ship as assets.
