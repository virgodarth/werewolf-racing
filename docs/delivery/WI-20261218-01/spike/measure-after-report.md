# Measurement `after` (WI-20261218-01)

**Attempt 1, kept as history: NOT-WORSE: FAIL.** Superseded by the baseline2/after2 pair (Brief v2, Q-104), which is the gating verdict. Its baseline was measured on `dac219a`, the same code as `675120a`.

Measured on `0b1bff7` (the commit that holds this report comes after it) · Chrome 159.0.8154.112 headed, 1920x1080, 200 runners · Mac booted `{ sec = 1797436651, usec = 86030 } Wed Dec 16 22:57:31 2026` · 2026-12-18T14:00:17.420Z

Settings: 60 s and 300 s clocks, seeds 1, 2, 3, followed: leader and found (search). Gzipped JS 475554 B at `0b1bff7`: 62.7 KB over 411341 B at `8c2f911` (the journey's recorded figure). IDs (A, AC, DRV) are the Brief's: `docs/delivery/WI-20261218-01/solution-brief.md`.

| Clock | Follow | Seed | Median fps | 1% low | Texture MB | Frames | Frames > 50 ms | Banners | Worst lead ms | Lead windows ≥ 33 ms | Longest run > 33 ms | Timed out |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 60 s | leader | 1 | 120.5 | 106.4 | 53.4 | 6916 | 0 | 12 | 9.4 | 0 | 0 | no |
| 60 s | leader | 2 | 120.5 | 107.5 | 53.4 | 6940 | 0 | 15 | 9.4 | 0 | 0 | no |
| 60 s | leader | 3 | 120.5 | 107.5 | 53.4 | 6891 | 0 | 15 | 9.4 | 0 | 0 | no |
| 60 s | found (search) | 1 | 120.5 | 107.5 | 54.4 | 6924 | 0 | 12 | 9.6 | 0 | 0 | no |
| 60 s | found (search) | 2 | 120.5 | 107.5 | 54.4 | 6949 | 0 | 15 | 9.4 | 0 | 0 | no |
| 60 s | found (search) | 3 | 120.5 | 107.5 | 54.4 | 7034 | 0 | 15 | 10.6 | 0 | 0 | no |
| 300 s | leader | 1 | 120.5 | 107.5 | 53.4 | 33560 | 0 | 43 | 10.2 | 0 | 0 | no |
| 300 s | leader | 2 | 120.5 | 107.5 | 53.4 | 33528 | 0 | 48 | 10.5 | 0 | 0 | no |
| 300 s | leader | 3 | 120.5 | 107.5 | 53.4 | 33471 | 0 | 56 | 50.0 | 1 | 1 | no |
| 300 s | found (search) | 1 | 120.5 | 107.5 | 54.4 | 33410 | 1 | 43 | 10.0 | 0 | 0 | no |
| 300 s | found (search) | 2 | 120.5 | 107.5 | 54.4 | 33400 | 0 | 48 | 9.4 | 0 | 0 | no |
| 300 s | found (search) | 3 | 120.5 | 104.2 | 54.4 | 34120 | 0 | 56 | 16.4 | 0 | 0 | no |

## Held views (AC-FE-01 b)

`arena.html?n=40&seed=7&clock=60&lang=en&hold=1`, reduced motion, camera by `viewAt`: shadows 0.02, ring 0.02 after the 5th runner's name in the find field, trees 0.3, bar 0.5 (the bottom band).

| View | File | Stability | Check |
|---|---|---|---|
| shadows | `evidence/fe/shapes-after-shadows.png` | stable (two shots 2 frames apart are byte-equal) |  |
| ring | `evidence/fe/shapes-after-ring.png` | stable (two shots 2 frames apart are byte-equal) | followed lane 4 |
| trees | `evidence/fe/shapes-after-trees.png` | stable (two shots 2 frames apart are byte-equal) |  |
| bar | `evidence/fe/shapes-after-bar.png` | stable (two shots 2 frames apart are byte-equal) | window rectangle in the shot: yes; over the bar's midpoint: yes |

## After against `baseline` (same sitting)

| Bound | Baseline | After | Target | Pass |
|---|---|---|---|---|
| A-464 same sitting (Chrome version, boot time) | 159.0.8154.112, { sec = 1797436651, usec = 86030 } Wed Dec 16 22:57:31 2026 | 159.0.8154.112, { sec = 1797436651, usec = 86030 } Wed Dec 16 22:57:31 2026 | equal | yes |
| A-460 all races complete | 12/12 | 12/12 | all, no timeout | yes |
| A-460 lowest median fps | 120.5 | 120.5 | ≥ 108 | yes |
| A-460 lowest 1% low fps | 97.1 | 104.2 | ≥ 86 | yes |
| A-460 peak texture MB | 54.4 | 54.4 | ≤ 62 | yes |
| A-461 60 s · leader: lowest median fps | 120.5 | 120.5 | ≥ 119.5 | yes |
| A-461 60 s · leader: lowest 1% low fps | 106.4 | 106.4 | ≥ 103.4 | yes |
| A-461 60 s · found (search): lowest median fps | 120.5 | 120.5 | ≥ 119.5 | yes |
| A-461 60 s · found (search): lowest 1% low fps | 97.1 | 107.5 | ≥ 94.1 | yes |
| A-461 300 s · leader: lowest median fps | 120.5 | 120.5 | ≥ 119.5 | yes |
| A-461 300 s · leader: lowest 1% low fps | 97.1 | 107.5 | ≥ 94.1 | yes |
| A-461 300 s · found (search): lowest median fps | 120.5 | 120.5 | ≥ 119.5 | yes |
| A-461 300 s · found (search): lowest 1% low fps | 97.1 | 104.2 | ≥ 94.1 | yes |
| A-462 lead windows with a frame ≥ 33 ms (all races) | 0 | 1 | ≤ 1 | yes |
| A-462 longest run of frames over 33 ms in a lead window | 0 | 1 | < 3 | yes |
| A-462 worst lead-window frame ms | 10.7 | 50.0 | < 50 | **no** |
| A-463 gzipped JS added over `8c2f911` (411341 B) | 8.3 KB | 62.7 KB | ≤ 40 KB | **no** |
| A-463 gzipped JS growth over `3b4f32c` (the baseline's build, 419842 B) | 0.0 KB | 54.4 KB | reported, not bounded | yes |
| AC-FE-05 c pixels differing, `shadows` | stable | 0 px | 0 | yes |
| AC-FE-05 c pixels differing, `ring` | stable | 0 px | 0 | yes |
| AC-FE-05 c pixels differing, `trees` | stable | 0 px | 0 | yes |
| AC-FE-05 c pixels differing, `bar` | stable | 0 px | 0 | yes |

Every frame over 50 ms in the whole race (informational; A-462 bounds the lead windows): baseline 0, after 1.

Worst lead window of the after run: 300 s leader seed 3, banner at 196412.3 ms, worst frame 50.0 ms, frames: 7.8, 8.7, 8.4, 8.0, 8.8, 8.3, 8.3, 8.3, 8.4, 7.5, 9.2, 7.4, 8.3, 9.3, 5.5, 10.0, 8.3, 8.6, 8.3, 9.0, 8.1, 8.3, 9.9, 9.9, 8.6, 8.7, 8.3, 8.4, 8.3, 9.3, 8.3, 7.8, 8.3, 8.9, 7.5, 8.3, 9.3, 8.2, 8.4, 8.3, 8.3, 50.0, 8.3, 8.3, 8.4, 8.3, 8.4, 8.3, 8.3, 8.3, 8.4, 8.4, 8.3, 7.4, 9.2, 8.3

A non-zero pixel count writes `evidence/fe/shapes-diff-<view>.png` (red: pixels that differ).

NOT-WORSE: FAIL

Raw rows: `measure-after.json`.
