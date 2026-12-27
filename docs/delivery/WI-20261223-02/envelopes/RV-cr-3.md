## Stage return: WI-20261223-02/RV attempt 3

**Verdict:** FAIL
**Brief:** SB-WI-20261223-02-v3 · **Skill:** engineering:code-review · **Date:** 2026-12-25T12:13:01Z

Reviewed at 8293095e: tools/art from fbce3e8c to 8c5afed4, the 34 sets placed since, and the test changes since 3008717e. One S2: a required self-test crashes on this head. The placed art is right.

Carried over from attempt 2: RV-cr-1-01 to 08 and 10 to 20 fixed, 09 partly fixed and accepted. RV-cr-2-01 (W100) is fixed, both ears show in full. RV-cr-2-04 is fixed. RV-cr-2-02, 03 and 05 are still open, all S4.

### Findings
| ID | Severity | Location | Finding | Fix | AC/TC |
|---|---|---|---|---|---|
| RV-cr-3-01 | S2-high | tools/art/hat_rig.py:592 | [spec] hat_rig.py --self-test exits 1 with "w1.svg exists". The new ears case writes w1.svg, a name line 549 already used in the same folder. AC-FE-32's command therefore fails, and every later case, the mount ones included, never runs. The lane's own output at 8c5afed4 shows the same exit 1. The game is not affected: with the file renamed in a scratch copy, the whole self-test passes | Use another file name, such as ears1.svg, and run AC-FE-32's command again | AC-FE-32 |
| RV-cr-3-02 | S3-medium | tools/art/theme_gates.py:614; tools/art/hat_rig.py:142 | [quality] --check-ears trusts ears.md, and hat_rig.py draws from the same file, so a wrong row is wrong in both. Planted on W100 with its ears under the hat: a row naming the nose and cheek patches passes, a row naming only one ear passes, and a `none` row passes without being rendered. Today's rows are right: I compared all 60 with the rigs | Fail a listed shape that is not at the top of the head; for a `none` row under Tết headwear, name the shape and require it to show 0 px without the kit, as I131 does | FR-216 |
| RV-cr-3-03 | S4-low | tools/art/theme_gates.py:104 | [quality] The 90% rule is over all 40 frames. Both W100 ears gone in 3 celebrate frames still passes; 4 frames or a whole clip fails. The top-half rule reads idle and run only | Apply the 90% rule per clip | FR-216 |
| RV-cr-3-04 | S4-low | art/themes/newyear/gates.md (ears note) | [spec] The board says "Yellow text marks anything else that changed", and the note repeats its list, but twelve more changes are not marked. Ten roles bounce higher in celebrate: W080 (hips 3.5 to 7.5 rig units), I135 (4.5 to 6.5), and by 1 unit W092, W098, W111, W113, W121, W123, W127 and W129. W079's lì xì is 1.75 units higher and W115's lantern 1 unit lower. The five-clip board he was shown contains the new pictures | Add these to the note and tell Virgo in one line; no redraw needed | FR-286 |
| RV-cr-3-05 | S4-low | e2e/theme-newyear.spec.ts (course) | [quality] At 60 s the case accepts lion frames in either pass, so it still passes if the second pass, at 48 s, never comes | Require frames in both windows at 60 s | AC-FE-44 |
| RV-cr-2-02 | S4-low | tools/art/theme_gates.py check_occlusion | [quality] Carried over: the check trusts the row's Eye line | Compare it with the rig's eye shapes | AC-FE-61 |
| RV-cr-2-03 | S4-low | tools/art/theme_gates.py ACCEPTED | [quality] Carried over: a limit is not tied to a clip or an item | Key it by clip and part | AC-FE-61 |
| RV-cr-2-05 | S4-low | e2e/theme-newyear.spec.ts (flash report text) | [quality] Carried over: a stray ", ;" in the report sentence | Remove it | AC-FE-46 |

### Artifacts
| Path or ref | Kind | Note |
|---|---|---|
| 8293095e | commit | head reviewed, art and tools in a scratch copy |
| 8c5afed4 | commit | the art lane's head; its raw output was read, not repeated |

### Checks run
| Check | Command | Exit code | Result |
|---|---|---|---|
| hat_rig self-test at this head | hat_rig.py --self-test | 1 | RV-cr-3-01; exit 0 in a scratch copy with the file renamed |
| Rows and gates over the 195 sets | theme_gates.py --check, --check-kits, --check-unchanged, --check-mounts | 0 | PASS |
| Ears and occlusion on 13 sets | --check-ears, --check-occlusion on W077, W079, W087, W089, W098, W100, W115, W129, I135, N177, N192, I142, V012 | 0 | PASS; every listed ear shows 100% of its pixels |
| What changed in the 34 sets | compared rigs and clips with fbce3e8c | 0 | exactly the 31, N177, N192 and I142 changed. Bodies, rig scales, mounts and auras are the same, and so are idle, run, victory and defeat. Differences are the headwear, celebrate, the items in RV-cr-3-04, I135's bigger scarf (marked) and N192's Goat (marked) |
| Virgo's words | read handoff.md and the boards | 0 | "Approve all 31" and "Approve all three" match the gate rows; W100 keeps a hat, has no lantern and keeps its size, as he asked |
| Unit tests for the changed rules | vitest run on themes, seam, market and layer-draw tests, 2 workers | 0 | 95 passed |
| break-it: a hat over one ear, both ears, or only the tips passes | planted on W100 | 0 | held: all fail, down to 1 px of one tip |
| break-it: a role with ears and no row passes | removed the rows of W100, I135, V012 and N174 | 0 | held: all fail |
| break-it: a position the head does not have passes | W100 row with 9 | 0 | held: fails. A wrong position that exists does pass, RV-cr-3-02 |
| break-it: an ear hidden in one clip passes | hid W100's ears in all of defeat, in 4 frames and in 3 | 0 | held for a whole clip and for 4 frames; 3 frames pass, RV-cr-3-03 |
| break-it: ears.md misses a role | read all 195 descriptions, listed the head shapes of every role with Tết headwear, looked at all 195 heads | 0 | held: no animal or pointed ear is missing. Human ears I found drawn (I136, I141, V002, V016) also show in full, and I131's ear shows 0 px even without the kit |
| break-it: a careless cut step record passes | read unbackedCuts against market.ts and arena.ts, and the four new failing cases | 0 | held: the 11 steps map to the right switches, and a step needs one row naming its switch and its own quoted heading or report |
| break-it: a theme name outside themes.ts slips past the guard | read the guard and searched src/ for Tết, noel and lunar | 0 | held: none found; each allowed line is removed once, so a second use fails |

### Acceptance criteria status
| AC | Status | Evidence |
|---|---|---|
| AC-FE-32 | not met | RV-cr-3-01 |
| AC-FE-15 | cannot-verify | needs the merge check in budget-base.md on the final head |
| AC-FE-19 | cannot-verify | needs the headed run on the final head |
| AC-FE-61 | cannot-verify | 13 sets pass here; the lane's full occlusion run at 8c5afed4 had not finished when I read it |

### Assumptions
- "Every character's ears" means animal or pointed ears, as ears.md and the coordinator read it. The human ears I found are not hidden either.

### Open questions
- None

### Handoff notes for next lane
- Fix RV-cr-3-01 first: one file name. After that this review has no S1 or S2 open.
- No browser, build or e2e run was made. e2e/qa-wi03-app and qa-wi03-harness came with WI-20261223-03; I read them only for conflicts with this item.
