## Stage return: WI-20261221-02/FE attempt 5

**Verdict:** NEEDS-DECISION
**Brief:** SB-WI-20261221-02-v1 · **Skill:** nextjs-principal-agent · **Date:** 2026-12-22T02:41:08Z

### Findings
| ID | Severity | Location | Finding | Fix | AC/TC |
|---|---|---|---|---|---|
| OB-FE-3-1-01 | S2-high | V006, V002 | Closed by redraw: skin was too light. V006 p1-t2 samples about #E89D74 (sprite #C98F66), V002 p1-t2 about #DE9260 (sprite #C08A5E). Both still slightly lighter and more orange | Observer re-checks; report section "Four sheets redrawn" | AC-FE-05 |
| OB-FE-3-1-02 | S3-medium | W079 | Closed by redraw: p1-t2 has a large tail in both views | Observer re-checks | AC-FE-05 |
| FE-1-01 | S3-medium | docs/delivery/WI-20261221-02/qa/specs/sheet_cases.py | Still open: QA's draft script fails 4 of 22. Attempt 1 traced this to a missing picks file in its fixture; not re-traced now | QA lane adds the picks file to the fixture | AC-FE-02 / TC-07 |
| FE-3-01 | S3-medium | batch 1 picks | 13 of 21 sheets have at least one callout arrow on the wrong part; W081 p1-t3 has none from the figures | Virgo judges; listed arrow by arrow in the report | AC-FE-05 |
| FE-3-02 | S3-medium | N171 p1-t1 | Back view has grey fur on both forearms; only one should | Virgo judges; pass 2 is available | AC-FE-05 |
| FE-3-03 | S4-low | I133 p1-t3 | She holds the fan open; the concept says folded | Virgo judges; pass 2 is available | AC-FE-05 |
| FE-3-04 | S4-low | W081 | Closed by p1-t3: the tail shows in both views | none | AC-FE-05 |
| FE-4-01 | S3-medium | V004, N174 | Closed by redraw: V004 p1-t2 samples about #E3AF89 (sprite #D9B08E), N174 p1-t2 about #DE9B6D (sprite #D8A982, so slightly deeper and more orange). Both keep their callout lines | Observer re-checks | AC-FE-05 |
| FE-4-02 | S3-medium | W081 | p1-t3 has a tail but no callout lines to the figures; p1-t2 has the lines but no clear tail. No first-pass take is left | Virgo chooses; both are named in "look hardest" | AC-FE-05 |
| FE-5-01 | S3-medium | batch-1-report.md, minutes | Counted from first prompt to last call, the average is 8.3 minutes a role, over the limit of 8, because of the review waits. Without them it is 3.2 | Orchestrator rules which count applies (A-535); the report gives both | AC-FE-05 |
| FE-4-03 | S3-medium | W078 p1-t1, W080 p1-t2 | The tail shows only on the back view; W080 shows one ear | Virgo judges; listed in the report | AC-FE-05 |
| FE-4-04 | S4-low | I136, I132, N173 | Small colour shifts: I136 and I132 skin, N173 nose | Virgo judges; listed in the report | AC-FE-05 |

### Artifacts
| Path or ref | Kind | Note |
|---|---|---|
| tools/art/sheet_prompt.py | code | two sentences added to the fixed template: callout lines (attempt 3), skin, tail, horns and ears (attempt 4); no other tool change; uncommitted |
| art/work/concept-sheets/boards/1.png | board | git-ignored, 2728 x 22032 |
| art/work/concept-sheets/boards/1-part1.png to 1-part4.png | board | the same board cut into 6, 5, 5 and 5 roles; what Virgo judges |
| art/work/concept-sheets/boards/1-picks.json | data | git-ignored; --approve reads it |
| docs/delivery/WI-20261221-02/batches/batch-1-report.md | doc | one row per role, redraws, identity misses, differences, arrows |
| /var/folders/qm/70rq53357tdfqpqsnq5ldfhm0000gp/T/delivery-inbox/RUN-WI-20261221-02-20261222T0057/evidence/fe/gate-board-batch1-part1-success.png to part4 | screenshot | copies of the real board parts |
| main at 2af880c + working tree | ref | uncommitted, per the override |

### Checks run
| Check | Command | Exit code | Result |
|---|---|---|---|
| T-FE-01 | .venv-art/bin/python tools/art/sheet_prompt.py --self-test | 0 | uncommitted; run after the new sentence |
| T-FE-02 | .venv-art/bin/python tools/art/check_sheets.py --self-test | 0 | uncommitted |
| T-FE-03 | .venv-art/bin/python tools/art/sheet_board.py --self-test | 0 | uncommitted |
| T-FE-04 | .venv-art/bin/python tools/art/check_sheets.py --ledger pilot && test $(grep -c -e '^. V001 ' -e '^. W076 ' -e '^. I131 ' -e '^. N172 ' docs/delivery/WI-20261221-02/pilot/pilot-report.md) -eq 4 | 0 | uncommitted |
| pilot, after its gate | .venv-art/bin/python tools/art/check_sheets.py art/concept-sheets --batch pilot | 0 | 4 sheets checked |
| T-FE-05, k = 1 | .venv-art/bin/python tools/art/check_sheets.py --ledger 1 && .venv-art/bin/python tools/art/check_sheets.py --guard 2af880c | 0 | uncommitted; 34 calls, all done, all $0; 33 changed paths, all allowed |
| T-FE-06 | .venv-art/bin/python tools/art/check_sheets.py --totals && .venv-art/bin/python tools/art/check_sheets.py --guard 2af880c | not run | waits on all gates |
| preflight | .venv-art/bin/python tools/art/check_sheets.py --preflight | 0 | codex-cli 0.165.0; 14.1 GiB free; work folder 224951647 bytes |
| fit, 21 picks | .venv-art/bin/python tools/art/check_sheets.py --fit <take dir> | 0 | 300662 to 440910 bytes, all at quality 90 |
| batch 1 after its gate | .venv-art/bin/python tools/art/check_sheets.py art/concept-sheets --batch 1 | not run | waits on gate 1 |
| QA draft | .venv-art/bin/python docs/delivery/WI-20261221-02/qa/specs/sheet_cases.py | non-zero | 18 of 22 pass; see FE-1-01 |
| audit | audit_project.py on the repository | 0 | no findings; it audits Next.js projects, so it says little here |
| typecheck | pnpm typecheck | 0 | clean |

### Acceptance criteria status
| AC | Status | Evidence |
|---|---|---|
| AC-FE-01 | met | self-test exit 0 after the template edit |
| AC-FE-02 | met | self-test exit 0 |
| AC-FE-03 | met | self-test exit 0; the real batch 1 board drawn again, part 2 looked at |
| AC-FE-04 | met | pre-gate check exit 0; --batch pilot exit 0 |
| AC-FE-05 | not met | batch 1 is at its gate: preflight, ledger and guard exit 0, board and report ready. The post-gate check and batches 2 to 8 wait on Virgo |
| AC-FE-06 | not met | waits on all gates |

### Assumptions
- V006, V002, W079, V004 and N174 stopped after one more take, as told. W081 take 3 was its last first-pass take.
- The six `--change` corrections are this lane's own words, taken from the sprite. The report says they are not Virgo's. Those for V004 and N174 also ask for the callout lines to stay.
- W081 p1-t3 stays the pick on the board, because an identity trait outranks callout lines. Virgo is given the choice.
- Colours were sampled at a few flat spots per sheet and compared with the sprite's idle frame. A lightness gap of about 10 or more was called lighter. Smaller shifts, tails, horns and ears were judged by eye.
- V004's headwear arrow stops at the hood's edge. It is listed as a near miss, not a wrong arrow.
- "Details & palette" arrows were not judged, because that panel shows colours, not a garment.
- No red test run for the template sentences: they change prompt wording only.

### Open questions
- Gate 1, for Virgo: approve or reject each of the 21 roles from 1-part1.png to 1-part4.png, with the change he wants for each rejection. All 21 have a second pass left.
- W081, for Virgo: p1-t3 (tail, no callout lines) or p1-t2 (callout lines, no clear tail).

### Handoff notes for next lane
- Only the orchestrator writes gates.json, from Virgo's words quoted in handoff.md. Then, per approved role: check_sheets.py --approve <id> --take art/work/concept-sheets/<id>/<pick> --gate 1, and then check_sheets.py art/concept-sheets --batch 1 and --guard 2af880c.
- Picks are p1-t1, except I133 p1-t3, W081 p1-t3, and p1-t2 for V002, V004, V005, V006, W079, W080 and N174.
- If Virgo prefers W081 take 2 or N171 take 3, change the pick in 1-picks.json before approving: --approve refuses any other take and deletes the rest.
- Observer: the six redrawn picks are V002, V004, V006, W079 and N174 p1-t2 and W081 p1-t3. Their arrows were re-checked at zoom. The other 15 picks did not change since attempt 3 and were not re-checked.
