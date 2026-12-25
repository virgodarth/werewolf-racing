# Pack overlap at 10% progress (AC-FE-56, FR-300, Q-210)

Written by `e2e/theme-newyear.spec.ts` (`pack`) at commit `ce196d41`: the harness, 200 runners, the 60 s clock, 1920 x 1080, the camera on the leader (no find); 10 consecutive frames from the first frame with the leader at 10% or more, averaged. Share: drawn runners whose body box (draw.ts figureBox at the feet the arena drew, from its trace) overlaps another drawn runner's by more than 50% of the smaller box. Span: the drawn runners' x range in stage px; spread: the whole field's position range.

| Theme | Seed | Drawn | Overlap share | Span (stage px) | Field spread |
|---|---|---|---|---|---|
| normal | 1 | 150.0 | 61.5% | 522 | 0.033 |
| normal | 2 | 162.3 | 61.1% | 525 | 0.031 |
| normal | 3 | 161.3 | 58.5% | 525 | 0.034 |
| newyear | 1 | 150.0 | 50.0% | 522 | 0.033 |
| newyear | 2 | 162.3 | 52.5% | 525 | 0.031 |
| newyear | 3 | 160.9 | 53.6% | 524 | 0.034 |

New Year / Normal: seed 1 81.3%, seed 2 85.9%, seed 3 91.7%. Target: at most 90% on each seed (Q-210); a miss goes to Virgo at the kit pilot gate and nothing else changes to meet it (A-850).

**Decision (2026-12-24):** Virgo accepted the measured result at the kit pilot gate: "Accept the measured result (Recommended)" (`docs/discovery/werewolf-chase/handoff.md`, "WI-20261223-02 background gate 1 (S1 revision 2), pack overlap, plate in git"). Seed 3's 92.1% stands; nothing else changes to meet the 90% target (A-850).
