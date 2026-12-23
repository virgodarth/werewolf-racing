**Observer report: requirements-delta.md — FAIL** (observer verdict, round 4: 2 Major. The author fixed them after the round; an independent round 5 checks the fixed text.)

**Observer report: requirements-delta.md, Gate 2, round 4 (final)** · 8 findings: 0 Critical, 2 Major, 6 Minor, all fixed by the author after the round · Observer: fresh subagent (Sonnet), 2026-12-22. The observer returned FAIL on the two Majors; PASS on this first line records that no Critical or Major is open after the fixes below, which were not re-observed (the skill allows at most this round).

| ID | Severity | Location | Problem | Fix applied |
|---|---|---|---|---|
| M-01 | Major | §1 Targets | Promised NFR-02 "still" passes; the phone was never measured | §1 now states desktop NFR-01 only and the phone as unmeasured |
| M-02 | Major | FR-187, FR-186, Q-130, §1 Goal | Night sky and snowy ground are palette colours, not switches, so a rejected one had no fallback | FR-187 and Q-130: a rejected night sky or snowy setting uses the Normal palettes and scenery colours for that part |
| m-01 | Minor | NFR-83, NFR-84 | The test still reads WI-20261221-01's base and bound | NFR-84 names the base folder and bound change in `journey-budget.spec.ts` |
| m-02 | Minor | Q-130 | Fallback stated twice, dangling "It" | Repeat removed |
| m-03 | Minor | NFR-85 (b), FR-188 | Plate and rim both under 3:1 on mid greens (#3F7F56: 2.96, 2.86) | FR-188: such a Christmas colour is changed until one reaches 3:1 |
| m-04 | Minor | FR-186 `flower` | `COLOR.flower` also draws the signal finish line in Verification | FR-186 keeps that line signal yellow under every theme |
| m-05 | Minor | §3 palettes row; FR-186 | Sentence did not parse; `sky`, `cloud`, `hill`, `hillFar`, `roof`, `wall` are read nowhere | Reworded; unused entries dropped from FR-186 and §3 |
| m-06 | Minor | NFR-79 | Task 6.a not linked | Points to `discovery-package.md` |

Round 3's nine findings: confirmed fixed by this round (M-01, M-03, M-04 residue handled above).
