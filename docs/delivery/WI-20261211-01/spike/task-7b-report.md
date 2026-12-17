# Task 7.b report (WI-20261211-01): NFR-40 PASS · Lead frames PASS · NFR-48 NOT RUN (Virgo's viewer tests)

**NFR-40: PASS** · **Lead frames: PASS** · **NFR-48: NOT RUN** · measured on `8a1707d`, committed in `23d5c7a` · Chrome 159.0.8154.59 headed, 1920x1080, 200 runners · 2026-12-17

All five settings and Stories 7.2 to 7.6: two-line tags on (role cap 18, A-421; Virgo restored cap 22 on 2026-12-18, after this run), the v4 band (O1), the leader followed and a found runner followed through the product's search.

IDs (NFR, R, DRV, A, Q) are defined in the Brief: `docs/delivery/WI-20261211-01/solution-brief.md`.

| Bound | Target | Result |
|---|---|---|
| NFR-40 median fps | ≥ 108 | 120.5 lowest |
| NFR-40 1% low fps | ≥ 86 | 97.1 lowest |
| Peak texture | ≤ 62 MB | 54.4 MB highest |
| Added gzipped JS | ≤ 40 KB | 7.5 KB (419018 B at `8a1707d` against 411341 B at `8c2f911`) |
| Images added | 0 | 0 |

| Clock | Follow | Seed | Median fps | 1% low | Texture MB | Tag overlaps | Key tag missing | Tags shown (mean) | Frames | Figure overlap > 20% | In bounds |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 60 s | leader | 1 | 120.5 | 107.5 | 53.4 | 0 | 0 | 20.8 | 6889 | 0.998 | yes |
| 60 s | leader | 2 | 120.5 | 107.5 | 53.4 | 0 | 0 | 20.4 | 6937 | 1.000 | yes |
| 60 s | leader | 3 | 120.5 | 106.4 | 53.4 | 0 | 0 | 19.5 | 6884 | 0.997 | yes |
| 60 s | found (search) | 1 | 120.5 | 106.4 | 54.4 | 0 | 0 | 23.7 | 6914 | 1.000 | yes |
| 60 s | found (search) | 2 | 120.5 | 107.5 | 54.4 | 0 | 0 | 22.7 | 6935 | 1.000 | yes |
| 60 s | found (search) | 3 | 120.5 | 108.7 | 54.4 | 0 | 0 | 23.5 | 6885 | 1.000 | yes |
| 300 s | leader | 1 | 120.5 | 106.4 | 53.4 | 0 | 0 | 17.0 | 33448 | 1.000 | yes |
| 300 s | leader | 2 | 120.5 | 107.5 | 53.4 | 0 | 0 | 16.3 | 33380 | 1.000 | yes |
| 300 s | leader | 3 | 120.5 | 97.1 | 53.4 | 0 | 0 | 15.8 | 33462 | 1.000 | yes |
| 300 s | found (search) | 1 | 120.5 | 97.1 | 54.4 | 0 | 0 | 17.8 | 33422 | 1.000 | yes |
| 300 s | found (search) | 2 | 120.5 | 97.1 | 54.4 | 0 | 0 | 16.7 | 33375 | 1.000 | yes |
| 300 s | found (search) | 3 | 120.5 | 107.5 | 54.4 | 0 | 0 | 16.6 | 33455 | 1.000 | yes |

## Lead-change frames

Lead frames: PASS against worst frame < 33 ms in the 500 ms after each lead banner and no run of 3 or more consecutive frames over 33 ms (proposed figures, A-446).

| Clock | Follow | Seed | Banners | Worst ms | Over 33 ms | Longest run | In gate |
|---|---|---|---|---|---|---|---|
| 60 s | leader | 1 | 12 | 9.4 | 0 | 0 | yes |
| 60 s | leader | 2 | 15 | 25.6 | 0 | 0 | yes |
| 60 s | leader | 3 | 15 | 9.4 | 0 | 0 | yes |
| 60 s | found (search) | 1 | 12 | 9.4 | 0 | 0 | yes |
| 60 s | found (search) | 2 | 15 | 9.4 | 0 | 0 | yes |
| 60 s | found (search) | 3 | 15 | 9.3 | 0 | 0 | yes |
| 300 s | leader | 1 | 43 | 10.5 | 0 | 0 | yes |
| 300 s | leader | 2 | 48 | 9.4 | 0 | 0 | yes |
| 300 s | leader | 3 | 56 | 10.4 | 0 | 0 | yes |
| 300 s | found (search) | 1 | 43 | 10.4 | 0 | 0 | yes |
| 300 s | found (search) | 2 | 48 | 10.5 | 0 | 0 | yes |
| 300 s | found (search) | 3 | 56 | 9.4 | 0 | 0 | yes |

NFR-48 halfway: NOT RUN (Virgo, 2026-12-17)
NFR-48 overtake: NOT RUN (Virgo, 2026-12-17)

The viewer test (A-380) is Virgo's: five viewers, the bar covered, name where the race is within 3 s; record `k/5 (Virgo, <date>)` here.

Columns: tag overlaps and key tag missing count RACING frames; figure overlap is the share of frames with a figure pair over 20% (reported, not gated). Raw rows: `task-7b-mac.json`. Screenshots: `task7a-*-racing.png` (seed 1, mid-race).
