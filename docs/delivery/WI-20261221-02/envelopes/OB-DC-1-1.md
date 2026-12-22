## Stage return: WI-20261221-02/OB attempt 1

**Verdict:** PASS
**Brief:** SB-WI-20261221-02-v2 · **Skill:** observer · **Observes:** DC-1.md · **Date:** 2026-12-22T11:44:20Z

### Findings
| ID | Severity | Location | Finding | Fix | AC/TC |
|---|---|---|---|---|---|
| OB-DC-1-01 | S3-medium | art/README.md "Draw more roles" (line "Gate membership comes from...") and "Board and gate" ("Name one take per role") | Step 1 lets Virgo name any roles, but sheet_board.py exits 1 unless the picks file lists every role of the gate (the whole batch), with "pick": null where there is no take. The text does not say so | Say the picks file lists every role of the gate, null where no take | AC-DC-01 |
| OB-DC-1-02 | S3-medium | art/README.md "Make a take" ('--change "Virgo'"'"'s words"') and last line ("The wording prepared for batch 4") | --change is described as taking Virgo's words, but the linked batch 4 wording is Claude's ("none of it is Virgo's wording") | Say the prepared wording is Claude's, not Virgo's | AC-DC-01 |
| OB-DC-1-03 | S3-medium | art/README.md "Make a take" ("The route_media.py call was not run...") and "Board and gate" ("This command was not run...") | Notes about the writing session, not the procedure; a reader may think the commands are untried, though the item made 157 calls and approved 75 sheets (closing-report.md) | Drop both notes, or keep them in the DC envelope only | AC-DC-01 |
| OB-DC-1-04 | S3-medium | art/README.md "Make a take" (first line) and "Board and gate" (GATE list) | "take", "pass" and "gate" are used without a definition, and R is never explained | Define each once; say R is the re-take round | AC-DC-01 |
| OB-DC-1-05 | S3-medium | art/README.md "Board and gate" (gates.json sentence) | "rejected" is listed as ids, but it maps each role id to Virgo's stated change (Brief section 6); all three keys are required by check_sheets.py | Say rejected maps id to stated change | AC-DC-01 |

### Artifacts
| Path or ref | Kind | Note |
|---|---|---|
| /var/folders/qm/70rq53357tdfqpqsnq5ldfhm0000gp/T/delivery-inbox/RUN-WI-20261221-02-20261222T0057/OB-DC-1-1.md | doc | this report |

### Checks run
| Check | Command | Exit code | Result |
|---|---|---|---|
| diff scope | git diff art/README.md | 0 | pointer and one new section |
| facts | read sheet_prompt.py, check_sheets.py, sheet_board.py, solution-brief.md, closing-report.md, batch-4-wording.md | 0 | caps, route, stop rule, commands, gate and rights rules match the code and Brief |
| gate data | .venv-art/bin/python: count gates.json entries and provenance disclosures | 0 | 75 approved, 120 missing, 75 "image model output" |

### Acceptance criteria status
None

### Assumptions
- None

### Open questions
- None

### Handoff notes for next lane
- None
