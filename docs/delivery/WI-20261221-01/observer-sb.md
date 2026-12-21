# Observer report: SB-WI-20261221-01-v1, RR-WI-20261221-01-r1 and ADR-010, Gate 1 and Gate 2 round 1

**Observer:** fresh subagents, each given only `observer_brief.py` output (sources: requirements version 10 delta, the RR, ADR-010, `merge-base-js-d06c358.json`) · **Date:** 2026-12-21

## Gate 1 (Brief plan) · 0 Critical, 4 Major, 5 Minor · fix then ship

| ID | Severity | Problem | Resolution |
|---|---|---|---|
| M-01 | Major | the plan accepted about 3x the 500-line limit without per-part counts | fixed: §1 "Review size" and §5 "Review size" give the counting rule and per-part estimates |
| M-02 | Major | "replaces" vs "cuts down" the module | fixed: one verb; `synth.ts` deleted, file code moved to `file-voice.ts` (A-513) |
| M-03 | Major | no targets on the first screen | fixed: §1 "Targets" line with figures |
| M-04 | Major | no AC to task mapping | fixed: Task column in the AC table; all lane rows present |
| m-05 to m-09 | Minor | DBML padding, unreachable empty state, generic FAQ row, options unnamed, run-on header | m-06, m-08, m-09 fixed; m-05 and m-07 kept: the contract requires a DBML block and an access-control FAQ row |

## Gate 2 round 1

| Document | Findings | Verdict | Fixed |
|---|---|---|---|
| Brief | 1 Critical (review-size totals disagreed), 4 Major (DRV IDs reused; Q-04 missed `audio-file.spec.ts`; start reasons undefined; NFR-65 tolerance hidden), 6 Minor | fix then ship | all; totals now 1,740 counted + 1,483 listed |
| RR | 4 Major (CH-08 diff reasoning, NFR-65 tolerance, verdict covered four of nine, hidden-tab cut), 3 Minor | fix then ship | all |
| ADR-010 | 7 Major ("only option" overstated, unsourced OPT-3 claims, diff figure, "in part" supersession, missing consequences, undefined terms, DRV IDs), 6 Minor | fix then ship | all |
