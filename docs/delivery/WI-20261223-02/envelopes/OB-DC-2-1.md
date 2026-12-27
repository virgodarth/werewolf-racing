## Stage return: WI-20261223-02/OB attempt 1

**Verdict:** PASS
**Brief:** SB-WI-20261223-02-v3 · **Skill:** observer · **Observes:** DC-2.md · **Date:** 2026-12-25T11:41:22Z

### Findings
OB-DC-1-01 to 12 are closed against the code (01 on the condition that 2f8edf03 merges). Open, none S1 or S2:

| ID | Severity | Location | Finding | Fix | AC/TC |
|---|---|---|---|---|---|
| OB-DC-2-01 | S3-medium | art/README.md, "New Year layers and animation sheets", steps 1 and 6 | New: the stage lists only S2, so step 6 applies the "All layers" and total byte limits without S1. Two settings can each pass and exceed the limits together; "Add a setting" runs no layer check on the placed files | Say to run check_layers.py on the shipped bg/ and anim/ after placing | AC-DC-02 |
| OB-DC-2-02 | S3-medium | README.md, "Release to the live site" | "it was not checked from here": a reader cannot tell what "here" is or what to do about it | Say the URL and trigger are unverified, and who confirms | AC-DC-01 |
| OB-DC-2-03 | S4-low | art/README.md, check table, `--check-visible` row | Omits the second fail condition: fewer than 2 parts and no Item (missed in round 1) | Add the condition | AC-DC-02 |

### Artifacts
| Path or ref | Kind | Note |
|---|---|---|
| feat/WI-20261223-02-dc b938b5b9 | commit | Observed; nothing changed |
| 2f8edf03 | commit | themes.test.ts and background-gate.md, read with git show |
| c6bb3c18 | commit | theme_gates.py, check_layers.py, layer_export.py, read with git show |

### Checks run
| Check | Command | Exit code | Result |
|---|---|---|---|
| OB-DC-1-01 cut step rules | git show 2f8edf03 | 0 | README matches the test: rows only for switched-on parts, report or approval for 4 and 5, approval otherwise; cut rows are no longer read as switches |
| OB-DC-1-02 to 12 | git diff 4a28c9ce b938b5b9, git show, git grep | 0 | Each matches the code or tools |
| Changed text | read once; in-page anchors listed | 0 | OB-DC-2-01 and 02 |

### Acceptance criteria status
None

### Assumptions
- Nothing was run, 2f8edf03's tests included.
- ADR-015, CHANGELOG.md and the design spec did not change in b938b5b9 and were not re-read.

### Open questions
- Virgo: the live URL https://werewolf-racing.vercel.app and "a push of main releases" appear nowhere else in the files searched; DC-2 says the coordinating session reported them. Is that right, and is the gh-pages route retired?

### Handoff notes for next lane
- Merge 2f8edf03 with or before b938b5b9: until then README's cutStep paragraph does not match the test, and the row formats it links to are not in background-gate.md.
