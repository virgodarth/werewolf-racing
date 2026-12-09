# SB-WI-20261204-04-v1: Solution brief

## 1. Header

**Brief:** SB-WI-20261204-04-v1
**Work item:** WI-20261204-04
**Type:** feature
**Version:** 1
**Status:** accepted

**Accepted:** by Virgo at G0, 2026-12-08 (handoff.md)
**Risk tier:** leaf (re-derived after observer round 1 against contract §5a: no authentication, personal data or money; no destructive data change; no code other features call, since `tools/art/` is standalone and nothing in `src/` imports it; no existing public contract changes, since the A-87 layout is new and WI-02 and WI-03 have not built on it yet; no state machine; and it can be turned off by deleting a role's folder, which falls back to the placeholder per FR-31, or by a revert. Two costs a revert does not undo are stated, not hidden: committed art stays in git history, about 290 MB at 8/8/8/8 for WebP plus PNG by proxy, under the storage rule A-98; and once WI-02 or WI-03 build on A-87, changing that layout is a trunk change for them)
**Readiness:** RR-WI-20261204-04-r1 (READY-WITH-ASSUMPTIONS)
**ADR:** ADR-002 (proposed)
**Analysis record:** ADR-002, section "Evaluation" (the analysis is kept in the ADR; no separate file)
**Date:** 2026-12-08
**Source:** docs/discovery/werewolf-chase/discovery-package.md version 3 (accepted at P2 2026-12-07), backlog item Epic-4 (Task 4.a, Stories 4.2 and 4.3; Story 4.1 is WI-20261204-03); handoff.md answers to 2026-12-08

**Decision:** pilot two routes on the same four roles: code-drawn by this Claude session (codeart2d, Virgo's preference) and the Codex CLI image route driven by this Claude session, with one 2x4 sheet per animation from an approved master. Virgo picks the route at the pilot gate, and batches of 25 follow. ADR-002 proposes the Codex route for the batches. Code-drawn art cannot reach the example sheet's level of detail: the plugin does not offer code-drawn characters above 64 px as final art, and its known limits name a "programmer-art ceiling: flat shading" (codeart2d `references/style-envelope.md`). Our figure is up to 112 px, so the code route draws it at about 56 px and scales it 2x, one hand-written spec per role (ADR-002 OPT-1, effort XL). Every code-drawn result is disclosed as "code-drawn, no image model". We accept a dependence on an unknown Codex quota and per-role retakes, because the Codex route is the only one ready here that is expected to reach the example's detail without a new account; the pilot has to show it.
**Assumptions to confirm:** A-83 to A-97, one row each in §12 (A-82, 8 frames for every animation, and A-98, plain git with only gate-approved art, were confirmed by Virgo on 2026-12-08). Question 1 in §12 is answered at the pilot gate, not at acceptance.
**Terms:** "the example sheet" is `docs/discovery/werewolf-chase/design/reference/run-cycle-reference.png`, style reference only (NG-07). WI-02 is the arena (WI-20261204-02) and WI-03 the screens and host flow (WI-20261204-03). "Set" means a role's four strips. "Pilot gate" and "batch gate" are Virgo's own messages, quoted in handoff.md by the orchestrator (§10). CH-nn are the challenges of RR-WI-20261204-04-r1.

## 2. Goal

Every one of the 195 roles runs as its own distinct character, in the style of Virgo's example sheet, with 8 frames for every animation (Virgo, 2026-12-08), and shows Virgo's card art as its portrait once he supplies the file. A role Virgo rules onto the placeholder runner is not a character: the result is counted as N distinct characters plus M placeholder roles by ruling, N + M = 195, and the aim is M = 0.

**Done when:** the pilot gate is recorded; each of the 8 batch gates is recorded; `check_sprites.py public/art/sprites --totals` reports N distinct characters that pass every clause plus M roles listed under `placeholder_by_ruling` by Virgo's written ruling, with N + M = 195 and the total within the byte budget; and every card file received by the last batch is a checked portrait. **Ruled roles:** the WI-04 FE lane owns them and re-attempts each one in the next batch (outside that batch's fixed 25) and once more after batch 8. If M is above 0 after that, Virgo decides whether WI-04 closes with M recorded as a gap in G-07, or stays open

**Out of scope:**

- the asset manifest, the loader and the portrait mapping (WI-03);
- atlas pages, compressed GPU textures and the arena memory budget (WI-02, R-08, E-22);
- generating portraits (portraits are Virgo's cards, A-03);
- Story 4.1, loading the roster (WI-03);
- any publisher illustration (NG-04), any of the 16 example characters, and a shared body (NG-07).

## 3. Chosen approach

The pilot makes the four pilot roles (A-85) end to end twice: with codeart2d (Claude writes each character as code, no image model) and with the Codex image route (master still, then one 2x4 sheet per animation, sliced and checked by the plugin's own tools). Two small scripts of ours pack frames into the design spec's strips and check every rule. Virgo compares the two routes against the example sheet at four scales. His pick decides the batches. The acceptance criteria test the outputs, so they hold for either route.

**Figure: WI-04 flow from concept to shipped strips**

```mermaid
flowchart LR
    R["Roster entry: names, faction, ability"] --> C["Visual concept (A-84)"]
    C --> A["Route A: codeart2d, code-drawn, no image model"]
    C --> B["Route B: Codex CLI master, then one 2x4 sheet per animation"]
    A --> P["pack_strips.py: 128 px cells, alpha clean, WebP and PNG"]
    B --> P
    P --> K["check_sprites.py: FR-49, alpha, consistency, bytes, provenance"]
    K --> G{"Pilot gate: Virgo picks a route"}
    G -->|"chosen route"| N["Batches of 25 into public/art/sprites"]
    N --> H{"Batch gate: contact sheet and lookalike review"}
```

## 4. Drivers

| ID | Scenario | Measure |
|---|---|---|
| DRV-01 | Virgo views the pilot board beside the example sheet at 0.6x, 0.75x, 1.0x and 2.0x (A-94) | His own message approves at least 3 of 4 pilot roles for the chosen route |
| DRV-02 | The checker reads every strip of a role | 100% of roles pass: 8 cells per strip, the baseline rows (A-95), centroid x within 64 ± 12 px, run and idle bounding-box height within ±10% of the strip median, no identical frames, run frames i and i+4 with alpha IoU below 0.95 |
| DRV-03 | One batch of 25 roles is made | At most 60 min of machine time and 15 image calls per role, measured in the pilot, so a batch fits about 3 working days |
| DRV-04 | The host's browser downloads the art of a 200-runner deal at 50 Mbps after 30 s on Setup (NFR-17) | At most 124.8 MB for 195 roles (A-88; about 640 KB a role): about 20 s at 6.25 MB/s, inside the 40 s window |
| DRV-05 | Virgo asked for the plugin to run from this Claude session | No new account or key; every command run by this session; any outside renderer named in provenance |
| DRV-06 | A maintainer re-makes one action or checks a role's rights | Provenance for 100% of roles; re-made actions reuse the kept master (A-93); 0 lookalikes at Virgo's batch reviews |

**Size and memory at 8 frames for every animation** (A-82, confirmed by Virgo 2026-12-08). Bytes are a proxy, not a measurement of our art. They come from crops of the example sheet, encoded with `cwebp -lossless -z 9` on 2026-12-08: 125 to 153 KB per 7-frame row, about 20 KB a frame (18 to 22). PNG ran 165 to 189 KB per row, about 190 to 215 KB per 8-frame strip, and lossy WebP q90 69 to 83 KB. The pilot replaces these numbers. MB here means 10^6 bytes.

| Figure | 8, 8, 8, 8 frames |
|---|---|
| Frames per role / for 195 roles | 32 / 6,240 |
| Lossless WebP per role (proxy) | about 640 KB (A-88, a warning only) |
| Lossless WebP, 195 roles | about 125 MB (112 to 137); limit 124.8 MB (A-88) |
| Time at 50 Mbps (6.25 MB/s), whole set | about 20 s |
| Run strips only, 195 roles | about 31 MB, about 5 s |
| Decoded RGBA, all frames at the 96 px atlas tier | 230.0 MB |
| Decoded RGBA, all frames at 128 px | 408.9 MB |
| Decoded RGBA, run frames only at 96 px (design spec's 4 pages) | 57.5 MB, about 64 MB as pages |

NFR-17's window is 30 s on Setup plus 10 s after Deal, or 250 MB at a perfect 6.25 MB/s. The set fits on paper, but real throughput is unmeasured. The decoded figures are WI-02's problem (R-08): no loader may decode every frame at 128 px. Idle, victory and defeat are needed only for the at most 10 characters in camera (FR-50). WI-04 delivers files; WI-02 decides what is decoded and when.

## 5. Lane split

| Lane | Skill | Scope in this WI | Acceptance criteria | Depends on | Artifacts expected |
|---|---|---|---|---|---|
| DB | dba-agent | not applicable: no database; the art is static files (NG-03) | - | - | - |
| WF | camunda-senior-agent | not applicable: no process or decision model | - | - | - |
| BE | backend-principal-agent | not applicable: no server (NG-03) | - | - | - |
| FE | nextjs-principal-agent (TypeScript lane as in WI-01, A-46; here it writes Python art tools and drives the agent-sprite-forge skills, A-90) | `tools/art/` (requirements, `check_sprites.py`, `pack_strips.py`); `art/concepts/`, `art/batches/` (with `batches.json`), `art/pilot/`; `public/art/sprites/<id>/`; `public/art/portraits/`; `.gitignore` entries for `.venv-art/` and `art/work/`; the pilot report and boards | AC-FE-01 to AC-FE-09 | the pilot gate before T-FE-08; each batch gate before the next batch | tools with self-tests, assets, provenance, pilot report, contact sheets, checker logs |
| MO | mobile-principal-agent | not applicable: no native app | - | - | - |
| RV | engineering:code-review (Python tools; no house reviewer covers Python) | the diff of `tools/art/**` and `.gitignore`. The art itself is judged by Virgo at the gates, not by RV | reviewer PASS; no open S1/S2 | FE | one review envelope |
| QA | playwright-qa-agent | TC-01 to TC-12 run as the checker's and packer's self-tests and as checker runs over `art/pilot/` and `public/art/` (no browser: no screen exists yet) | all TC pass | G3 | run report with exit codes |
| DC | technical-writer-agent | `art/README.md`: the chosen route and its disclosure, how to make or re-make a role, the frame table, the byte budget, the checker rules, the rights rules (A-92) | AC-DC-01 | G3 | doc diff, doc_audit report |

**Acceptance criteria:**

Lettered clauses are separate checks: each is one self-test case, named with its letter, so a failure names the clause that broke.

| AC | Statement | Check |
|---|---|---|
| AC-FE-01 | (a) `tools/art/requirements.txt` pins exact versions of numpy and Pillow that install on the machine's Python 3.15.2 (versions `<VERSION — verify>`; T-FE-01 resolves them by running `python3 -m venv .venv-art && .venv-art/bin/pip install numpy Pillow && .venv-art/bin/pip freeze`, writes the frozen `numpy==` and `Pillow==` lines into the file, and records them in `art/README.md`); `resvg-py` is added, pinned exactly from the same freeze inside its documented range `>=0.5,<0.6`, only if the pilot uses SVG rigs (codeart2d rasterizers.md). (b) `.venv-art/`, `art/work/` and `art/pilot/` are git-ignored (A-98). (c) Pillow in `.venv-art` reports WebP support. (d) The forge_doctor report is saved to `docs/delivery/WI-20261204-04/evidence/doctor.json` | `.venv-art/bin/python -c "import numpy; from PIL import features; assert features.check('webp')"` exit 0; `test -s docs/delivery/WI-20261204-04/evidence/doctor.json`; `git check-ignore -q .venv-art art/work art/pilot`; `grep -c '^numpy==\|^Pillow==' tools/art/requirements.txt` prints 2. The `<VERSION — verify>` placeholder is resolved only by the named command; the QA lane checks the pins it wrote |
| AC-FE-02 | `tools/art/check_sprites.py <root>... [--batch k \| --ids <id,...>] [--report <file>] [--totals] [--portraits] [--gates] [--public-guard]` exits 1 and names the role id and the clause for any role folder that breaks one rule, and exits 0 otherwise. `--batch k` reads membership from `art/batches/batches.json` (A-86). `--report <file>` writes one row per role folder with each clause's result and exits 0 when every folder has a row, pass or fail. (a) The four strips `idle`, `run`, `victory`, `defeat` exist as lossless `.webp` and `.png` with identical pixels. (b) Every strip is 1024 x 128 px: 8 cells of 128 px (A-82). (c) Baseline (A-95, provisional): rows 120 to 127 and 0 to 7 hold no pixel with alpha above 0, and at least one cell of each strip has a pixel with alpha 128 or more on row 119. (d) Alpha: no pixel has alpha 1 to 3 or 249 to 254, and every pixel with alpha 0 has RGB 0. (e) The alpha-weighted centroid x of every cell is within 64 ± 12 px (provisional). (f) In run and idle, each cell's opaque bounding-box height is within ±10% of the strip's median (provisional; the numbers of (c), (e) and (f) are confirmed or changed by Virgo at the pilot gate from the pilot report, A-97). (g) No two cells of a strip are pixel-identical, and run cells i and i+4 have an alpha-mask IoU below 0.95. (h) The per-role total of the four `.webp` files is reported, with a warning (not a failure) above the per-role figure of A-88; the hard limit is the 195-role total of AC-FE-08. (i) `provenance.json` beside the strips (in the role's set folder, so the two pilot routes never collide) exists and holds the route, the model (or `none`), the sha256 of each prompt or spec file, the sha256 of each final strip (matching the files) and the disclosure; route `code` requires the disclosure "code-drawn, no image model". (j) The role has a concept in `art/concepts/visual-concepts.json`, and no concept or prompt file contains "Ultimate Deluxe", "official" or "chính thức" (case-insensitive, A-92). (k) Lookalike guard (warning only, provisional numbers, A-97). Hash recipe, one for every image compared: crop the cell to its bounding box of alpha > 0; composite it over the fixed background #808080; convert to 8-bit grey (Pillow mode `L`); resize to 9 x 8 with `Image.Resampling.BOX`; the 64-bit dHash sets bit (row, col) when pixel (col, row) is brighter than pixel (col + 1, row). Example frames: the sheet (1536 x 1024) is split into a left and a right half and 8 bands of 128 px row pitch (y = 128·r), 16 bands in all; in each band, frames are the runs of columns holding a pixel with alpha 16 or more; a band that does not give exactly 7 runs is cut into 7 equal-width slices of its alpha extent, and the band is named in the output. The checker asserts exactly 112 example frames (16 × 7) or exits 2; frames live in memory and are never written to disk. A cell within Hamming distance 10 of any example frame gets a warning naming the nearest band, for Virgo's review. The guard catches near-copies of an example frame, including scaled and recoloured ones with the same light and dark pattern; it does not catch a mirrored copy or the same character in a new pose, which stay with Virgo's gate. `--public-guard` slices every strip under `public/art/sprites/` into its 8 cells and hashes each cell, hashes each portrait under `public/art/portraits/` whole, and fails on any distance of 4 or less. (l) `--gates` (proves only that the recorded quotes exist; whether Virgo wrote them stays with the orchestrator, and Virgo's own message is the approval): it fails if a role folder under `public/art/sprites/` is in no batch of `batches.json`; if its batch k has no gate entry for batch k itself; if any gate entry 1 to k, or the pilot entry, is missing; if an entry lacks batch id, date or quote; if an entry's date is not later than the previous entry's; or if a quote is not found verbatim in `docs/discovery/werewolf-chase/handoff.md`. `--self-test` builds synthetic sets in memory that pass and that break each clause | `.venv-art/bin/python tools/art/check_sprites.py --self-test` |
| AC-FE-03 | `tools/art/pack_strips.py --frames <dir> --anim <name> --out <role dir>` places the frames left to right in 128 px cells on the A-95 baseline and centred on x = 64, cleans alpha (1 to 3 becomes 0, 249 to 254 becomes 255, RGB 0 under alpha 0), and writes the lossless WebP and the PNG. Its output passes AC-FE-02 (a) to (e). It refuses any frame count other than 8, rather than padding | `.venv-art/bin/python tools/art/pack_strips.py --self-test` |
| AC-FE-04 | `art/concepts/visual-concepts.json` holds, for every role of the current batch (and the pilot roles first), `id`, `concept_en` (at most 60 words: silhouette, costume, colours, one prop, facing right) and `source` (the roster fields it was drawn from). Each concept is drafted from `name_en`, `name_vi`, `faction` and `ability_en` (A-84), and the batch's concepts are shown with its contact sheet | `.venv-art/bin/python tools/art/check_sprites.py --concepts-only --batch <k>` (or `--ids` for the pilot) exit 0 (runs clause (j) and checks the three fields) |
| AC-FE-05 | Pilot (Task 4.a). (a) Each of V001, W076, I131 and N172 (A-85) has a set from each route of A-83 under `art/pilot/code/<id>/` and `art/pilot/codex/<id>/`, and the checker's per-clause result for every set is recorded in `pilot/checker-report.md`. A set may fail clauses: the pilot is evidence for the gate, not a pass. A route that cannot produce a set for a role gets a row saying why, not a missing row. (b) `docs/delivery/WI-20261204-04/pilot/pilot-report.md` has 8 rows (4 roles × 2 routes) with minutes, image calls, retakes, quota stops, bytes per strip and per role, the checker result, and each sheet_qc or pixel_qa WARN or FAIL quoted verbatim. (c) A board per role, `art/work/pilot/board-<id>.png` (git-ignored, never committed, because it holds crops of the example characters, A-98), additionally showing the code-drawn figure at its native 56 px before the 2x scale, shows the role from both routes beside a crop of the nearest example-sheet character, at 0.6x, 0.75x, 1.0x and 2.0x on the arena sky and road colours (A-94), with the code-drawn column captioned "code-drawn, no image model" | `.venv-art/bin/python tools/art/check_sprites.py art/pilot/code art/pilot/codex --report docs/delivery/WI-20261204-04/pilot/checker-report.md` exit 0; `test $(grep -c '^| \(V001\|W076\|I131\|N172\) ' docs/delivery/WI-20261204-04/pilot/pilot-report.md) -eq 8`; `ls art/work/pilot/board-{V001,W076,I131,N172}.png && git check-ignore -q art/work/pilot/board-V001.png` |
| AC-FE-06 | Batch k is made and checked in `art/work/staging/batch-<k>/` (git-ignored). Its files are copied to `public/art/sprites/` only after gate k (Virgo's approval of batch k's contact sheet) is recorded, so `public/` and git only ever hold gate-approved art (A-98). Batch k+1 starts only after gate k, and batch 1 only after the pilot gate. The orchestrator records each gate in `art/batches/batches.json` (batch id, date, pointer to Virgo's own message quoted in handoff.md). The FE lane returns NEEDS-DECISION after T-FE-07 and after each batch's contact sheet, and resumes only once the entry exists | `.venv-art/bin/python tools/art/check_sprites.py public/art/sprites --gates` exit 0 (clause l, with its stated limit) |
| AC-FE-07 | For batch k, with the fixed membership of `batches.json` (A-86), every role has a set in `art/work/staging/batch-<k>/``<id>/` from the chosen route that passes the checker, or is listed in `batches.json` under `placeholder_by_ruling` with a pointer to Virgo's written ruling quoted in handoff.md. A role that fails 3 takes stays in its batch, and the batch gate is not asked until it passes or Virgo rules. Hold limit: if a held role still fails after one more retake round (3 more takes), or 2 weeks after the batch's first contact sheet, whichever comes first, the orchestrator asks Virgo to rule on it; batch k+1 waits until then. The contact sheet `art/work/batches/batch-<k>-contact.png` (git-ignored, A-98) shows every role's four animations at 1.0x beside the 16 example characters, with the clause (k) warnings listed under it | `.venv-art/bin/python tools/art/check_sprites.py art/work/staging/batch-<k> --batch <k>` exit 0 before the gate; after the copy, `check_sprites.py public/art/sprites --gates --public-guard` exit 0; `test -s art/work/batches/batch-<k>-contact.png`; `test -z "$(git ls-files 'art/work/*' '*board-*' '*contact*')"` |
| AC-FE-08 | After the last batch, `check_sprites.py public/art/sprites --totals` prints N (distinct characters passing every clause), M (roles under `placeholder_by_ruling`, listed by id), N + M, the total `.webp` bytes, the run-strip total and the download time at 6.25 MB/s. It exits 0 only if N + M = 195 and the total is at most 124.8 MB (A-88); it never reports a ruled role as a character | `.venv-art/bin/python tools/art/check_sprites.py public/art/sprites --totals` exit 0 |
| AC-FE-09 | For each card file Virgo supplies, `public/art/portraits/<id>.webp` and `.png` are 256 × 256 px with identical pixels, centre-cropped (A-91), and the source file is kept unchanged in `art/work/cards/`. Nothing is generated for a role without a file (FR-36 stays). An absent or empty folder passes, since no card file may have arrived | `.venv-art/bin/python tools/art/check_sprites.py --portraits public/art/portraits` exit 0 |
| AC-DC-01 | `art/README.md` has the sections "Route", "Disclosure", "Make or re-make a role", "Frame table", "Byte budget", "Checker rules" and "Rights rules", matching ADR-002, A-82, A-88, A-92 and AC-FE-02 | `grep -c '^## \(Route\|Disclosure\|Make or re-make a role\|Frame table\|Byte budget\|Checker rules\|Rights rules\)$' art/README.md` prints 7; doc_audit.py exit 0 |

**Tasks:**


| Task | Lane | AC | Files or area | Proving command |
|---|---|---|---|---|
| T-FE-01 | FE | AC-FE-01 | `tools/art/requirements.txt`, `.gitignore` (`.venv-art/`, `art/work/`, `art/pilot/`), `.venv-art/`, `docs/delivery/WI-20261204-04/evidence/doctor.json` (`forge_doctor.py --host-tools none --save ...`) | `.venv-art/bin/python -c "import numpy; from PIL import features; assert features.check('webp')" && test -s docs/delivery/WI-20261204-04/evidence/doctor.json && git check-ignore -q .venv-art art/work art/pilot` |
| T-FE-02 | FE | AC-FE-02 | `tools/art/check_sprites.py` with its self-test: clauses a to l, including the (k) hash recipe and its 112-frame assertion on the real example sheet, `--gates`, `--public-guard`, `--totals` (N and M), `--portraits`, `--concepts-only`, `--report` | `.venv-art/bin/python tools/art/check_sprites.py --self-test` |
| T-FE-03 | FE | AC-FE-03 | `tools/art/pack_strips.py` with its self-test; after T-FE-02 | `.venv-art/bin/python tools/art/pack_strips.py --self-test` |
| T-FE-04 | FE | AC-FE-04 | `art/concepts/visual-concepts.json` for V001, W076, I131, N172; `art/batches/batches.json` written from the A-86 rule | `.venv-art/bin/python tools/art/check_sprites.py --concepts-only --ids V001,W076,I131,N172` |
| T-FE-05 | FE | AC-FE-05 | Route A, codeart2d: one hand-written PixelSpec or SVG rig per pilot role, figure drawn at about 56 px and scaled 2x with nearest sampling into the 128 px cell (both numbers recorded in provenance) in `art/work/<id>/code/`; `render_pixelspec.py` or `rig_animate.py --strict-qc`; `pack_strips.py`; `art/pilot/code/<id>/`; provenance with the disclosure | `.venv-art/bin/python tools/art/check_sprites.py art/pilot/code --report art/work/pilot-code-report.md` |
| T-FE-06 | FE | AC-FE-05 | Route B, Codex image route: `master_still.py generate --takes 3` with the example sheet as `--style-ref` only, then approve; per animation one `route_media.py image` call with the master attached (2x4, `plan_guide.py --frames 8 --cycle run` for the run); `sheet_qc.py spill`, `generate2dsprite.py process --rows 2 --cols 4 --strict-qc`, `sheet_qc.py frames`, `scale_frames.py` with one profile per role; `pack_strips.py`; `art/pilot/codex/<id>/`; provenance | `.venv-art/bin/python tools/art/check_sprites.py art/pilot/codex --report art/work/pilot-codex-report.md` |
| T-FE-07 | FE | AC-FE-05 | `docs/delivery/WI-20261204-04/pilot/pilot-report.md`, `art/work/pilot/board-<id>.png`; after T-FE-05 and T-FE-06. Then return NEEDS-DECISION: the pilot gate is Virgo's | `.venv-art/bin/python tools/art/check_sprites.py art/pilot/code art/pilot/codex --report docs/delivery/WI-20261204-04/pilot/checker-report.md && test $(grep -c '^| \(V001\|W076\|I131\|N172\) ' docs/delivery/WI-20261204-04/pilot/pilot-report.md) -eq 8` |
| T-FE-08 | FE | AC-FE-04, AC-FE-06, AC-FE-07 | Batch k, run once for each k = 1 to 8 in order, each after the gate before it. Batch 1 holds the pilot roles approved at the gate (copied from `art/pilot/<route>/`) and the next 21 roles of `batches.json`; batch 8 holds 20; ruled roles of earlier batches are re-attempted alongside. Each run: concepts, sets and provenance in `art/work/staging/batch-<k>/`, contact sheet, NEEDS-DECISION; after gate k is recorded, copy to `public/art/sprites/` | before the gate `.venv-art/bin/python tools/art/check_sprites.py art/work/staging/batch-<k> --batch <k>`; after the copy `.venv-art/bin/python tools/art/check_sprites.py public/art/sprites --gates --public-guard` |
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
  Note: 'Cells 128 x 128; baseline rule A-95; alpha cleaned; lossless WebP with a same-pixel PNG fallback; about 640 KB of WebP per role, a warning only; the 195-role total is the limit (A-88)'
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
  role_id varchar [pk, ref: - sprite_set.role_id, note: 'one per set; in the pilot one per role and route']
  route varchar [note: 'code | codex-cli | other route named by route_media.py']
  model varchar [note: 'model reported by the route, or none for code']
  prompt_sha256 text [note: 'sha256 of each prompt or spec file kept beside provenance.json']
  strip_sha256 text [note: 'sha256 of each final strip']
  disclosure varchar [note: 'code route: "code-drawn, no image model"']
  Note: 'provenance.json in the set folder: public/art/sprites/<role_id>/ or art/pilot/<route>/<role_id>/; prompt and spec files beside it'
}
```

### Process delta

not applicable: no BPMN or DMN.

## 7. API sketch

No HTTP service. The two tools are command-line programs, so the columns read: Method = command, Path = file, Errors = exit code and message.

| Method | Path | Request | Response | Errors |
|---|---|---|---|---|
| `check_sprites.py <root>... [--batch k] [--gates] [--public-guard]` | `tools/art/check_sprites.py` | role folders under each root; batch membership from A-86 | exit 0 and one summary line per root | exit 1 with one line per failure, `<role_id> <clause> <detail>`; exit 2 on usage |
| `check_sprites.py <root> --totals` | same | `public/art/sprites` | N distinct characters, M ruled placeholder roles by id, N + M, total WebP bytes, run-strip bytes, seconds at 6.25 MB/s | exit 1 if N + M is not 195 or the total exceeds 124.8 MB |
| `check_sprites.py --portraits <root>` | same | `public/art/portraits` | exit 0 | exit 1: wrong size, PNG and WebP pixels differ, or a file name that is not a roster id |
| `check_sprites.py --concepts-only --batch k` | same | `art/concepts/visual-concepts.json` | exit 0 | exit 1: missing concept, missing field, over 60 words, banned word (clause j) |
| `pack_strips.py --frames <dir> --anim <name> --out <role dir>` | `tools/art/pack_strips.py` | numbered frame PNGs from the plugin | `<anim>.webp` and `<anim>.png` | exit 1: wrong frame count, a frame wider or taller than the cell after scaling |

## 8. UI states

No product screen is built in this WI. The review images are for Virgo, not for the room.

| Screen or component | Loading | Empty | Error | Success |
|---|---|---|---|---|
| Pilot board `art/work/pilot/board-<id>.png` (A-94, git-ignored) | n/a: a static image | a route that made no set shows a captioned empty column ("no set: <reason>") | checker failures are listed under the board in the report | both routes beside the example crop at four scales, code-drawn column captioned "code-drawn, no image model" |
| Batch contact sheet `art/work/batches/batch-<k>-contact.png` (git-ignored) | n/a | n/a: shown only when every role passes or is ruled to the placeholder | clause (k) warnings listed under the sheet | four animations per role at 1.0x beside the 16 example characters |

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
```

TC-06 covers: AC-FE-02, AC-FE-08

```gherkin
Scenario: A heavy set warns and an over-budget total fails
  Given a valid set whose four WebP strips total 700 KB
  When check_sprites.py checks it
  Then it exits 0 with a clause (h) warning naming the role
  And --totals over a root where one role fails reports fewer than 195 valid and exits 1
```

TC-07 covers: AC-FE-02

```gherkin
Scenario: Missing or false provenance is rejected
  Given one set with no provenance.json, one with route code and no disclosure, and one whose recorded run sha256 differs from the file
  When check_sprites.py checks each
  Then each exits 1 naming clause (i)
```

TC-08 covers: AC-FE-02, AC-FE-04

```gherkin
Scenario: Forbidden words in concepts or prompts are rejected
  Given a concept that says "as in the official Ultimate Deluxe card" and a prompt file containing "chính thức"
  When check_sprites.py --concepts-only checks the batch
  Then it exits 1 naming clause (j) for both roles
```

TC-09 covers: AC-FE-05

```gherkin
Scenario: The pilot is complete before the gate is asked
  Given T-FE-05, T-FE-06 and T-FE-07 are done
  When the orchestrator checks the pilot
  Then the checker report has a per-clause row for every set in art/pilot/code and art/pilot/codex
  And the pilot report has 8 rows with minutes, image calls, retakes, quota stops, bytes and checker result
  And a board exists in art/work/pilot for V001, W076, I131 and N172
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

Scenario: A role that fails 3 takes holds its batch
  Given role W090 of batch 2 has no passing set after 3 takes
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
  Given a synthetic cell made from a frame of the example sheet's werewolf row, shifted by 2 px
  When check_sprites.py checks a set holding it
  Then it reports a clause (k) warning naming the werewolf row
  And the same frame scaled to 80% reports the same warning
  And the same frame with its hues rotated 90 degrees, light and dark kept, reports the same warning
  And a distinct synthetic character reports no warning
  And check_sprites.py --public-guard fails when the shifted frame is one cell of a strip under public/
  And the checker reports 112 example frames found
```

## 10. Risks and irreversible steps

| Risk | Likelihood | Impact | Mitigation | Owner |
|---|---|---|---|---|
| Code-drawn art cannot reach the example's detail (CH-02) | high | medium: Virgo may want his preferred route and find it too plain | shown side by side at the pilot gate; §12 question 1 makes the trade explicit; C-02 changes first if he picks it | Virgo, strategist |
| An image-route character echoes one of the 16 example characters or publisher art | medium | high: NG-04 or NG-07 broken | A-92 prompt rules; example sheet as style reference only; clause (k) hash warning on every frame and `--public-guard`; lookalike review on every contact sheet; W076 and I131 test it in the pilot | FE lane, Virgo |
| The Codex quota stops a batch, or per-call time is far over DRV-03 | medium | medium: batches slip | pilot measures it; roles are promoted one by one, so an unfinished role keeps the placeholder (FR-31); two stops trigger the ADR-002 revisit (OPT-3) | FE lane, Virgo |
| 8 frames from one sheet are inconsistent (repeated legs, drift, 7 drawn) | high | medium: retakes, and a held role delays every later batch by up to 2 weeks | sheet_qc and the checker (clauses e to g) reject; at most 3 takes; the role stays in its batch, which is held until it passes or Virgo rules it ships on the placeholder; the hold limit (one more retake round or 2 weeks) bounds the delay | FE lane, Virgo |
| Real bytes exceed A-88 | medium | medium: NFR-17 at risk | pilot measures; per-role overage warns, a total over budget fails AC-FE-08 and goes to Virgo: lossy WebP measured at about half the size, or the A-63 counts | FE lane, Virgo |
| Decoded memory at 8/8/8/8 (230 MB at 96 px for all frames) | high if all are decoded | high for WI-02 | §4 numbers routed to WI-02 (R-08); only the ≤ 10 camera characters need idle, victory and defeat | WI-02 strategist |
| WI-02 or WI-03 choose another layout than A-87 | low | low: a move script | their Briefs confirm A-87 (§12 question 3) | WI-02, WI-03 strategists |
| A role's ability changes after its art is made (R-06) | low | low: re-make from the kept master | concept records its source; masters kept (A-93) | FE lane |
| Python 3.15.2 has no wheel for the pinned numpy or Pillow | medium | low: one day | T-FE-01 picks versions that install; falls back to a Python 3.13 virtualenv if needed | FE lane |

**Irreversible steps needing human approval:** spending Codex subscription quota beyond the pilot (each batch is approved by its gate); creating any API key or paid account (OPT-3, Virgo's own action); every commit and push (only when Virgo asks, CLAUDE.md). No step deletes anything outside `art/work/`.

**Human gates (exposure steps).** The pilot gate: Virgo's own message picks the route and names the approved pilot roles. The batch gates, 1 to 8: his own message approves each contact sheet, including the lookalike review. The orchestrator quotes each message in handoff.md. A file or an agent report that says "approved" is not approval.

### Rollout

**Flag:** none: the WI ships data files with no code path to gate. No loader maps them until WI-02 and WI-03, whose manifest decides which roles are mapped, so no user can reach them yet
**Kill switch:** delete or revert a role's folder under `public/art/sprites/`; the role falls back to the placeholder runner (FR-31, FR-49) on the next build, about 1 minute for `npm run build`; nothing is deployed
**Exposure steps:** pilot in `art/pilot/` (not shipped) → pilot gate → batch 1 staged in `art/work/staging/` → gate 1 → copied to `public/art/sprites/` → batches 2 to 8 the same way
**Launch checks:**
- pilot: Virgo approves at least 3 of 4 pilot roles for the chosen route (DRV-01)
- every batch: `check_sprites.py --batch k` exit 0 (DRV-02) and a recorded batch gate with the lookalike review (DRV-06)
- end: N distinct characters plus M ruled placeholder roles, N + M = 195, M reported as a G-07 gap if above 0; total WebP at most 124.8 MB (DRV-04)
- pilot measures per role: minutes ≤ 60 and image calls ≤ 15, or Virgo accepts the measured figures (DRV-03)
**Flag cleanup:** n/a

## 11. Traceability

| Source (BA / DRV) | AC | TC |
|---|---|---|
| Task 4.a, C-02, CH-10, A-89 | AC-FE-01 | TC-01 |
| FR-49, A-82, A-95, CH-03, CH-06, DRV-02 | AC-FE-02, AC-FE-03 | TC-01, TC-02, TC-03, TC-05 |
| design-spec "Asset and manifest rules" (alpha), E-08 | AC-FE-02, AC-FE-03 | TC-04 |
| NFR-17, A-68, A-88, R-08, DRV-04 | AC-FE-02, AC-FE-08 | TC-06, TC-11 |
| C-02, NG-04, NG-07, A-92, A-98, DRV-05, DRV-06 | AC-FE-02, AC-FE-07 | TC-07, TC-08, TC-13 |
| Story 4.2 AC 1, D15 `visual_concept`, R-06, A-84 | AC-FE-04 | TC-08 |
| Task 4.a, A-83, A-85, A-94, A-96, ADR-002, DRV-01, DRV-03 | AC-FE-05 | TC-09 |
| A-72, A-86, Story 4.2, FR-31, CH-11 | AC-FE-06, AC-FE-07 | TC-10 |
| Epic-4 "Measured by" (195 / 195), G-06, G-07 | AC-FE-08 | TC-11 |
| Story 4.3, A-03, A-91, FR-36 | AC-FE-09 | TC-12 |
| ADR-002, A-92, A-93 | AC-DC-01 | - |

## 12. Open questions and assumptions

1. **The art route.** Code-drawn art made by this Claude session alone cannot reach the detail of your example sheet. The plugin does not offer code-drawn characters above 64 px as final art, and ours are up to 112 px. So the code route draws each figure at about 56 px and scales it 2x (4x at the Winner's 2.0x size, so chunkier pixels), and every one of the 195 roles is its own hand-written spec (effort XL, ADR-002). One line answers it: **(a)** Claude runs the plugin and uses Codex on your sign-in as the image tool (expected to match the example's detail, to be shown by the pilot; uses your Codex quota); or **(b)** Claude only, code-drawn, no image model, with the 56 px figure scaled 2x, and C-02's style wording changes first. The pilot board shows both, including the code figure at 56 px and scaled. (non-blocking: answered at the pilot gate; no batch starts before it, AC-FE-06)
2. **Frame counts.** (answered: Virgo, 2026-12-08: 8 frames for every animation; A-82 confirmed, A-63's 4/6/6 withdrawn)
3. **Cross-WI layout.** The Briefs of WI-02 and WI-03 must confirm the A-87 folder layout or name a mapping from it, and WI-02 must size its atlas for the §4 numbers. (non-blocking)
4. **Follow-ups outside this WI.** Virgo's 8/8/8/8 answer changes documents this WI does not edit: A-63 in the discovery package (frames idle 8, victory 8, defeat 8), D15's `sprite_set` notes (4 and 6 frames become 8), and the design spec's "Asset and manifest rules" strip sizes (idle 512 and victory and defeat 768 px become 1024 x 128 px). Owners: ba-discovery for A-63 and D15, ui-ux-designer-agent for the design spec. (non-blocking)
5. **Storage.** (answered: Virgo, 2026-12-08: plain git, commit only gate-approved art; A-98 confirmed)

| ID | Assumption | Status |
|---|---|---|
| A-82 | Every animation has 8 frames: idle, run, victory and defeat; 32 a role, 6,240 for 195 roles | confirmed by Virgo 2026-12-08 (handoff.md); A-63's 4/6/6 withdrawn |
| A-83 | The pilot runs code-drawn (codeart2d) and the Codex image route on the same four roles; Virgo picks the batch route at the pilot gate (ADR-002) | awaiting Virgo at the pilot gate |
| A-84 | The FE lane drafts visual concepts from each role's names, faction and ability text, in `art/concepts/visual-concepts.json`; Virgo approves them with each batch | confirmed by Virgo at G0 (2026-12-08) |
| A-85 | Pilot roles: V001 Seer, W076 Alpha Wolf, I131 Vampire Lord, N172 Wild Child, one per faction; W076 and I131 sit close to the example's werewolf and vampire on purpose | confirmed by Virgo at G0 (2026-12-08) |
| A-86 | Batches of 25 with fixed membership: batch 1 is the four pilot roles plus the next 21 roles taken round-robin by faction (Village, Werewolf, Independent, Special) in id order, skipping roles already placed; when a faction runs out (Special after its 25th role, Independent after its 40th, Werewolf after its 55th), the round-robin continues over the factions left in the same order. Later batches continue the sequence, and batch 8 holds 20. T-FE-04 writes all 8 batches into `batches.json` before the pilot. A role that fails 3 takes stays in its batch (AC-FE-07). The list is kept in `art/batches/batches.json`; Virgo may reorder before a batch starts | confirmed by Virgo at G0 (2026-12-08) |
| A-87 | Layout: `public/art/sprites/<id>/{idle,run,victory,defeat}.{webp,png}`, `public/art/portraits/<id>.{webp,png}`, `provenance.json` and prompt or spec files in each set folder, `art/concepts/`, `art/batches/`, `art/pilot/` (not shipped, git-ignored), `art/work/` (git-ignored; also holds every image with crops of the example characters) | confirmed by Virgo at G0 (2026-12-08); WI-02 and WI-03 confirm |
| A-88 | Byte budget: the hard limit is the 195-role total of 124.8 MB of lossless WebP; the per-role figure of 640 KB (proxy about 20 KB a frame, §4) only warns, and Virgo may reset it from the pilot's measurement at the pilot gate | confirmed by Virgo at G0 (2026-12-08) |
| A-89 | Art tools run in a git-ignored virtualenv `.venv-art` with numpy and Pillow (WebP support) pinned in `tools/art/requirements.txt`; WebP is written by Pillow, with `cwebp` (/opt/homebrew/bin) as the fallback | confirmed by Virgo at G0 (2026-12-08) |
| A-90 | The FE lane runs on nextjs-principal-agent as the project's TypeScript lane (A-46), writing Python tools because every plugin script is Python; RV for those tools is engineering:code-review | confirmed by Virgo at G0 (2026-12-08) |
| A-91 | Portraits: 256 x 256 px, centre-cropped from Virgo's card file, lossless WebP plus PNG; Virgo approves the first crop | confirmed by Virgo at G0 (2026-12-08) |
| A-92 | Rights rules for every route: no publisher, edition or "official" in any prompt or concept; the example sheet is attached as the style reference only; no publisher image is ever attached; the clause (k) hash warning runs on every frame; each batch contact sheet, kept in git-ignored `art/work/`, shows the 16 example characters for Virgo's lookalike review; Virgo's card files are never attached to any generation call (portraits only, A-91) | confirmed by Virgo at G0 (2026-12-08) |
| A-93 | Masters and raw takes live in `art/work/<id>/`, git-ignored and archived per batch; final strips, concepts, provenance and prompts are committed | confirmed by Virgo at G0 (2026-12-08) |
| A-94 | Pilot boards show both routes beside the nearest example character at 0.6x (77 px), 0.75x (96 px), 1.0x (128 px) and 2.0x (256 px, the Winner size of design-review E-03) on sky and road | confirmed by Virgo at G0 (2026-12-08) |
| A-95 | FR-49 baseline: rows 120 to 127 and 0 to 7 are empty, and at least one cell of each strip has a pixel with alpha 128 or more on row 119 | confirmed by Virgo at G0 (2026-12-08) |
| A-97 | The checker numbers of AC-FE-02 (c), (e), (f), (g) and (k) (row 119 contact, centroid 64 ± 12 px, height ±10%, run i/i+4 IoU below 0.95, hash distances 10 and 4) are provisional; caped, winged or floating characters, and side views whose NEAR and FAR legs swap with little silhouette change, may break them, so the pilot report shows how each pilot set measures and Virgo confirms or changes them at the pilot gate | awaiting Virgo at the pilot gate |
| A-98 | Storage rule: only gate-approved final strips, portraits, concepts, provenance and prompts are committed. Pilot sets (`art/pilot/`), raw takes and masters (`art/work/`), boards and contact sheets (which hold crops of the 16 example characters and so never enter the repository) are git-ignored. No Git LFS: every file is under about 220 KB (an 8-frame PNG strip runs about 190 to 215 KB by proxy), `git-lfs` is not installed and the repository has no remote yet, and about 290 MB of history (125 MB WebP plus about 165 MB PNG by proxy, PNG about 1.3x WebP from the 2026-12-08 crops) is within common host limits. Revisit before the first push to a host with a lower limit, or if re-makes make rejected art pile up: moving to LFS later rewrites history, which is Virgo's call. Batches are staged in `art/work/staging/` until their gate, so nothing unapproved reaches `public/` or git | confirmed by Virgo 2026-12-08 (handoff.md) |
| A-96 | The pilot is time-boxed to 3 working days for both routes. Package Task 4.a gave 2 days for one route and one role | confirmed by Virgo at G0 (2026-12-08) |

### Implementation FAQ

| Q | Question | Answer | Status |
|---|---|---|---|
| Q-01 | Deletion cascade: what goes when a role's art is removed? | Its folder under `public/art/sprites/` (with its provenance.json) and its entry in `art/batches/batches.json`. Its concept and its master in `art/work/` stay, so it can be re-made. The role falls back to the placeholder (FR-31) | answered |
| Q-02 | Conflicting state: the quota stops a batch halfway | Roles that already pass the checker stay; the rest keep the placeholder and are finished when the quota returns. The batch gate is asked only when every role of the batch passes or is ruled to the placeholder by Virgo in writing (AC-FE-07), with the hold limit of AC-FE-07; membership never changes. Two stops trigger the ADR-002 revisit | answered |
| Q-03 | Access-control edge | n/a: static files in a one-tab app with no accounts (A-11). The only rights question is NG-04 and NG-07, handled by A-92 and the batch gates | answered |
| Q-04 | What if Virgo approves only some pilot roles? | Approved roles go into batch 1 as they are. A rejected role is re-made in batch 1 with his comment as the one change (`master_still.py edit`, or a spec edit for code-drawn). If fewer than 3 of 4 pass on both routes, the strategist reopens ADR-002 | answered |
| Q-05 | A sheet comes back with 7 frames, or with poses touching | Never pad or duplicate a frame. `sheet_qc.py spill` flags crossing parts; regenerate with more margin, at most 3 takes; then the role stays in its batch, the batch is held, and after one more retake round or 2 weeks the orchestrator asks Virgo whether it ships on the placeholder for now | answered |
| Q-06 | A character faces left, or looks like one of the 16 examples | The checker cannot see facing. Clause (k) warns on near-copies of an example frame (scaled or recoloured included) and `--public-guard` fails on a near-exact copy, but neither catches a mirrored copy or the same character in a new pose. Both stay with Virgo's batch gate, which rejects them; the retake carries the plugin's fix clause (`never-turn`, or "different silhouette from <example>") | answered |
| Q-07 | Which image does each Codex call get, and in what order? | Master generation: the example sheet as `--style-ref` only (second image, style and framing only), with no identity reference: Virgo's card art is not an input to generation (handoff.md 2026-12-08) and is used only as the portrait (A-91). If Virgo later wants card-guided characters, that is a new open question, not a default. Action sheets: the approved master first, the layout guide second. Never the example sheet as the first image | answered |
| Q-08 | How is one scale kept across a role's four animations? | `scale_frames.py --write-scale-profile` on the run, then `--profile` on idle, victory and defeat; the checker's clause (f) catches drift in run and idle | answered |
| Q-09 | Where do the plugin's outputs go, given that every tool refuses an existing output folder? | A new folder per run under `art/work/<id>/<step>-<n>/`; only `pack_strips.py` writes into `public/` or `art/pilot/` | answered |
| Q-10 | A card file is not square, or arrives for a role not yet drawn | Centre-crop to a square, then resize to 256 (A-91); the first crop goes to Virgo. Portraits do not depend on sprites | answered |
| Q-11 | What goes into provenance for a code-drawn set? | Route `code`, model `none`, the sha256 of the spec file, the `codeart-meta.json` disclosure "code-drawn, no image model", and the strip hashes | answered |
| Q-12 | What happens to a role Virgo ruled onto the placeholder? | It stays listed under `placeholder_by_ruling` and is never counted as a character. The FE lane re-attempts it in the next batch, outside that batch's 25, and once more after batch 8; a pass moves it into N. If M is above 0 at the end, Virgo decides whether WI-04 closes with the gap recorded in G-07 | answered |
