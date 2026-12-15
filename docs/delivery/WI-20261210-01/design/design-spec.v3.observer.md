**Observer report: design-spec.md (version 3, revised), Gate 2, round 2** · 4 findings: 0 Critical, 1 Major, 3 Minor · Verdict: fix then ship

Checked against `discovery-package.md` version 5 and `handoff.md`. The re-rendered B and C sheets were viewed. `tools/geometry.mjs` was re-run and its output matches every figure in "Measured on the engine's frames" (draw rule with hysteresis, followed = leader, 5th-ranked and rank-60 modes). The race-area table agrees with `measures.json` for the states I spot-checked (Racing 76.7% for B).

**Round-1 findings, status**

| Round 1 | State | Note |
|---|---|---|
| M-01 first screen | Fixed | Recommendation, reason, "Judged by", five decisions on the first screen. But see R2-01 |
| M-02 departing assumptions | Fixed | "Relation" column on A-167 to A-189, and a departures line on the first screen |
| M-03 followed runner outside top 10, skipped leader | Fixed | A-186, rules 1 to 2 of "Who is drawn", edge tag, `far` and `pack` modes replayed; the 1.1% / 3.2% breach of NFR-19's "never above 50%" is stated as decision 2 |
| M-04 second ranked list | Fixed | Winner card shows the winner only (A-188), tags carry no rank (A-187). See m-R2-02 for one leftover |
| M-05 race area by state | Fixed | New table by state, with panels subtracted; C is shown below 75% in three states |
| m-01 unreachable load edge | Fixed | |
| m-02 time-out path | Partly fixed | New `Racing --> Verification` edges added, but the old edge was left in (m-R2-01) |
| m-03 "Chosen direction" heading | Kept | The gate fixes the heading; the line under it says "Recommended: B, pending Virgo's pick". Accepted |
| m-04 Find on the start line | Fixed | Offered on Ready and put to Virgo in Open questions |
| m-05 "one lane per drawn runner" | Fixed | Table and sheet now say "10 shared rows" |
| m-06 zeros by construction | Fixed | Labelled as rule properties; hysteresis now simulated |
| m-07 unsupported claims | Mostly fixed | Log entry cited; the "compressed image" claim is gone. See m-R2-03 |
| m-08 budget line, design log entry | Fixed | Entry moved to `design-log-entry.md`. "dealt by `deal.py`" remains, harmless |
| m-09 frame-rate risk | Fixed | First trade-off, rated High |
| m-10 additions | Fixed | A-184, A-185 |
| m-11 finishers behind panels | Fixed | A-189 and layout text |

| ID | Severity | Location | Check | Problem | Fix |
|---|---|---|---|---|---|
| R2-01 | Major | First screen, paragraph "Recommended: B": "It is the only direction that keeps the race area at 75% or more in every racing state (lowest 75.5%, in Finishing); C falls below 75%" | R4, F3 | False against the spec's own "Race area by state" table: A is 75.1% to 78.2%, all at or above 75%. The "Chosen direction" bullet says only "C does not", and "If Virgo picks A or C" gives A 75.1%. The first screen is what Virgo reads, and it wrongly rules A out on this ground. | Say "A and B keep it at 75% or more (B lowest 75.5%, A 75.1%, both in Finishing); C falls below" |
| m-R2-01 | Minor | Race flow diagram: `Racing --> Finishing: first crossing or clock at zero` and `FinalStretch --> Finishing: first crossing or clock at zero`, beside the new `... --> Verification: clock at zero, nobody crossed` | F3 | Two edges for the same event. A first crossing leaves Racing at once, so "clock at zero" cannot lead to Finishing from Racing; with nobody across it leads to Verification. | Change both Finishing edges to "first crossing" |
| m-R2-02 | Minor | Race layout, Top bar: "Người chơi đã chọn: {name}, hạng {r}" (string `find_selected`) | F3 | A-187 says the leaderboard is the only place ranks show. The find result prints a rank (FR-26 asks only that the match is named). It is also not in the assumption table as a departure or an addition. | Drop "hạng {r}", or add it to A-186 as an addition |
| m-R2-03 | Minor | A-168 ("the build's values were accepted in WI-02") | S2 | No source in the package or handoff says WI-02 accepted these colour values. The claim is the only support given for keeping #FFD23F over SR-3's #FFD43B. | Cite the handoff entry, or drop the clause; decision 5 already asks Virgo |

**Fix first:** R2-01. It is one sentence on the first screen, and it is currently wrong about A.

**Open for the owner:**
- Virgo: A, B, C or a mix. Note the corrected basis: A and B both meet NFR-18 in every racing state, with a thin margin in Finishing; C does not as drawn.
- Virgo: accept the draw rule, or loosen NFR-19. With another runner followed, B breaches NFR-19's "never above 50%" in up to 1.1% of sampled frames (C 3.2%).
- Virgo: ranks on the start line (A-174), the new Vietnamese strings (A-178), the accent colour (A-168), and Find on the start line.
- Spec author: the leader edge tag (A-186) was never triggered in the sampled races, and the stated "Judged by" frame rate is open until Task 6.a. Both are disclosed; no change asked.
