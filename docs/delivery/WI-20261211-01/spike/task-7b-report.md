# Task 7.b report (WI-20261211-01): NFR-40 PASS · Lead frames FAIL (accepted by Virgo, decision 40) · NFR-48 NOT RUN (Virgo's viewer tests)

**NFR-40: PASS** · **Lead frames: FAIL** (accepted by Virgo, decision 40, Brief v7) · **NFR-48: NOT RUN** · measured on `bdb979a` (the commit that holds this report comes after it) · Chrome 159.0.8154.112 headed, 1920x1080, 200 runners · 2026-12-18

All five settings and Stories 7.2 to 7.6: two-line tags on (role cap 22), the v4 band (O1), the leader followed and a found runner followed through the product's search.

IDs (NFR, R, DRV, A, Q) are defined in the Brief: `docs/delivery/WI-20261211-01/solution-brief.md`.

| Bound | Target | Result |
|---|---|---|
| NFR-40 median fps | ≥ 108 | 120.5 lowest |
| NFR-40 1% low fps | ≥ 86 | 106.4 lowest |
| Peak texture | ≤ 62 MB | 54.4 MB highest |
| Added gzipped JS | ≤ 40 KB | 8.1 KB (419655 B at `bdb979a` against 411341 B at `8c2f911`) |
| Images added | 0 | 0 |

| Clock | Follow | Seed | Median fps | 1% low | Texture MB | Tag overlaps | Key tag missing | Tags shown (mean) | Frames | Figure overlap > 20% | In bounds |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 60 s | leader | 1 | 120.5 | 106.4 | 53.4 | 0 | 0 | 20.8 | 6917 | 0.998 | yes |
| 60 s | leader | 2 | 120.5 | 106.4 | 53.4 | 0 | 0 | 20.3 | 6933 | 1.000 | yes |
| 60 s | leader | 3 | 120.5 | 106.4 | 53.4 | 0 | 0 | 19.4 | 6907 | 0.996 | yes |
| 60 s | found (search) | 1 | 120.5 | 107.5 | 54.4 | 0 | 0 | 23.7 | 6924 | 1.000 | yes |
| 60 s | found (search) | 2 | 120.5 | 106.4 | 54.4 | 0 | 0 | 22.3 | 6936 | 1.000 | yes |
| 60 s | found (search) | 3 | 120.5 | 106.4 | 54.4 | 0 | 0 | 23.2 | 6884 | 1.000 | yes |
| 300 s | leader | 1 | 120.5 | 107.5 | 53.4 | 0 | 0 | 17.0 | 33452 | 1.000 | yes |
| 300 s | leader | 2 | 120.5 | 107.5 | 53.4 | 0 | 0 | 16.3 | 33417 | 1.000 | yes |
| 300 s | leader | 3 | 120.5 | 107.5 | 53.4 | 0 | 0 | 15.7 | 33497 | 1.000 | yes |
| 300 s | found (search) | 1 | 120.5 | 106.4 | 54.4 | 0 | 0 | 17.8 | 33736 | 1.000 | yes |
| 300 s | found (search) | 2 | 120.5 | 107.5 | 54.4 | 0 | 0 | 16.7 | 33789 | 1.000 | yes |
| 300 s | found (search) | 3 | 120.5 | 107.5 | 54.4 | 0 | 0 | 16.5 | 33622 | 1.000 | yes |

## Lead-change frames

Lead frames: FAIL · Lead frames: accepted by Virgo, decision 40 (Brief v7); the bounds below stay the target for later runs.

The gate is worst frame < 33 ms in the 500 ms after each lead banner and no run of 3 or more consecutive frames over 33 ms (proposed figures, A-446).

| Clock | Follow | Seed | Banners | Worst ms | Over 33 ms | Longest run | In gate |
|---|---|---|---|---|---|---|---|
| 60 s | leader | 1 | 12 | 9.4 | 0 | 0 | yes |
| 60 s | leader | 2 | 15 | 33.2 | 1 | 1 | no |
| 60 s | leader | 3 | 15 | 10.4 | 0 | 0 | yes |
| 60 s | found (search) | 1 | 12 | 9.4 | 0 | 0 | yes |
| 60 s | found (search) | 2 | 15 | 9.4 | 0 | 0 | yes |
| 60 s | found (search) | 3 | 15 | 9.4 | 0 | 0 | yes |
| 300 s | leader | 1 | 43 | 9.4 | 0 | 0 | yes |
| 300 s | leader | 2 | 48 | 10.6 | 0 | 0 | yes |
| 300 s | leader | 3 | 56 | 10.6 | 0 | 0 | yes |
| 300 s | found (search) | 1 | 43 | 16.4 | 0 | 0 | yes |
| 300 s | found (search) | 2 | 48 | 10.6 | 0 | 0 | yes |
| 300 s | found (search) | 3 | 56 | 9.6 | 0 | 0 | yes |

**The one miss (AC-FE-20 c: no code changed for it; accepted by Virgo, decision 40, Brief v7):** 60 s, leader followed, seed 2, banner 15 of 15 at page time 57,239 ms. In its 500 ms window the 31st of 59 frames took 33.2 ms; its neighbours took 8.2 to 9.4 ms (9.4, 8.2, 8.4 before it; 8.4, 8.3, 8.3 after). One frame, 0.2 ms over the proposed bound, no run (longest run 1), and 0 frames over 50 ms in that race. The 12 races hold 378 lead windows; the other 377 windows' worst frame is 16.4 ms. This run is the first with the fixed window (a frame overlapping the window counts, RV-FE-S5-01); the machine was the development Mac after QA's suite had finished, not a cold reference run (A-381).

NFR-48 halfway: NOT RUN (Virgo, 2026-12-18)
NFR-48 overtake: NOT RUN (Virgo, 2026-12-18)

The viewer test (A-380) is Virgo's: five viewers, the bar covered, name where the race is within 3 s; record `k/5 (Virgo, <date>)` here.

Raw rows: `task-7b-mac.json`. Screenshots: `task7a-*-racing.png` (seed 1, mid-race).
