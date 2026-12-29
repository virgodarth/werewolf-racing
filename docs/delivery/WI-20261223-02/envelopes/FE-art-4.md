## Stage return: WI-20261223-02/FE attempt 4

**Verdict:** BLOCKED(env)
**Brief:** SB-WI-20261223-02-v2 (v3 pending: no outfits, no New Year sheets, coordinator's scope of 2026-12-23) · **Skill:** nextjs-principal-agent · **Date:** 2026-12-23T16:24Z

FE/art progress record 4. Branch `feat/WI-20261223-02-art`: 2de1606 (T-FE-45 part, `--kinds`), 5ba35b7 (T-FE-47), 7f884fe (T-FE-46 part). Under the hold: no sheet or outfit forge calls, no outfit rigs, nothing under `public/`, no `--approve`.

**Blocked:** the S1 Chợ Tết layers and animation sheets (T-FE-48). All 19 forge calls failed: the Codex CLI on this Mac became codex-cli 0.180.0 today at 21:18 (`/opt/homebrew/bin/codex`; it was 0.165.0 when the sheets worked), and agent-sprite-forge 0.6.0 stops every run on the new CLI's `tool_call` item ("UNEXPECTED_TOOL"). No layer or sheet is staged, so `LAYER_DIR` (`art/work/staging/newyear-bg`) does not exist yet. Everything that needs no forge is done.

### Findings
| ID | Severity | Location | Finding | Fix | AC/TC |
|---|---|---|---|---|---|
| FE-art-4-01 | S2-high | forge route codex-cli; .forge/ledger.jsonl lines 361 to 398 | 19 calls (5 S1 layers, 14 animation assets) failed with UNEXPECTED_TOOL after the Codex CLI upgrade to 0.180.0; the failed calls count: 23 calls since line 352 (sheet 4, layer 5, anim 14), 345 of 368 left. Retrying would burn more | Virgo or the coordinator: pin Codex back to 0.165.0, or update agent-sprite-forge to a version that handles 0.180.0's items; then T-FE-48 reruns its 19 calls. FE/art does not switch route (art/README) | AC-FE-38, AC-FE-39, AC-FE-37 |
| FE-art-4-02 | S3-medium | V020, V028 kit rows | Two pilot kits run smaller than normal: V020 at rig scale 0.96 (its halo already fills row 8, so the hairpin and the 112 px span need room) and V028 at 0.94 (room for the celebrate jump, FR-286's floor). Both within 0.90 | Virgo judges at sprite gate 1 | AC-FE-34 |
| FE-art-4-03 | S3-medium | code_anims.py celebrate | The front arm, which often holds the signature prop or the kit item, waves forward (-75° at the apex), not overhead: overhead it lifted V020's spear and V028's mai branch above the cell. The back arm goes up. The design spec says "arms up" | Virgo judges the pose at sprite gate 1 | AC-FE-32 |
| FE-art-4-04 | S4-low | art/work/staging/newyear | The 8 revision 1 gala pilot sets (FE-art-3) are still staged there, superseded. The perf spec should use the new `art/work/staging/newyear-pilot` | Delete when convenient (git-ignored) | AC-FE-33 |

### Artifacts
| Path or ref | Kind | Note |
|---|---|---|
| tools/art/layer_prompt.py | code | T-FE-47: layer and sheet prompts (style words, Virgo's negatives, the plate as a style reference only), the 368-call span check, and the fit step (magenta key, crisp alpha, box downscale, 32 px seam, roofs bottom-aligned, sheet cells on one baseline) |
| tools/art/check_layers.py | code | T-FE-47: AC-FE-38's checks. It also sets the `anchors.json` and `anim/parts.json` shapes (docstring), as no consumer exists yet on the code branch |
| tools/art/check_sheets.py | code | `--kinds sheet,layer,anim` from `jobDir` (A-800) |
| tools/art/hat_rig.py | code | parts now scale with the rig (a bug at rig scale < 1); mount mode `--mount <part> --seat-y Y` (rider 0.75, hips on the seat) |
| tools/art/code_anims.py | code | `--celebrate` (the fifth clip, on idle's leg IK: hips and foot targets rise together, the hips sink 1.5 units for the squash), `--seated` (no leg IK, folded legs, the mount's bone tracks) |
| tools/art/code_pack.py, check_sprites.py, theme_gates.py, theme_contact.py | code | celebrate.webp packed and checked (≤ 4,000 B); `mount` and `rider_scale` in provenance; `--check-mounts` seated rule; contact rows show victory and celebrate and take the kind from the set |
| art/themes/newyear/kit/*.svg (16), kits.md | code | FR-216's Tết parts: khăn đóng, khăn vấn, nón lá, blossom hairpins; red, pink and navy áo dài collars; lì xì, lantern, mai branch, paper fan, bánh chưng, a blank scroll; Goat kid, small lân, lantern companion. 4 pilot rows |
| art/themes/newyear/mounts/mt-lan.svg, mt-kieu.svg | code | the lân (on the traditional kirin's frame) and the kiệu on a cloud, with bones |
| /Users/devvirgo/Workspace/primetech/werewolf-racing/art/work/staging/newyear-pilot/{V020,W095,I156,V028,I149,N178} | screenshot | 6 pilot sets: 4 Tết kits (V020 and W095 with a Goat), I149 on the lân and N178 in the kiệu with seated riders in their own clothes; celebrate on V028, I149, N178 |
| /var/folders/qm/70rq53357tdfqpqsnq5ldfhm0000gp/T/delivery-inbox/RUN-WI-20261223-02-20261223T1239/evidence/fe/tet-pilot-equipment-contact.png | screenshot | the pilot contact sheet: normal and New Year idle at 4x; idle, run, victory and celebrate at 2x; kit part ids; rider scale |

### Checks run
| Check | Command | Exit code | Result |
|---|---|---|---|
| test (red) layer_prompt | first run of the new self-test | 1 | 2 failures (plate path, alpha after the seam), fixed |
| test (red) check_layers | first run | 1 | 3 fixture failures, fixed |
| test (red) code_anims celebrate and seat | self-test with the new cases, before the code | 1 | fail |
| test (red) check_sprites celebrate | self-test with the new cases, before the code | 1 | fail |
| test (red) hat_rig mount | self-test with the mount cases, before the code | 1 | fail |
| test (red) theme_gates seated rule | self-test with the new cases, before the code | 1 | fail |
| AC-FE-38 at 5ba35b7 | `$P/layer_prompt.py --self-test && $P/check_layers.py --self-test` | 0 | PASS |
| AC-FE-30 at 7f884fe | `$P/sheet_prompt.py --self-test && $P/check_sheets.py --self-test && $P/sheet_board.py --self-test` | 0 | PASS |
| AC-FE-32 at 7f884fe | `$P/code_anims.py --self-test && $P/code_pack.py --self-test && $P/hat_rig.py --self-test && $P/theme_contact.py --self-test && $P/theme_gates.py --self-test && .venv-art/bin/python tools/art/check_sprites.py --self-test` | 0 | PASS |
| forge (T-FE-48) | `route_media.py image --route codex-cli ...` x19 | 1 x19 | UNEXPECTED_TOOL (FE-art-4-01) |
| ledger | `check_sheets.py --theme newyear --ledger-span 352 --max 368 --kinds sheet,layer,anim` | 0 | 23 calls: anim 14, layer 5, sheet 4 |
| pilot sets | `.venv-art/bin/python tools/art/check_sprites.py /Users/devvirgo/Workspace/primetech/werewolf-racing/art/work/staging/newyear-pilot` | 0 | 6 role folders |
| kits | `theme_gates.py --theme newyear --check-kits /Users/devvirgo/Workspace/primetech/werewolf-racing/art/work/staging/newyear-pilot` | 0 | 4 of 120 rows; rigs equal a rebuild |
| mounts | `theme_gates.py --theme newyear --check-mounts /Users/devvirgo/Workspace/primetech/werewolf-racing/art/work/staging/newyear-pilot` | 0 | 2 mounted sets, seated, bottom edge 120 |
| celebrate rows | measured from V028's celebrate.webp | - | rows 10 to 119; feet leave the ground at the apex (bottom 117); rows 0 to 7 empty |
| contact sheet | `theme_contact.py --theme newyear /Users/devvirgo/Workspace/primetech/werewolf-racing/art/work/staging/newyear-pilot --out ...` | 0 | rig scale below 1.00: V020 0.96, V028 0.94 |
| frame rate | not run | - | FE/code's run; the sets are staged, the layers are not |

### Acceptance criteria status
| AC | Status | Evidence |
|---|---|---|
| AC-FE-01 | n/a | FE/code |
| AC-FE-02 | n/a | FE/code |
| AC-FE-03 | n/a | FE/code |
| AC-FE-04 | n/a | retired in v2 |
| AC-FE-05 | n/a | retired in v2 |
| AC-FE-06 | n/a | retired in v2 |
| AC-FE-07 | n/a | retired in v2 |
| AC-FE-08 | n/a | retired in v2 |
| AC-FE-09 | n/a | FE/code |
| AC-FE-10 | n/a | retired in v2 |
| AC-FE-11 | n/a | FE/code |
| AC-FE-12 | n/a | retired in v2 |
| AC-FE-13 | n/a | FE/code |
| AC-FE-14 | n/a | FE/code |
| AC-FE-15 | n/a | FE/code |
| AC-FE-16 | n/a | FE/code |
| AC-FE-17 | n/a | FE/code |
| AC-FE-18 | n/a | FE/code |
| AC-FE-19 | n/a | FE/code |
| AC-FE-20 | n/a | FE/code |
| AC-FE-21 | n/a | FE/code |
| AC-FE-30 | met | the AC command exits 0 at 7f884fe; the v2 prompt changes (Tết costumes) are dropped with the outfits in the coordinator's scope |
| AC-FE-31 | n/a | no New Year sheets in the confirmed scope |
| AC-FE-32 | met | the AC command exits 0 at 7f884fe |
| AC-FE-33 | not met | 6 of 8 pilot sets (no outfit sets in scope; the pilot's make-up awaits Brief v3); no pilot report v2 |
| AC-FE-34 | not met | 4 of 120 kit rows; `--check-kits` exit 0 on them |
| AC-FE-35 | n/a | no outfits; the mounted sets are checked by `--check-mounts`, exit 0 |
| AC-FE-36 | not met | nothing placed; no gate |
| AC-FE-37 | not met | sprites unchanged; the span holds only sheet, layer and anim calls (exit 0); checked again at placement |
| AC-FE-38 | met | the AC command exits 0 at 5ba35b7 |
| AC-FE-39 | not met | blocked: no layer could be made (FE-art-4-01) |

### Assumptions
- Scope is the coordinator's of 2026-12-23: every role keeps its body and clothes; Tết equipment (kit), lân and kiệu for leaders with seated riders, and auras (not yet assigned); wings and banners dropped; celebrate for all. Brief v3 will restate the ACs; I marked the outfit and sheet ACs n/a on that basis.
- `anchors.json` and `anim/parts.json` shapes are set in `check_layers.py`'s docstring (FAQ Q-13 named only the kinds). FE/code should read them from there; any change is one edit on each side.
- Layer files are at 1080p (1.5 × stage px): far 222, mid 228, fence 64, near 56 px tall, as NFR-131. The tag band is stage y 196 to 261 across mid and fence; a pixel fails when its luminance is 0.157 to 0.175.
- The 4 kit pilot roles stay V020, W095, I156, V028 (W095 the four-legged stand-in, a ruling). The 2 mounted pilots are I149 on the lân and N178 in the kiệu, seat heights 41 and 44 in rig units.
- celebrate: rise 4 px (FR-286's floor) on V028; its jump is the hips and foot targets rising together on idle's IK, and the crouch is the hips sinking 1.5 units (about the 0.94 squash). The mounted riders' celebrate moves the arms only.
- Red runs for code_pack's mount and celebrate cases and theme_contact's kind and strip cases were not taken separately (test and code written in one step); each case passes now and is in the self-test.

### Open questions
- **Forge route (NEEDS-DECISION, Virgo):** restore a working forge route for the S1 layers and animation sheets: pin Codex to 0.165.0, or update agent-sprite-forge. 345 calls remain under 368.
- Which roles get auras (still to settle), and which 13 more leaders ride the lân or the kiệu (extras.md lists 15 mounted roles from the outfit era).
- Is the forward wave of the front arm in celebrate acceptable (FE-art-4-03)?

### Handoff notes for next lane
- FE/code: the 6 Tết pilot sets are in `/Users/devvirgo/Workspace/primetech/werewolf-racing/art/work/staging/newyear-pilot` (use it as `PILOT_DIR`, not `art/work/staging/newyear`). `LAYER_DIR` is not staged (blocked). The `anchors.json` and `parts.json` shapes are in `tools/art/check_layers.py`.
- When the route works: `gen` order and inputs are ready under `<main>/art/work/layers-newyear/s1/*/t1-in` and `art/work/anim-newyear/*/t1-in`; a new take needs a fresh `t2` folder name (the `t1` jobs failed). Then `layer_prompt.py --fit <take> --asset NAME --out ...` and `check_layers.py`.
- `.venv-art` in the art worktree is an untracked symlink; never `git add` it.
