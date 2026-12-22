## Stage return: WI-20261221-02/FE attempt 8

**Verdict:** NEEDS-DECISION
**Brief:** SB-WI-20261221-02-v1 · **Skill:** nextjs-principal-agent · **Date:** 2026-12-22T07:09:00Z

**W084 and V011 are redrawn, and all seven observer findings are fixed in the report.** Virgo must choose what happens to N171, whose heading is misspelled. Nobody has approved anything of batch 2. This attempt made 4 image calls; all returned a picture.

### Findings
| ID | Severity | Location | Finding | Fix | AC/TC |
|---|---|---|---|---|---|
| FE-8-01 | S2-high | N171 p2-t3 | Heading reads "Lower body & foutwear"; no calls left. Fails the report's own test | Virgo chooses: accept, take p2-t1, one extra call, or missing. All four are on the report's first screen | AC-FE-05 / NFR-74 |
| FE-8-02 | S3-medium | V011 p1-t3 | The new pick has no callout arrows at all. Lilac hair and chin lines are gone | Virgo decides. All 3 takes of pass 1 are used, so another redraw needs his rejection | AC-FE-05 |
| FE-8-03 | S4-low | W084 p1-t2 | Fur is now silver with a faint violet tint, #D0CCD8 against #CFD4DC. The tail shows only on the back view | Virgo decides | AC-FE-05 |
| FE-7-03 | S3-medium | V009 p1-t2-r1 | Skin more orange and slightly lighter than the sprite | Virgo decides; 1 take is left in pass 1 | AC-FE-05 |
| FE-7-04 | S4-low | 16 of the 26 sheets | At least one callout arrow is wrong; each is listed in the report | None planned; batch 1 was approved with the same fault | AC-FE-05 |
| FE-1-01 | S3-medium | docs/delivery/WI-20261221-02/qa/specs/sheet_cases.py | Open from earlier attempts; not re-run now | QA lane adds the picks file to the fixture | AC-FE-02 / TC-07 |

Closed by redraw: FE-7-01, FE-7-02.

| Observer finding | What changed |
|---|---|
| OB-FE-7-01 | Misspelling stated at N171 with four choices. False claim replaced by what was done, including that the first reading missed it |
| OB-FE-7-02 | Grey cheek patch named, with the note that the concept asks for it |
| OB-FE-7-03 | V012 moved to the wrong-arrow table |
| OB-FE-7-04 | V008 p1-t3's wrong boot arrow stated in "Look hardest" and in the arrow table |
| OB-FE-7-05 | I138 added to the identity table; "no clear miss" is now seven roles |
| OB-FE-7-06 | "Reply wanted" gives the words: "V008: older take" |
| OB-FE-7-07 | Take, pass and "p1-t2" explained at the top |

### Artifacts
| Path or ref | Kind | Note |
|---|---|---|
| docs/delivery/WI-20261221-02/batches/batch-2-report.md | doc | corrected; needs the observer's re-check |
| art/work/concept-sheets/boards/2-part1.png to 2-part5.png | screenshot | redrawn; W084 is in part 2, V011 in part 3; git-ignored |
| art/work/concept-sheets/boards/2.png | screenshot | the whole board; git-ignored |
| art/work/concept-sheets/boards/2-picks.json | data | W084 is now p1-t2, V011 is p1-t3 |
| art/work/concept-sheets/W084/ and V011/ | data | all 3 takes of each kept |
| main at 2af880c + working tree | ref | uncommitted, per the override; no tool changed |

### Checks run
| Check | Command | Exit code | Result |
|---|---|---|---|
| T-FE-01 | .venv-art/bin/python tools/art/sheet_prompt.py --self-test | 0 | uncommitted |
| T-FE-02 | .venv-art/bin/python tools/art/check_sheets.py --self-test | 0 | uncommitted |
| T-FE-03 | .venv-art/bin/python tools/art/sheet_board.py --self-test | 0 | uncommitted |
| T-FE-04 | .venv-art/bin/python tools/art/check_sheets.py --ledger pilot && test $(grep -c -e '^. V001 ' -e '^. W076 ' -e '^. I131 ' -e '^. N172 ' docs/delivery/WI-20261221-02/pilot/pilot-report.md) -eq 4 | 0 | uncommitted; halves run separately, exit 0 and 4 rows |
| T-FE-05, k = 2 | .venv-art/bin/python tools/art/check_sheets.py --ledger 2 && .venv-art/bin/python tools/art/check_sheets.py --guard 2af880c | 0 | uncommitted; halves run separately, both 0. Batch 2 has 53 calls: 52 done, 1 failed, all $0 |
| T-FE-06 | .venv-art/bin/python tools/art/check_sheets.py --totals && .venv-art/bin/python tools/art/check_sheets.py --guard 2af880c | not run | waits on all gates |
| preflight | .venv-art/bin/python tools/art/check_sheets.py --preflight | 0 | 11.2 GiB free; work folder 462847446 bytes |
| approved sheets | .venv-art/bin/python tools/art/check_sheets.py art/concept-sheets --batch pilot, then --batch 1 | 0, 0 | 4 and 20 sheets checked |
| size | check_sheets.py --fit on the 4 new takes | 0 | 276,696 to 305,122 bytes at quality 90 |
| labels | crops of every label on the 26 picks and N171 p2-t1, at 2x to 4x, read by eye against the label list | - | one misspelling, N171 p2-t3 |
| report tables | scratch script | 0 | identity 19 + 7 = 26; arrows 16 wrong + 9 right + V011 without any = 26 |
| audit | audit_project.py on the repository, from the loaded skill's folder | 0 | static scan only |
| typecheck | pnpm typecheck | 0 | clean |

### Acceptance criteria status
| AC | Status | Evidence |
|---|---|---|
| AC-FE-01 | met | self-test exit 0 |
| AC-FE-02 | met | self-test exit 0 |
| AC-FE-03 | met | self-test exit 0; batch 2 board redrawn |
| AC-FE-04 | met | check exit 0; --batch pilot exit 0 |
| AC-FE-05 | not met | gate 2 and batches 3 to 8 remain |
| AC-FE-06 | not met | waits on all gates |

### Assumptions
- V011: p1-t3 was picked over p1-t2, where he looks like a child and the back view has no dreamcatcher, and over p1-t1 with its lilac hair. Missing arrows were judged the smaller fault.
- W084: p1-t2 was picked over p1-t3, whose "Crimson Red" label is garbled, though p1-t3 shows the tail in both views and keeps some blue.
- The label reading is by eye. It is not a machine check.

### Open questions
- Gate 2, for Virgo: one of the four replies for N171, then "approve the rest" or the roles to reject. "One more call" would exceed the limit of 6 calls a role, so it needs his own words.
- If he takes N171 p2-t1 or V008's older take, 2-picks.json must be changed before --approve.

### Handoff notes for next lane
- Observer: re-check N171, W084, V011, V012, V008 and I138 against the report, and the label claim.

ENVELOPE /var/folders/qm/70rq53357tdfqpqsnq5ldfhm0000gp/T/delivery-inbox/RUN-WI-20261221-02-20261222T0057/FE-8.md NEEDS-DECISION S1/S2=1
