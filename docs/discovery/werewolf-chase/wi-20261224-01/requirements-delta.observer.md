**Observer report: requirements-delta.md (version 16, WI-20261224-01), Gate 2 — PASS**

Two rounds (the cap). Round 1: 4 Critical, 9 Major, 5 Minor. Round 2: every round 1 Critical and Major confirmed fixed; 9 new findings (2 Critical, 5 Major, 2 Minor), all fixed after round 2 by the author. Round 2's fixes were checked by the author and `check_package.py` (PASS, 1 warning: §2 text before its diagram); no third observer round was run, so they are confirmed by the author, not the observer. Left open: three Minors, below.

| ID | Round | Severity | Problem (short) | Status |
|---|---|---|---|---|
| C-01 | 1 | Critical | The four items were not all at the finish, Setup and Results; §10 claimed too much | Fixed, confirmed |
| C-02 | 1 | Critical | NFR-166 still frames vs celebrate clips and confetti | Fixed, confirmed |
| C-03 | 1 | Critical | More petals and the screen still toggle had no switch; NFR-161 could not pass | Fixed, confirmed |
| C-04 | 1 | Critical | §11 left out NG-90, FR-285, A-755, FR-216, FR-266 | Fixed, confirmed |
| C-05 | 1 | Major | The tint threshold contradicted "start to podium" | Fixed, confirmed |
| C-06 | 1 | Major | A clock-decided race and the finale were not addressed | Fixed, confirmed |
| C-07 | 1 | Major | Camera jumps broke the tint rate limit | Fixed, confirmed |
| C-08 | 1 | Major | Câu đối text vs FR-266 | Fixed, confirmed |
| C-09 | 1 | Major | Behaviour with `skyTint` or `nightRace` off was missing | Fixed, confirmed |
| C-10 | 1 | Major | 52 vs 56 counts | Fixed, confirmed |
| C-11 | 1 | Major | The petal bytes were outside NFR-167 | Fixed, confirmed |
| C-12 | 1 | Major | Sun, clouds, sparkles and draw order at night | Fixed, confirmed |
| C-13 | 1 | Major | Short races see only the dragon | Fixed, confirmed |
| C-14 | 1 | Minor | Seven questions; the rubric limit is five | open: kept, since each is a real fork the caller asked for (two were turned into A-875 and A-885) |
| C-15 | 1 | Minor | No diagram on the first screen | open: the diagram is in §2; its edge and title were fixed in round 2 |
| C-16 | 1 | Minor | S1 to S5, M1, M2 and A-763 were not defined | Fixed, confirmed |
| C-17 | 1 | Minor | §11 has text about the P2 tooling | open: the house pattern of versions 13 and 14, kept for the P2 check |
| C-18 | 1 | Minor | The cost estimate had no source | Fixed, confirmed |
| N-01 | 2 | Critical | The gate count was 13, not 12 | Fixed, confirmed (author) |
| N-02 | 2 | Critical | FR-313's sentence broke the play-once rule | Fixed, confirmed (author) |
| N-03 | 2 | Major | Falling bánh dropped with no record | Fixed, confirmed (author): A-888 |
| N-04 | 2 | Major | The bánh pieces in the finale had no bytes or route | Fixed, confirmed (author): code-drawn, 0 B |
| N-05 | 2 | Major | Tint vs bursts vs roofs draw order | Fixed, confirmed (author): FR-311 order |
| N-06 | 2 | Major | Tint ramp vs reduced motion | Fixed, confirmed (author): FR-314 sets the tint at once |
| N-07 | 2 | Major | 3 vs 4 bursts in the last setting | Fixed, confirmed (author): §1, §4a |
| N-08 | 2 | Minor | FR-276 was not listed as changed | Fixed, confirmed (author) |
| N-09 | 2 | Minor | The results branches were not named as mai and đào | Fixed, confirmed (author) |
