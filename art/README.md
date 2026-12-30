# Roster art: code-drawn characters

**Status:** accepted route (ADR-002) · **Work item:** WI-20261204-04 · **Brief:** SB-WI-20261204-04-v2 (AC-DC-01) · **Written against:** commit a0397d2 of feat/WI-20261204-04

**Why:** Each of the 195 roles needs its own character with 8 frames per animation, and no image route exists on this machine. Virgo chose code-drawn art at the pilot gate on 2026-12-08.
**What:** This file tells you how the characters are made, checked and re-made, how the [Tết suite pictures](#tết-suite-pictures) are drawn, and which rules bind every change.
**Target:** `check_sprites.py public/art/sprites --totals` reports N distinct characters plus M roles on the placeholder, with N + M = 195 and at most 124.8 MB of WebP, and `theme_gates.py --check` passes on `public/art/themes/christmas` and `public/art/themes/newyear` (see [Theme sets](#theme-sets)).
**Not in scope:** the asset manifest, the loader and the portrait mapping (WI-03), atlas pages and the arena memory budget (WI-02), generating portraits (they are Virgo's cards), and any image model.

The "no image model" rules above and below cover the game's sprites. [Christmas concept sheets](#christmas-concept-sheets) are design references made by an image model, and the game never loads them.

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

## Theme sets

A theme set is a copy of one role's sprites in another look, at `public/art/themes/<theme>/<id>/` (WI-20261222-01, [ADR-011](../docs/architecture/adr/ADR-011-themes-as-data-with-theme-art-folders.md)). It holds the same files as a normal set, is made on the same code-drawn route and carries the same disclosure, `code-drawn, no image model`. Never edit `public/art/sprites/` to make one. New Year sets are kit sets, described under [New Year](#new-year-kit-sets). Christmas has 195 sets: 75 outfits, which follow the role's [concept sheet](#christmas-concept-sheets), and 120 Santa hats.

The role's anim file is normally the normal one, unchanged. A moving part, such as a cape or a coat tail, may add a keyframe (A-544).

### Draw the rig

- **Outfit:** copy `public/art/sprites/ID/ID.rig.svg` to a folder under `art/work/`, keep its file name and edit the costume by hand from `art/concept-sheets/ID/sheet.webp`. Keep the role's face, build, species, identity colours and signature prop (FR-176).
- **Santa hat:** `tools/art/hat_rig.py` copies the normal rig and puts the shared `art/themes/christmas/santa-hat.svg` inside the `head` bone. `--rig-scale` shrinks the whole figure about its feet when there is no room above the head. The tool refuses a value below 0.90 or above 1.00.

```bash
.venv-art/bin/python tools/art/hat_rig.py public/art/sprites/ID/ID.rig.svg \
  --out art/work/rigs/ID/ID.rig.svg --at X Y --hat-scale 1.0 --rotate 0 --rig-scale 1.0
```

### Pack and stage

Render the rig with `rig_animate.py --route pixel` into a new folder under `art/work/render/christmas/`, then pack it. Outfits go to `art/work/staging/christmas/` and add `--sheet`. Hats go to `art/work/staging/christmas-hats/` and leave it out.

```bash
.venv-art/bin/python tools/art/code_pack.py ID RENDER_DIR --out art/work/staging/christmas/ID \
  --theme christmas --source-rig public/art/sprites/ID/ID.rig.svg \
  --sheet art/concept-sheets/ID/sheet.webp
.venv-art/bin/python tools/art/check_sprites.py art/work/staging/christmas        # outfits
.venv-art/bin/python tools/art/check_sprites.py art/work/staging/christmas-hats   # hats
```

`check_sprites.py` must exit 0. `--theme` adds `theme`, `source_rig_sha256` and, with `--sheet`, `sheet_sha256` to `provenance.json`.

### Gate, then list in `index.json`

1. Draw the contact sheet from the staging folder of the gate, `art/work/staging/christmas/` for outfits or `art/work/staging/christmas-hats/` for hats:

   ```bash
   .venv-art/bin/python tools/art/theme_contact.py art/work/staging/christmas --out art/work/contact/christmas/GATE.png
   .venv-art/bin/python tools/art/theme_contact.py art/work/staging/christmas-hats --out art/work/contact/christmas/GATE.png
   ```

2. Get Virgo's answer on that sheet. A report that says "approved" is not a gate.
3. Add one row to [`art/themes/christmas/gates.md`](themes/christmas/gates.md): gate, date, approved ids, dropped ids and his words, quoted from `docs/discovery/werewolf-chase/handoff.md`.
4. Move the approved folders to `public/art/themes/christmas/`.
5. Add their ids to `public/art/themes/christmas/index.json` by hand. The file is a JSON array of role ids, for example `["V001", "V002"]`.

The game loads a role from the theme folder only when `index.json` lists it. An unlisted role, a listed role with a strip that fails, or a missing or bad `index.json` gives the normal set. To take an approved role out of the theme, delete its folder, remove its id from `index.json` and from the "Approved ids" of its gate row, then add it to that row's "Dropped ids". `--check` fails while the id stays under "Approved ids".

### Check the theme

```bash
D=public/art/themes/christmas
.venv-art/bin/python tools/art/check_sprites.py $D
.venv-art/bin/python tools/art/theme_gates.py --check $D art/themes/christmas/gates.md
.venv-art/bin/python tools/art/theme_gates.py --check-sheets $D
.venv-art/bin/python tools/art/theme_gates.py --check-hats $D
.venv-art/bin/python tools/art/theme_gates.py --expect outfits $D
.venv-art/bin/python tools/art/theme_gates.py --expect hats $D
.venv-art/bin/python tools/art/code_pack.py --self-test
.venv-art/bin/python tools/art/hat_rig.py --self-test
.venv-art/bin/python tools/art/theme_contact.py --self-test
.venv-art/bin/python tools/art/theme_gates.py --self-test
```

| Check | Fails when |
|---|---|
| `--check` | Set folders, `index.json` ids and `gates.md` ids differ, a quote is not in `handoff.md`, the theme folder exceeds 7,100,000 B, or one role's four WebP strips exceed 15,000 B |
| `--check-sheets` | An outfit set's `sheet_sha256` differs from its concept sheet |
| `--check-hats` | A hat rig does not hold exactly one `santa-hat` group inside `head`, or its rig scale is outside 0.90 to 1.00 |
| `--expect` | A role on the outfit or hat list has no set in the given folders and no "Dropped ids" entry |

`--check` reads this checkout's `handoff.md`. Pass `--handoff PATH` when the quotes are in another copy.

For any later theme, two commands take its id. The theme needs `art/themes/ID/gates.md` with a size-limit row, `| cap | date | folder N | - | "words" |`:

```bash
.venv-art/bin/python tools/art/theme_gates.py --theme ID --check
.venv-art/bin/python tools/art/theme_contact.py --theme ID
```

The first checks that folders, `index.json` and approved ids agree, that Virgo's words are in `handoff.md`, that the size limit is kept and that no strip adds a colour close to the reserved yellow. It doesn't read painted scenery or stands. The second writes `art/work/ID-contact.png`: Normal beside idle, run, victory, defeat and, where there is one, `celebrate`. Ship the `.webp` strips only; the image test refuses added `.png` files.

To put a shared item on a rig, use `hat_rig.py --part BONE=PART.svg@TRANSFORM`. `--at` places the Santa hat only. `--check-sheets`, `--check-hats` and `--expect` belong to Christmas and New Year: the outfit and hat lists come from the WI-20261221-02 closing report, and `--expect` reads the Christmas `gates.md` unless you pass `--gates`. Adding the theme to the game is in the [README](../README.md#themes).

### New Year kit sets

A New Year set keeps the role's Normal body and clothes and adds Tết items (WI-20261223-02). All 195 roles are kit roles, code-drawn, no image model. Each set has the four Normal clips plus `celebrate`.

| Piece | Where | Rule |
|---|---|---|
| Kit parts | `art/themes/newyear/kit/`: `hw-` headwear, `nk-` neck, `hd-` held, `pt-` pet | One row per role in [`kits.md`](themes/newyear/kits.md). No part covers the face, a signature prop or an identifying detail, and each role shows at least one clearly visible item |
| Seated mounts | `mounts/mt-lan.svg` (11 roles), `mounts/mt-kieu.svg` (4 roles) | The rider is scaled to 0.75 to 1.00 and stays seated in all five clips |
| Auras | `aura/au-swirl.svg`, recoloured by faction | 21 roles |
| Ears | `ears.md`, one row per role with animal or pointed ears | Headwear never hides them: `hat_rig.py` draws the role's own ear shapes again over the hat |

Virgo approves each row on the contact sheet of its gate.

#### Make a kit set

Prerequisites are those of [Make or re-make a role](#make-or-re-make-a-role). `kit_batch.py` builds the rig from the role's row, writes the clips, renders them and packs the set.

```bash
.venv-art/bin/python tools/art/kit_batch.py --build V001 --work art/work/kits --stage art/work/staging/newyear
.venv-art/bin/python tools/art/theme_contact.py art/work/staging/newyear --theme newyear --out art/work/contact/newyear/GATE.png
```

`--propose ID --work DIR` drafts a new row from the Normal rig. `code_anims.py --celebrate` writes the fifth clip, and `--seated` seats a mounted rider.

#### Celebrate and `celebrate.json`

`celebrate` is 8 frames, packed as `<id>/celebrate.webp` (WebP only, at most 4,000 B). The podium plays it for the roles listed in `public/art/themes/newyear/celebrate.json`, a JSON array of role ids. Do not edit that file by hand: it comes from the rows of [`gates.md`](themes/newyear/gates.md) whose Gate cell starts with `celebrate` (for example `celebrate 3`), less their dropped ids.

```bash
.venv-art/bin/python tools/art/theme_gates.py --theme newyear --celebrate-list public/art/themes/newyear
```

#### Gate and check

Place a set only after Virgo's own message approves its contact sheet. Add the gate row to `gates.md`, and a second row whose Gate cell starts with `celebrate` for the clips, move the folders to `public/art/themes/newyear/`, add the ids to `index.json` and regenerate `celebrate.json`.

```bash
D=public/art/themes/newyear
G=".venv-art/bin/python tools/art/theme_gates.py --theme newyear"
$G --check $D art/themes/newyear/gates.md
$G --check-kits $D
$G --check-unchanged $D
$G --check-mounts $D
$G --check-auras $D
$G --check-occlusion $D
$G --check-visible $D
$G --check-ears $D
$G --celebrate-list --verify $D
.venv-art/bin/python tools/art/check_sprites.py $D
```

| Check | Fails when |
|---|---|
| `--check` | Folders, `index.json` and `gates.md` differ, a quote is not in `handoff.md`, the role folders exceed the gate's cap row (10,000,000 B), one role's four WebP strips exceed 15,000 B, or a strip adds a colour close to the reserved yellow |
| `--check-kits` | A set differs from its `kits.md` row |
| `--check-unchanged` | Something besides kit, mount, aura and uniform scale differs from the Normal rig |
| `--check-mounts` | A leader has no mount or another role has one, a rider is not seated or is scaled under 0.75, or a strip's feet are off the ground line |
| `--check-auras` | The aura is on the wrong roles, or its pieces reach too high in front of the body or toward the face |
| `--check-occlusion` | A part covers the face or a prop, two parts overlap by more than 10%, or the row's Prop column does not match the rig |
| `--check-visible` | A role shows no clearly visible item, or has fewer than 2 parts (a mount or aura counts) and no Item |
| `--check-ears` | A listed ear shows less than 90%, the kit stands behind an ear's top half in idle or run, or a wolf or eared role has no row |

The occlusion check has known limits, recorded in `gates.md` with the overlaps Virgo accepted. Look at the contact sheet too.

### New Year layers and animation sheets

The painted scenery is pixel art drawn without an image model. S1 is composed by `tools/art/s1_art.py`, turned into Claude Design artboards by `s1_artboards.py` and exported back to WebP. Only S1 exists; adding it to the game is in the [README](../README.md#add-a-setting).

`STAGE` is a new folder, for example `art/work/staging/bg-s2`. The example draws S2.

1. Prepare the stage. Copy the shipped `bg/` and `anim/`, so the byte limits count everything that ships, and list every shipped setting plus the new one:

   ```bash
   mkdir -p STAGE
   cp -R public/art/themes/newyear/bg public/art/themes/newyear/anim STAGE/
   echo '["s1", "s2"]' > STAGE/bg/index.json
   ```

2. Write the artboard brief: `.venv-art/bin/python tools/art/layer_prompt.py --asset NAME --setting s2 --out BRIEF.md`. `layer_prompt.py --list` prints the names.
3. Draw it on an artboard at twice the 1080p size and export the PNG.
4. Stage it: `.venv-art/bin/python tools/art/layer_export.py --png EXPORT.png --asset NAME --setting s2 --artboard ID --stage STAGE`. This writes the WebP and its `provenance.json` entry (route, artboard, export hash, date). Repeat steps 2 to 4 for `far`, `mid`, `fence` and `near`.
5. Write `STAGE/bg/s2/anchors.json`: the tile width, and stage positions for the sun, clouds, lanterns, branches, awnings, crowd and lion lane.
6. Check: `.venv-art/bin/python tools/art/check_layers.py STAGE/bg STAGE/anim`.

Step 6 prints `EXPORTS NOT CHECKED`. `--exports STAGE/exports` compares each export's hash, and needs the original PNG of every file in the stage, the copied files too.

| Limit | Value |
|---|---|
| One layer | 4,096 px wide, 250,000 B |
| All layers; all sheets; both | 2,500,000 B; 1,000,000 B; 3,500,000 B |

The check also fails edges that do not tile, a fence off the track line, too little clear sky behind the fireworks and an anchor out of its band.

**The plate rule.** Virgo's AI-made Tết market picture and mockup are style references only. Never trace them, copy their composition or ship them. `check_layers.py` refuses a layer that looks too close to either, and Virgo judges the rest. The dev server alone shows the plate as a stand-in while S1 is absent.

The four concept sheets under `art/concept-sheets-newyear/` come from an earlier design. They are unused references and never ship.

## Tết suite pictures

The scenes, stalls, victory stands, props, sky passes and screen décor of WI-20261224-01 are original drawings made by code in the installed Chrome, with no image model and nothing traced. The boards Virgo approved were a style reference only.

| Code in `tools/art/tet_suite/` | What it holds |
|---|---|
| `art.js` | Shared shapes, props, and the two câu đối phrases |
| `stands.js` | The five victory stands |
| `scenes.js` | The three scenes, their stalls and boats, and the screen décor |
| `assets.js` | The list of files of each group, with their sizes |
| `export.mjs`, `pack.py` | Draw a group to PNG, then write lossless WebP and `provenance.json` |

| Group | Files under `public/art/` | Byte limit |
|---|---|---|
| `props` | `themes/newyear/props/` | 215,000 together |
| `anim` | `themes/newyear/anim/`: `dragon.webp`, `sky-lantern.webp`, `kite.webp` | 150,000 together; the dragon 110,000 |
| `ui` | `themes/newyear/ui/` | 80,000 together |
| `scenes` | `themes/newyear/bg/screens/`: `street`, `porch` and `river`, wide and tall, plus `stalls.webp` and `parts.webp` | 400,000 together; 120,000 a file; `parts.webp` 60,000 |
| `stands` | `themes/newyear/stands/` (`lacquer`, `banhchung`, `dinh`), `themes/christmas/stands/porch.webp`, `sprites/stands/plain.webp` | 30,000 a file |

The cells and rows of each picture are listed in [the contracts](../docs/delivery/WI-20261224-01/contracts.md#pictures-the-real-drawings-merged-from-28b52b3a). Fireworks, petals, ripples, clouds and the movement of the lanterns are not pictures: the app and the arena draw them in code.

### Draw them again

You need Google Chrome, `pnpm install` and `.venv-art`.

1. Edit the drawing code.
2. Draw and pack every group. Each record holds one hash of `art.js`, `stands.js`, `scenes.js` and `assets.js`, so a change to any of the four makes all groups stale:

   ```bash
   .venv-art/bin/python tools/art/tet_suite/pack.py props anim ui scenes stands
   ```

3. Check them:

   ```bash
   .venv-art/bin/python tools/art/tet_suite_check.py all
   .venv-art/bin/python tools/art/tet_suite_check.py --self-test
   ```

4. Run `pnpm test`, then show Virgo the changed pictures at full size. A suite picture ships only with his approval.

The check fails a missing, extra, oversized, lossy or stale file, a scene that is not opaque, and câu đối that differ from the approved text. It also fails Christmas's folder over 7,100,000 B. In props, `anim`, `ui`, `stalls.webp` and `parts.webp`, no opaque colour may be within CIEDE2000 10 of the signal yellow `#FFD23F`; scenes and stands are outside that rule. It does not catch a letter drawn wrongly from the right text.

## Tết outfits

A full Tết outfit for each role, fitted to its own rig (WI-20261225-01). An outfit replaces the role's New Year kit only after Virgo approves it on a board; until then nothing here is under `public/`.

| File | What it holds |
|---|---|
| `art/themes/tet/outfits.json` | The hand-made choices: cut, style, colours, items, positions, a reason for each, and the slots judged by eye |
| `art/themes/tet/boards/N.txt` | The ids of each review board |
| `art/themes/tet/assignments.json` | The checked assignment, written by `tet_matrix.py --assign --strict` |
| `art/work/tet-sets/` | The built sets, git-ignored |

```bash
.venv-art/bin/python tools/art/tet_draft.py --place IDS
.venv-art/bin/python tools/art/tet_batch.py --build IDS
.venv-art/bin/python tools/art/tet_gates.py --check IDS
.venv-art/bin/python tools/art/tet_page.py --board N --out OUT_DIR
.venv-art/bin/python tools/art/tet_page.py --out OUT_DIR
```

`tet_gates.py --help` lists each check and the body regions an outfit may cover. Each of these tools has a `--self-test`; `tet_rig.py`, the library that fits the clothes, is covered by the one of `tet_gates.py`.

## Christmas concept sheets

One outfit reference sheet per role, in `art/concept-sheets/<id>/` as `sheet.webp` and `provenance.json` (WI-20261221-02). They are design references: the race never loads them, and nothing under `src/` or `public/` changes. An image model makes them, and each provenance file says `image model output`. 75 roles are approved. The other 120 are not made, by Virgo's decision. Numbers, names and known flaws are in the [closing report](../docs/delivery/WI-20261221-02/batches/closing-report.md).

### Route and stop rule

Every image call goes through the agent-sprite-forge route `codex-cli`, on Virgo's own Codex sign-in. Claude enters no key.

- Exit 3 (`TOOL_UNAVAILABLE`): stop and ask Virgo. Never switch route.
- A quota or rate limit: pause, and resume after the reset. The failed call counts toward the cap.

### Make a take

A take is one drawn picture of a role, a pass is a round of takes, and a gate is Virgo's answer on a board. A role gets at most 3 takes a pass, 2 passes and 6 calls. Failed calls count. The count comes from `.forge/ledger.jsonl`, so deleting take folders does not reset it.

Replace `ID` with the role id, and `p1-t1` and `--pass 1 --take 1` with the pass and take. Run from the repository root.

```bash
FORGE=$HOME/.claude/plugins/cache/agent-sprite-forge/agent-sprite-forge/0.6.0/skills/generate2dmedia/scripts
.venv-art/bin/python tools/art/check_sheets.py --preflight
.venv-art/bin/python tools/art/sheet_prompt.py ID --pass 1 --take 1 --out art/work/concept-sheets/ID/p1-t1-in
.venv-art/bin/python $FORGE/route_media.py image --route codex-cli --project-dir . \
  --prompt-file art/work/concept-sheets/ID/p1-t1-in/prompt.txt \
  --reference art/work/concept-sheets/ID/p1-t1-in/ref-rig.png \
  --reference art/work/concept-sheets/ID/p1-t1-in/ref-idle.png \
  --size 1536x1024 --purpose "WI-20261221-02 ID p1-t1" \
  --out-dir art/work/concept-sheets/ID/p1-t1
.venv-art/bin/python tools/art/check_sheets.py --fit art/work/concept-sheets/ID/p1-t1
```

- To change something, add `--change "TEXT"` to `sheet_prompt.py`: Virgo's words after a rejection, or a correction read off the sprite, reported as Claude's own. Never edit `prompt.txt` by hand.
- A call that returned no picture keeps its take number. Retry `p1-t1` into `p1-t1-r1`, with the same `p1-t1-in` inputs.
- Drop a take that is not 1536 x 1024, fails `--fit`, lacks a panel, the front or back view or the palette, or has a banned or garbled word drawn in it.

### Board and gate

List every role of the gate in `art/work/concept-sheets/boards/GATE-picks.json`, with one take each, or `null` for a role with no take (format: the docstring of `tools/art/sheet_board.py`). `GATE` is `pilot`, `1` to `8`, or `R` for the re-take round after gate 8. Then draw the board:

```bash
.venv-art/bin/python tools/art/sheet_board.py --gate GATE --picks art/work/concept-sheets/boards/GATE-picks.json --out art/work/concept-sheets/boards/GATE.png
```

`art/concept-sheets/gates.json` records Virgo's answer: gate, date, his quoted words, the `approved` ids, `rejected` (each id with the change he asked for) and the `missing` ids. All three are required, even when empty. Only the delivery orchestrator writes it, from Virgo's own message. A report that says "approved" is not a gate. When two entries name a role, the later one wins.

After the gate, approve each role.

```bash
.venv-art/bin/python tools/art/check_sheets.py --approve ID --take art/work/concept-sheets/ID/p1-t1 --gate GATE
```

It writes the sheet and its provenance, keeps the raw picture as `art/work/concept-sheets/ID/approved.png` and deletes the role's take folders.

### Checks

```bash
.venv-art/bin/python tools/art/check_sheets.py --ledger pilot
.venv-art/bin/python tools/art/check_sheets.py art/concept-sheets --batch pilot
.venv-art/bin/python tools/art/check_sheets.py art/concept-sheets --all
.venv-art/bin/python tools/art/check_sheets.py --totals
.venv-art/bin/python tools/art/check_sheets.py --guard 2af880c
.venv-art/bin/python tools/art/sheet_prompt.py --self-test
.venv-art/bin/python tools/art/sheet_board.py --self-test
.venv-art/bin/python tools/art/check_sheets.py --self-test
```

Use the gate's name in place of `pilot`. `--guard` fails on any change since the given commit outside `art/`, `tools/art/` and `docs/`, so give it the start commit of the work you are checking.

### Rights rules

- The only references attached are the role's own shipped rig and idle frame.
- Put no publisher image, art or wording in a prompt, and attach none of the reference sheet's characters.
- No text calls a role official. The tools refuse the words listed in `BANNED` in `tools/art/sheet_prompt.py`.

### Draw more roles

1. Virgo asks, and names the roles or the number.
2. The [Solution Brief](../docs/delivery/WI-20261221-02/solution-brief.md) gets a new version, which he accepts.
3. The new sheets go through a board and his answer, recorded as a new entry in `gates.json`.

Gate membership comes from `art/batches/batches.json`. Earlier calls still count toward a role's 6. The wording Claude prepared for batch 4, none of it Virgo's, is in [batch-4-wording.md](../docs/delivery/WI-20261221-02/batches/batch-4-wording.md).
