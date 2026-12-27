**Observer report: requirements-delta.md — PASS**

**Observer report: requirements-delta.md, Gate 2, round 5 (confirmation)** · 2 findings: 0 Critical, 0 Major, 2 Minor · Verdict: ship

| ID | Severity | Location | Check | Problem | Fix |
|---|---|---|---|---|---|
| N-13 | Minor | § 4.2 FR-362, "SHALL fall as fast as the camera closes in" | R5 | The fall is tied to the camera only. The factor must also fall when the field spreads while the camera stands still: in the simulation it does so in 9 frames before 85% of the course. Read literally, no fall is allowed there, and the 95% rule breaks | Let the factor fall as fast as the 95% rule needs |
| N-14 | Minor | § 9 RK-162; `bench/final-stretch.mjs` | S2 | RK-162 doesn't name the script its figures come from. The script loads the engine from a session scratch folder, so it stops working once that folder is cleared, and `bench/README.md` doesn't mention it | Cite the script in RK-162, and note in the README how the engine file is made |

**Round 4 findings**

| ID | State | Where |
|---|---|---|
| M-05 | resolved | FR-362 no longer limits how slowly the factor falls, and says what happens when factor 1 is not enough; remainder in N-13 |
| M-06 | resolved | FR-364 ties the hold to the followed runner, as today |

**Checked in this round**

| Rule | Result |
|---|---|
| RK-162 | the simulation, run again, gives the same figures: 191, 190 and 191 in view at 90%, at factors 1.40, 1.48 and 1.36; lowest 174 |
| "Today's view also loses runners in the last stretch" | true: with today's camera place and true gaps, the same simulation gives a lowest count of 133 |
| NFR-182 | met on all three seeds, with no margin on seed 2 (190 against a limit of 190) |
| NFR-181 | fits: at these factors, crowding at 90% is about 60% (calculated in round 4) |
| FR-363, FR-374 | fit FR-364: the followed runner ends at 50%, inside both ranges |

**Fix first:** N-13.
**Open for the owner:**

- Virgo, with the Brief: the plain progress bar (A-898), and keeping the place name and the 10% signs (A-894).
