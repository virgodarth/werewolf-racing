**Observer report: requirements-delta.md — PASS**

**Observer report: requirements-delta.md, Gate 2, round 2** · 5 findings: 0 Critical, 0 Major, 5 Minor · Verdict: ship · Observer: fresh subagent (Sonnet), 2026-12-22

| ID | Severity | Location | Check | Problem | Fix |
|---|---|---|---|---|---|
| m-01 | Minor | NFR-78; Q-125 "within 10 s" | R5 | The start of the 10 s is unclear: NFR-17 counts from Deal the roles after 30 s on Setup; Q-125 reads as from the pick. | State the start event. |
| m-02 | Minor | FR-177 vs Q-129 "gets the hat on its prop" | F3 | The recommendation allows a placement FR-177 forbids. | Align them. |
| m-03 | Minor | A-548 "10 MB" vs 6.4 MB elsewhere | R4 | Two totals for one folder (disk usage vs bytes), unlabelled. | Label it. |
| m-04 | Minor | §3 headroom row, Where | S3 | Cites this document's own review report. | Cite the strips and date. |
| m-05 | Minor | §6 vs §10 | R4 | Story 10.2 NFRs only in §10; BR-29 in no story; BR-30 has no trace row. | Match the lists. |

**Round 1:** all 9 findings fixed. Code claims re-checked against `shell.ts`, `assets.ts`, `residency.ts`, `overlay.ts:372`, `podium.ts:145`, `options.ts`, `code_pack.py`, `check_sprites.py`; byte totals and headroom counts correct. Not checked: no app, test or render run; the 7 MB cap and drawing rates are estimates the pilot confirms.

## Resolution (author)

All five minors applied: NFR-78 names both start events; Q-129 drops the prop placement; A-548 labels disk vs bytes; the headroom row cites the PNG scan; Stories 10.1 and 10.2 list BR-29, BR-30 and the NFRs, and §10 has a BR-30 row.
