# Measurement `baseline2` (WI-20261218-01)

Measured on `675120a` (the commit that holds this report comes after it) · Chrome 159.0.8154.112 headed, 1920x1080, 200 runners · Mac booted `{ sec = 1797436651, usec = 86030 } Wed Dec 16 22:57:31 2026` · 2026-12-18T16:55:11.350Z

Settings: 60 s and 300 s clocks, seeds 1, 2, 3, followed: leader and found (search). Gzipped JS 419842 B at `675120a`: 8.3 KB over 411341 B at `8c2f911` (the journey's recorded figure). IDs (A, AC, DRV) are the Brief's: `docs/delivery/WI-20261218-01/solution-brief.md`.

| Clock | Follow | Seed | Median fps | 1% low | Texture MB | Frames | Frames > 50 ms | Banners | Worst lead ms | Lead windows ≥ 33 ms | Longest run > 33 ms | Timed out |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 60 s | leader | 1 | 120.5 | 106.4 | 53.4 | 6834 | 13 | 12 | 58.4 | 1 | 1 | no |
| 60 s | leader | 2 | 120.5 | 107.5 | 53.4 | 6940 | 0 | 15 | 9.4 | 0 | 0 | no |
| 60 s | leader | 3 | 120.5 | 107.5 | 53.4 | 6892 | 0 | 15 | 9.4 | 0 | 0 | no |
| 60 s | found (search) | 1 | 120.5 | 107.5 | 54.4 | 6935 | 0 | 12 | 9.4 | 0 | 0 | no |
| 60 s | found (search) | 2 | 120.5 | 107.5 | 54.4 | 6943 | 0 | 15 | 11.1 | 0 | 0 | no |
| 60 s | found (search) | 3 | 120.5 | 107.5 | 54.4 | 6890 | 0 | 15 | 9.4 | 0 | 0 | no |
| 300 s | leader | 1 | 120.5 | 107.5 | 53.4 | 33483 | 0 | 43 | 13.7 | 0 | 0 | no |
| 300 s | leader | 2 | 120.5 | 107.5 | 53.4 | 33397 | 0 | 48 | 9.4 | 0 | 0 | no |
| 300 s | leader | 3 | 120.5 | 107.5 | 53.4 | 33588 | 0 | 56 | 9.7 | 0 | 0 | no |
| 300 s | found (search) | 1 | 120.5 | 107.5 | 54.4 | 33649 | 0 | 43 | 9.8 | 0 | 0 | no |
| 300 s | found (search) | 2 | 120.5 | 107.5 | 54.4 | 33441 | 0 | 48 | 10.7 | 0 | 0 | no |
| 300 s | found (search) | 3 | 120.5 | 107.5 | 54.4 | 33503 | 0 | 56 | 9.4 | 0 | 0 | no |

## Held views (AC-FE-01 b)

`arena.html?n=40&seed=7&clock=60&lang=en&hold=1`, reduced motion, camera by `viewAt`: shadows 0.02, ring 0.02 after the 5th runner's name in the find field, trees 0.3, bar 0.5 (the bottom band).

| View | File | Stability | Check |
|---|---|---|---|
| shadows | `evidence/fe/shapes-baseline2-shadows.png` | stable (two shots 2 frames apart are byte-equal) |  |
| ring | `evidence/fe/shapes-baseline2-ring.png` | stable (two shots 2 frames apart are byte-equal) | followed lane 4 |
| trees | `evidence/fe/shapes-baseline2-trees.png` | stable (two shots 2 frames apart are byte-equal) |  |
| bar | `evidence/fe/shapes-baseline2-bar.png` | stable (two shots 2 frames apart are byte-equal) | window rectangle in the shot: yes; over the bar's midpoint: yes |


Raw rows: `measure-baseline2.json`.
