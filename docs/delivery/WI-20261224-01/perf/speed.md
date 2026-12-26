# Speed of the Tết suite (WI-20261224-01, AC-FE-18, TC-04)

## Cost of the new parts together

Commit `1ced95a1`, 2026-12-26, headed Chrome with the GPU, 1920 x 1080, Apple M4 Pro.

**Result: passed.** 0.10 ms added to the median frame (1.6 or less): 1.80 ms with the 16 parts and Night race on, 1.70 ms with them off. The race page, 200 runners, 60 s, seed 1, one race each, in a browser without a frame rate cap.

## Frame rate, textures and blocking

Commit `1ced95a1`, 2026-12-26, headed Chrome with the GPU, 1920 x 1080, Apple M4 Pro.

**Result: passed.** Every part of the suite on, Night race on, the app page, sound on. Frames are the times between animation frames, from the start signal to the referee, and for 30 s on each screen.

| What | Frames | Median fps (55 or more) | 1% low fps (45 or more) |
|---|---|---|---|
| Race, 200 runners, seed 1, night | 7059 | 120.5 | 106.4 |
| Podium, street with lacquer | 3561 | 120.5 | 95.2 |
| Results, street, 200 rows | 3488 | 119.0 | 89.3 |
| Podium, porch with banhchung | 3600 | 120.5 | 106.4 |
| Results, porch, 200 rows | 3605 | 120.5 | 106.4 |
| Podium, river with dinh | 3601 | 120.5 | 107.5 |
| Results, river, 200 rows | 3602 | 120.5 | 107.5 |
| Podium, normal | 3604 | 120.5 | 107.5 |
| Podium, christmas | 3615 | 120.5 | 106.4 |

In the race: scenery pictures held at most 13.5 MB (64 or less, runners' strips not counted); 0 tasks of 50 ms or more (none allowed; all work counts, not only decoding).
