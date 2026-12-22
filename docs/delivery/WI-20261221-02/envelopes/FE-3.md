## Stage return: WI-20261221-02/FE attempt 3

**Verdict:** NEEDS-DECISION
**Brief:** SB-WI-20261221-02-v1 · **Skill:** nextjs-principal-agent · **Date:** 2026-12-22T02:27:38Z

### Findings
| ID | Severity | Location | Finding | Fix | AC/TC |
|---|---|---|---|---|---|
| FE-1-01 | S3-medium | docs/delivery/WI-20261221-02/qa/specs/sheet_cases.py | Still open: QA's draft script fails 4 of 22. Attempt 1 traced this to a missing picks file in its fixture; not re-traced now | QA lane adds the picks file to the fixture | AC-FE-02 / TC-07 |
| FE-3-01 | S3-medium | batch 1 picks | 16 of 21 sheets have at least one callout arrow on the wrong part. The added prompt sentence did not cure it | Virgo judges; listed arrow by arrow in the report | AC-FE-05 |
| FE-3-02 | S3-medium | N171 p1-t1 | Back view has grey fur on both forearms; only one should. p1-t3 is right on this but has a weaker face | Virgo judges; pass 2 is available | AC-FE-05 |
| FE-3-03 | S4-low | I133 p1-t3 | She holds the fan open; the concept says folded. All 3 takes drew it open | Virgo judges; pass 2 is available | AC-FE-05 |
| FE-3-04 | S4-low | W081 p1-t2 | No clear tail on either figure, though the panel draws one | Virgo judges; pass 2 is available | AC-FE-05 |

### Artifacts
| Path or ref | Kind | Note |
|---|---|---|
| tools/art/sheet_prompt.py | code | one sentence added to the fixed template (callout lines); no other tool change; uncommitted |
| art/work/concept-sheets/boards/1.png | board | git-ignored, 2728 x 22032 |
| art/work/concept-sheets/boards/1-part1.png to 1-part4.png | board | the same board cut into 6, 5, 5 and 5 roles; what Virgo judges |
| art/work/concept-sheets/boards/1-picks.json | data | git-ignored; --approve reads it |
| docs/delivery/WI-20261221-02/batches/batch-1-report.md | doc | one row per role, differences, arrows |
| /var/folders/qm/70rq53357tdfqpqsnq5ldfhm0000gp/T/delivery-inbox/RUN-WI-20261221-02-20261222T0057/evidence/fe/gate-board-batch1-part1-success.png to part4 | screenshot | copies of the real board parts |
| main at 2af880c + working tree | ref | uncommitted, per the override |

### Checks run
| Check | Command | Exit code | Result |
|---|---|---|---|
| T-FE-01 | .venv-art/bin/python tools/art/sheet_prompt.py --self-test | 0 | uncommitted; run after the template edit |
| T-FE-02 | .venv-art/bin/python tools/art/check_sheets.py --self-test | 0 | uncommitted |
| T-FE-03 | .venv-art/bin/python tools/art/sheet_board.py --self-test | 0 | uncommitted |
| T-FE-04 | .venv-art/bin/python tools/art/check_sheets.py --ledger pilot && test $(grep -c -e '^. V001 ' -e '^. W076 ' -e '^. I131 ' -e '^. N172 ' docs/delivery/WI-20261221-02/pilot/pilot-report.md) -eq 4 | 0 | uncommitted |
| pilot, after its gate | .venv-art/bin/python tools/art/check_sheets.py art/concept-sheets --batch pilot | 0 | 4 sheets checked |
| T-FE-05, k = 1 | .venv-art/bin/python tools/art/check_sheets.py --ledger 1 && .venv-art/bin/python tools/art/check_sheets.py --guard 2af880c | 0 | uncommitted; 28 calls, all done, all $0; 30 changed paths, all allowed |
| T-FE-06 | .venv-art/bin/python tools/art/check_sheets.py --totals && .venv-art/bin/python tools/art/check_sheets.py --guard 2af880c | not run | waits on all gates |
| preflight | .venv-art/bin/python tools/art/check_sheets.py --preflight | 0 | codex-cli 0.165.0; 12.1 GiB free; work folder 208540098 bytes |
| fit, 21 picks | .venv-art/bin/python tools/art/check_sheets.py --fit <take dir> | 0 | 307044 to 424354 bytes, all at quality 90 |
| batch 1 after its gate | .venv-art/bin/python tools/art/check_sheets.py art/concept-sheets --batch 1 | not run | waits on gate 1 |
| QA draft | .venv-art/bin/python docs/delivery/WI-20261221-02/qa/specs/sheet_cases.py | non-zero | 18 of 22 pass; see FE-1-01 |
| audit | audit_project.py on the repository | 0 | no findings; it audits Next.js projects, so it says little here |
| typecheck | pnpm typecheck | 0 | clean |

### Acceptance criteria status
| AC | Status | Evidence |
|---|---|---|
| AC-FE-01 | met | self-test exit 0 after the template edit |
| AC-FE-02 | met | self-test exit 0 |
| AC-FE-03 | met | self-test exit 0; the real batch 1 board drawn, part 1 looked at |
| AC-FE-04 | met | pre-gate check exit 0; --batch pilot exit 0 |
| AC-FE-05 | not met | batch 1 is at its gate: preflight, ledger and guard exit 0, board and report ready. The post-gate check and batches 2 to 8 wait on Virgo |
| AC-FE-06 | not met | waits on all gates |

### Assumptions
- W080 p1-t1 was dropped because its front view has bare paws and its back view boots: not the same outfit. W081 p1-t1 was dropped for extra text the prompt forbids. Neither fault is named word for word in the override's list.
- A wrong callout arrow alone was not worth another take, since the override does not list it as a fault.
- N171: take 1 was picked over take 3 because face and build come first in the five-point test. Virgo is told of the trade.
- "Details & palette" arrows were not judged, because that panel shows colours, not a garment.
- Minutes run from the creation of the first input folder to the last ledger row (A-535).
- No red test run for the template sentence: it changes prompt wording only, and the existing self-test covers the template's fixed parts.
- Of the Brief, only the take procedure and nearby sections were read outside the slice. The skill's web references were not read: no web code is touched. CodeGraph was not used.

### Open questions
- Gate 1, for Virgo: approve or reject each of the 21 roles from 1-part1.png to 1-part4.png, with the change he wants for each rejection. All 21 have a second pass left.
- Free disk went from 14 to 12.1 GiB during this session. This lane's work folder grew by about 0.19 GB; the rest was not traced. The tools stop at 10 GiB, so batch 2 may need space freed first.

### Handoff notes for next lane
- Only the orchestrator writes gates.json, from Virgo's words quoted in handoff.md. Then, per approved role: check_sheets.py --approve <id> --take art/work/concept-sheets/<id>/<pick> --gate 1, and then check_sheets.py art/concept-sheets --batch 1 and --guard 2af880c.
- Picks are p1-t1, except I133 p1-t3, V005 p1-t2, W080 p1-t2 and W081 p1-t2.
- If Virgo prefers N171 take 3, change the pick in 1-picks.json before approving: --approve refuses any other take and deletes the rest.
- Observer: arrow ends and differences were checked at 1.7x zoom, doubtful spots at 3x.
