## Stage return: WI-20261223-02/RV attempt 4

**Verdict:** BLOCKED(env)
**Brief:** SB-WI-20261223-02-v4 · **Skill:** engineering:code-review · **Date:** 2026-12-25T13:51:26Z

The tools, tests and data are approved at 0989c005: no S1 or S2 is open. The verdict is BLOCKED(env) only because AC-FE-19, 21 and 51 still need runs on the final build, and a PASS is refused while they are open.

**Attempt 3's findings:** RV-cr-3-01 to 3-05 are all fixed. RV-cr-1-01 to 08 and 10 to 20 stay fixed; 09 stays partly fixed and accepted.

### Findings
| ID | Severity | Location | Finding | Fix | AC/TC |
|---|---|---|---|---|---|
| RV-cr-4-01 | S4-low | docs/delivery/WI-20261223-02/solution-brief.md, AC-FE-51 command | [quality] After a failed cost run the command accepts any "HELD to a display rate" in animation-cost.md. A run that stops early, such as when a part is not drawn, writes no report, so a HELD line from an earlier run would let the command exit 0. Today's report has no such line | Delete the Cost section before the run, or read the commit and date in the report before accepting HELD | AC-FE-51 |
| RV-cr-4-02 | S4-low | docs/delivery/WI-20261223-02/solution-brief.md, "Changes in v4" | [quality] The section still opens with "Awaiting Virgo's acceptance", while the header and the version table say accepted | Replace the sentence with his words and the date | - |
| RV-cr-2-02 | S4-low | tools/art/theme_gates.py check_occlusion | [quality] Carried over: the check trusts the row's Eye line. Today's values are right | Compare it with the rig's eye shapes | AC-FE-61 |
| RV-cr-2-03 | S4-low | tools/art/theme_gates.py ACCEPTED | [quality] Carried over: a limit is not tied to a clip or an item | Key it by clip and part | AC-FE-61 |
| RV-cr-2-05 | S4-low | e2e/theme-newyear.spec.ts (flash report text) | [quality] Carried over: a stray ", ;" in the report sentence, also in perf/flash-v2.md | Remove it | AC-FE-46 |

### Artifacts
| Path or ref | Kind | Note |
|---|---|---|
| 0989c005 | commit | merge candidate, merge base 250d4496; art and tools checked in a scratch copy |
| art/work/kits/rv/placed-8c5afed4/ (art worktree) | log | the lane's full occlusion run, read, not repeated |

### Checks run
| Check | Command | Exit code | Result |
|---|---|---|---|
| Self-tests | hat_rig, code_anims, code_pack, theme_contact, check_layers and theme_gates --self-test | 0 | PASS; hat_rig's crash is gone |
| Ears on all 195 placed sets | theme_gates.py --theme newyear --check-ears | 0 | PASS |
| Gate rows, rows and rigs | --check with the branch's own handoff.md, --check-kits, --check-unchanged, --celebrate-list --verify | 0 | PASS |
| Occlusion evidence | read the raw output at 8c5afed4 | 0 | 195 different roles, three parts, all exit 0. The 11 accepted overlaps are within their limits and nothing else is reported. No sprite, kit part or kits.md row changed since, and check_occlusion itself did not change |
| Unit tests | vitest run --maxWorkers=2 at 0989c005 | 0 | 779 passed |
| What changed since 8293095e | git diff on src, public and the build files | 0 | nothing, so browser results from 8293095e on hold for this head |
| Frozen files and Normal and Christmas art | git diff 250d4496 0989c005 on src/engine, package.json, pnpm-lock.yaml, normal sprites, Christmas art, concept sheets | 0 | nothing changed |
| Records | git diff 8293095e 0989c005 on records/ | 0 | only the commit name changed; every hash is the same |
| break-it: a wrong ears row still passes | W100 with its ears under the hat: the nose and cheek patches, one ear, `none`, each also with an invented reason, and `hidden 3, 4` | 0 | held: all fail |
| break-it: one ear dropped from a real row passes with a reason | dropped each listed ear in turn from every role with Tết headwear, with the reason "only one is drawn" | 0 | held: all 60 cases are caught, and today's rows give no error |
| break-it: ears hidden for a few frames pass | W100's ears hidden in 3 celebrate frames, then in 1 | 0 | held: both fail, by clip and by frame |
| break-it: a missing second lion dance passes the course case | read the new assertions against lionAt | 0 | held: each pass must be seen from its start to its end or the race's end, and no frame may fall outside. The lane saw it fail with the second pass removed |
| break-it: the cost report names seeds that did not run | read the report text against SEEDS and reps | 0 | held: both are printed from the values used |

### Acceptance criteria status
| AC | Status | Evidence |
|---|---|---|
| AC-FE-15 | met | enough, see the note below |
| AC-FE-32 | met | self-tests exit 0 here; check_sprites on the lane's word |
| AC-FE-52 | met | v4 asks for the record only, and pilot-report.md is there |
| AC-FE-56 | met | as v4 words it: measured, recorded and accepted, "Accept for 30 Dec". The 90% target is missed, and the record says so |
| AC-FE-61 | met | full run at 8c5afed4, nothing it reads changed since |
| AC-FE-62 | met | self-tests and --check-ears on the 195 exit 0 here |
| AC-FE-19 | cannot-verify | the headed run on the final build is still owed |
| AC-FE-21 | cannot-verify | the whole suite in one piece and the 10 January run are still owed |
| AC-FE-51 | cannot-verify | decode, memory and the short cost run on the final build are still owed; the cost figures in the file are marked inconclusive |

**Why AC-FE-15's evidence is enough.** The specs that compare Normal and Christmas pictures passed with every hash equal and no tolerance. The two cases that failed are podium-decor cases, which compare no Normal hash; they timed out while the Mac slept and passed when run again. No file in src/ or public/ changed since. The run is the lane's claim in FE-12.md: I found no raw log of it, so the whole suite on the final head should confirm it.

### Assumptions
- None

### Open questions
- None

### Handoff notes for next lane
- When the headed runs and the whole suite have passed on the final head, this review needs only its AC rows updated, unless code, art or tools change.
- The twelve unmarked ear-board changes are described correctly in gates.md, and as told to Virgo, not approved by him.
- No browser or build was run.
