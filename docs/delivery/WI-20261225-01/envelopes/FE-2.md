## Stage return: WI-20261225-01/FE attempt 2

**Verdict:** NEEDS-DECISION
**Brief:** SB-WI-20261225-01-v1 · **Skill:** nextjs-principal · **Date:** 2026-12-26T07:55:00Z

### Findings
| ID | Severity | Location | Finding | Fix | AC/TC |
|---|---|---|---|---|---|
| FE-F1 | S3-medium | tools/art/theme_gates.py:1359 and :1363 | `theme_gates.py --self-test` exits 1. Two of its cases copy the placed New Year folders of I144 and V017 as examples of a kit; both hold outfits since board 1 (c2c46ae5). The product check on the real folders passes. The self-test was not run again after board 1, so earlier board reports missed this | Give the two cases a kit set that does not change, not the placed folder. Not changed here: the instruction was to report a failing command | AC-FE-05 |
| FE-F2 | S4-low | T-FE-12 command, `theme_gates.py --check` | As written it exits 1 on this branch: the quotes of boards 1, 2, 3 and 5 are not in this branch's handoff.md, only in the main checkout's uncommitted one. With `--handoff` naming the main checkout's file it exits 0 | Commit handoff.md with the quotes before the check runs without `--handoff` | AC-FE-05 |

### Artifacts
| Path or ref | Kind | Note |
|---|---|---|
| feat/WI-20261225-01 @ 75d29fb6 | branch | not pushed; main is d1a7972c and is merged in |
| docs/delivery/WI-20261225-01/evidence/frame-look-1.md | doc | board 1, 39 rows |
| docs/delivery/WI-20261225-01/evidence/frame-look-2.md | doc | board 2, 45 rows |
| docs/delivery/WI-20261225-01/evidence/frame-look-3.md | doc | board 3, 50 rows |
| docs/delivery/WI-20261225-01/evidence/frame-look-4.md | doc | board 4, 31 rows |
| docs/delivery/WI-20261225-01/evidence/frame-look-5.md | doc | board 5, 30 rows |
| art/themes/tet/approved.txt | file | the 195 approved ids |
| art/themes/tet/assignments.json | file | unchanged by the final run |
| docs/discovery/werewolf-chase/wi-20261225-01/matrix-195.md | doc | on the branch; the same bytes as the main checkout's untracked copy |
| public/art/themes/newyear | folder | 5,536,936 B in 1,585 files, no PNG; cap 10,000,000 B. The 195 outfit folders take 5,438,003 B, of which 1,751,646 B is WebP |
| /Users/devvirgo/Workspace/primetech/werewolf-racing/docs/discovery/werewolf-chase/wi-20261225-01/boards/tet-outfits.html | file | review page, all 195, with the new collar labels |

### Checks run
| Check | Command | Exit code | Result |
|---|---|---|---|
| T-FE-01 | tet_batch, tet_gates, tet_page --self-test; board files hold 195 ids | 0 | run again at 75d29fb6 |
| T-FE-02 | theme_gates.py --self-test | 1 | FE-F1: 2 cases fail, both on outdated examples |
| T-FE-03 | tet_matrix.py --self-test | 0 | run again at 75d29fb6 |
| T-FE-04 | tet_gates.py --self-test | 0 | run again at 75d29fb6 |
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
| T-FE-12 typecheck | pnpm typecheck | 0 | 75d29fb6 |
| T-FE-12 unit tests | pnpm test | 0 | 782 tests in 71 files |
| T-FE-12 build of the app | pnpm build | 0 | 75d29fb6 |
| T-FE-12 size test | pnpm exec playwright test e2e/journey-budget.spec.ts | 0 | 4 passed; JavaScript +9,503 of 10,240 B, CSS +779 of 4,096 B, the same source as main |
| T-FE-13 | speed race TC-17 | n/a | not started, as instructed; the label line is in 0243682b |

### Acceptance criteria status
| AC | Status | Evidence |
|---|---|---|
| AC-FE-01 | met | --strict exits 0 with all 195 entries; T-FE-04's self-test builds every item in three styles |
| AC-FE-02 | met | final build and --check of 195 exit 0; --sets finds no differing byte |
| AC-FE-03 | met | 39, 45, 50, 31 and 30 rows; no fault left, small open points listed in each note. One character, I133, had her fan removed after the readers' last look; her row was updated after approval |
| AC-FE-04 | met | tet_page.py --self-test exits 0; the page of all 195 passes tet_page.check.mjs |
| AC-FE-05 | met | the check with --since, --sets and --handoff exits 0; see FE-F1 for the red self-test and FE-F2 for the handoff file |
| AC-FE-06 | met | the diff against d1a7972c exits 0 |
| AC-FE-07 | not met | not measured yet: the speed race waits for a quiet Mac |
| AC-FE-08 | met | typecheck, unit tests, build and journey-budget exit 0 |

### Assumptions
- T-FE-12 was run step by step, not as one line, because the art build takes 41 minutes. The board 5 pictures and every other drawing are unchanged.
- The pilot folder was deleted after checking that nothing in the repository reads it and that all 96 files were committed (63687c1b, 3d87179b).
- The label change is text on the review page only: "Rose collar" on I159, I162, N183, N188, V049, V065, V067 and W099. The approved board pictures keep the old words.

### Open questions
- When may the speed race run (T-FE-13)?
- May FE repair the two outdated self-test cases (FE-F1)?

### Handoff notes for next lane
- QA: T-QA-01, `e2e/outfits-smoke.spec.ts`, is not written.
- Merge: `matrix-195.md` is tracked on this branch and untracked in the main checkout, so git may refuse the merge there until the main copy is committed or moved. The two are identical.
- Nobody has judged the animation at playing speed: the readers saw still frames only.
