**Observer report: solution-brief.md — PASS**

SB-WI-20261223-03-v1, Gate 2. Five rounds by fresh observer agents (Sonnet), prompts built by `observer_brief.py --type brief`. History: r1 3 Critical, 6 Major, 4 Minor; r2 2 Critical, 4 Major, 5 Minor; r3 0 Critical, 1 Major, 4 Minor; r4 0 Critical, 1 Major, 4 Minor; r5 1 Critical, 1 Major, 3 Minor. Every finding of r1 to r4 was fixed in the Brief. The r5 findings below were fixed by the strategist after r5 and not re-observed; no Critical or Major row is open. Size after the last edit: 1,199 prose words of 1,200.

| ID | Severity | Location | Problem | Disposition |
|---|---|---|---|---|
| C-01 | Critical | T-FE-06, AC-FE-05, §7 | `arena.ts` calls `shownLabel` itself; no task passed k there, so FR-247's label half could ship unbuilt with every check green | fixed: T-FE-06 names the `shownLabel` call; AC-FE-05 adds a source guard in `journey.test.ts` and runs it in its command |
| M-01 | Major | §7 `drawScenery`, T-FE-06 | on v13's branch `clockSeconds` defaults to 60, so deriving k inside `drawScenery` gives k = 3 to unit tests that omit the clock | fixed: T-FE-06 states the effect and lists `scenery-draw.test.ts`, `decor.test.ts` (blend, label, snow cases pass 180; sleigh cases keep 60) |
| m-01 | Minor | §1 | "four review parts" against five | fixed |
| m-02 | Minor | §12 item 1 | acceptance tagged non-blocking without naming G0 | fixed: "at G0" |
| m-03 | Minor | AC-FE-05, TC-02 | the 1 s window barely separates leader from followed runner | fixed: 0.2 s window, followed runner ≥ 0.02 behind |

**Fix first:** none open.
**Open for the owner:** none beyond the G0 decisions in §1.
