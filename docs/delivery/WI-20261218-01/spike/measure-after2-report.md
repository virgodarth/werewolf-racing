# Measurement `after2` (WI-20261218-01)

**NOT-WORSE: PASS** (against `baseline2`; the bounds are in the last section)

Measured on `b629bdb` (the commit that holds this report comes after it) · Chrome 159.0.8154.112 headed, 1920x1080, 200 runners · Mac booted `{ sec = 1797436651, usec = 86030 } Wed Dec 16 22:57:31 2026` · 2026-12-18T17:29:58.134Z

Settings: 60 s and 300 s clocks, seeds 1, 2, 3, followed: leader and found (search). Gzipped JS 475554 B at `b629bdb`: 62.7 KB over 411341 B at `8c2f911` (the journey's recorded figure). IDs (A, AC, DRV) are the Brief's: `docs/delivery/WI-20261218-01/solution-brief.md`.

| Clock | Follow | Seed | Median fps | 1% low | Texture MB | Frames | Frames > 50 ms | Banners | Worst lead ms | Lead windows ≥ 33 ms | Longest run > 33 ms | Timed out |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 60 s | leader | 1 | 120.5 | 107.5 | 53.4 | 6922 | 0 | 12 | 9.5 | 0 | 0 | no |
| 60 s | leader | 2 | 120.5 | 107.5 | 53.4 | 6940 | 0 | 15 | 9.4 | 0 | 0 | no |
| 60 s | leader | 3 | 120.5 | 107.5 | 53.4 | 6884 | 0 | 15 | 9.4 | 0 | 0 | no |
| 60 s | found (search) | 1 | 120.5 | 107.5 | 54.4 | 6921 | 0 | 12 | 9.4 | 0 | 0 | no |
| 60 s | found (search) | 2 | 120.5 | 107.5 | 54.4 | 6937 | 0 | 15 | 9.4 | 0 | 0 | no |
| 60 s | found (search) | 3 | 120.5 | 107.5 | 54.4 | 6889 | 0 | 15 | 9.5 | 0 | 0 | no |
| 300 s | leader | 1 | 120.5 | 107.5 | 53.4 | 33443 | 0 | 43 | 9.4 | 0 | 0 | no |
| 300 s | leader | 2 | 120.5 | 107.5 | 53.4 | 33395 | 0 | 48 | 9.4 | 0 | 0 | no |
| 300 s | leader | 3 | 120.5 | 107.5 | 53.4 | 33480 | 0 | 56 | 9.4 | 0 | 0 | no |
| 300 s | found (search) | 1 | 120.5 | 107.5 | 54.4 | 33452 | 0 | 43 | 10.4 | 0 | 0 | no |
| 300 s | found (search) | 2 | 120.5 | 106.4 | 54.4 | 33558 | 0 | 48 | 16.3 | 0 | 0 | no |
| 300 s | found (search) | 3 | 120.5 | 107.5 | 54.4 | 33500 | 0 | 56 | 10.6 | 0 | 0 | no |

## Held views (AC-FE-01 b)

`arena.html?n=40&seed=7&clock=60&lang=en&hold=1`, reduced motion, camera by `viewAt`: shadows 0.02, ring 0.02 after the 5th runner's name in the find field, trees 0.3, bar 0.5 (the bottom band).

| View | File | Stability | Check |
|---|---|---|---|
| shadows | `evidence/fe/shapes-after2-shadows.png` | stable (two shots 2 frames apart are byte-equal) |  |
| ring | `evidence/fe/shapes-after2-ring.png` | stable (two shots 2 frames apart are byte-equal) | followed lane 4 |
| trees | `evidence/fe/shapes-after2-trees.png` | stable (two shots 2 frames apart are byte-equal) |  |
| bar | `evidence/fe/shapes-after2-bar.png` | stable (two shots 2 frames apart are byte-equal) | window rectangle in the shot: yes; over the bar's midpoint: yes |

## After against `baseline2` (same sitting)

| Bound | Baseline | After | Target | Pass |
|---|---|---|---|---|
| A-464 same sitting (Chrome version, boot time) | 159.0.8154.112, { sec = 1797436651, usec = 86030 } Wed Dec 16 22:57:31 2026 | 159.0.8154.112, { sec = 1797436651, usec = 86030 } Wed Dec 16 22:57:31 2026 | equal | yes |
| A-460 all races complete | 12/12 | 12/12 | all, no timeout | yes |
| A-460 lowest median fps | 120.5 | 120.5 | ≥ 108 | yes |
| A-460 lowest 1% low fps | 106.4 | 106.4 | ≥ 86 | yes |
| A-460 peak texture MB | 54.4 | 54.4 | ≤ 62 | yes |
| A-461 60 s · leader: lowest median fps | 120.5 | 120.5 | ≥ 119.5 | yes |
| A-461 60 s · leader: lowest 1% low fps | 106.4 | 107.5 | ≥ 103.4 | yes |
| A-461 60 s · found (search): lowest median fps | 120.5 | 120.5 | ≥ 119.5 | yes |
| A-461 60 s · found (search): lowest 1% low fps | 107.5 | 107.5 | ≥ 104.5 | yes |
| A-461 300 s · leader: lowest median fps | 120.5 | 120.5 | ≥ 119.5 | yes |
| A-461 300 s · leader: lowest 1% low fps | 107.5 | 107.5 | ≥ 104.5 | yes |
| A-461 300 s · found (search): lowest median fps | 120.5 | 120.5 | ≥ 119.5 | yes |
| A-461 300 s · found (search): lowest 1% low fps | 107.5 | 106.4 | ≥ 104.5 | yes |
| A-462 lead windows with a frame ≥ 33 ms (all races) | 1 | 0 | ≤ 1 | yes |
| A-462 longest run of frames over 33 ms in a lead window | 1 | 0 | < 3 | yes |
| A-462 worst lead-window frame ms | 58.4 | 16.3 | < 50 | yes |
| A-463 gzipped JS added over `8c2f911` (411341 B) | 8.3 KB | 62.7 KB | ≤ 62.7 KB (64213 B) | yes |
| A-463 gzipped JS growth over `3b4f32c` (419842 B, built at the baseline's `675120a`, whose src, e2e, package.json and pnpm-lock.yaml equal 3b4f32c's) | 0.0 KB | 54.4 KB | reported, not bounded | yes |
| AC-FE-05 c pixels differing, `shadows` | stable | 0 px | 0 | yes |
| AC-FE-05 c pixels differing, `ring` | stable | 0 px | 0 | yes |
| AC-FE-05 c pixels differing, `trees` | stable | 0 px | 0 | yes |
| AC-FE-05 c pixels differing, `bar` | stable | 0 px | 0 | yes |

Every frame over 50 ms in the whole race (informational; A-462 bounds the lead windows): baseline 13, after 0.

Worst lead window of the after run: 300 s found (search) seed 2, banner at 155990.8 ms, worst frame 16.3 ms, frames: 8.3, 8.4, 8.0, 11.1, 9.3, 8.7, 8.6, 8.4, 7.8, 9.0, 10.5, 9.4, 6.5, 8.8, 7.2, 7.6, 7.6, 11.2, 9.5, 8.8, 8.5, 8.5, 8.4, 8.6, 8.3, 5.7, 7.0, 5.8, 9.0, 6.6, 8.8, 7.5, 8.6, 7.9, 5.6, 9.7, 8.3, 7.9, 8.8, 8.3, 8.4, 8.3, 7.9, 8.8, 8.3, 16.3, 11.0, 9.7, 4.8, 11.1, 6.2, 8.5, 8.2, 8.0, 10.3, 7.6, 4.6, 10.2, 5.8, 4.3, 9.8

A non-zero pixel count writes `evidence/fe/shapes-diff-<view>.png` (red: pixels that differ).

NOT-WORSE: PASS

Raw rows: `measure-after2.json`.
