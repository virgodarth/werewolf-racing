# The New Year tag rule (AC-FE-57, FR-301)

- **Measured:** whether name tags stay readable in the packed start: no overlaps, no flicker, and no fewer names than under Normal.
- **Target:** on each seed, 0 in the five columns Overlaps, Key tag hidden, Nudges under 500 ms, Re-shows under 500 ms and Re-shows without a clear spot, and a New Year tag share at least equal to Normal's. The counts of nudges and re-shows have no limit.
- **Result:** seed 1 passed, seed 2 passed, seed 3 passed.
- **Commit:** `272cf706`, app and test files clean, 2026-12-25

Written by `e2e/theme-newyear.spec.ts` (`tags`): the harness, 200 runners, the 60 s clock, 1920 x 1080, the camera on the leader, every animation frame from GO to 5 s after the leader passes 10%. Overlaps count pairs of visible tags with at least one plain tag, at the whole stage px the overlay draws. Tag share: drawn runners with a visible tag, 10 frames from 10% on, averaged.

| Seed | Frames | Overlaps | Key tag hidden | Nudges | Nudges under 500 ms (not ended by a hide) | Re-shows | Re-shows under 500 ms | Re-shows without a clear spot | Tag share, Normal | Tag share, New Year |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 584 | 0 | 0 | 79 | 0 | 79 | 0 | 0 | 5.4% | 8.0% |
| 2 | 586 | 0 | 0 | 95 | 0 | 78 | 0 | 0 | 5.6% | 8.1% |
| 3 | 585 | 0 | 0 | 94 | 0 | 84 | 0 | 0 | 5.0% | 7.0% |
