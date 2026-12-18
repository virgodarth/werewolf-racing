## Stage return: WI-20261211-01/OB attempt 1

**Verdict:** PASS
**Brief:** SB-WI-20261211-01-v5 · **Skill:** observer · **Observes:** FE-8.md · **Date:** 2026-12-18T04:00:00Z

FE-8 opens with the verdict, the branch and head, what changed (Virgo's two answers, AC-FE-17 (d) restated) and the green checks. A busy human can act on it. Its (d) row matches Brief v5 word for word: 0 overlaps, 21 of 50 reported, cap 22. The v5 diff touches only the six places the change log names. One stale "48 of 50" rule is left in the Assumptions (OB8-01).

### Findings
| ID | Severity | Location | Finding | Fix | AC/TC |
|---|---|---|---|---|---|
| OB8-01 | S3-medium | solution-brief.md, Assumptions, A-421 (line 634) | A-421 still says a dense frame under 48 of 50 tags drops the cap to 18, and reads as binding. AC-FE-17 (d) says that fall-back "no longer applies", so the two disagree and a reader of Assumptions alone gets the old rule. | Append to A-421: "Superseded in v5 (decision 35): the target is 0 overlaps with the count reported; the cap stays 22." | AC-FE-17 d |
| OB8-02 | S3-medium | solution-brief.md, risk row RK-30 mitigation (line 495) | The row says the key-tag coverage gives "48 of 50, measured" and "AC-FE-17 (d) renders it". Under v5 (d) no longer targets 48, and the shipped count is 21. The row reads as a current promise. | Change to "(48 of 50 on the design board, cap 18; the shipped layout shows 21, v5 decision 35)" and "AC-FE-17 (d) reports the count". | AC-FE-17 d |

Not findings: the other "48" and "41" figures (decision 19 and 20, Q-70, the AC (d) preamble) are history or design-board counts, and the v5 change log says so. NFR-48 is a different item.

### Artifacts
| Path or ref | Kind | Note |
|---|---|---|
| docs/delivery/WI-20261211-01/envelopes/FE-8.md | doc | observed |
| docs/delivery/WI-20261211-01/solution-brief.md (v5) and solution-brief.v4.md | doc | diffed; 6 hunks, all named in the v5 change log |

### Checks run
| Check | Command | Exit code | Result |
|---|---|---|---|
| v5 diff | diff solution-brief.v4.md solution-brief.md | 1 | title, header, Accepted line, DRV-10, AC-FE-17 (d), TC-18 line, decision 35, change log only |
| Leftover 48 target | grep -n "48 of 50\|≥ 48\|at least 48" solution-brief.md | 0 | 2 stale binding-style hits (OB8-01, OB8-02); rest are history, decisions, change log |

### Acceptance criteria status
None

### Assumptions
- None

### Open questions
- None

### Handoff notes for next lane
- None
