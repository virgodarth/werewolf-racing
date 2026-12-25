# NFR-120 scroll rate by preset (WI-20261223-03 AC-FE-07)

Target: at every preset and field size, the mean scroll rate from the gun to the leader at 85% of the course is within ±10% of R(N). Verdict: PASS, all 21 cells. The 85%-to-finish columns are reported, not gated.

| Term | Meaning |
|---|---|
| scroll rate | px per second the track scrolls on the 1280 px race area (TrackScroll), following the leader; mean of seeds 1 to 3 |
| R(N) | the same rate at the 180 s preset with N runners, measured on the merge base (speed-base.json), px/s |
| ratio | to 85% ÷ R(N); the target is 0.9 to 1.1 |
| 85% to finish | the rate from the leader at 85% to the first finish, beside the 180 s figure; reported only |
| leader at FinalStretch (min) | the lowest leader position, as a share of the course (0 to 1), over the 3 seeds when the time-based FinalStretch first fired; at 180 s and longer it must be 0.85 or more |

| Clock | N | to 85% (px/s) | R(N) | ratio | 85% to finish (px/s) | 180 s 85% to finish | leader at FinalStretch (min) |
|---|---|---|---|---|---|---|---|
| 30 s | 8 | 157.7 | 153.1 | 1.030 | 218.2 | 123.6 | 0.624 |
| 30 s | 10 | 157.7 | 156.4 | 1.008 | 234.8 | 149.8 | 0.628 |
| 30 s | 200 | 158.1 | 157.6 | 1.003 | 219.5 | 186 | 0.636 |
| 60 s | 8 | 157.6 | 153.1 | 1.029 | 232.4 | 123.6 | 0.803 |
| 60 s | 10 | 157.1 | 156.4 | 1.004 | 225.9 | 149.8 | 0.802 |
| 60 s | 200 | 158.5 | 157.6 | 1.006 | 222.9 | 186 | 0.812 |
| 90 s | 8 | 157.8 | 153.1 | 1.031 | 179.8 | 123.6 | 0.870 |
| 90 s | 10 | 157 | 156.4 | 1.004 | 209.8 | 149.8 | 0.869 |
| 90 s | 200 | 157.2 | 157.6 | 0.997 | 222 | 186 | 0.871 |
| 120 s | 8 | 157.3 | 153.1 | 1.027 | 170.6 | 123.6 | 0.902 |
| 120 s | 10 | 157.6 | 156.4 | 1.008 | 176.7 | 149.8 | 0.906 |
| 120 s | 200 | 158 | 157.6 | 1.003 | 200.5 | 186 | 0.904 |
| 180 s | 8 | 153.1 | 153.1 | 1.000 | 123.6 | 123.6 | 0.932 |
| 180 s | 10 | 156.4 | 156.4 | 1.000 | 149.8 | 149.8 | 0.932 |
| 180 s | 200 | 157.6 | 157.6 | 1.000 | 186 | 186 | 0.937 |
| 300 s | 8 | 154.8 | 153.1 | 1.011 | 161.7 | 123.6 | 0.961 |
| 300 s | 10 | 157.6 | 156.4 | 1.008 | 167.3 | 149.8 | 0.960 |
| 300 s | 200 | 157.6 | 157.6 | 1.000 | 179.4 | 186 | 0.964 |
| 600 s | 8 | 157.9 | 153.1 | 1.031 | 166.7 | 123.6 | 0.979 |
| 600 s | 10 | 158 | 156.4 | 1.010 | 166.4 | 149.8 | 0.982 |
| 600 s | 200 | 157.7 | 157.6 | 1.000 | 167.8 | 186 | 0.981 |

## Browser check (AC-FE-12, SPEED=1, 2026-12-24)

Target: within ±10% of R(200). Verdict: PASS at both clocks. The harness at 1920x1080, sampled from `trace.view` every animation frame: Δcenter ÷ span × 1280 stage px, from the first RACING frame to the leader at 85%.

| Clock | N | Seed | to 85% (px/s) | R(200) | ratio | frames |
|---|---|---|---|---|---|---|
| 30 s | 200 | 1 | 159.2 | 157.6 | 1.010 | 1368 |
| 600 s | 200 | 1 | 157.7 | 157.6 | 1.001 | 27601 |
