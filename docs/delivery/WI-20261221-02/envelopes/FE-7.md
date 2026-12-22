## Stage return: WI-20261221-02/FE attempt 7

**Verdict:** NEEDS-DECISION
**Brief:** SB-WI-20261221-02-v1 · **Skill:** nextjs-principal-agent · **Date:** 2026-12-22T06:58:00Z

**Batch 2 is drawn and ready for the independent check, then Virgo's gate.** All 26 roles have a sheet on the board. Nobody has approved any of them. This attempt made 16 image calls; all returned a picture.

### Findings
| ID | Severity | Location | Finding | Fix | AC/TC |
|---|---|---|---|---|---|
| FE-7-01 | S3-medium | W084 p1-t1 | Fur is lavender (about #B2B5D7), the sprite's is silver (#CFD4DC). Attempt 6 had seen it; not redrawn, as told. In the report's "look hardest" list | Virgo decides; 2 takes are left in pass 1 | AC-FE-05 |
| FE-7-02 | S3-medium | V011 p1-t1 | Lilac hair that neither sprite nor concept shows; the lilac nightcap is red | Virgo decides; 2 takes are left in pass 1 | AC-FE-05 |
| FE-7-03 | S3-medium | V009 p1-t2-r1 | Skin more orange and slightly lighter than the sprite | Virgo decides; 1 take is left in pass 1 | AC-FE-05 |
| FE-7-04 | S4-low | 15 of the 26 sheets | At least one callout arrow ends on the wrong part; each is listed in the report | None planned; batch 1 was approved with the same fault | AC-FE-05 |
| FE-1-01 | S3-medium | docs/delivery/WI-20261221-02/qa/specs/sheet_cases.py | Open from earlier attempts; not re-run now | QA lane adds the picks file to the fixture | AC-FE-02 / TC-07 |

Closed: FE-6-01 (quota is back), FE-6-02 to FE-6-05 (redrawn).

### Artifacts
| Path or ref | Kind | Note |
|---|---|---|
| docs/delivery/WI-20261221-02/batches/batch-2-report.md | doc | for Virgo; needs the observer's check against the images |
| art/work/concept-sheets/boards/2-part1.png to 2-part5.png | screenshot | the board in parts of 6, 5, 5, 5 and 5 roles; git-ignored |
| art/work/concept-sheets/boards/2.png | screenshot | the whole board; git-ignored |
| art/work/concept-sheets/boards/2-picks.json | data | picks and drop reasons; --approve reads it |
| art/work/concept-sheets/<id>/p*-t*/ | data | all takes of the 26 roles kept |
| main at 2af880c + working tree | ref | uncommitted, per the override; no tool changed |

### Checks run
| Check | Command | Exit code | Result |
|---|---|---|---|
| T-FE-01 | .venv-art/bin/python tools/art/sheet_prompt.py --self-test | 0 | uncommitted |
| T-FE-02 | .venv-art/bin/python tools/art/check_sheets.py --self-test | 0 | uncommitted |
| T-FE-03 | .venv-art/bin/python tools/art/sheet_board.py --self-test | 0 | uncommitted |
| T-FE-04 | .venv-art/bin/python tools/art/check_sheets.py --ledger pilot && test $(grep -c -e '^. V001 ' -e '^. W076 ' -e '^. I131 ' -e '^. N172 ' docs/delivery/WI-20261221-02/pilot/pilot-report.md) -eq 4 | 0 | uncommitted; the two halves were run separately, exit 0 and 4 rows |
| T-FE-05, k = 2 | .venv-art/bin/python tools/art/check_sheets.py --ledger 2 && .venv-art/bin/python tools/art/check_sheets.py --guard 2af880c | 0 | uncommitted; the two halves were run separately, both 0. 49 calls for batch 2 over both attempts, 48 done, 1 failed, all $0 |
| T-FE-06 | .venv-art/bin/python tools/art/check_sheets.py --totals && .venv-art/bin/python tools/art/check_sheets.py --guard 2af880c | not run | waits on all gates |
| preflight | .venv-art/bin/python tools/art/check_sheets.py --preflight | 0 | 11.2 GiB free; work folder 454886611 bytes |
| approved sheets | .venv-art/bin/python tools/art/check_sheets.py art/concept-sheets --batch pilot, then --batch 1 | 0, 0 | batch 1: 20 sheets checked, N171 rejected |
| size | check_sheets.py --fit on each of the 16 new takes | 0 | all under 500,000 bytes at quality 90 |
| audit | audit_project.py on the repository, from the loaded skill's folder | 0 | no findings; the tool warns its version floors are 41 days old |
| typecheck | pnpm typecheck | 0 | clean |

### Acceptance criteria status
| AC | Status | Evidence |
|---|---|---|
| AC-FE-01 | met | self-test exit 0 |
| AC-FE-02 | met | self-test exit 0 |
| AC-FE-03 | met | self-test exit 0; batch 2 board drawn |
| AC-FE-04 | met | check exit 0; --batch pilot exit 0 |
| AC-FE-05 | not met | batches 1 and 2 are drawn; --preflight and --ledger 2 exit 0. Gate 2 and batches 3 to 8 remain |
| AC-FE-06 | not met | waits on all gates |

### Assumptions
- A held prop that changes hands between the two views was treated as worth a redraw (I140, V012). A hat tip, scarf end or cape side that changes was not; those are listed in the report (W087, N180, I141, W084, N182).
- V008 was one of the 14 ready roles. It was redrawn once because its feather and bow change sides on the back view, which attempt 6 had not listed, and its skin was light. The skin did not improve. The report offers both takes: the new one has a crimson coat, the old one keeps navy.
- Every correction is this lane's own wording, read off the sprite. Only "fur on one arm only, in both views" is Virgo's.
- Colours are read from a few flat spots, so a small shift is uncertain.
- Skill documents beyond SKILL.md were not opened: no Next.js code was touched.

### Open questions
- Gate 2, for Virgo: "approve all", or the roles to reject and the change for each. If he names V008's older take, the picks file must be changed to p1-t2 before --approve.
- N171 has used all 6 calls. A second rejection lists it as missing.

### Handoff notes for next lane
- Observer: check the report's identity, difference and arrow tables against the picked images, starting with N171, W084, V011, V008 and V009.
- Drawing time was 20 minutes without the 87-minute quota pause.
- Batch 3 should start with at least 11 GiB free: this attempt used about 0.5 GiB, and work stops below 10.
