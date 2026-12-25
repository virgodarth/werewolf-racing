# Pack overlap at 10% progress (AC-FE-56, FR-300, Q-210)

Written by `e2e/theme-newyear.spec.ts` (`pack`) at commit `7b39991c`: the harness, 200 runners, the 60 s clock, 1920 x 1080, the camera on the leader (no find); 10 consecutive frames from the first frame with the leader at 10% or more, averaged. Share: drawn runners whose body box (draw.ts figureBox at the feet the arena drew, from its trace) overlaps another drawn runner's by more than 50% of the smaller box. Span: the drawn runners' x range in stage px; spread: the whole field's position range.

| Theme | Seed | Drawn | Overlap share | Span (stage px) | Field spread |
|---|---|---|---|---|---|
| normal | 1 | 200.0 | 87.6% | 280 | 0.033 |
| normal | 2 | 200.0 | 90.0% | 268 | 0.031 |
| normal | 3 | 200.0 | 84.6% | 288 | 0.034 |
| newyear | 1 | 200.0 | 80.4% | 280 | 0.033 |
| newyear | 2 | 200.0 | 82.8% | 268 | 0.031 |
| newyear | 3 | 200.0 | 84.3% | 288 | 0.034 |

New Year / Normal: seed 1 91.8%, seed 2 91.9%, seed 3 99.6%. Target: at most 90% on each seed (Q-210); a miss goes to Virgo at the kit pilot gate and nothing else changes to meet it (A-850).

**Decision (2026-12-24), on the old course only:** Virgo accepted 81.3, 85.9 and 91.7%, measured before the course's length followed the clock (run speed, df024454). He has not yet been asked about the figures above. His words then: he accepted the measured result at the kit pilot gate: "Accept the measured result (Recommended)" (`docs/discovery/werewolf-chase/handoff.md`, "WI-20261223-02 background gate 1 (S1 revision 2), pack overlap, plate in git").
