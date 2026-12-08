**Observer report: SB-WI-20261204-01-v1 (solution brief) and ADR-001, Gate 2 round 2** · 4 findings: 0 Critical, 1 Major, 3 Minor · Verdict: fix then ship

Earlier findings closed: M-01 to M-10 and m-11 to m-17, m-19, m-20. FAQ Q-01 and Q-04 ("n/a" rows) and the Q-nn ID scheme are not re-raised, as instructed. Line numbers refer to solution-brief.md and the ADR on disk.

| ID | Severity | Location | Check | Problem | Fix |
|---|---|---|---|---|---|
| M-11 | Major | Brief AC-FE-08 (L85), TC-08 (L275), TC-09 (L288) | R4, O2 | AC-FE-08 says the winner "is reported by the first `advance` whose `nowMs` is at or past wall-clock T, never earlier and never by a later call". Two other parts of the same AC and TC-09 contradict it. A finish before T (a runner crossing at 21 s of a 60 s clock) is reported before T. After a long gap the 300-step cap means later calls must report the winner. A builder who writes the AC literally fails TC-09. | Limit the clause to a timeout pick at normal frame gaps. State that finishes are reported when the step containing the crossing is simulated, and that after a stall the cap spreads reporting over later calls. |
| m-12 | Minor | ADR DRV-03 (L18) vs Brief DRV-03 (L56), §12 item 2 (L391) | ADR contradiction, R4 | The ADR says "expiry within one 16.7 ms step of T". The Brief now says wall-clock lateness is the caller's gap plus 16.7 ms and that 500 ms gaps can report up to 500 ms late. The ADR driver reads as an engine guarantee the Brief withdraws. | Reword ADR DRV-03 to "simulated expiry at step 60 × clock; reporting on the first call at or past T", matching the Brief. |
| m-13 | Minor | Brief TC-10 (L299-306), TC-11 (L308-315); earlier m-16 | R5, O2 | The deduplication left TC-10 as "the one-winner and the lane and role fairness checks pass" and TC-11 as "Then both pass". Neither states the observable result: the counts, the 18.475 limit, the banned strings or the 16 ms step budget. A case that only says "pass" proves nothing by itself. | Put the figure in the Then line, for example "10,000 of 10,000 races have one winner" and "chi-square ≤ 18.475", without repeating the whole AC. |
| m-14 | Minor | Brief AC-DC-01 (L93) | O2 | AC-DC-01 requires a "Toolchain" section recording the Task 1.a result, but its check is `doc_audit.py exit 0`, which does not test that section. Task 1.a evidence rests on a prose-quality tool. | Add a check such as "README contains a Toolchain section listing the four pinned versions and the Phaser 3 or 4 status". |

**Fix first:** M-11. An AC that says a winner is never reported by a later call conflicts with the cap and with ordinary finishes, so a builder has two incompatible tests.

**Open for the owner:**
- Virgo: A-44 (item 2, L391) accepts that a 500 ms frame gap can report the timeout up to 500 ms after wall-clock T, while NFR-03 says within 100 ms. The Brief says the engine cannot close it. Confirm that WI-02's per-frame calls satisfy NFR-03.
- Virgo: A-38, Phaser 4.2.1 for WI-02 (context-scan.md says no end-of-support date is stated for Phaser 3).
