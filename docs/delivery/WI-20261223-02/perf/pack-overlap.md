# Pack overlap at 10% progress (AC-FE-56, FR-300, Q-210)

- **Measured:** how many runners cover each other near the start, under New Year as a share of Normal.
- **Target:** at most 90% of Normal on each seed (Q-210).
- **Result:** seed 1 **missed**, seed 2 **missed**, seed 3 **missed**: 91.6, 90.9 and 99.6%. **The 90% target is missed.** Virgo accepted this: no seed is more than 1 point worse than the figures he saw (see Decision below).
- **Commit:** `272cf706`, app and test files clean, 2026-12-25

Written by `e2e/theme-newyear.spec.ts` (`pack`): the harness, 200 runners, the 60 s clock, 1920 x 1080, the camera on the leader (no find); 10 consecutive frames from the first frame with the leader at 10% or more, averaged. Share: drawn runners whose body box (draw.ts figureBox at the feet the arena drew, from its trace) overlaps another drawn runner's by more than 50% of the smaller box. Span: the drawn runners' x range in stage px; spread: the whole field's position range.

| Theme | Seed | Drawn | Overlap share | Span (stage px) | Field spread |
|---|---|---|---|---|---|
| normal | 1 | 200.0 | 87.7% | 280 | 0.033 |
| normal | 2 | 200.0 | 90.0% | 268 | 0.031 |
| normal | 3 | 200.0 | 84.6% | 288 | 0.034 |
| newyear | 1 | 200.0 | 80.3% | 280 | 0.033 |
| newyear | 2 | 200.0 | 81.8% | 267 | 0.031 |
| newyear | 3 | 200.0 | 84.3% | 288 | 0.034 |

A miss goes to Virgo, and nothing else changes to meet the target (A-850).

**Decision (2026-12-25):** Virgo accepted 91.8, 91.9 and 99.6%, measured at commit `7b39991c`: "Accept for 30 Dec" (`docs/discovery/werewolf-chase/handoff.md`, "WI-20261223-02, pack overlap on the new course"). This replaces his acceptance of 81.3, 85.9 and 91.7% on the old course (2026-12-24). It covers the crowding, not the merge or the release. The 90% target does not change and is not met (AC-FE-56).

**Spread (2026-12-25):** asked whether that also covers results within 1 point of those figures, Virgo answered "Yes, within 1 point (Recommended)" (`handoff.md`, "pack overlap spread and the last runs"). A run with more than 92.8, 92.9 or 100.6% on seeds 1, 2 or 3 goes back to him.

**Run to run (2026-12-25):** the case samples real-time frames, so its figures move by up to about 1 point with the same drawing code. The run Virgo saw gave 91.8 / 91.9 / 99.6% (`7b39991c`). Three more at `272cf706` gave 91.6 / 90.9 / 99.6% (the table above), 91.7 / 91.1 / 99.6% and 92.1 / 91.0 / 99.9%. Nothing in `src/` or `public/` changed between the two commits. His answer above covers this spread.
