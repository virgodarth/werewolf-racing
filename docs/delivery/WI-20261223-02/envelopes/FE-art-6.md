## Stage return: WI-20261223-02/FE attempt 6

**Verdict:** NEEDS-DECISION
**Brief:** SB-WI-20261223-02-v3 · **Skill:** nextjs-principal-agent · **Date:** 2026-12-24T06:30Z

This is FE/art progress record 6, on branch `feat/WI-20261223-02-art-kits` (from `feat/WI-20261223-02-art` at 94cf8e7), in worktree `/Users/devvirgo/Workspace/primetech/werewolf-racing/.claude/worktrees/agent-a390c6230afdb1132`. It holds three commits:

- **73f4f8a:** the kit pilot gate is recorded. I149, N178, V001 and W080 are placed.
- **426cde8:** the visible-item rule, and a fix to `--check-occlusion`.
- **3c86b7b:** kit gate 2 is staged.

Work stopped at **kit gate 2**. No `--approve` was run. Nothing from gate 2 is under `public/`.

### Findings
| ID | Severity | Location | Finding | Fix | AC/TC |
|---|---|---|---|---|---|
| FE-art-6-01 | S3-medium | tools/art/theme_gates.py `check_occlusion` | rig_animate.py stores identical frames once. The check read a missing frame file as an empty frame, so a part that held still, or repeated a frame, was counted only once. The pilot pass undercounted: on the pilot sets the corrected check finds 1 px of W076's lì xì on the muzzle in `victory` (FE-art-5 reported 0), and the self-test's overlap fixture now finds 8 frames instead of 5 | Frames now resolve through `clips.json` (`_frame_map`), so all 40 logical frames are checked. W076's lì xì moved to (33 38) and passes. The other 4 placed pilot sets pass the corrected check | AC-FE-61 |
| FE-art-6-02 | S3-medium | gates.md, placement | One reading of the instructions: "make `--check` pass" needs a folder for each gated id. Rows were written and sets placed only for I149, N178, V001 and W080, the four approved as drawn. V020, W095, W076 and I156 get their rows at kit gate 2, after they are shown again (ruling 05:07Z). A `celebrate pilot` row lists the four, so `celebrate.json` = ["I149","N178","V001","W080"] | Coordinator confirms that placing these four now is wanted. If not, revert 73f4f8a's `public/` part | AC-FE-36 |
| FE-art-6-03 | S4-low | I156 | The visible-item rule as measured does not require an item for I156: its small lân pet shows 49 px, at or above the 30 px line, and it already had 2 parts. The item, a blossom pin behind the head (20 px), was added because the ruling names I156 | None. Virgo sees it on board 1 | ruling 05:07Z |
| FE-art-6-04 | S4-low | 7 rows | The proposer's first rows were fixed by hand for 7 roles. V066's collar brought its own beak colour into `run.png`, which the colour rule fails. Every choice on V075 touched the buckler. V015, W091, W097 and W104 were left with no part, now pet plus item (`make()` now does this). W076's lì xì moved | Listed in kit-gate-2-report.md | AC-FE-34 |
| FE-art-6-05 | S4-low | AC-FE-36's command | Two things made the AC command fail before any set was placed. `public/art/themes/newyear/bg/` counted as a role folder in both `theme_gates.py` and `check_sprites.py`. And `--celebrate-list --verify DIR`, in the AC's own order, was an argparse error | `bg/` and `anim/` are no longer role folders and are outside the character cap. The argument order is accepted. Both are self-tested | AC-FE-36 |

### Artifacts
| Path or ref | Kind | Note |
|---|---|---|
| art/themes/newyear/gates.md | code | 4 `pilot` rows, one per placed role; 1 `celebrate pilot` row; cap row `folder 10000000` quoting "10 MB (Recommended)" |
| public/art/themes/newyear/{I149,N178,V001,W080}/, index.json, celebrate.json | code | the four pilot sets approved as drawn, copied byte for byte from PILOT_DIR |
| tools/art/hat_rig.py | code | 13th column, Item (hd-lixi or hd-lantern in fore_b at z 6; pt-goat or pt-lantern on root; hw-blossompin under the head at z 39), `data-kit-item` |
| tools/art/theme_gates.py | code | `--check-visible` (MIN_VISIBLE 30 px at 64 px, the median of the idle frames; fewer than 2 parts needs the Item); `_frame_map` for occlusion; `kit_item` in `--check-kits`; role folders only |
| tools/art/code_pack.py, theme_contact.py, check_sprites.py | code | `kit_item` in provenance and on the board; `bg/` and `anim/` skipped |
| tools/art/kit_batch.py | code | `--propose` (leave-out rule, occlusion, visible item and scale loop) and `--build` (rig, anim from the normal rig, celebrate rise, render, pack). Rebuilds the 6 non-mounted pilot sets byte for byte |
| art/themes/newyear/kits.md | code | 102 rows: 8 pilot rows, of which 4 now carry an Item, and 94 gate-2 rows |
| docs/delivery/WI-20261223-02/kit-gate-2-report.md | doc | roles, hand fixes, counts, checks, byte projection |
| /Users/devvirgo/Workspace/primetech/werewolf-racing/.claude/worktrees/agent-a390c6230afdb1132/art/work/staging/newyear-gate2/ | screenshot | the 98 staged sets (git-ignored) |
| /var/folders/qm/70rq53357tdfqpqsnq5ldfhm0000gp/T/delivery-inbox/RUN-WI-20261223-02-20261223T1239/evidence/fe/kit-gate-2-board-1.png … -7.png | screenshot | the kit gate 2 boards, 14 roles each; board 1 holds V020, W095, W076, I156 |

### Checks run
| Check | Command | Exit code | Result |
|---|---|---|---|
| test (red) bg/ folder | theme_gates and check_sprites self-tests with a `bg/` beside the role folders, before the fix | 1 | fail |
| test (red) Item column | hat_rig self-test with 13-column rows, before the code | 1 | KeyError |
| test (red) kit_item | code_pack and theme_contact self-tests, before the code | 1 | fail |
| test (red) frame map and visible | theme_gates self-test, before the code | 1 | NameError `_frame_map` |
| AC-FE-32 at 3c86b7b | `$P/code_anims.py --self-test && … && check_sprites.py --self-test` | 0 | PASS |
| kit_batch self-test at 3c86b7b | `$P/kit_batch.py --self-test` | 0 | PASS |
| AC-FE-36 at 3c86b7b | AC-FE-36's command over `public/art/themes/newyear`, with `--handoff` pointing at the main checkout's handoff.md | 0 | PASS: 4 sets, cap 10,000,000 B, folder 188,092 B |
| AC-FE-37 at 3c86b7b | AC-FE-37's command | 0 | PASS; the ledger is 398 lines |
| AC-FE-34 (gate 2) | `S=art/work/staging/newyear-gate2 && --check-kits $S && --check-unchanged $S` | 0 | 98 sets |
| AC-FE-55 (gate 2) | `check_sprites.py $S` | 0 | 98 folders; celebrate 1,244 to 1,984 B; 7 clause (k) warnings, none failing |
| AC-FE-61 (gate 2) | `--check-occlusion` over `$S` in 7 shards | 0 | 0 face or prop px, 0 overlapping frames, 98 sets |
| visible item (gate 2) | `--check-visible` over `$S` in 7 shards | 0 | best item per role 30 to 53 px |
| AC-FE-53, AC-FE-54 (gate 2) | `--check-mounts $S`, `--check-auras $S` | 0 | no mount or aura in this batch |
| visible and occlusion, placed | `--check-visible`, `--check-occlusion` over `public/art/themes/newyear` | 0 | PASS |
| kit pilot sets, corrected check | `--check-occlusion` over PILOT_DIR | 1 | W076: 1 px (FE-art-6-01) |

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
| AC-FE-11 | n/a | FE/code |
| AC-FE-12 | n/a | FE/code |
| AC-FE-13 | n/a | FE/code |
| AC-FE-14 | n/a | FE/code |
| AC-FE-15 | n/a | FE/code |
| AC-FE-16 | n/a | FE/code |
| AC-FE-17 | n/a | FE/code |
| AC-FE-18 | n/a | FE/code |
| AC-FE-19 | n/a | FE/code |
| AC-FE-20 | n/a | FE/code |
| AC-FE-21 | n/a | FE/code |
| AC-FE-30 | n/a | no sheets in revision 3 |
| AC-FE-31 | n/a | no New Year sheets |
| AC-FE-32 | met | the AC command exits 0 at 3c86b7b |
| AC-FE-33 | n/a | superseded by AC-FE-52 |
| AC-FE-34 | not met | 102 of 195 rows; the gate-2 batch passes; kit gate 3 follows |
| AC-FE-35 | n/a | no outfit sets |
| AC-FE-36 | not met | the command exits 0 at 3c86b7b for the 4 placed sets; the remaining sets wait on gates 2 and 3 |
| AC-FE-37 | met | the AC command exits 0 at 3c86b7b |
| AC-FE-38 | met | unchanged since 94cf8e7 |
| AC-FE-39 | not met | the S1 artboards are not drawn yet (T-FE-48) |
| AC-FE-52 | met | at 893cfab; the W076 pilot set now fails the corrected occlusion check, and its redraw replaces it (FE-art-6-01) |
| AC-FE-53 | not met | 2 leaders placed; 13 at T-FE-37 |
| AC-FE-54 | not met | 2 aura roles placed; 19 at T-FE-37 |
| AC-FE-55 | not met | 102 of 195 sets have celebrate |
| AC-FE-61 | not met | 0 px over the 98 gate-2 sets and the 4 placed sets; gate 3 follows |

### Assumptions
- **Clearly visible** means at least 30 px of the item's own pixels show in the 64 px render, median of the 8 idle frames. That is 120 px in the 128 px strip cell. The line was set from the pilot measurements: lì xì 13 to 17 px and collars 14 to 25 px are small; headwear 34 to 45, pets 42 to 53, the aura 97 to 100 and the mounts 628 to 986 are not. A mount or the aura counts as a part.
- **Gate 2 membership.** The 94 roles are the first 94 in roster order of the 155 roles that are not pilot, leader or aura roles. That leaves exactly 93 for gate 3, as A-825 sets out.
- **Animation.** The anim comes from the normal rig, with mount and aura tracks from the kit rig. This reproduces the pilot's sets byte for byte.
- **Byte projection.** Placed sets (188,092 B) + gate 2 (4,140,219 B) + an estimate for gate 3 from the pilot's mounted and aura means (4,102,010 B) = 8,430,321 B, or 9,694,869 B with the 1.15 margin, against the 10,000,000 B cap.

### Open questions
- **Kit gate 2 (NEEDS-DECISION, Virgo):** for the 98 sets on boards 1 to 7, approve or reject each set and its celebrate row. That covers 94 new roles plus V020, W095, W076 and I156 redrawn with the item. Also: do the pet-only roles V015, W091, W097 and W104 look enough? And are the 45 rig scales below 1.00 (lowest 0.94) acceptable?
- FE-art-6-02: should I149, N178, V001 and W080 stay placed now, or wait for the next T-FE-38 run?

### Handoff notes for next lane
- **FE/code:** `public/art/themes/newyear/index.json` = ["I149","N178","V001","W080"], with `celebrate.json` the same. The gate-2 stage for previews is `/Users/devvirgo/Workspace/primetech/werewolf-racing/.claude/worktrees/agent-a390c6230afdb1132/art/work/staging/newyear-gate2`.
- **Kit gate 3:** `kit_batch.py --propose IDS --work DIR`, then `--build IDS --work DIR --stage DIR`. Mounted rows are refused by `--build`: build them with `code_anims.py --celebrate --seated` as the pilot did.
- `.venv-art` in this worktree is an untracked symlink. Never `git add` it.

ENVELOPE FE-art-6.md NEEDS-DECISION S1/S2=0
