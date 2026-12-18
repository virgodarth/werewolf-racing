## Stage return: WI-20261211-01/OB attempt 1

**Verdict:** FAIL
**Brief:** SB-WI-20261211-01-v4 · **Skill:** observer · **Observes:** FE-4.md · **Date:** 2026-12-18T00:00:00Z

### Findings
| ID | Severity | Location | Finding | Fix | AC/TC |
|---|---|---|---|---|---|
| OB4-01 | S2-high | docs/delivery/WI-20261211-01/envelopes/FE-4.md, FE4-01 and "Why the verdict is NEEDS-DECISION" (21 of 50) vs solution-brief.md risk row RK-30 ("at cap 18, 41 of 50 ... (rendered)") | Two rendered counts for the dense frame at cap 18 (21 and 41) with no word on why they differ (harness `rolesort=longest` against the Brief's measure). Virgo is asked to choose among (a), (b), (c) on the 21 figure and cannot tell which number is right. | State the scope difference, or reconcile the two counts, next to the decision | AC-FE-17 d |
| OB4-02 | S3-medium | docs/delivery/WI-20261211-01/spike/task-7b-report.md, title line "NFR-40: PASS · Lead frames: PASS" | First screen shows two PASS marks only. NFR-48 NOT RUN (Virgo) sits at the bottom, so a reader who stops early reads Task 7.b as fully passed. | Add NFR-48 NOT RUN to the first line | AC-FE-15 |
| OB4-03 | S3-medium | task-7b-report.md header "head `8a1707d`" vs FE-4.md Checks T-FE-17 "23d5c7a" | The report names `8a1707d` as the measured head, the envelope names `23d5c7a` for the same run. The reader cannot tell which commit was measured. | Say "measured on 8a1707d, committed in 23d5c7a" | AC-FE-15 |
| OB4-04 | S3-medium | task-7b-report.md, race table column "Figure pairs over 20% (share of frames, reported, Q-72)" and "Peak texture (R-011, DRV-03)" | Q-72, R-011, DRV-03, A-421, A-388, A-446 and O1 are used with no gloss or pointer to the Brief; the long column header is hard to skim. | Shorten headers, point once to the Brief for the IDs | - |
| OB4-05 | S3-medium | FE-4.md, "Why the verdict is NEEDS-DECISION" and AC table row AC-FE-15 | AC-FE-15 is "not met" because the full `pnpm e2e` was not re-run after the arena-finish amendment, yet the NEEDS-DECISION list omits it and the re-run appears only as "Optional" under Open questions. | List the AC-FE-15 (d) re-run beside the two decisions | AC-FE-15 d |

### Artifacts
| Path or ref | Kind | Note |
|---|---|---|
| docs/delivery/WI-20261211-01/envelopes/FE-4.md | doc | observed |
| docs/delivery/WI-20261211-01/spike/task-7b-report.md | doc | observed; table figures agree with task-7b-mac.json (median 120.5, 1% low 97.1, peak 54.4 MB, +7.5 KB) |
| docs/delivery/WI-20261211-01/spike/measure-7a.mjs | code | script, not judged as prose |

### Checks run
| Check | Command | Exit code | Result |
|---|---|---|---|
| Report figures against JSON rows | python3 reading task-7b-mac.json (12 rows) | 0 | minimums match the report; head ref in JSON is 8a1707d |
| Targets against Brief | grep NFR-40, DRV-02, DRV-03, DRV-13 in solution-brief.md | 0 | 108, 86, 62 MB, 40 KB, 33 ms agree |

### Acceptance criteria status
None

### Assumptions
- None

### Open questions
- None

### Handoff notes for next lane
- FE: fix OB4-01 first; the rest are wording.
