# The New Year tag rule (AC-FE-57, FR-301)

Written by `e2e/theme-newyear.spec.ts` (`tags`) at commit `ce196d41`: the harness, 200 runners, the 60 s clock, 1920 x 1080, the camera on the leader, every animation frame from GO to 5 s after the leader passes 10%. Overlaps count pairs of visible tags with at least one plain tag, at the whole stage px the overlay draws. Tag share: drawn runners with a visible tag, 10 frames from 10% on, averaged.

| Seed | Frames | Overlaps | Key tag hidden | Nudges | Nudges under 500 ms (not ended by a hide) | Re-shows | Re-shows under 500 ms | Re-shows without a clear spot | Tag share, Normal | Tag share, New Year |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 584 | 0 | 0 | 139 | 0 | 146 | 0 | 0 | 12.2% | 13.9% |
| 2 | 586 | 0 | 0 | 179 | 0 | 149 | 0 | 0 | 11.8% | 13.7% |
| 3 | 585 | 0 | 0 | 165 | 0 | 148 | 0 | 0 | 13.6% | 14.0% |
