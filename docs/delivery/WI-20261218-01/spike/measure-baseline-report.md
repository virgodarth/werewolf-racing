# Measurement `baseline` (WI-20261218-01)

**Attempt 1, kept as history:** baseline of the attempt-1 pair (that pair's verdict: NOT-WORSE: FAIL). Superseded by the baseline2/after2 pair (Brief v2, Q-104). Measured on `dac219a`, the same code as `675120a` and `3b4f32c`.

Measured on `dac219a` (the commit that holds this report comes after it) · Chrome 159.0.8154.112 headed, 1920x1080, 200 runners · Mac booted `{ sec = 1797436651, usec = 86030 } Wed Dec 16 22:57:31 2026` · 2026-12-18T12:56:35.229Z

Settings: 60 s and 300 s clocks, seeds 1, 2, 3, followed: leader and found (search). Gzipped JS 419842 B at `dac219a`: 8.3 KB over 411341 B at `8c2f911` (the journey's recorded figure). IDs (A, AC, DRV) are the Brief's: `docs/delivery/WI-20261218-01/solution-brief.md`.

| Clock | Follow | Seed | Median fps | 1% low | Texture MB | Frames | Frames > 50 ms | Banners | Worst lead ms | Lead windows ≥ 33 ms | Longest run > 33 ms | Timed out |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 60 s | leader | 1 | 120.5 | 106.4 | 53.4 | 6916 | 0 | 12 | 9.4 | 0 | 0 | no |
| 60 s | leader | 2 | 120.5 | 106.4 | 53.4 | 6936 | 0 | 15 | 9.4 | 0 | 0 | no |
| 60 s | leader | 3 | 120.5 | 106.4 | 53.4 | 6884 | 0 | 15 | 9.4 | 0 | 0 | no |
| 60 s | found (search) | 1 | 120.5 | 106.4 | 54.4 | 6916 | 0 | 12 | 9.4 | 0 | 0 | no |
| 60 s | found (search) | 2 | 120.5 | 100.0 | 54.4 | 6936 | 0 | 15 | 10.4 | 0 | 0 | no |
| 60 s | found (search) | 3 | 120.5 | 97.1 | 54.4 | 6884 | 0 | 15 | 10.4 | 0 | 0 | no |
| 300 s | leader | 1 | 120.5 | 97.1 | 53.4 | 33422 | 0 | 43 | 10.4 | 0 | 0 | no |
| 300 s | leader | 2 | 120.5 | 97.1 | 53.4 | 33380 | 0 | 48 | 10.4 | 0 | 0 | no |
| 300 s | leader | 3 | 120.5 | 97.1 | 53.4 | 33463 | 0 | 56 | 10.5 | 0 | 0 | no |
| 300 s | found (search) | 1 | 120.5 | 97.1 | 54.4 | 33424 | 0 | 43 | 10.7 | 0 | 0 | no |
| 300 s | found (search) | 2 | 120.5 | 97.1 | 54.4 | 33380 | 0 | 48 | 10.4 | 0 | 0 | no |
| 300 s | found (search) | 3 | 120.5 | 97.1 | 54.4 | 33462 | 0 | 56 | 10.4 | 0 | 0 | no |

## Held views (AC-FE-01 b)

`arena.html?n=40&seed=7&clock=60&lang=en&hold=1`, reduced motion, camera by `viewAt`: shadows 0.02, ring 0.02 after the 5th runner's name in the find field, trees 0.3, bar 0.5 (the bottom band).

| View | File | Stability | Check |
|---|---|---|---|
| shadows | `evidence/fe/shapes-baseline-shadows.png` | stable (two shots 2 frames apart are byte-equal) |  |
| ring | `evidence/fe/shapes-baseline-ring.png` | stable (two shots 2 frames apart are byte-equal) | followed lane 4 |
| trees | `evidence/fe/shapes-baseline-trees.png` | stable (two shots 2 frames apart are byte-equal) |  |
| bar | `evidence/fe/shapes-baseline-bar.png` | stable (two shots 2 frames apart are byte-equal) | window rectangle in the shot: yes; over the bar's midpoint: yes |


Raw rows: `measure-baseline.json`.
