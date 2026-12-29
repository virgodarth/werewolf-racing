## Stage return: WI-20261225-01/FE attempt 3

**Verdict:** NEEDS-DECISION
**Brief:** SB-WI-20261225-01-v1 · **Skill:** nextjs-principal · **Date:** 2026-12-26T08:14:09Z

### Findings
| ID | Severity | Location | Finding | Fix | AC/TC |
|---|---|---|---|---|---|
| FE-F3 | S2-high | public/art/themes/newyear, board 1; docs/delivery/WI-20261225-01/evidence/frame-look-1.md | The last reader called 7 of the 39 outfits on board 1 a fault, and they are unchanged: V004, V017, V031, I131, I133, N178, N180. Mostly riders whose fan, tie, headwear or own prop cannot be made out. Attempts 1 and 2 wrote "open point" for V017, V031, I131 and I133. The faults of V004, N178, N180 come from a look made today | Virgo decides: keep them as approved, or have them redrawn. No drawing was changed | AC-FE-03 |
| FE-F2 | S4-low | T-FE-12 command, `theme_gates.py --check` | As written it exits 1 on this branch: the quotes of boards 1, 2, 3 and 5 are not in this branch's handoff.md, only in the main checkout's uncommitted one. With `--handoff` naming the main checkout's file it exits 0 | Commit handoff.md with the quotes before the check runs without `--handoff` | AC-FE-05 |

### Artifacts
| Path or ref | Kind | Note |
|---|---|---|
| feat/WI-20261225-01 @ 6ef42c44 | branch | not pushed; main is d1a7972c and is merged in |
| docs/delivery/WI-20261225-01/evidence/frame-look-1.md | doc | board 1, 39 rows: 16 clean, 16 open points, 7 faults |
| docs/delivery/WI-20261225-01/evidence/frame-look-2.md | doc | board 2, 45 rows: 25 clean, 20 open points, 0 faults |
| docs/delivery/WI-20261225-01/evidence/frame-look-3.md | doc | board 3, 50 rows: 19 clean, 31 open points, 0 faults |
| docs/delivery/WI-20261225-01/evidence/frame-look-4.md | doc | board 4, 31 rows: 14 clean, 17 open points, 0 faults |
| docs/delivery/WI-20261225-01/evidence/frame-look-5.md | doc | board 5, 30 rows: 14 clean, 16 open points, 0 faults |
| art/themes/tet/approved.txt | file | the 195 approved ids |
| art/themes/tet/assignments.json | file | unchanged by the final run |
| docs/discovery/werewolf-chase/wi-20261225-01/matrix-195.md | doc | with purpose, legend and the 74 slots judged by eye; copied to the main checkout; no state changed |
| public/art/themes/newyear | folder | 5,536,936 B in 1,585 files, no PNG; cap 10,000,000 B. The 195 outfit folders take 5,438,003 B, of which 1,751,646 B is WebP |
| /Users/devvirgo/Workspace/primetech/werewolf-racing/docs/discovery/werewolf-chase/wi-20261225-01/boards/tet-outfits.html | file | review page, all 195, with the new collar labels |

### Checks run
| Check | Command | Exit code | Result |
|---|---|---|---|
| T-FE-01 | tet_batch, tet_gates, tet_page --self-test; board files hold 195 ids | 0 | run again at 75d29fb6 |
| T-FE-02 | theme_gates.py --self-test | 0 | FE-F1 closed in f273f040: both cases read the kit from git at d1a7972c; also 0 in a fresh clone |
| FE-F1 rule broken (red) | theme_gates.py --self-test, in a scratch copy with the "mount hides the prop" rule switched off | 1 | both cases fail, as they should |
| FE-F1 same fault elsewhere | kit_batch.py --self-test | 0 | it was red too: I149 and N178 were compared with the placed folder; fixed the same way. No other self-test copies a placed New Year folder |
| FE-F1 kit_batch rule broken (red) | kit_batch.py --self-test, in a scratch copy without the rider's eye | 1 | both cases fail, as they should |
| T-FE-03 | tet_matrix.py --self-test | 0 | run again at 6ef42c44; new case for the marks of the judged slots |
| T-FE-04 | tet_gates.py --self-test | 0 | run again at 6ef42c44 |
| T-FE-05 | tet_gates.py --self-test | 0 | the last 5 companions were not drawn (Eastern dragon, Qilin, Dawn rooster, Fortune cat, Muntjac); no code for this task |
| T-FE-06 | tet_page.py --self-test | 0 | run again at 75d29fb6 |
| T-FE-07 | board_check 1 39 | 0 | abb2c877 |
| T-FE-08 | board_check 2 45 | 0 | dc956489 |
| T-FE-09 | board_check 3 50 | 0 | d1e714b8 |
| T-FE-10 | board_check 4 31 | 0 | 51dcda81 |
| T-FE-11 | board_check 5 30 | 0 | 708619e9; placed in 4c2a1742 |
| T-FE-12 as written | theme_gates.py --theme newyear --check public/art/themes/newyear art/themes/newyear/gates.md --since d1a7972c | 1 | FE-F2: run without --sets and before the final build; 4 quotes not in this branch's handoff.md, nothing else failed |
| T-FE-12 strict | tet_matrix.py --assign --strict --out art/themes/tet/assignments.json | 0 | 78 companions, Fire Goat 17, next 7, 65 hand items |
| T-FE-12 matrix | tet_matrix.py --matrix all --out docs/discovery/werewolf-chase/wi-20261225-01/matrix-195.md | 0 | 195 rows |
| T-FE-12 list | theme_gates.py --theme newyear --outfit-list art/themes/tet/approved.txt | 0 | 195 ids |
| T-FE-12 build | tet_batch.py --build of the 195 ids | 0 | 41 minutes |
| T-FE-12 check | tet_gates.py --check of the 195 ids | 0 | 195 of 195 pass |
| T-FE-12 page | tet_page.py --out art/work/tet-page | 0 | tet_page.check.mjs on this page: every line ok |
| T-FE-12 theme check | the same --check with --sets art/work/tet-sets and --handoff /Users/devvirgo/Workspace/primetech/werewolf-racing/docs/discovery/werewolf-chase/handoff.md | 0 | 195 outfits approved; each equals the fresh build byte for byte |
| T-FE-12 mounts | theme_gates.py --theme newyear --check-mounts public/art/themes/newyear | 0 | 15 mounted sets |
| T-FE-12 diff | git diff --quiet d1a7972c -- src public/art/sprites public/art/themes/christmas and New Year's bg, anim, index.json, celebrate.json | 0 | nothing changed |
| T-FE-12 typecheck | pnpm typecheck | 0 | 6ef42c44 |
| T-FE-12 unit tests | pnpm test | 0 | 782 tests, run again at 6ef42c44 |
| T-FE-12 build of the app | pnpm build | 0 | 75d29fb6 |
| T-FE-12 size test | pnpm exec playwright test e2e/journey-budget.spec.ts | 0 | 4 passed; JavaScript +9,503 of 10,240 B, CSS +779 of 4,096 B, the same source as main |
| No art or game change | git diff --quiet 75d29fb6 -- src public | 0 | the final build, theme check, app build and size test of attempt 2 still apply |
| T-FE-13 | speed race TC-17 | n/a | not started, as instructed; the label line is in 0243682b |

### Acceptance criteria status
| AC | Status | Evidence |
|---|---|---|
| AC-FE-01 | met | --strict exits 0 with all 195 entries; T-FE-04's self-test builds every item in three styles |
| AC-FE-02 | met | final build and --check of 195 exit 0; --sets finds no differing byte |
| AC-FE-03 | not met | 39, 45, 50, 31 and 30 rows, but 7 faults on board 1 were not fixed (FE-F3). Boards 2 to 5 have none. For all 195 a fresh reader has seen the final frames: checked by comparing the readers' pictures or a rebuild with the approved files, and by a new look at V004, V017, V018, V054, N178 and N180 |
| AC-FE-04 | met | tet_page.py --self-test exits 0; the page of all 195 passes tet_page.check.mjs |
| AC-FE-05 | met | the check with --since, --sets and --handoff exits 0; see FE-F2 for the handoff file |
| AC-FE-06 | met | the diff against d1a7972c exits 0 |
| AC-FE-07 | not met | not measured yet: the speed race waits for a quiet Mac |
| AC-FE-08 | met | typecheck, unit tests, build and journey-budget exit 0 |

### Assumptions
- T-FE-12 was run step by step, not as one line, because the art build takes 41 minutes. The board 5 pictures and every other drawing are unchanged.
- The pilot folder was deleted after checking that nothing in the repository reads it and that all 96 files were committed (63687c1b, 3d87179b).
- The label change is text on the review page only: "Rose collar" on I159, I162, N183, N188, V049, V065, V067 and W099. The approved board pictures keep the old words.

### Open questions
- When may the speed race run (T-FE-13)?
- Does Virgo keep the 7 board 1 outfits with a fault (FE-F3), or are they redrawn? He approved the board as shown.
- OB-3, I133: a fresh reader saw the final set on 26 December at 09:18 local time. Her drawing last changed at 00:45 (commit abb2c877, the red fan taken off her back), before Virgo approved board 1; it did not change after. That reader called it a fault: her own black fan can be made out only in victory. When the board was shown, no reader had seen the final version, which the board 1 report said.

### Handoff notes for next lane
- QA: T-QA-01, `e2e/outfits-smoke.spec.ts`, is not written.
- OB-1, OB-2, OB-4 to OB-8 are done as written. V045 and V062 are now open points, so board 5 is 14 clean and 16 open, not 16 and 14.
- OB-5: 52 is the count of the Brief; the other 8 were judged in the pilot before it. The Brief is unchanged.
- Merge: `matrix-195.md` is tracked on this branch and untracked in the main checkout, so git may refuse the merge there until the main copy is committed or moved. The two are identical.
- Nobody has judged the animation at playing speed: the readers saw still frames only.
