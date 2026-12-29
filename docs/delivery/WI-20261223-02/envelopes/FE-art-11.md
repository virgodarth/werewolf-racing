## Stage return: WI-20261223-02/FE attempt 11

**Verdict:** PASS
**Brief:** SB-WI-20261223-02-v3 · **Skill:** nextjs-principal-agent · **Date:** 2026-12-25T12:22Z

Branch `feat/WI-20261223-02-art-kits`, HEAD **c4da23e6**, worktree `/Users/devvirgo/Workspace/primetech/werewolf-racing/.claude/worktrees/agent-a390c6230afdb1132`. This record replaces FE-art-10.md. All 195 New Year sets are placed. Virgo approved the last art changes: 13 held-item redraws ("Approve all 13 (Recommended)", fbce3e8c), 3 headwear redraws ("Approve all three", 8ab5d711) and 31 ear redraws ("Approve all 31", 8c5afed4). c4da23e6 changes the tools and ears.md only, no art.

### Findings
| ID | Severity | Location | Finding | Fix | AC/TC |
|---|---|---|---|---|---|
| RV-cr-2-01 | S3-medium | W100 and the other ears under Tết hats | The hat hid ears the descriptions name | Fixed at 8c5afed4: 31 sets redrawn, ears over a flat hat band. I131 stays: its ear never shows | FR-216 |
| RV-cr-3-01 | S2-high | hat_rig.py self-test | A reused temp file name stopped it, exit 1 at 8c5afed4 | Fixed at c4da23e6: own file name; the whole self-test runs, exit 0 | AC-FE-32 |
| RV-cr-3-02 | S3-medium | theme_gates.py, ears.md | A wrong ears.md row passed | Fixed at c4da23e6: rows are checked against the Normal rig. The reviewer's three wrong rows fail, and so do three more. I131 is now `hidden 2`, and must show 0 px without the kit | FR-216 |
| RV-cr-3-03 | S4-low | theme_gates.py | 90% was judged over all 40 frames | Fixed at c4da23e6: 90% per clip, no frame under half. All placed sets pass | FR-216 |
| RV-cr-3-04 | S4-low | gates.md, ears note | Twelve small changes were not marked on the board or in the note: ten roles bounce higher in celebrate, and W079's and W115's held items moved | **Open.** Not in the coordinator's fix list; no redraw needed | FR-286 |
| RV-cr-2-02, 03 | S4-low | theme_gates.py, check_occlusion | It trusts the Eye line; an accepted limit is not tied to a clip or an item | **Open**, carried over | AC-FE-61 |

### Known limits
- **Ears check.** It cannot tell whether the reason in a note is true for a role without Tết headwear. It misses an ear low at the back of the head that a row leaves out with a reason, and pointed ears on a role outside the W group whose description does not mention them. Stated in ears.md.
- **Two exceptions accepted by the coordinator:** 1 px of the hat's line per frame between the ears, and V012's hanging ear is left out of the top-half rule.
- **Occlusion check.** Headwear over a role's own head piece, and anything else drawn without a bone of its own, needs a look by eye.
- A strip cropped from the plate is not caught by check_layers.py (RV-cr-1-09, accepted by the review).

### How different the runners are
Measured once at 8c5afed4's art, over the 8 run frames, as the share of pixels that differ. No standing check, by the coordinator's decision.
- No two of the 195 are the same. The closest pair, N178 and V017, differs in 40.3%.
- Closest among the 31 redraws: W085 with I144, 49.5% (49.8% before), then W079 with W085, 50.8% (51.0% before). On foot: W100 with W096, 86.7%.
- check_sprites' five warnings on the 31 are about the reference sheet we may not ship, not about our roles: 9 or 10 bits of 64 apart, where the public guard fails at 4 or less.

### Artifacts
| Path or ref | Kind | Note |
|---|---|---|
| public/art/themes/newyear/ | code | 195 sets, index.json, celebrate.json: **8,450,025 B** without bg/ and anim/; cap 10,000,000 B |
| art/themes/newyear/gates.md, kits.md, ears.md | code | gate rows with Virgo's words; 195 kit rows; 60 ear rows |
| docs/delivery/WI-20261223-02/kit-redraw-rv-cr-1.md | doc | every redraw and its row |
| /Users/devvirgo/Workspace/primetech/werewolf-racing/.claude/worktrees/agent-a390c6230afdb1132/art/work/kits/rv/placed-8c5afed4/ | log | full check, raw output |
| /Users/devvirgo/Workspace/primetech/werewolf-racing/.claude/worktrees/agent-a390c6230afdb1132/art/work/kits/rv/placed-c4da23e6/ | log | re-run after the tool fixes, raw output |
| evidence/fe/ears-all-board.png, ears-all-five-clips.png | screenshot | the boards Virgo approved |

### Checks run
| Check | Commit | Exit code | Result |
|---|---|---|---|
| hat_rig.py --self-test | 8c5afed4 | **1** | RV-cr-3-01, fixed after |
| AC-FE-52, --check-mounts on the old pilot folder | 8c5afed4 | **1** | expected: I149 and N178 there have the unseated defeat that kit gate 3 replaced |
| Everything else in the full check: occlusion, visible, ears, AC-FE-36, AC-FE-37, scene with --exports, the other self-tests, the other AC-FE-52 steps | 8c5afed4 | 0 | PASS |
| All 15 self-tests in tools/art, planted ears faults included | c4da23e6 | 0 | PASS |
| --check-ears on the placed 195, new rules | c4da23e6 | 0 | PASS |
| AC-FE-36, every step | c4da23e6 | 0 | PASS |
| Occlusion, visible, AC-FE-37, scene, AC-FE-52 | c4da23e6 | - | not re-run: their code, the art and kits.md did not change |

### Acceptance criteria status
| AC | Status | Evidence |
|---|---|---|
| AC-FE-32 | met | all self-tests exit 0 at c4da23e6 |
| AC-FE-34, 53, 54, 55 | met | their checks exit 0 at c4da23e6. Rider size: "OK as drawn (Recommended)" |
| AC-FE-36 | met | every step exits 0 at c4da23e6 |
| AC-FE-37 | met | exits 0 at 8c5afed4 |
| AC-FE-38, 39 | met | self-test at c4da23e6; scene check with exports at 8c5afed4 |
| AC-FE-52 | met at 893cfab, superseded | coordinator's ruling; the placed I149 and N178 pass |
| AC-FE-61 | met | occlusion and visible exit 0 on the 195 at 8c5afed4 |

### Open questions
- **Coordinator:** should RV-cr-3-04's twelve changes go into the gates.md note, with one line to Virgo?

### Handoff notes for next lane
- Not merged into any other branch. The integration branch still has the failing self-test until c4da23e6 is merged.

ENVELOPE FE-art-11.md PASS S1/S2=0
