# Observer round 2 (spawned by the writer, arrived after hand-in), WI-20261223-03 v15 delta

Verdict: FAIL. Critical 2, Major 1, Minor 1. Recorded verbatim in substance by the orchestrator.

| ID | Severity | Location | Problem | Fix |
|---|---|---|---|---|
| C-01 | Critical | FR-241, NFR-120, Q-172, A-661, A-666 | Scaling the whole span misses the goal in small fields: target redraws every 30 steps, so short races spread wider. Approximation with 8 and 10 runners: 30 s scrolls 80 to 118 px/s vs 137 to 156 at 180 s (24% to 49% slower); 600 s up to 15% fast. 200 runners within 4%. A-666 is false. | Do not scale the fit term below 180 s (limits-only held about 156 to 162), or use a span with no fit term away from 180 s. Re-run before stating numbers; correct A-666 and Q-172. |
| C-02 | Critical | NFR-125, RK-100, Task 13.b | A-169 hide rule was removed by Virgo's row 34 (`draw.ts` pickDrawn); overlap is reported, not gated (rows 34, 37). NFR-125 restores a dropped gate. | Report overlap at 30 s and 60 s without gating. Keep tag-collision check (row 36). Delete the A-169 mitigation. |
| M-01 | Major | NFR-120, §2, Task 13.a | Reference rate defined for 200 runners only; per seed vs mean unstated. | One reference per runner count; say per seed or mean; record all three in Task 13.a. |
| m-01 | Minor | §10 | Story 13.1 trace omits FR-249 and NFR-125. | Add both. |

Evidence script: /private/tmp/claude-502/s/939113858209/scratchpad/sim/s2.mjs (approximation, not the harness).
