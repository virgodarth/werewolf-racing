## Stage return: WI-20261223-02/FE attempt 7

**Verdict:** NEEDS-DECISION
**Brief:** SB-WI-20261223-02-v3 · **Skill:** nextjs-principal-agent · **Date:** 2026-12-24T08:00Z

This is FE/art progress record 7, on branch `feat/WI-20261223-02-art-kits` in worktree `/Users/devvirgo/Workspace/primetech/werewolf-racing/.claude/worktrees/agent-a390c6230afdb1132`.

- **b7048ea:** kit gate 2 is placed: 98 sets, the gate 2 and celebrate 2 rows quoting "Approve all 98", and `index.json` and `celebrate.json` at 102 roles.
- **71fb0d6:** kit gate 3 is staged: 93 new roles plus redraws of I149 and N178.

Work has stopped at **kit gate 3**. No `--approve` was run. Nothing from gate 3 is under `public/`.

### Findings
| ID | Severity | Location | Finding | Fix | AC/TC |
|---|---|---|---|---|---|
| FE-art-7-01 | S3-medium | code_anims.py `seat()`, the placed I149 and N178 | FR-218 asks for a seated rider in all five clips, but `--seated` folded the legs in idle, run and victory only. In `defeat` the legs kept IK and stood on the ground. With the kiệu this put the rider's feet below the mount base: N180, V004 and V017 failed `--check-mounts`. The pilot's I149 and N178 have the same `defeat` | `seat()` now folds `defeat` as well, with no leg IK and no hip drop, and `--check-mounts` checks `defeat`. Both are self-tested, failing first. The approved, placed I149 and N178 now fail `--check-mounts`, so **AC-FE-36's command exits 1 on `public/art/themes/newyear` at 71fb0d6**. Their redraws are staged on board 1. Only `defeat` and the anim differ; the rigs are byte-identical. They replace the placed sets at the gate 3 placement | AC-FE-36, AC-FE-53 |
| FE-art-7-02 | S4-low | 12 roles | As at gate 2, 12 roles keep only the pet plus one item: W120, I134, I137, I138, I143, I147, I152, I153, I154, I163, N172, N195 | Virgo judges at gate 3; he accepted the same look at gate 2 | AC-FE-34 |
| FE-art-7-03 | S4-low | V004, W084 | Two leaders keep no kit part of their own. Each has its mount plus a back-hand lantern; the mount counts as their part | Virgo judges on board 1 | ruling 05:07Z |

### Artifacts
| Path or ref | Kind | Note |
|---|---|---|
| art/themes/newyear/gates.md | code | gate `2` and `celebrate 2` rows: 98 ids, "Approve all 98"; Virgo's pet-only and scale answers quoted in the notes |
| public/art/themes/newyear/ (98 new folders), index.json, celebrate.json | code | 102 roles placed, 4,329,879 B |
| art/themes/newyear/kits.md | code | 195 of 195 rows |
| tools/art/kit_batch.py | code | proposes leaders (lân for delta §2's first 11 leaders, kiệu for the last 4; seat y 41 and 44; no pet) and aura roles; builds mounted rows with `--seated` and a celebrate of arms only |
| tools/art/code_anims.py, theme_gates.py | code | seated `defeat`; `--check-mounts` covers it |
| docs/delivery/WI-20261223-02/kit-gate-3-report.md | doc | groups, counts, checks, bytes, open questions |
| /Users/devvirgo/Workspace/primetech/werewolf-racing/.claude/worktrees/agent-a390c6230afdb1132/art/work/staging/newyear-gate3/ | screenshot | 95 staged sets (git-ignored) |
| /var/folders/qm/70rq53357tdfqpqsnq5ldfhm0000gp/T/delivery-inbox/RUN-WI-20261223-02-20261223T1239/evidence/fe/kit-gate-3-board-1.png … -7.png | screenshot | the kit gate 3 boards (originals in the worktree's art/work/contact/gate3/). Board 1: 14 of the 15 leaders, including I149 and N178. Board 2: V017 and 13 aura roles. Board 3: 6 aura roles and 8 kit roles. Boards 4 to 7: kit roles |

### Checks run
| Check | Command | Exit code | Result |
|---|---|---|---|
| --check at b7048ea | `theme_gates.py --theme newyear --check public/art/themes/newyear art/themes/newyear/gates.md --handoff <main checkout handoff.md>` | 0 | PASS: 102 roles |
| AC-FE-36 at b7048ea | the AC command over `public/art/themes/newyear` | 0 | PASS |
| test (red) seated defeat | code_anims and theme_gates self-tests with the defeat cases, before the code | 1 | fail |
| AC-FE-32 at 71fb0d6 | the AC command | 0 | PASS |
| kit_batch self-test at 71fb0d6 | `$P/kit_batch.py --self-test` | 0 | PASS: rebuilt leaders pass `--check-mounts`, and their rigs equal the placed rigs |
| AC-FE-36 at 71fb0d6 | the AC command | 1 | I149 and N178 `defeat` (FE-art-7-01) |
| AC-FE-37 at 71fb0d6 | the AC command | 0 | PASS; the ledger is 398 lines |
| AC-FE-34 (gate 3) | `S=art/work/staging/newyear-gate3 && --check-kits $S && --check-unchanged $S` | 0 | 95 sets; 195 of 195 rows |
| AC-FE-53 (gate 3) | `--check-mounts $S` | 0 | 15 mounted sets, seated in all five clips, base on y = 120 |
| AC-FE-54 (gate 3) | `--check-auras $S` | 0 | PASS |
| AC-FE-55 (gate 3) | `check_sprites.py $S` | 0 | 95 folders; celebrate 782 to 2,198 B; 19 clause (k) warnings |
| AC-FE-61 (gate 3) | `--check-occlusion $S`, run in 7 shards | 0 | 0 px over a face or prop; 0 overlapping frames; 95 sets |
| visible item (gate 3) | `--check-visible $S`, run in 7 shards | 0 | each role's best item 32 to 1,007 px |
| full count | `--expect kits\|mounts\|auras\|celebrate public/art/themes/newyear $S` | 0 | PASS for all four kinds |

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
| AC-FE-32 | met | the AC command exits 0 at 71fb0d6 |
| AC-FE-33 | n/a | superseded by AC-FE-52 |
| AC-FE-34 | met | 195 of 195 rows; every batch passes `--check-kits` and `--check-unchanged` (gate 3 at 71fb0d6) |
| AC-FE-35 | n/a | no outfit sets |
| AC-FE-36 | not met | exited 0 at b7048ea; exits 1 at 71fb0d6 on I149 and N178 until the gate 3 placement (FE-art-7-01); FINAL=1 follows that placement |
| AC-FE-37 | met | the AC command exits 0 at 71fb0d6 |
| AC-FE-38 | met | unchanged since 94cf8e7 |
| AC-FE-39 | not met | background gate 1: "Redraw richer" (T-FE-48) |
| AC-FE-52 | met | at 893cfab |
| AC-FE-53 | not met | the 15 staged leaders pass at 71fb0d6; Virgo judges readability on board 1; placement follows |
| AC-FE-54 | not met | the 21 aura roles pass (2 placed, 19 staged); placement follows |
| AC-FE-55 | not met | all 195 sets have celebrate (102 placed, 93 staged); placement follows |
| AC-FE-61 | not met | 0 px over the 95 gate-3 sets; placement follows |

### Assumptions
- **Leader seats:** lân seat y is 41 and kiệu seat y is 44, as in the pilot's I149 and N178. The rider is at 0.75, and the rider's `celebrate` is arms only (A-811).
- **Gate 3 as A-825 sets it:** the 61 remaining kit roles, the 13 leaders and the 19 aura roles (93 roles). I149 and N178 are re-shown for FE-art-7-01.
- **Byte projection:** after gate 3 is placed, the folder will hold 195 sets plus the JSON files: **8,411,221 B**, or 9,672,904 B with the 1.15 margin, against the 10,000,000 B cap. All of it is measured; nothing is estimated now.

### Open questions
- **Kit gate 3 (NEEDS-DECISION, Virgo):** approve or reject each of the 95 sets on boards 1 to 7, with their celebrate rows. He also needs to answer:
  - the redrawn `defeat` for I149 and N178;
  - whether the pet-only look is enough for the 12 roles listed in FE-art-7-02;
  - V004 and W084, which have the mount plus a lantern and no kit part;
  - whether the riders' faces read at 1× on board 1.
- FE-art-7-01: until gate 3 is placed, AC-FE-36 fails on the placed I149 and N178. The coordinator may prefer to place their redraws early, once Virgo accepts the new `defeat`.

### Handoff notes for next lane
- **FE/code:** `public/art/themes/newyear/index.json` and `celebrate.json` list 102 roles. The gate 3 stage for previews is `/Users/devvirgo/Workspace/primetech/werewolf-racing/.claude/worktrees/agent-a390c6230afdb1132/art/work/staging/newyear-gate3`.
- **Placement after gate 3:** copy the 95 staged folders, replacing I149 and N178. Add the gate 3 and celebrate 3 rows, regenerate `celebrate.json`, and run AC-FE-36 with `FINAL=1`.
- `.venv-art` in this worktree is an untracked symlink. Never `git add` it.

ENVELOPE FE-art-7.md NEEDS-DECISION S1/S2=0
