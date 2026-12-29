## Stage return: WI-20261223-02/FE attempt 8

**Verdict:** NEEDS-DECISION
**Brief:** SB-WI-20261223-02-v3 · **Skill:** nextjs-principal-agent · **Date:** 2026-12-24T09:30Z

This is FE/art progress record 8, on branch `feat/WI-20261223-02-art-kits` in the worktree `/Users/devvirgo/Workspace/primetech/werewolf-racing/.claude/worktrees/agent-a390c6230afdb1132`.

- **ceb2e3f:** kit gate 3 is placed. All 195 roles are under `public/`; I149 and N178 are now their seated-`defeat` redraws.
- **9375ad2:** the "Try harder" update is staged for 14 roles.

I stopped for Virgo's view of the update board. No `--approve` was run. The 14 approved sets stay placed.

### Findings
| ID | Severity | Location | Finding | Fix | AC/TC |
|---|---|---|---|---|---|
| FE-art-8-01 | S4-low | the 14 light-kit roles | Three of the suggested routes give no clearly visible item. All 14 roles already wear their own headwear and hold a prop in the front hand, and the back hand holds the first item (on I154 it holds a dagger). A blossom pin behind the head shows 2 to 27 px. A lì xì or lantern hung at the waist shows 4 to 26 px, and on 9 of the roles tried it touched the prop as the front hand swings past. The one route that clears both checks is the lantern companion floating behind the shoulder (`pt-lantern@float`), a second item beside the Goat. It shows 43 to 50 px, or 30 px on the 0.75-size riders V004 and W084 | Virgo judges on the board. If he wants no second pet-type item, the other routes would add only items under the 30 px line | ruling 05:07Z, kit gate 3 "Try harder" |
| FE-art-8-02 | S4-low | kits.md | The 14 updated rows are not in `kits.md` yet: `kits.md` must keep matching the placed sets, or `--check-kits` fails. They are listed in `kit-gate-3-try-harder.md` and `art/work/kits/h/kits-update.md`, and replace the old rows once Virgo approves | Swap rows and folders at placement | AC-FE-36 |

### Artifacts
| Path or ref | Kind | Note |
|---|---|---|
| art/themes/newyear/gates.md | code | Rows `3` and `celebrate 3`: 95 ids, quoting "Approve all 95". The note under the table quotes "OK as drawn (Recommended)" and "Try harder" |
| public/art/themes/newyear/ | code | 195 sets; index.json and celebrate.json list 195; 8,412,709 B |
| tools/art/hat_rig.py | code | Item cell takes up to 2 entries, "A + B", with transforms `item` and `item2`. New `@waist` slot (hd-lixi or hd-lantern on hips, z 32) and `@float` slot (pt-lantern on root beside a pet). Self-tested, red first |
| tools/art/kit_batch.py | code | `row_line` writes `item2` |
| docs/delivery/WI-20261223-02/kit-gate-3-try-harder.md | doc | per-role gain, what was tried, checks, bytes, the 14 rows |
| /Users/devvirgo/Workspace/primetech/werewolf-racing/.claude/worktrees/agent-a390c6230afdb1132/art/work/staging/newyear-harder/ | screenshot | the 14 staged updates (git-ignored) |
| /var/folders/qm/70rq53357tdfqpqsnq5ldfhm0000gp/T/delivery-inbox/RUN-WI-20261223-02-20261223T1239/evidence/fe/kit-gate-3-try-harder-board.png | screenshot | **the update board**: 14 rows (original in the worktree's art/work/contact/harder/) |

### Checks run
| Check | Command | Exit code | Result |
|---|---|---|---|
| --check at ceb2e3f | `theme_gates.py --theme newyear --check public/art/themes/newyear art/themes/newyear/gates.md --handoff <main checkout handoff.md>` | 0 | PASS: 195 roles |
| AC-FE-36 FINAL at ceb2e3f and 9375ad2 | the AC command with `--expect kits\|mounts\|auras\|celebrate` over `public/art/themes/newyear` | 0 | PASS: all 195 |
| AC-FE-37 at 9375ad2 | the AC command | 0 | PASS; ledger 398 lines |
| test (red) 2 items and @waist | hat_rig self-test before the code | 1 | ValueError |
| test (red) @float | hat_rig self-test before the code | 1 | ValueError |
| AC-FE-32 at 9375ad2 | the AC command | 0 | PASS |
| update checks | over `S=art/work/staging/newyear-harder` with `--kits art/work/kits/h/kits-update.md`: `check_sprites.py`, `--check-kits`, `--check-unchanged`, `--check-mounts`, `--check-auras`, `--check-visible`, `--check-occlusion` | 0 | 14 sets; 0 px over a face or prop and 0 overlapping frames; lantern companion 43 to 50 px (V004 and W084: 30 px) |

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
| AC-FE-32 | met | AC command exits 0 at 9375ad2 |
| AC-FE-33 | n/a | superseded by AC-FE-52 |
| AC-FE-34 | met | 195 of 195 rows; `--check-kits` and `--check-unchanged` pass on the placed folder |
| AC-FE-35 | n/a | no outfit sets |
| AC-FE-36 | met | the FINAL=1 command exits 0 at ceb2e3f and 9375ad2; reruns when the 14 updates are placed |
| AC-FE-37 | met | AC command exits 0 at 9375ad2 |
| AC-FE-38 | met | unchanged since 94cf8e7 |
| AC-FE-39 | n/a here | background gate 1 approved in Virgo's words (S1 revision 2, motion); placement is T-FE-38's layer step, not part of this kit lane |
| AC-FE-52 | met | at 893cfab |
| AC-FE-53 | met | 15 leaders placed; `--check-mounts` passes; Virgo: "OK as drawn (Recommended)" |
| AC-FE-54 | met | 21 aura roles placed; `--check-auras` passes |
| AC-FE-55 | met | 195 sets with celebrate; celebrate.json lists 195 |
| AC-FE-61 | met | 0 px over the gate-2 and gate-3 batches at staging, and over the 14 updates |

### Assumptions
- **The lantern companion.** It counts as the "lantern pet" of the ruling's list. As a second item beside the Goat, it is the "one more clearly visible Tết item" Virgo asked for.
- **The 30 px line.** V004 and W084 reach it exactly. Their riders are drawn at 0.75 size, so everything they carry is small.

### Open questions
- **Try-harder board (NEEDS-DECISION, Virgo):** approve the lantern companion for the 14 roles, all of them or some? The approved versions stay placed until he answers.

### Handoff notes for next lane
- **Placement after approval:** for each approved id, copy `art/work/staging/newyear-harder/<id>` over `public/art/themes/newyear/<id>` and replace the id's row in `kits.md` with its row from `art/work/kits/h/kits-update.md`. Add a gate row quoting his words, then run AC-FE-36 with FINAL=1. **Byte total after the swap: 8,433,078 B** (9,698,040 B with the 1.15 margin; cap 10,000,000 B).
- **FE/code:** `public/art/themes/newyear/index.json` and `celebrate.json` list all 195 roles.
- **.venv-art:** in this worktree it is an untracked symlink; never `git add` it.

ENVELOPE FE-art-8.md NEEDS-DECISION S1/S2=0
