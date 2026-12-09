# SB-WI-20261204-04-v2: Solution brief

**Change log**

- **v2 (2026-12-08, accepted by Virgo at G0).** The narrow revision for the route Virgo chose at the pilot gate ("Decide on code only"). Requirements version 4 (accepted at P2 2026-12-08) is the source. The batch route is code-drawn by the active Claude session with codeart2d, and there is no image model. The Codex route is removed: T-FE-06 is withdrawn and its id is not reused, and the quota risk and quota step are gone. T-FE-01 to T-FE-05 and T-FE-07 and AC-FE-05 are done at the pilot. All four pilot roles are approved. AC-FE-02 (e) is now ± 16 px and (h) warns at 64 KB. §4 uses the measured sizes, and DRV-03 is now authoring time. New proposals for Virgo: A-99 (plugin QA is not blocking), A-100 (shared motion template under NG-07), A-101 (clause (k) crops the example sheet by its real character boxes), A-102 (at most 10 minutes a role on average) and A-103 (the code-route helpers move into `tools/art/`, adding AC-FE-10, T-FE-11 and T-FE-12). v1 is kept as `solution-brief-v1.md`.
- **v1 (2026-12-08).** Accepted at G0 by Virgo.

## 1. Header

**Brief:** SB-WI-20261204-04-v2
**Work item:** WI-20261204-04
**Type:** feature
**Version:** 2
**Status:** accepted
**Accepted:** by Virgo at G0, 2026-12-08 ("Accept Brief v2", handoff.md), with A-99 to A-103
**Risk tier:** leaf (re-derived for v2 against contract §5a: no authentication, personal data or money; no destructive data change; no code other features call, since `tools/art/` is standalone and nothing in `src/` imports it; no public contract changes, since the A-87 layout is new and WI-02 and WI-03 have not built on it yet; no state machine. It can be turned off by deleting a role's folder, which falls back to the placeholder (FR-31), or by a revert. One cost a revert does not undo: committed art stays in git history, now about 7.2 MB for 195 roles (measured: about 37 KB a pilot set folder with strips, rig, anim file and provenance). Once WI-02 or WI-03 build on A-87, changing that layout is a trunk change for them)
**Readiness:** RR-WI-20261204-04-r1 (READY-WITH-ASSUMPTIONS)
**ADR:** ADR-002 (accepted: OPT-1 code-drawn, Virgo at the pilot gate 2026-12-08)
**Analysis record:** ADR-002, section "Evaluation" (the analysis is kept in the ADR; no separate file)
**Date:** 2026-12-08
**Source:** docs/discovery/werewolf-chase/discovery-package.md version 4 (accepted at P2 2026-12-08), backlog item Epic-4 (Stories 4.2 and 4.3; Task 4.a done; Story 4.1 is WI-20261204-03); handoff.md answers to 2026-12-08, "WI-04 pilot gate" sections; pilot evidence `docs/delivery/WI-20261204-04/pilot/pilot-report.md`

**Decision:** every role is code-drawn by the active Claude session with agent-sprite-forge's codeart2d, with no image model (C-02 v4, ADR-002 OPT-1). Each role has its own hand-written SVG rig, rendered with `rig_animate.py --route pixel` on a 64 px canvas, scaled 2x with nearest sampling, packed into 128 px strips and checked by `check_sprites.py`. Batches of 25 follow, each behind Virgo's gate, starting with batch 1 (the four approved pilot roles plus 21). Every set is disclosed as "code-drawn, no image model". We accept flat-shaded characters plainer than the example sheet (R-10), and plugin craft checks that our gate does not enforce (A-99), because Virgo chose this route knowing the gap, the pilot sets cost about 6 KB and about 2.5 minutes a role, and no account, quota or model is needed.
**What the whole job delivers:** N distinct characters plus M roles Virgo rules onto the placeholder, N + M = 195, with all lossless WebP within 124.8 MB (about 1.2 MB measured), in 8 gated batches.
**Before batch 1:** T-FE-11 (code-route helpers into `tools/art/`) and T-FE-12 (lookalike crop) must pass; batch 1 waits for them.
**Assumptions to confirm** (accepting the Brief accepts all five; to decline one, name it in your answer and the strategist issues the Brief without it before G0):
- A-99: our checker is the gate; the plugin's `l_corners` and `seam` failures are reported per role, not blocking. Declined: every set must also pass plugin QA, and the four pilot sets are redrawn.
- A-100: one shared motion template and 14-bone biped skeleton for all roles, each role with its own drawn rig; allowed under NG-07. Declined: each role gets its own anim file, which costs more authoring time per role.
- A-101: the lookalike check crops the example sheet by its 16 measured character rows, not 128 px bands. Declined: v1's clause (k) stays and T-FE-12 is dropped.
- A-102: throughput target, on average at most 10 minutes of session time per role, about 4 hours per batch of 25 (pilot: 2.5 to 3.5 minutes). Declined: you name the target.
- A-103: the code-route helpers move into `tools/art/` with self-tests, so the reviewer reads them. Declined: T-FE-11 and AC-FE-10 are dropped, and the drawing code stays unreviewed in `art/work/`.
- Also, at the batch 1 gate: A-97's remaining provisional checker numbers ((c), (f), (g), (k)). Every other assumption is confirmed.
**Terms:** "the example sheet" is `docs/discovery/werewolf-chase/design/reference/run-cycle-reference.png`, a style reference only for subject matter, side view and framing (C-02 v4, NG-07). WI-02 is the arena (WI-20261204-02) and WI-03 is the screens and host flow (WI-20261204-03). A "set" is a role's four strips. A "rig" is a role's hand-written `<id>.rig.svg`, and its "anim file" is `<id>.anim.json` (codeart2d `rig_anim.v1`). "Pilot gate" and "batch gate" are Virgo's own messages, quoted in handoff.md by the orchestrator. CH-nn are the challenges of RR-WI-20261204-04-r1. Gates: P2 is requirements acceptance, G0 is Virgo's acceptance of this Brief, G3 is the build-complete gate after review. Lanes: FE builds the tools and art, RV reviews the code, QA runs the test cases, DC writes the README.

## 2. Goal

Every one of the 195 roles runs as its own distinct, code-drawn character, with 8 frames for every animation (FR-49). Each character follows the example sheet's subject matter, side view and framing, but not its painted detail (C-02 v4). Each role shows Virgo's card art as its portrait once he supplies the file. A role Virgo rules onto the placeholder runner is not a character. The result is counted as N distinct characters plus M placeholder roles by ruling, with N + M = 195; the aim is M = 0.

**Done when:** the pilot gate is recorded (done, 2026-12-08), and each of the 8 batch gates is recorded. `check_sprites.py public/art/sprites --totals` reports N distinct characters that pass every clause plus M roles listed under `placeholder_by_ruling` by Virgo's written ruling, with N + M = 195 and the total within the byte budget. Every card file received by the last batch is a checked portrait. **Ruled roles:** the WI-04 FE lane owns them. It re-attempts each one in the next batch (outside that batch's fixed 25) and once more after batch 8. If M is still above 0, Virgo decides whether WI-04 closes with M recorded as a gap in G-07, or stays open.

**Out of scope:**

- the asset manifest, the loader and the portrait mapping (WI-03);
- atlas pages, compressed GPU textures and the arena memory budget (WI-02, R-08, E-22);
- generating portraits (portraits are Virgo's cards, A-03);
- Story 4.1, loading the roster (WI-03);
- any image model or image route (C-02 v4);
- any publisher illustration (NG-04), any of the 16 example characters, and a shared body (NG-07).

## 3. Chosen approach

For each role the FE lane, running in the active Claude session, does the following:

1. Writes a visual concept from the roster entry (A-84).
2. Hand-writes the role's SVG rig: body, proportions, costume, props and any secondary bones such as a scarf, tail or hood.
3. Writes the anim file from the shared motion template with `tools/art/code_anims.py`, using the role's own leg pivots and secondary-bone swings (A-100).
4. Renders the four 8-frame clips with codeart2d `rig_animate.py --route pixel` on a 64 px canvas, without `--strict-qc` (A-99).
5. Packs each clip at 2x into a 1024 x 128 strip with provenance (`tools/art/code_pack.py`, which calls `pack_strips.py --scale 2`).
6. Checks the set with `check_sprites.py`.

A batch of 25 is staged in `art/work/staging/`. It is copied to `public/` only after Virgo's gate.

**Figure: WI-04 flow from concept to shipped strips (code-drawn route)**

```mermaid
flowchart LR
    R["Roster entry: names, faction, ability"] --> C["Visual concept (A-84)"]
    C --> G["Hand-written SVG rig, one per role"]
    T["Shared motion template (A-100)"] --> A["code_anims.py: role anim file"]
    G --> X["codeart2d rig_animate --route pixel, 64 px canvas"]
    A --> X
    X --> P["code_pack.py + pack_strips --scale 2: 128 px cells, WebP and PNG, provenance"]
    P --> K["check_sprites.py: FR-49, alpha, consistency, bytes, provenance, lookalike"]
    K --> S["Staging and batch report with plugin QA quoted (A-99)"]
    S --> H{"Batch gate: Virgo, contact sheet and lookalike review"}
    H -->|"approved"| N["public/art/sprites"]
```

## 4. Drivers

| ID | Scenario | Measure |
|---|---|---|
| DRV-01 | Virgo views each batch's contact sheet beside the example sheet | His own message approves the batch. Pilot: 4 of 4 approved (met, 2026-12-08) |
| DRV-02 | The checker reads every strip of a role | 100% of roles pass. That means 8 cells per strip and the baseline rows (A-95). Centroid x is within 64 ± 16 px (Virgo, pilot gate). Run and idle bounding-box height is within ±10% of the strip median. No two frames are identical. Run frames i and i+4 have an alpha IoU below 0.95 |
| DRV-03 | One batch of 25 roles is made | On average at most 10 minutes of session time per role, from concept to a checked set, including re-renders. That keeps a batch within one working day (A-102). The pilot measured about 2.5 to 3.5 minutes a role |
| DRV-04 | The host's browser downloads the art of a 200-runner deal at 50 Mbps after 30 s on Setup (NFR-17) | At most 124.8 MB for 195 roles (A-88). Measured: about 1.3 MB, under 1 s |
| DRV-05 | Virgo asked for the plugin to run from this Claude session | No image model, no new account or key, and every command is run by this session |
| DRV-06 | A maintainer re-makes one animation or checks a role's rights | Provenance for 100% of roles. A re-make edits the committed rig or anim file and re-renders (A-93). 0 lookalikes at Virgo's batch reviews |

**Size at 8 frames for every animation, measured on the four approved pilot sets** (2026-12-08: WebP from pilot-report.md; PNG and set-folder bytes from `ls -l art/pilot/code/<id>/`). MB here means 10^6 bytes.

| Figure | Measured (range over 4 roles) | For 195 roles |
|---|---|---|
| Frames | 32 a role | 6,240 |
| Lossless WebP per role | 5,620 to 6,680 bytes (about 6.1 KB); warning at 64 KB (A-88) | about 1.2 MB, at most 1.3 MB at the largest pilot role; limit 124.8 MB |
| Run strip WebP | 1,572 to 2,072 bytes | about 0.34 MB |
| PNG fallback per role | 14,042 to 16,277 bytes | about 3.0 MB |
| Git history (set folder: strips, rig, anim file, provenance) | about 37 KB a role | about 7.2 MB |
| Time at 50 Mbps (6.25 MB/s), whole WebP set | - | about 0.2 s |
| Decoded RGBA, all frames at the 96 px atlas tier | - | 230.0 MB |
| Decoded RGBA, all frames at 128 px | - | 408.9 MB |
| Decoded RGBA, run frames only at 96 px | - | 57.5 MB, about 64 MB as pages |

Download size is no longer a risk, but decoded memory is unchanged, because it depends on pixel count, not on compression. The decoded figures are WI-02's problem (R-08): no loader may decode every frame at 128 px. Idle, victory and defeat are needed only for the at most 10 characters in camera (FR-50). WI-04 delivers files; WI-02 decides what is decoded and when.

## 5. Lane split

| Lane | Skill | Scope in this WI | Acceptance criteria | Depends on | Artifacts expected |
|---|---|---|---|---|---|
| DB | dba-agent | not applicable: no database; the art is static files (NG-03) | - | - | - |
| WF | camunda-senior-agent | not applicable: no process or decision model | - | - | - |
| BE | backend-principal-agent | not applicable: no server (NG-03) | - | - | - |
| FE | nextjs-principal-agent, the TypeScript lane as in WI-01 (A-46). Here it writes Python art tools and drives codeart2d inline (A-90) | `tools/art/` (requirements, `check_sprites.py`, `pack_strips.py`, `code_anims.py`, `code_pack.py`); `art/concepts/`; `art/batches/`; `public/art/sprites/<id>/`; `public/art/portraits/`; batch reports | AC-FE-01 to AC-FE-10 (AC-FE-01 to 05 met at the pilot) | batch gate k-1 before batch k; T-FE-11 and T-FE-12 before batch 1 | tools with self-tests, rigs, anim files, assets, provenance, batch reports, contact sheets, checker logs |
| MO | mobile-principal-agent | not applicable: no native app | - | - | - |
| RV | engineering:code-review (Python tools; no house reviewer covers Python) | the diff of `tools/art/**` and `.gitignore`. Virgo judges the art itself at the gates, not RV | reviewer PASS; no open S1 or S2 | FE | one review envelope |
| QA | playwright-qa-agent | TC-01 to TC-14 run as the tools' self-tests and as checker runs over `art/pilot/code`, `art/work/staging/` and `public/art/`. No browser, since no screen exists yet | all TC pass | G3 | run report with exit codes |
| DC | technical-writer-agent | `art/README.md`: the code-drawn route and its disclosure, how to make or re-make a role, the frame table, the byte budget, the checker rules, plugin QA handling (A-99), the rights rules (A-92) | AC-DC-01 | G3 | doc diff, doc_audit report |

**Acceptance criteria:**

Lettered clauses are separate checks. Each is one self-test case, named with its letter, so a failure names the clause that broke.

| AC | Statement | Check |
|---|---|---|
| AC-FE-01 | **Met at the pilot (T-FE-01).** (a) `tools/art/requirements.txt` pins `numpy==2.5.5`, `Pillow==13.0.0` and `resvg-py==0.5.0` (resolved by T-FE-01 from `pip freeze`; resvg-py because the code route uses SVG rigs). (b) `.venv-art/`, `art/work/` and `art/pilot/` are git-ignored (A-98). (c) Pillow in `.venv-art` reports WebP support. (d) The forge_doctor report is saved to `docs/delivery/WI-20261204-04/evidence/doctor.json` | `.venv-art/bin/python -c "import numpy; from PIL import features; assert features.check('webp')"` exit 0; `test -s docs/delivery/WI-20261204-04/evidence/doctor.json`; `git check-ignore -q .venv-art art/work art/pilot`; `grep -c '^numpy==\|^Pillow==' tools/art/requirements.txt` prints 2 |
| AC-FE-02 | `tools/art/check_sprites.py <root>... [--batch k \| --ids <id,...>] [--report <file>] [--totals] [--portraits] [--gates] [--public-guard]` exits 1 and names the role id and the clause for any role folder that breaks one rule, and exits 0 otherwise. `--batch k` reads membership from `art/batches/batches.json` (A-86). `--report <file>` writes one row per role folder with each clause's result and exits 0 when every folder has a row, pass or fail. **(a)** The four strips `idle`, `run`, `victory` and `defeat` exist as lossless `.webp` and `.png` with identical pixels. **(b)** Every strip is 1024 x 128 px: 8 cells of 128 px (A-82). **(c)** Baseline (rule A-95, confirmed; its numbers stay provisional under A-97 until the batch 1 gate): rows 120 to 127 and 0 to 7 hold no pixel with alpha above 0, and at least one cell of each strip has a pixel with alpha 128 or more on row 119. **(d)** Alpha: no pixel has alpha 1 to 3 or 249 to 254, and every pixel with alpha 0 has RGB 0. **(e)** The alpha-weighted centroid x of every cell is within 64 ± 16 px (Virgo, pilot gate 2026-12-08). **(f)** In run and idle, each cell's opaque bounding-box height is within ±10% of the strip's median (provisional, A-97). **(g)** No two cells of a strip are pixel-identical, and run cells i and i+4 have an alpha-mask IoU below 0.95 (provisional, A-97). **(h)** The per-role total of the four `.webp` files is reported, with a warning (not a failure) above 64,000 bytes (A-88, Virgo at the pilot gate). The hard limit is the 195-role total of AC-FE-08. **(i)** `provenance.json` beside the strips exists and holds the route, the model, the sha256 of each spec file (the rig and the anim file), the sha256 of each final strip (matching the files) and the disclosure. Route `code` requires the disclosure "code-drawn, no image model" (model `none` is written by `code_pack.py`, AC-FE-10). **(j)** The role has a concept in `art/concepts/visual-concepts.json`, and no concept or spec file contains "Ultimate Deluxe", "official" or "chính thức" (case-insensitive, A-92). **(k)** Lookalike guard: a warning only, with provisional numbers (A-97). The hash recipe changes as proposed in A-101. One recipe applies to every image compared: crop the cell to its bounding box of alpha > 0; composite it over the fixed background #808080; convert it to 8-bit grey (Pillow mode `L`); resize it to 9 x 8 with `Image.Resampling.BOX`. The 64-bit dHash sets bit (row, col) when pixel (col, row) is brighter than pixel (col + 1, row). Example frames come from a fixed table in `check_sprites.py` of the sheet's 16 character rows, 8 per half, as (half, y0, y1): left half (9,139) (154,285) (299,431) (437,563) (577,709) (716,820) (825,926) (926,1023); right half (10,139) (154,289) (297,425) (432,564) (576,703) (703,822) (828,922) (922,1024) (measured 2026-12-08 by the orchestrator: an alpha >= 16 row scan per half, touching rows split at the thinnest line in their middle third; rows are 94 to 135 px tall on no uniform pitch). The table is pinned by the sheet's sha256 `fd48c883c1e55b4fd19958d31e41a379b8ad36b6d3c51db3d255bc61851a72fd`. In each row box, frames are the runs of columns that hold a pixel with alpha 16 or more. A box that does not give exactly 7 runs is cut into 7 equal-width slices of its alpha extent, and the box is named in the output. The checker asserts exactly 112 example frames (16 rows × 7), and exits 2 if that fails or the sheet's sha256 differs from the pinned value. Frames live in memory and are never written to disk. A cell within Hamming distance 10 of any example frame gets a warning that names the nearest box, for Virgo's review. The guard catches near-copies of an example frame, including scaled and recoloured ones with the same light and dark pattern. It does not catch a mirrored copy or the same character in a new pose; those stay with Virgo's gate. `--public-guard` slices every strip under `public/art/sprites/` into its 8 cells and hashes each cell, hashes each portrait under `public/art/portraits/` whole, and fails on any distance of 4 or less. **(l)** `--gates` proves only that the recorded quotes exist; whether Virgo wrote them stays with the orchestrator, and Virgo's own message is the approval. It fails in any of these cases: a role folder under `public/art/sprites/` is in no batch of `batches.json`; its batch k has no gate entry for batch k itself; any gate entry 1 to k, or the pilot entry, is missing; an entry lacks batch id, date or quote; an entry's date is not later than the previous entry's; or a quote is not found verbatim in `docs/discovery/werewolf-chase/handoff.md`. `--self-test` builds synthetic sets in memory that pass and that break each clause | `.venv-art/bin/python tools/art/check_sprites.py --self-test` |
| AC-FE-03 | **Met at the pilot (T-FE-03).** `tools/art/pack_strips.py --frames <dir> --anim <name> --out <role dir> [--scale N]` places the frames left to right in 128 px cells on the A-95 baseline and centred on x = 64. With `--scale N` it scales each frame by N with nearest sampling first. It cleans alpha: 1 to 3 becomes 0, 249 to 254 becomes 255, and RGB is 0 under alpha 0. It writes the lossless WebP and the PNG. Its output passes AC-FE-02 (a) to (e). It refuses any frame count other than 8, rather than padding | `.venv-art/bin/python tools/art/pack_strips.py --self-test` |
| AC-FE-04 | `art/concepts/visual-concepts.json` holds, for every role of the current batch, `id`, `concept_en` (at most 60 words: silhouette, costume, colours, one prop, facing right) and `source` (the roster fields it was drawn from). Each concept is drafted from `name_en`, `name_vi`, `faction` and `ability_en` (A-84). The batch's concepts are shown with its contact sheet | `.venv-art/bin/python tools/art/check_sprites.py --concepts-only --batch <k>` exit 0 (runs clause (j) and checks the three fields) |
| AC-FE-05 | **Met at the pilot gate, 2026-12-08.** (a) Code-drawn sets of V001, W076, I131 and N172 are in `art/pilot/code/<id>/`, and each passes every clause under the widened (e). (b) `pilot/pilot-report.md` has 8 rows: 4 code-drawn sets, and 4 Codex rows stating "no set" with the reason TOOL_UNAVAILABLE. (c) `batches.json` holds the pilot gate entry (route `code`, all four roles approved, quotes in handoff.md) | `.venv-art/bin/python tools/art/check_sprites.py art/pilot/code --ids V001,W076,I131,N172` exit 0; `test $(grep -c '^| \(V001\|W076\|I131\|N172\) ' docs/delivery/WI-20261204-04/pilot/pilot-report.md) -eq 8`; `.venv-art/bin/python -c "import json,sys; g=[e for e in json.load(open('art/batches/batches.json'))['gates'] if e['batch']=='pilot']; sys.exit(not (g and g[0]['route']=='code' and sorted(g[0]['approved_roles'])==['I131','N172','V001','W076']))"` exit 0; `ls art/work/pilot/board-{V001,W076,I131,N172}.png && git check-ignore -q art/work/pilot/board-V001.png` |
| AC-FE-06 | Batch k is made and checked in `art/work/staging/batch-<k>/` (git-ignored). Its files are copied to `public/art/sprites/` only after gate k (Virgo's approval of batch k's contact sheet) is recorded, so `public/` and git only ever hold gate-approved art (A-98). Batch k+1 starts only after gate k. The orchestrator records each gate in `art/batches/batches.json`: batch id, date, and a pointer to Virgo's own message quoted in handoff.md. The FE lane returns NEEDS-DECISION after each batch's contact sheet and resumes only once the entry exists | `.venv-art/bin/python tools/art/check_sprites.py public/art/sprites --gates` exit 0 (clause l, with its stated limit) |
| AC-FE-07 | For batch k, with the fixed membership of `batches.json` (A-86), every role either has a code-drawn set in `art/work/staging/batch-<k>/<id>/` that passes the checker, or is listed in `batches.json` under `placeholder_by_ruling` with a pointer to Virgo's written ruling quoted in handoff.md. Batch 1's four pilot roles are copied unchanged from `art/pilot/code/<id>/`. A role that fails after 3 rig edits stays in its batch, and the batch gate is not asked until it passes or Virgo rules. Hold limit: if a held role still fails after 3 more rig edits, or 2 weeks after the batch's first contact sheet, whichever comes first, the orchestrator asks Virgo to rule on it, and batch k+1 waits until then. The contact sheet `art/work/batches/batch-<k>-contact.png` (git-ignored, A-98) shows every role's four animations at 1.0x beside the 16 example characters, with the clause (k) warnings listed under it. `docs/delivery/WI-20261204-04/batches/batch-<k>-report.md` has one row per role, with minutes, re-renders, WebP bytes, the checker result, and every plugin QA failure from `rig_animate` quoted verbatim (A-99) | `.venv-art/bin/python tools/art/check_sprites.py art/work/staging/batch-<k> --batch <k>` exit 0 before the gate; `.venv-art/bin/python -c "import json,sys; k=<k>; ids=next(b['ids'] for b in json.load(open('art/batches/batches.json'))['batches'] if b['batch']==k); t=open(f'docs/delivery/WI-20261204-04/batches/batch-{k}-report.md').read(); sys.exit(any(i not in t for i in ids))"` exit 0; after the copy, `check_sprites.py public/art/sprites --gates --public-guard` exit 0; `test -s art/work/batches/batch-<k>-contact.png`; `test -z "$(git ls-files 'art/work/*' '*board-*' '*contact*')"` |
| AC-FE-08 | After the last batch, `check_sprites.py public/art/sprites --totals` prints N (distinct characters passing every clause), M (roles under `placeholder_by_ruling`, listed by id), N + M, the total `.webp` bytes, the run-strip total and the download time at 6.25 MB/s. It exits 0 only if N + M = 195 and the total is at most 124.8 MB (A-88). It never reports a ruled role as a character | `.venv-art/bin/python tools/art/check_sprites.py public/art/sprites --totals` exit 0 |
| AC-FE-09 | For each card file Virgo supplies, `public/art/portraits/<id>.webp` and `.png` are 256 × 256 px with identical pixels, centre-cropped (A-91), and the source file is kept unchanged in `art/work/cards/`. Nothing is generated for a role without a file (FR-36 stays). An absent or empty folder passes, since no card file may have arrived | `.venv-art/bin/python tools/art/check_sprites.py --portraits public/art/portraits` exit 0 |
| AC-FE-10 | The code-route helpers are reviewable tools (A-103). (a) `tools/art/code_anims.py <id> --rig <rig.svg> --out <anim.json>` writes a `codeart2d.rig_anim.v1` file from the shared motion template (A-100). Every clip has 8 frames, and the role's own leg pivots and secondary bones are read from the rig's bone ids and pivots, or from a per-role entry in a table inside `code_anims.py`. It exits 1 naming the role if the rig lacks a bone the template drives (`root`, `hips`, `torso`, `head`, `arm_f`, `fore_f`, `arm_b`, `fore_b`, `thigh_f`, `shin_f`, `foot_f`, `thigh_b`, `shin_b`, `foot_b`). (b) `tools/art/code_pack.py <id> <render dir> --out <set dir>` packs the four rendered clips with `pack_strips.py --scale 2`. It copies the rig and anim file beside the strips. It writes `provenance.json` with route `code`, model `none`, the disclosure, the tool and version, `native_canvas_px` 64, `scale` 2, `sampling` nearest, the spec and strip sha256 values, and `plugin_qa` as `rig_animate` reported it. It refuses an existing set folder. (c) Both have a `--self-test` | `.venv-art/bin/python tools/art/code_anims.py --self-test && .venv-art/bin/python tools/art/code_pack.py --self-test` |
| AC-DC-01 | `art/README.md` has the sections "Route", "Disclosure", "Make or re-make a role", "Frame table", "Byte budget", "Checker rules" and "Rights rules", matching ADR-002, A-82, A-88, A-92, A-99 and AC-FE-02 | `grep -c '^## \(Route\|Disclosure\|Make or re-make a role\|Frame table\|Byte budget\|Checker rules\|Rights rules\)$' art/README.md` prints 7; doc_audit.py exit 0 |

**Tasks:**

T-FE-06 (the Codex route) is withdrawn in v2, and its id is not reused. Done tasks keep their proving command so QA can re-run them.

| Task | Lane | AC | Files or area | Proving command |
|---|---|---|---|---|
| T-FE-01 | FE | AC-FE-01 | done at the pilot: `tools/art/requirements.txt`, `.gitignore`, `.venv-art/`, `evidence/doctor.json` | `.venv-art/bin/python -c "import numpy; from PIL import features; assert features.check('webp')" && test -s docs/delivery/WI-20261204-04/evidence/doctor.json && git check-ignore -q .venv-art art/work art/pilot` |
| T-FE-02 | FE | AC-FE-02 | done at the pilot: `tools/art/check_sprites.py` (CENTROID_TOL 16, ROLE_WARN_BYTES 64_000); clause (k) is built to v1's band recipe until T-FE-12 | `.venv-art/bin/python tools/art/check_sprites.py --self-test` |
| T-FE-03 | FE | AC-FE-03 | done at the pilot: `tools/art/pack_strips.py` with `--scale N` | `.venv-art/bin/python tools/art/pack_strips.py --self-test` |
| T-FE-04 | FE | AC-FE-04 | done at the pilot: `art/concepts/visual-concepts.json` for the pilot roles; `art/batches/batches.json` with all 8 batches and the pilot gate entry | `.venv-art/bin/python tools/art/check_sprites.py --concepts-only --ids V001,W076,I131,N172` |
| T-FE-05 | FE | AC-FE-05 | done at the pilot: per role, a hand-written SVG rig and an anim file, rendered with `rig_animate.py --route pixel` on a 64 px canvas without `--strict-qc` (A-99), packed with `--scale 2` into `art/pilot/code/<id>/`, with provenance | `.venv-art/bin/python tools/art/check_sprites.py art/pilot/code --ids V001,W076,I131,N172` |
| T-FE-07 | FE | AC-FE-05 | done at the pilot: `pilot/pilot-report.md`, `pilot/checker-report.md`, boards in `art/work/pilot/` | `test $(grep -c '^| \(V001\|W076\|I131\|N172\) ' docs/delivery/WI-20261204-04/pilot/pilot-report.md) -eq 8` |
| T-FE-11 | FE | AC-FE-10 | `tools/art/code_anims.py` and `tools/art/code_pack.py`, promoted from the git-ignored pilot helpers `art/work/code_anims.py` and `art/work/code_pack.py` (A-103). The per-role table becomes rig-driven or a per-role entry. The output folder becomes an argument. Each gets a self-test. About 150 changed lines. Before batch 1 | `.venv-art/bin/python tools/art/code_anims.py --self-test && .venv-art/bin/python tools/art/code_pack.py --self-test` |
| T-FE-12 | FE | AC-FE-02 (k) | `tools/art/check_sprites.py`: replace the 128 px band recipe with the 16-row table of AC-FE-02 (k), pinned by the sheet's sha256, keeping the 112-frame assertion (A-101). Update the self-test, and update the pilot checker report if any warning changes. Before batch 1; if Virgo declines A-101, this task is dropped | `.venv-art/bin/python tools/art/check_sprites.py --self-test && .venv-art/bin/python tools/art/check_sprites.py art/pilot/code` |
| T-FE-08 | FE | AC-FE-04, AC-FE-06, AC-FE-07 | Batch k, run once for each k = 1 to 8 in order, each after the gate before it; after T-FE-11 and T-FE-12. Batch 1 holds the four approved pilot roles, copied from `art/pilot/code/<id>/`, and the next 21 roles of `batches.json`; batch 8 holds 20. Ruled roles of earlier batches are re-attempted alongside. Each run writes concepts, rigs and anim files, renders (A-99), and packs sets with provenance into `art/work/staging/batch-<k>/`. It also produces the contact sheet and `batches/batch-<k>-report.md`, then returns NEEDS-DECISION. After gate k is recorded, it copies the sets to `public/art/sprites/` | before the gate: `.venv-art/bin/python tools/art/check_sprites.py art/work/staging/batch-<k> --batch <k>`; after the copy: `.venv-art/bin/python tools/art/check_sprites.py public/art/sprites --gates --public-guard` |
| T-FE-09 | FE | AC-FE-08 | totals over `public/art/sprites/`; after batch 8 | `.venv-art/bin/python tools/art/check_sprites.py public/art/sprites --totals` |
| T-FE-10 | FE | AC-FE-09 | `public/art/portraits/`, `art/work/cards/`; run whenever card files arrive, and once more after batch 8 | `.venv-art/bin/python tools/art/check_sprites.py --portraits public/art/portraits` |
| T-DC-01 | DC | AC-DC-01 | `art/README.md` | `grep -c '^## \(Route\|Disclosure\|Make or re-make a role\|Frame table\|Byte budget\|Checker rules\|Rights rules\)$' art/README.md` prints 7, and doc_audit.py exits 0 |

## 6. Data delta

**Migration intent:** additive (new files only; no database; nothing in `src/` changes)

```dbml
Project masoi_race_art {
  Note: 'WI-20261204-04. Files on disk, not a database. Layout A-87 is the interface WI-02 and WI-03 build their manifest from.'
}

Table sprite_set {
  role_id varchar [pk, note: 'folder public/art/sprites/<role_id>/; V001-N195']
  idle varchar [note: 'idle.webp + idle.png, 1024 x 128 px, 8 frames (A-82)']
  run varchar [note: 'run.webp + run.png, exactly 8 frames, 1024 x 128 px (FR-49)']
  victory varchar [note: '1024 x 128 px, 8 frames (A-82)']
  defeat varchar [note: '1024 x 128 px, 8 frames (A-82)']
  Note: 'Cells 128 x 128; figure drawn on a 64 px canvas and scaled 2x nearest; baseline rule A-95; alpha cleaned; lossless WebP with a same-pixel PNG fallback; measured about 6 KB of WebP per role, warning at 64 KB; the 195-role total of 124.8 MB is the limit (A-88)'
}

Table portrait {
  role_id varchar [pk, note: 'public/art/portraits/<role_id>.webp + .png']
  size varchar [note: '256 x 256 px, centre-cropped from Virgo card file (A-91)']
  Note: 'Only for roles whose card file has arrived; otherwise FR-36 placeholder'
}

Table visual_concept {
  id varchar [pk, ref: - sprite_set.role_id]
  concept_en text [note: 'at most 60 words; silhouette, costume, colours, one prop, facing right']
  source varchar [note: 'roster fields used: name_en, name_vi, faction, ability_en']
  Note: 'art/concepts/visual-concepts.json, keyed by id (A-84). Not in role-roster-195.json, which WI-03 ships unchanged'
}

Table provenance {
  role_id varchar [pk, ref: - sprite_set.role_id, note: 'one per set']
  route varchar [note: 'code']
  model varchar [note: 'none']
  prompts text [note: 'file name and sha256 of <id>.rig.svg and <id>.anim.json, kept beside provenance.json']
  strips text [note: 'sha256 of each final strip']
  plugin_qa text [note: 'rig_animate QA results as reported, failures included (A-99)']
  disclosure varchar [note: 'code-drawn, no image model']
  Note: 'provenance.json in the set folder, with tool, native_canvas_px 64, scale 2, sampling nearest'
}
```

### Process delta

not applicable: no BPMN or DMN.

## 7. API sketch

There is no HTTP service. The tools are command-line programs, so the columns read: Method = command, Path = file, Errors = exit code and message.

| Method | Path | Request | Response | Errors |
|---|---|---|---|---|
| `check_sprites.py <root>... [--batch k] [--gates] [--public-guard]` | `tools/art/check_sprites.py` | role folders under each root; batch membership from A-86 | exit 0 and one summary line per root | exit 1 with one line per failure, `<role_id> <clause> <detail>`; exit 2 on usage, an example sheet whose sha256 differs from the pinned value, or a count other than 112 example frames |
| `check_sprites.py <root> --totals` | same | `public/art/sprites` | N distinct characters, M ruled placeholder roles by id, N + M, total WebP bytes, run-strip bytes, seconds at 6.25 MB/s | exit 1 if N + M is not 195 or the total exceeds 124.8 MB |
| `check_sprites.py --portraits <root>` | same | `public/art/portraits` | exit 0 | exit 1: wrong size, PNG and WebP pixels differ, or a file name that is not a roster id |
| `check_sprites.py --concepts-only --batch k` | same | `art/concepts/visual-concepts.json` | exit 0 | exit 1: missing concept, missing field, over 60 words, banned word (clause j) |
| `pack_strips.py --frames <dir> --anim <name> --out <role dir> [--scale N]` | `tools/art/pack_strips.py` | 8 numbered frame PNGs | `<anim>.webp` and `<anim>.png` | exit 1: wrong frame count, or a frame wider or taller than the cell after scaling |
| `code_anims.py <id> --rig <rig.svg> --out <anim.json>` | `tools/art/code_anims.py` | the role's rig | a `rig_anim.v1` file, 8 frames per clip | exit 1: a template bone missing from the rig |
| `code_pack.py <id> <render dir> --out <set dir>` | `tools/art/code_pack.py` | a `rig_animate` render folder | four strips, rig and anim file, `provenance.json` | exit 1: the set folder exists, a clip is missing, or pack_strips fails |

## 8. UI states

No product screen is built in this WI. The review images are for Virgo, not for the room.

| Screen or component | Loading | Empty | Error | Success |
|---|---|---|---|---|
| Batch contact sheet `art/work/batches/batch-<k>-contact.png` (git-ignored) | n/a | n/a: shown only when every role passes or is ruled to the placeholder | clause (k) warnings listed under the sheet; plugin QA failures in the batch report | four animations per role at 1.0x beside the 16 example characters, captioned "code-drawn, no image model" |

## 9. Test cases

TC-01 covers: AC-FE-01, AC-FE-02, AC-FE-03

```gherkin
Scenario: A valid set passes
  Given .venv-art is built from tools/art/requirements.txt and Pillow reports WebP support
  And pack_strips.py builds a synthetic set of 8, 8, 8 and 8 frames on the baseline
  When check_sprites.py checks it
  Then it exits 0
  And a set with a 6-frame idle strip fails clause (b)
```

TC-02 covers: AC-FE-02

```gherkin
Scenario: A run with 7 cells is rejected
  Given a set whose run strip is 896 x 128 px
  When check_sprites.py checks it
  Then it exits 1 naming the role id and clause (b)
```

TC-03 covers: AC-FE-02

```gherkin
Scenario: Pixels off the baseline rules are rejected
  Given one set with an opaque pixel on row 121, one with a pixel on row 5, and one where no cell of the idle strip reaches row 119
  When check_sprites.py checks each
  Then each exits 1 naming clause (c)
```

TC-04 covers: AC-FE-02, AC-FE-03

```gherkin
Scenario: Stray alpha is rejected by the checker and cleaned by the packer
  Given frames with pixels at alpha 2 and alpha 251 and colour under alpha 0
  When the checker reads a strip made from them without cleaning
  Then it exits 1 naming clause (d)
  When pack_strips.py packs the same frames
  Then the checker passes clause (d) on its output
```

TC-05 covers: AC-FE-02

```gherkin
Scenario: Inconsistent frames are rejected
  Given one set with two identical run cells, one whose run cell 5 repeats the silhouette of cell 1, one whose idle cell is 15% taller than the median, and one whose cell centroid sits at x = 90
  When check_sprites.py checks each
  Then they fail clauses (g), (g), (f) and (e) in that order
  And a set whose cell centroid sits at x = 49 passes clause (e)
```

TC-06 covers: AC-FE-02, AC-FE-08

```gherkin
Scenario: A heavy set warns and an over-budget total fails
  Given a valid set whose four WebP strips total 70,000 bytes
  When check_sprites.py checks it
  Then it exits 0 with a clause (h) warning naming the role
  And --totals over a root where one role fails reports fewer than 195 valid and exits 1
```

TC-07 covers: AC-FE-02, AC-FE-10

```gherkin
Scenario: Missing or false provenance is rejected
  Given one set with no provenance.json, one with route code and no disclosure, and one whose recorded run sha256 differs from the file
  When check_sprites.py checks each
  Then each exits 1 naming clause (i)
```

TC-08 covers: AC-FE-02, AC-FE-04

```gherkin
Scenario: Forbidden words in concepts or spec files are rejected
  Given a concept that says "as in the official Ultimate Deluxe card" and a rig file containing "chính thức"
  When check_sprites.py --concepts-only checks the batch
  Then it exits 1 naming clause (j) for both roles
```

TC-09 covers: AC-FE-05

```gherkin
Scenario: The pilot evidence stands
  Given the pilot gate entry is in batches.json
  When check_sprites.py checks art/pilot/code for V001, W076, I131 and N172
  Then it exits 0
  And the pilot report has 8 rows for the four roles
  And git ls-files lists no board or contact sheet
```

TC-10 covers: AC-FE-02, AC-FE-06, AC-FE-07

```gherkin
Scenario: A batch is not shipped before Virgo's recorded approval
  Given batches.json has no gate entry for batch 2
  And a folder of a batch 2 role exists under public/art/sprites
  When check_sprites.py public/art/sprites --gates runs
  Then it exits 1 naming clause (l) and the role
  And a gate entry whose quote is not in handoff.md, or whose date is not after the previous gate, also fails clause (l)
  And a role folder in no batch of batches.json fails clause (l)

Scenario: A role that fails after 3 rig edits holds its batch
  Given role W090 of batch 2 has no passing set after 3 rig edits
  When check_sprites.py art/work/staging/batch-2 --batch 2 runs
  Then it exits 1 naming W090
  And it exits 0 once batches.json lists W090 under placeholder_by_ruling with a quote found in handoff.md
```

TC-11 covers: AC-FE-08

```gherkin
Scenario: All roles delivered within budget
  Given batches 1 to 8 are delivered
  When check_sprites.py public/art/sprites --totals runs
  Then it prints N distinct characters and M ruled placeholder roles by id, N + M is 195, and the total is at most 124.8 MB
  And it exits 0
```

TC-12 covers: AC-FE-09

```gherkin
Scenario: A card file becomes a checked portrait
  Given Virgo supplies a 600 x 840 px card file for V001
  When T-FE-10 processes it
  Then public/art/portraits/V001.webp and V001.png are 256 x 256 px with identical pixels
  And the source file is unchanged in art/work/cards
  And check_sprites.py --portraits exits 0
```

TC-13 covers: AC-FE-02, AC-FE-07

```gherkin
Scenario: A frame close to an example character warns, and a near-copy under public fails
  Given a synthetic cell made from a frame of the example sheet's werewolf box, shifted by 2 px
  When check_sprites.py checks a set holding it
  Then it reports a clause (k) warning naming the werewolf box
  And the same frame scaled to 80% reports the same warning
  And the same frame with its hues rotated 90 degrees, light and dark kept, reports the same warning
  And a distinct synthetic character reports no warning
  And check_sprites.py --public-guard fails when the shifted frame is one cell of a strip under public/
  And the checker reports 112 example frames from 16 rows
  And a copy of the example sheet with one changed pixel makes the checker exit 2
```

TC-14 covers: AC-FE-10

```gherkin
Scenario: The code-route helpers write and pack a role
  Given a synthetic rig with every template bone and one secondary bone
  When code_anims.py writes its anim file
  Then every clip has 8 frames and the secondary bone has a track
  And a rig without arm_f makes code_anims.py exit 1 naming the role
  When code_pack.py packs a synthetic 4-clip render
  Then the set passes check_sprites.py clauses (a), (b), (d) and (i)
  And provenance.json holds route code, model none, scale 2 and the plugin_qa as given
  And a second run into the same folder exits 1
```

## 10. Risks and irreversible steps

| Risk | Likelihood | Impact | Mitigation | Owner |
|---|---|---|---|---|
| Code-drawn art is plainer than the example sheet (R-10, CH-02) | certain | medium: accepted by Virgo at the pilot gate and in requirements v4 | disclosed in provenance and the README; Virgo judges every batch | Virgo |
| Characters look alike, because one motion template drives every role (A-100) and no clause checks roles against each other | medium | medium: G-07 asks for distinct characters | each role has its own rig, silhouette, palette, props and secondary bones; the contact sheet shows the batch side by side, and Virgo's gate rejects lookalikes within the batch; a role rejected for sameness gets its own motion overrides | FE lane, Virgo |
| Plugin craft checks fail (stair-step corners, a loop seam that visibly pops), and our gate does not enforce them (A-99) | high: every pilot rig failed `l_corners` | low to medium: visible on the Winner's 2.0x close-up | failures are quoted per role in the batch report; Virgo sees the animated sets at the gate; the lane fixes a seam pop it can see before the gate | FE lane, Virgo |
| A code-drawn character imitates one of the 16 example characters or publisher art | low: no model, but the author looks at the sheet | high: NG-04 or NG-07 broken | A-92; clause (k) on every frame and `--public-guard`; lookalike review on every contact sheet | FE lane, Virgo |
| A role fails the checker repeatedly | low: pilot failures were fixed by re-renders | medium: a held role delays later batches by up to 2 weeks | at most 3 rig edits; hold limit; Virgo may rule a role to the placeholder | FE lane, Virgo |
| Authoring time exceeds DRV-03 at batch scale | medium | low: batches slip, nothing breaks | measured per role in each batch report; roles are promoted one by one, so an unfinished role keeps the placeholder (FR-31) | FE lane |
| Decoded memory at 8/8/8/8 (230 MB at 96 px for all frames) | high if all are decoded | high for WI-02 | §4 numbers routed to WI-02 (R-08); only the ≤ 10 camera characters need idle, victory and defeat | WI-02 strategist |
| WI-02 or WI-03 choose another layout than A-87 | low | low: a move script | their Briefs confirm A-87 (§12 question 3) | WI-02, WI-03 strategists |
| A role's ability changes after its art is made (R-06) | low | low: edit the committed rig and re-render | concept records its source; rig and anim file are committed with the set (A-93) | FE lane |

**Irreversible steps needing human approval:** every commit and push, only when Virgo asks (CLAUDE.md). No account, key or quota is used. No step deletes anything outside `art/work/`.

**Human gates (exposure steps).** The pilot gate is recorded (2026-12-08: route code-drawn, all four pilot roles approved). Batch gates 1 to 8: Virgo's own message approves each contact sheet, including the lookalike review. The orchestrator quotes each message in handoff.md. A file or an agent report that says "approved" is not approval.

### Rollout

**Flag:** none: the WI ships data files with no code path to gate. No loader maps them until WI-02 and WI-03, whose manifest decides which roles are mapped, so no user can reach them yet
**Kill switch:** delete or revert a role's folder under `public/art/sprites/`; the role falls back to the placeholder runner (FR-31, FR-49) on the next build, which takes about 1 minute for `npm run build`. Nothing is deployed
**Exposure steps:** pilot in `art/pilot/code/` (done) → pilot gate (recorded 2026-12-08) → batch 1 staged in `art/work/staging/` → gate 1 → copied to `public/art/sprites/` → batches 2 to 8 the same way
**Launch checks:**
- pilot: 4 of 4 pilot roles approved for the code-drawn route (DRV-01, met 2026-12-08)
- every batch: `check_sprites.py --batch k` exits 0 (DRV-02), and the batch gate with the lookalike review is recorded (DRV-06)
- every batch: average session minutes per role in the batch report at most 10, or Virgo accepts the measured figure (DRV-03)
- end: N distinct characters plus M ruled placeholder roles, N + M = 195, with M reported as a G-07 gap if above 0; total WebP at most 124.8 MB (DRV-04)

**Flag cleanup:** n/a

## 11. Traceability

| Source (BA / DRV) | AC | TC |
|---|---|---|
| Task 4.a, C-02, CH-10, A-89 | AC-FE-01 | TC-01 |
| FR-49, A-82, A-95, A-97, CH-03, CH-06, DRV-02 | AC-FE-02, AC-FE-03 | TC-01, TC-02, TC-03, TC-05 |
| design-spec "Asset and manifest rules" (alpha), E-08 | AC-FE-02, AC-FE-03 | TC-04 |
| NFR-17, A-68, A-88, R-08, DRV-04 | AC-FE-02, AC-FE-08 | TC-06, TC-11 |
| C-02, NG-04, NG-07, A-92, A-98, A-101, DRV-05, DRV-06 | AC-FE-02, AC-FE-07 | TC-07, TC-08, TC-13 |
| Story 4.2 AC 1, D15 `visual_concept`, R-06, A-84 | AC-FE-04 | TC-08 |
| Task 4.a, A-85, ADR-002, DRV-01 | AC-FE-05 | TC-09 |
| A-72, A-86, A-99, Story 4.2, FR-31, CH-11, DRV-03 | AC-FE-06, AC-FE-07 | TC-10 |
| Epic-4 "Measured by" (195 / 195), G-06, G-07 | AC-FE-08 | TC-11 |
| Story 4.3, A-03, A-91, FR-36 | AC-FE-09 | TC-12 |
| C-02, A-93, A-100, A-103, DRV-06 | AC-FE-10 | TC-07, TC-14 |
| ADR-002, A-92, A-93, A-99 | AC-DC-01 | - |

## 12. Open questions and assumptions

1. **The art route.** (answered: Virgo at the pilot gate, 2026-12-08, "Decide on code only"; ADR-002 accepted with OPT-1; C-02 changed in requirements v4)
2. **Frame counts.** (answered: Virgo, 2026-12-08: 8 frames for every animation; A-82)
3. **Cross-WI layout.** The Briefs of WI-02 and WI-03 must confirm the A-87 folder layout or name a mapping from it, and WI-02 must size its atlas for the §4 decoded numbers. (non-blocking)
4. **Follow-up outside this WI.** A-63 and D15 were updated in requirements v4. The design spec's "Asset and manifest rules" strip sizes are still pending: idle 512 px and victory and defeat 768 px become 1024 x 128 px. Owner: ui-ux-designer-agent. (non-blocking)
5. **Storage.** (answered: Virgo, 2026-12-08: plain git, commit only gate-approved art; A-98)
6. **Plugin craft checks (A-99).** The plugin's `l_corners` check failed on every pilot rig (values 11 to 20 against 10), and its seam check failed on 3 loops. You approved all four sets as drawn. I recommend that our checker's clauses stay the gate, with plugin failures quoted per role in each batch report but not blocking. Do you accept that? (non-blocking: answered at G0 by accepting the Brief; if not, every set must also pass the plugin's QA, and the pilot sets need redrawing)
7. **One motion template and skeleton for every role (A-100).** Every rig carries the same 14 biped bone names so one timing table drives them all. That is a shared skeleton, not only shared timing, and ADR-002's original text said a shared rig would break NG-07. I recommend allowing it: NG-07 bans shipping a shared body (one set of drawn parts), while every role keeps its own drawn shapes, proportions, costume and props, and a role that does not fit a biped (quadruped, floating, winged) gets a hand-written anim file instead. (non-blocking: answered at G0)
8. **The lookalike guard's crop (A-101).** Clause (k) cuts the example sheet into 128 px bands, which fall across its 16 character rows, so 15 of 16 bands are crude crops. I recommend a fixed table of the 16 measured rows, pinned by the sheet's sha256 (T-FE-12, before batch 1). (non-blocking: if declined, the strategist restores v1's clause (k), TC-13 and the §7 exit-2 row before acceptance, and T-FE-12 is dropped)

| ID | Assumption | Status |
|---|---|---|
| A-82 | Every animation has 8 frames: idle, run, victory and defeat; 32 a role, 6,240 for 195 roles | confirmed by Virgo 2026-12-08; FR-49 in requirements v4 |
| A-83 | The batch route is code-drawn by the active Claude session with codeart2d, no image model (ADR-002 OPT-1). The Codex image route made no set: no `image_gen` tool on Virgo's sign-in | answered by Virgo at the pilot gate 2026-12-08 ("Decide on code only") |
| A-84 | The FE lane drafts visual concepts from each role's names, faction and ability text, in `art/concepts/visual-concepts.json`; Virgo approves them with each batch | confirmed by Virgo at G0 (2026-12-08) |
| A-85 | Pilot roles: V001 Seer, W076 Alpha Wolf, I131 Vampire Lord, N172 Wild Child, one per faction. All four are approved as drawn in `art/pilot/code/` and go into batch 1 unchanged | confirmed by Virgo at the pilot gate 2026-12-08 ("All four") |
| A-86 | Batches of 25 with fixed membership: batch 1 is the four pilot roles plus the next 21 roles, taken round-robin by faction (Village, Werewolf, Independent, Special) in id order, skipping roles already placed. When a faction runs out, the round-robin continues over the factions left. Batch 8 holds 20. The list is in `art/batches/batches.json`; Virgo may reorder before a batch starts | confirmed by Virgo at G0 (2026-12-08) |
| A-87 | Layout: `public/art/sprites/<id>/{idle,run,victory,defeat}.{webp,png}`, `public/art/portraits/<id>.{webp,png}`, `provenance.json` with the rig and anim file in each set folder, `art/concepts/`, `art/batches/`, `art/pilot/` (not shipped, git-ignored), `art/work/` (git-ignored; also holds every image with crops of the example characters) | confirmed by Virgo at G0 (2026-12-08); WI-02 and WI-03 confirm |
| A-88 | Byte budget: the hard limit is the 195-role total of 124.8 MB of lossless WebP. The per-role warning is 64,000 bytes. Measured code-drawn sets are 5.6 to 6.7 KB a role | 124.8 MB confirmed at G0; 64 KB confirmed by Virgo at the pilot gate 2026-12-08 ("Lower to 64 KB") |
| A-89 | Art tools run in a git-ignored virtualenv `.venv-art` with numpy, Pillow and resvg-py pinned in `tools/art/requirements.txt` | confirmed by Virgo at G0 (2026-12-08); pins resolved by T-FE-01 |
| A-90 | The FE lane runs on nextjs-principal-agent as the project's TypeScript lane (A-46). It writes Python tools, because every plugin script is Python, and runs inline in the active Claude session (run-ledger ruling, DRV-05). RV for those tools is engineering:code-review | confirmed by Virgo at G0 (2026-12-08) |
| A-91 | Portraits: 256 x 256 px, centre-cropped from Virgo's card file, lossless WebP plus PNG; Virgo approves the first crop | confirmed by Virgo at G0 (2026-12-08) |
| A-92 | Rights rules for the code route: no publisher, edition or "official" wording in any concept, rig or anim file. The author may look at the example sheet for subject matter, side view and framing (C-02 v4), never to copy a character. No publisher image is used. Virgo's card files are never an input to a sprite (A-03, portraits only). The clause (k) hash warning runs on every frame. Each batch contact sheet, kept in git-ignored `art/work/`, shows the 16 example characters for Virgo's lookalike review | confirmed by Virgo at G0 (2026-12-08); v2 drops the image-route wording, and the rules that still apply are unchanged |
| A-93 | A role's rig and anim file are committed beside its strips and provenance, so it can be re-made from the repository. Raw renders live in `art/work/`, git-ignored | confirmed by Virgo at G0 (2026-12-08); v2 names the rig and anim file as the kept source, in place of masters |
| A-94 | Pilot boards showed the code-drawn sets beside the nearest example character at 0.6x, 0.75x, 1.0x and 2.0x on sky and road | confirmed by Virgo at G0; done at the pilot |
| A-95 | FR-49 baseline: rows 120 to 127 and 0 to 7 are empty, and at least one cell of each strip has a pixel with alpha 128 or more on row 119 | confirmed by Virgo at G0 (2026-12-08) |
| A-96 | The pilot was time-boxed to 3 working days | confirmed by Virgo at G0; met (pilot done 2026-12-08) |
| A-97 | Checker numbers of AC-FE-02. Clause (e) is 64 ± 16 px (Virgo, pilot gate). The other numbers are provisional: (c) row 119 contact, (f) height ±10%, (g) run i/i+4 IoU below 0.95, (k) hash distances 10 and 4. The pilot measured comfortable margins on (c), (f) and (g). The batch 1 report shows how its 25 roles measure, and Virgo confirms or changes the provisional numbers at the batch 1 gate | (e) confirmed by Virgo at the pilot gate 2026-12-08 ("Widen to ±16 px"); the rest awaiting Virgo at the batch 1 gate |
| A-98 | Storage rule: only gate-approved final strips, portraits, concepts, provenance, rigs and anim files are committed. Pilot sets (`art/pilot/`), raw renders (`art/work/`), boards and contact sheets are git-ignored. Boards and contact sheets hold crops of the 16 example characters, so they never enter the repository. No Git LFS: a measured set folder is about 37 KB (strips, rig, anim file and provenance), about 7.2 MB for 195 roles. Batches are staged in `art/work/staging/` until their gate | confirmed by Virgo 2026-12-08 (handoff.md) |
| A-99 | Plugin craft checks are not blocking. Our `check_sprites.py` clauses are the gate. Rigs render without `--strict-qc`, because the plugin's `l_corners` check failed on every pilot rig and `--strict-qc` would publish nothing. Every plugin QA failure (`l_corners`, `seam:<clip>` and any other) is stored in `provenance.json` under `plugin_qa` and quoted verbatim per role in the batch report. A seam failure means a visible jump when the loop wraps, so the lane fixes any it can see before the gate, and Virgo judges the rest on the contact sheet. Basis: Virgo approved all four pilot sets as drawn with these failures listed in the pilot report | proposed; awaiting Virgo at G0 |
| A-100 | NG-07 allows one shared motion template and skeleton. All roles share one `rig_anim` timing table (clip lengths, the 14 core biped bone names and their curves), so every rig uses the same bone names. That is a shared skeleton, not shared drawn parts. Each role has its own hand-written rig (shapes, proportions, costume, palette, props), its own leg pivots and its own secondary bones and swings. NG-07 bans shipping the example characters and a shared-body parts system; a shared timing table shares motion, not body parts. A role may override any track when the template makes it look like another role. A role that does not fit a biped (quadruped, floating, winged) gets a hand-written anim file, which `code_pack.py` accepts in place of `code_anims.py` output | proposed; awaiting Virgo at G0 |
| A-101 | Clause (k) crops the example sheet by its real character rows instead of v1's 128 px bands. v1's bands fall across the rows, so 15 of 16 bands fell back to equal slices that cut characters (pilot report). The sheet holds 8 rows per half, 16 in all, 94 to 135 px tall on no uniform pitch, and the last rows touch. Measured 2026-12-08 by the orchestrator (alpha >= 16 row scan per half, touching rows split at the thinnest line in their middle third), as (y0, y1): left half (9,139) (154,285) (299,431) (437,563) (577,709) (716,820) (825,926) (926,1023); right half (10,139) (154,289) (297,425) (432,564) (576,703) (703,822) (828,922) (922,1024). The table goes into `check_sprites.py`, pinned by sha256 `fd48c883c1e55b4fd19958d31e41a379b8ad36b6d3c51db3d255bc61851a72fd`, and the 112-frame assertion stays (T-FE-12). Declining it means v1's clause (k), TC-13 and the §7 row are restored before acceptance, and T-FE-12 is dropped | proposed; awaiting Virgo at G0 (non-blocking) |
| A-102 | DRV-03 target: on average at most 10 minutes of session time per role, from concept to a checked set, about 4 hours for a batch of 25. The pilot measured about 2.5 to 3.5 minutes a role, with 4 roles in about 10 minutes and shared fixes counted once. The pilot report does not itemise what those minutes cover; the margin covers rig edits at gate review. Each batch report states the measured average | proposed; awaiting Virgo at G0 |
| A-103 | The pilot's code-route helpers (`art/work/code_anims.py`, `art/work/code_pack.py`) are git-ignored and unreviewed. They move into `tools/art/` with self-tests (T-FE-11, AC-FE-10), so the code that draws 195 roles is in RV's scope and reproducible from the repository. Board and contact-sheet scripts stay in `art/work/`, because their outputs hold example crops and never ship | proposed; awaiting Virgo at G0 |

### Implementation FAQ

| Q | Question | Answer | Status |
|---|---|---|---|
| Q-01 | Deletion cascade: what goes when a role's art is removed? | Its folder under `public/art/sprites/` (with provenance, rig and anim file) and its entry in `art/batches/batches.json`. Its concept stays, and the rig is in git history, so it can be re-made. The role falls back to the placeholder (FR-31) | answered |
| Q-02 | Conflicting state: the session runs out of turns or time halfway through a batch | Sets that already pass stay in `art/work/staging/batch-<k>/`. The lane resumes at the next role of the batch. The batch gate is asked only when every role of the batch passes or Virgo rules it to the placeholder in writing (AC-FE-07), with the hold limit; membership never changes | answered |
| Q-03 | Access-control edge | n/a: static files in a one-tab app with no accounts (A-11). The only rights questions are NG-04 and NG-07, handled by A-92 and the batch gates | answered |
| Q-04 | What if Virgo approves only some pilot roles? | Answered at the pilot gate: all four are approved and go into batch 1 unchanged. At a batch gate, a rejected role is re-made in the same batch by editing its rig or anim file with his comment as the one change | answered |
| Q-05 | A render comes back with a repeated frame or a frame too tall for the cell | Never pad or duplicate a frame. Edit the anim file (the pilot fixed repeated victory frames with an asymmetric curve) or lower the rig's height on the 64 px canvas, then re-render. After 3 rig edits the role stays in its batch, which is held; after 3 more edits or 2 weeks, the orchestrator asks Virgo whether it ships on the placeholder for now | answered |
| Q-06 | A character faces left, or looks like one of the 16 examples or like another role of the batch | The checker cannot see facing or likeness between roles. Clause (k) warns on near-copies of an example frame, and `--public-guard` fails on a near-exact copy, but neither catches a mirrored copy, the same character in a new pose, or two roles that look alike. Virgo's batch gate rejects those. The fix is a rig edit: a different silhouette, palette or prop, or an override of the shared motion (A-100) | answered |
| Q-07 | What may the author look at while drawing a rig? | The role's concept and roster entry, and the example sheet for subject matter, side view and framing only (C-02 v4). Never Virgo's card art (A-03; portraits only, A-91), and never a publisher image. No image model is called. If Virgo later wants card-guided characters, that is a new open question, not a default | answered |
| Q-08 | How is one scale kept across a role's four animations? | Every clip renders on the same 64 px canvas from the same rig and is packed with `--scale 2` (recorded in provenance). The checker's clause (f) catches drift in run and idle | answered |
| Q-09 | Where do outputs go, given that the tools refuse an existing output folder? | `rig_animate` renders into a new folder per run under `art/work/render/batch-<k>/<id>-<n>/`, outside the staging root, because the checker treats every folder in a root as a role. `code_pack.py` writes the set into `art/work/staging/batch-<k>/<id>/`. Only the post-gate copy writes into `public/` | answered |
| Q-10 | A card file is not square, or arrives for a role not yet drawn | Centre-crop to a square, then resize to 256 (A-91); the first crop goes to Virgo. Portraits do not depend on sprites | answered |
| Q-11 | What goes into provenance for a code-drawn set? | Route `code`, model `none`, the disclosure "code-drawn, no image model", the tool and plugin version, canvas 64 px, scale 2, nearest sampling, the sha256 of the rig and the anim file, the strip hashes, and `plugin_qa` as reported (AC-FE-10, A-99) | answered |
| Q-12 | What happens to a role Virgo ruled onto the placeholder? | It stays listed under `placeholder_by_ruling` and is never counted as a character. The FE lane re-attempts it in the next batch, outside that batch's 25, and once more after batch 8; a pass moves it into N. If M is above 0 at the end, Virgo decides whether WI-04 closes with the gap recorded in G-07 | answered |
| Q-13 | `rig_animate` reports a plugin QA failure | Do not use `--strict-qc`. Store the result in provenance and quote it in the batch report (A-99). Fix a seam failure that visibly pops at 1.0x by adjusting the clip's last keyframe. `l_corners` failures are not fixed one by one | answered |

## 13. As built

Written by `run_ledger.py report` for RUN-WI-20261204-04-20261208T0723; don't edit by hand.

**Rulings** (decided by the orchestrator during the build):

- FE lane runs inline in the orchestrating session, not as a spawned worktree agent / why: Virgo asked that the plugin be driven by the active Claude session (handoff.md 2026-12-08); DRV-05 / cost if wrong: slower wall clock; reversible by spawning the rendered FE-1 prompt
- Master stills attach the example sheet as the only image, labelled style-only with an explicit do-not-copy clause / why: Q-07 bars card art as identity, so no identity image exists; master_still.py then sends the style ref alone. Q-07's 'never first' rule is kept for action sheets, where the master is first / cost if wrong: a model may lean harder on the example; the clause (k) hash and Virgo's lookalike review catch it
- Ignore .forge/ (the sprite plugin's call ledger and CLI run records) / why: plugin bookkeeping, not art; A-98 commits only gate-approved art / cost if wrong: none; remove the line to track it
- QA G-01: TC-13 is in QA scope / why: Brief §9 defines TC-13 and traces it to AC-FE-02/07; the lane row's TC-01 to TC-12 is a slip / cost if wrong: one extra case
- QA G-16: no Playwright; QA executes the cases as shell and Python commands with exit codes / why: Brief §5 QA row: no browser, no screen exists; adding @playwright/test would change package.json for no gain / cost if wrong: the art-tools.spec.ts draft is not run; its cases are run as commands
- Codex masters use the plugin's HD finish, not its pixel finish / why: the example sheet is painted art at sprite size; the pixel finish quantises to one palette with binary alpha, which the example does not have / cost if wrong: if Virgo wants chunkier pixels, re-finish from the kept masters (A-93), no new masters
- Brief v2 (accepted at G0 2026-12-08, intake G0 PASS) continues run RUN-WI-20261204-04-20261208T0723; init is not re-run / why: init refuses an existing ledger; deleting it would lose the v1 pilot history. FE attempt 1's NEEDS-DECISION is answered by Virgo's pilot-gate messages (handoff.md) / cost if wrong: the ledger header still names Brief v1; the report must say v2 governs from this row
- Batch 1 report observer: round 2 findings OB-06 (k range) and OB-07 (envelope copy) fixed and verified by script; no third observer round / why: two-round cap per the orchestrator; both fixes are mechanical and checked (range computed from the table, copy synced) / cost if wrong: a missed wording slip in the batch report
- Batch reports give batch-level minutes, not per-role minutes (AC-FE-07) / why: rigs are authored in groups of 6 or 7 in one pass; a per-role split would be invented; the batch average and the A-102 target are reported instead / cost if wrong: a slow role could hide inside the batch average; Virgo can ask for timed single-role takes
- Batch 3 report observer findings OB-01 to OB-04 fixed and verified by grep; no second observer round / why: OB-01 was a copied gate number in the envelope (now gate 3, 0 'gate 2' left); OB-02 to OB-04 are wording, fixed in the generator / cost if wrong: a missed wording slip
- Batch 4 report observer OB-01 (I150 missing from re-renders) and OB-02 (command not pasted) fixed and verified by grep; no second observer round / why: OB-01 was already fixed while the observer ran (generator now counts render folders, since failed packs are not logged); OB-02 is a paste / cost if wrong: a missed wording slip
- Batch 5 report observer OB-01 to OB-03 fixed and verified by grep; no second observer round / why: OB-01 and OB-02 were review bullets duplicated by the notes argument (one Concepts and one Lookalikes bullet now); OB-03 adds a pointer to the Brief's assumptions in the generator. The observer's envelope header names Brief v1 by mistake; FE-6 and the report name v2 / cost if wrong: a missed wording slip
- RV-fe reviews with engineering:code-review, as the accepted Brief v2's lane table names, not the routed default nextjs-reviewer-agent; RV prompt edited to v2 and that skill / why: the diff is Python tooling under tools/art and .gitignore; no Next.js code exists in this WI; the accepted Brief is the contract / cost if wrong: a Python-blind spot if engineering:code-review misses something nextjs-reviewer would catch; low, since the latter targets React and Next.js
- Review split across two engineering:code-review reviewers (Virgo: "Two reviewers"): RV-cr attempt 1 reviews tools/art/check_sprites.py (792 lines), RV-cr attempt 2 reviews code_anims.py, code_pack.py, pack_strips.py, requirements.txt and .gitignore (513 lines); Reviewers header line edited to name both units / why: the scoped diff is 1,305 lines, over the 1,000-line leaf limit; the full branch diff (185,061 lines) is almost all sprite assets, which Virgo judges at the gates, not RV; init refuses an existing ledger, so the header is the only place the reviewer list lives / cost if wrong: a hand edit to the ledger header; if wrong, G3 waits on a reviewer name that never reports, which is visible at once
- QA TC-12 (portraits) is n/a in this run; TC-11 runs against the real tree of 195 role folders / why: Virgo supplied no card file, so AC-FE-09 is n/a (FE-12); T-FE-10's command (check_sprites.py --portraits public/art/portraits) exits 0 on the empty set and its synthetic cases are in the checker self-test / cost if wrong: a portrait defect would surface only when the first card file arrives; T-FE-10 runs then
- QA F-01 / TC-Q04: T-FE-01's ignore check runs as one git check-ignore -q per path (.venv-art, art/work, art/pilot), each exit 0 / why: git check-ignore accepts -q with a single path only, so the Brief's one-line command exits 128 whatever the rules say; the AC (paths ignored) is unchanged, only its proving command is / cost if wrong: none to the product; the Brief's command text stays wrong until the next Brief version, noted as a follow-up

**Assumptions the lanes made:**

- DC-1: Later commits after 3da9276 touched only tools/art/check_sprites.py and qa/report; the README is unaffected. Its clause descriptions follow the Brief's AC-FE-02, not the later checker edits.
- FE-1: The lane ran inline in the orchestrating session (ruling recorded), so no worktree or branch; nothing committed, per CLAUDE.md.
- FE-1: Master stills attach the example sheet as the only image, style-only (ruling recorded).
- FE-1: Code-drawn rigs share one clip timing table; each role's rig (body, costume, props, secondary bones) is hand-written.
- FE-1: Pilot helper scripts (code_anims.py, code_pack.py, make_board.py) live in git-ignored art/work/, since the Brief's task list names no board tool.
- FE-10: Minutes were reported per batch, not per role (ruling recorded).
- FE-11: Minutes were reported per batch, not per role (ruling recorded).
- FE-12: Minutes were reported per batch, not per role (ruling recorded).
- FE-2: Lane inline in the orchestrating session (ruling). Board and contact scripts stay in git-ignored art/work (A-103).
- FE-2: Per-role minutes are the batch average; the rigs were drawn in groups.
- FE-3: Same tools and template as batch 1; no rig needed a re-render.
- FE-4: Same tools and template as batch 1; I147 re-rendered once to clear a clause (k) warning.
- FE-5: Same tools and template as batches 1 to 3. Minutes are reported per batch (ruling recorded).
- FE-6: Same tools and template as batches 1 to 4. Minutes are reported per batch (ruling recorded).
- FE-7: Same tools and template as batches 1 to 5. Minutes are reported per batch (ruling recorded).
- FE-8: Same tools and template as batches 1 to 6. Minutes are reported per batch (ruling recorded).
- FE-9: Same tools and template as batches 1 to 7. Minutes are reported per batch (ruling recorded).
- QA-1: Same as attempt 1: fixture strips use the checker repo's `synth_figure` and `write_set` helpers; the checker under test always ran as a CLI against a copy of tools/art; the example sheet is symlinked, never copied or saved, and TC-13 reads it in memory.
- QA-1: (e) is 64 ± 16 and the (h) threshold is 64,000 bytes, per v2; superseded v1 items (Codex route, ±12 centroid, 128 px bands, 640 KB) are not run.
- QA-1: Rows that say "Checks run, <TC> row" refer to that case's commands tagged in commands.json (each with its exit code); the per-case summary rows are in the table above.
- RV-cr-1: The review prompt names branch feat/WI-20261204-04, but the checkout is `main` and tools/ is untracked. I reviewed the working tree, which matches cr1.diff byte for byte.
- RV-cr-1: The skill's reference files (review-dimensions.md, security-review.md) do not exist in the engineering:code-review skill folder (only SKILL.md), so I used the review dimensions in SKILL.md. No dependency changes, so version-awareness.md was not needed.
- RV-cr-1: No tier escalation: the diff stays inside tools/art/, which nothing in src/ imports (cr.impact.md). The tool only reads local files. Security: there is no network, no shell and no deserialization beyond `json`. Provenance `file` paths can point outside the folder, but they are only hashed and read, which is low risk for a tool run by hand.
- RV-cr-1b: `main` is still checked out. I read the branch content through the working tree, which is identical to the branch file. I did not switch branches or commit.
- RV-cr-2: The checkout is on `main`, not `feat/WI-20261204-04`. The files under review are untracked working-tree files, and they byte-match cr2.diff, so the review stands for that content.
- RV-cr-2: The prompt names reference files (review-dimensions.md, security-review.md, version-awareness.md). The installed engineering:code-review skill ships only SKILL.md, so its four built-in dimensions were used. No `principles.md` or `conventions.md` steering is approved, so no rule IDs are cited.
- RV-cr-2: The dependency pins were not checked against upstream advisories (no web lookups allowed).
- RV-cr-2b: Verified fixed at 3da9276: RV2-01 (code_pack.py:45-46, the stage folder is created beside the set folder after `out.parent.mkdir`, so the rename stays on one volume; the name check runs before the mkdir), RV2-02 (code_pack.py:43-44, spec names must equal `{rid}.rig.svg` and `{rid}.anim.json`, with a new self-test case), RV2-03 (code_anims.py:152-156, the pilot check reads committed public/art/sprites files and fails instead of skipping), RV2-09 (unused numpy import removed; no `np.` use left).
- RV-cr-2b: main stays checked out; the files under review were compared byte for byte with commit 3da9276.
