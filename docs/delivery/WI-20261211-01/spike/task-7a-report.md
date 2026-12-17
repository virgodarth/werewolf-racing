# Task 7.a report (WI-20261211-01)

**NFR-40: PASS** · **Lead frames: PASS** · head `9c00da9` · Chrome 159.0.8154.59 headed, 1920x1080, 200 runners · 2026-12-17

Band geometry: design O1 (AC-FE-18, rows at 476 + 101 r px at 1080p). Drawn: S2 Cánh đồng lúa, the S2-to-S3 blend, S3 Bờ sông, the halfway bridge with its "50%" banner chip, the egret and the sampan, on the baseline tags, markers and find. S1, S4 and S5 are the built village until Virgo's go (Q-56).

| Bound | Target | Result |
|---|---|---|
| NFR-40 median fps, every race | ≥ 108 | 120.5 lowest |
| NFR-40 1% low fps, every race | ≥ 86 | 106.4 lowest |
| Peak texture (R-011, DRV-03) | ≤ 62 MB | 54.4 MB highest |
| Added gzipped JavaScript (NFR-42, A-388) | ≤ 40 KB | 3.3 KB (414672 B at `9c00da9` against 411341 B at `8c2f911`) |
| Added images under `public/` | 0 | 0 |

| Clock | Follow | Seed | Median fps | 1% low fps | Peak texture MB | Tag collision frames | Key tag missing frames | Tags visible mean | RACING frames | Figure pairs over 20% (share of frames, reported, Q-72) | Within bounds |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 60 s | leader | 1 | 120.5 | 107.5 | 53.4 | 0 | 0 | 21.7 | 6920 | 0.998 | yes |
| 60 s | leader | 2 | 120.5 | 107.5 | 53.4 | 0 | 0 | 21.4 | 6954 | 1.000 | yes |
| 60 s | leader | 3 | 120.5 | 107.5 | 53.4 | 0 | 0 | 20.7 | 7096 | 0.996 | yes |
| 60 s | find=5 | 1 | 120.5 | 107.5 | 54.4 | 0 | 0 | 24.7 | 7026 | 1.000 | yes |
| 60 s | find=5 | 2 | 120.5 | 108.7 | 54.4 | 0 | 0 | 23.7 | 7155 | 1.000 | yes |
| 60 s | find=5 | 3 | 120.5 | 107.5 | 54.4 | 0 | 0 | 24.2 | 6914 | 1.000 | yes |
| 300 s | leader | 1 | 120.5 | 106.4 | 53.4 | 0 | 0 | 18.7 | 33561 | 1.000 | yes |
| 300 s | leader | 2 | 120.5 | 107.5 | 53.4 | 0 | 0 | 17.5 | 33406 | 1.000 | yes |
| 300 s | leader | 3 | 120.5 | 107.5 | 53.4 | 0 | 0 | 17.6 | 33461 | 1.000 | yes |
| 300 s | find=5 | 1 | 120.5 | 107.5 | 54.4 | 0 | 0 | 19.5 | 33456 | 1.000 | yes |
| 300 s | find=5 | 2 | 120.5 | 106.4 | 54.4 | 0 | 0 | 18.1 | 33385 | 1.000 | yes |
| 300 s | find=5 | 3 | 120.5 | 107.5 | 54.4 | 0 | 0 | 17.7 | 33478 | 1.000 | yes |

## Lead-change frames (AC-FE-20, DRV-13 proposed gate, Q-78)

Lead frames: PASS against worst frame < 33 ms in the 500 ms after each lead banner and no run of 3 or more consecutive frames over 33 ms (proposed figures, A-446).

| Clock | Follow | Seed | Lead banners | Worst frame ms | Frames over 33 ms | Longest run over 33 ms | Within gate |
|---|---|---|---|---|---|---|---|
| 60 s | leader | 1 | 12 | 10.5 | 0 | 0 | yes |
| 60 s | leader | 2 | 15 | 9.4 | 0 | 0 | yes |
| 60 s | leader | 3 | 15 | 9.4 | 0 | 0 | yes |
| 60 s | find=5 | 1 | 12 | 9.4 | 0 | 0 | yes |
| 60 s | find=5 | 2 | 15 | 9.6 | 0 | 0 | yes |
| 60 s | find=5 | 3 | 15 | 10.5 | 0 | 0 | yes |
| 300 s | leader | 1 | 43 | 13.7 | 0 | 0 | yes |
| 300 s | leader | 2 | 48 | 9.4 | 0 | 0 | yes |
| 300 s | leader | 3 | 56 | 15.8 | 0 | 0 | yes |
| 300 s | find=5 | 1 | 43 | 10.3 | 0 | 0 | yes |
| 300 s | find=5 | 2 | 48 | 9.4 | 0 | 0 | yes |
| 300 s | find=5 | 3 | 56 | 9.4 | 0 | 0 | yes |

## Conditions

Run 2026-12-17 12:58 to 13:33 on this Mac (the reference MacBook Pro M4 Pro, A-319, A-381) under `caffeinate -dimsu`, on the head after `main` 8c2f911 (WI-20261216-01, the music picker) was merged in. The Mac was not idle: other Claude sessions of this run were open, and the load average was 6.6 at the start and 3.9 at the end (`uptime`). The frame times above were taken under that load. The 120.5 fps median is the display's 120 Hz refresh. The figure-pair overlap column is reported, not gated (Q-72). The added JavaScript is measured against the merge base with `main` (8c2f911), so the music picker's code is not counted.

NFR-48 halfway: NOT RUN (Virgo, 2026-12-17)

The viewer test (A-380) is Virgo's: five viewers, the bar covered, name where the race is within 3 s; record `k/5 (Virgo, <date>)` here.

Raw rows: `task-7a-mac.json`. Screenshots: `task7a-*-racing.png` (seed 1, mid-race).
