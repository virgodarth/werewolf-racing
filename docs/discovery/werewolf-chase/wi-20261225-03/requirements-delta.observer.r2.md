**Observer report: requirements-delta.md — PASS**

**Observer report: requirements-delta.md, Gate 2, round 2** · 5 findings: 0 Critical, 0 Major, 5 Minor · Verdict: ship

| ID | Severity | Location | Check | Problem | Fix |
|---|---|---|---|---|---|
| N-07 | Minor | § 4.3, sentence above the table: "Virgo decided what stays: FR-370 to FR-373" | S2, O4 | His recorded answers cover the name tags and the five places only. That the bar loses the other runners' marks and the camera window (FR-370) is read from his picture, and keeping the 10% marks is assumption A-894. No question or assumption names the bar change | Say which parts he answered and which follow the picture; add the bar change to § 7 |
| N-08 | Minor | § 11, table of changed rules | D2, R4 | Three related older rules are missing. FR-107 (found runner at 40%) and NFR-21 (35 to 45%) change with FR-363 and FR-374. FR-103 (bridge and finish flag on the progress bar) stands by default, although the picture's bar shows neither | Add FR-107 and NFR-21; say whether FR-103 stays |
| N-09 | Minor | § 4.1 FR-354 | R4 | "The length of today's cycles (run 640 ms ...)" is today's run cycle at base speed only. Today it follows the runner's speed, from 480 to 960 ms (`src/arena/animation.ts`, 60 to 120 ms a frame) | Say whether the hop follows speed as today or is fixed at 640 ms |
| N-10 | Minor | § 1 Goal and its measures | F1, F3 | "All 195 roles as the characters he drew" is true of 175; FR-352 has I141 to I160 drawn from today's designs. The measures also leave out his approval of the four new places (FR-368), now the least certain artwork | Name the 20 exceptions and add the four places to the measures |
| N-11 | Minor | § 8 Q-230 | R2 | Four questions were rolled into one, and the first answer, "Yes, use them", is about picture rights, not about what the tags, course and scope keep | List the four questions with their answers, or point to "Review round" in `virgo-answers.md` |

**Round 1 findings**

| ID | State | Where |
|---|---|---|
| C-01 | resolved | FR-370 to FR-373 state what changes, and FR-371 keeps only the rest |
| M-01 | resolved | § 11 table, with R-025; remainder in N-08 |
| M-02 | resolved | "Together (Recommended)"; § 1 and A-892; WI-20261225-04 marked as not used |
| M-03 | resolved | second "Yes, use them"; A-890 covers FR-365 |
| M-04 | resolved | FR-362 states the gap rule for a found runner; FR-374 split from FR-363 |
| N-01 | resolved | § 3 explains 192 px and 256 px |
| N-02 | resolved | § 3 frame-rate row names what the test left out |
| N-03 | resolved | FR-365 excludes the generator mark |
| N-04 | resolved | NG-119 names the podium only |
| N-05 | resolved | A-897 and NFR-186 |
| N-06 | resolved | the scenario points to the look gate; § 11 explains the D-codes |

**Fix first:** N-07. It credits Virgo with a decision about the progress bar that his recorded answers don't contain.
**Open for the owner:**

- Virgo: may the progress bar stop showing every runner and the camera window, as in your picture? (N-07)
- Virgo: does "Keep five places" also mean keeping the place name and the 10% marks? (A-894)
