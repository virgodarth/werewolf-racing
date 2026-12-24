**Design observer, WI-20261223-01 design spec** · 7 findings: 0 Critical, 2 Major, 5 Minor

| ID | Severity | Location | Problem | Fix |
|---|---|---|---|---|
| D-01 | Major | Arena layout, Lit windows (FR-192) | Windows are given only for S1 (houses and đình). S5 Lễ hội đèn lồng also draws buildings ("town roofs", `src/arena/scenery-draw.ts` `drawS5`), and FR-192 requires lit windows in every setting that does. `shots/arena-finish-en.png` (Lantern festival) shows none. | Add S5 window size, positions and colour (`#F2A54A`, steady), or show that S5 has no house to light and get FR-192 amended. |
| D-02 | Major | Arena layout, Sleigh; `arena-board.html` `sleigh()` | The stated 180 × 36 box does not match the drawn cells, which span 188 × 44 (Santa's hat is 8 px above the box origin; the last reindeer reaches x + 188). Built as "box top y = 54 - 4·sin" with these cells, the hat is at y 46 to 42, under the top bar (48). The boards use origin y 58 (mid-pass) and 62 (still), not 54 or 50. The still gap to the moon is about 8 px (the halo starts where the sleigh ends), not 16. 1080p size is 282 × 66, not 270 × 54. | State the true box (188 × 44, or redraw the cells to fit 180 × 36), define y as the hat top (or origin = top + 8), and restate the path, still position, moon clearance and 1080p size. |
| D-03 | Minor | Arena layout, Track banners and Finish greeting | The hide rule names only the ranked list and lead banner. FR-193/FR-194 also require hiding over runner figures, tags, chips, marks and every panel (at the finish: winner card, final-stretch). The shipped `renderArches` checks panels only. | State the full hide rule for all three greeting chips. |
| D-04 | Minor | Arena layout, Props; `arena-board.html` | The reindeer prop is 9 × 9 scenery px as drawn (24 px tall), not 9 × 7. The banner board draws presents and canes on top of the bushes, against "clear of the bush". Its note says tops >= 221 and >= 640; the spec says 224 and 637. | Correct the size and align the board (or say the spec governs). |
| D-05 | Minor | Tokens; `tools/contrast.py` | The sack `#5A3A26` is in neither the tokens nor the contrast run; coal `#2A2233` is checked but has no token. NFR-92 covers every new arena colour. | Add both. |
| D-06 | Minor | Accessibility, Contrast arena | "Weakest pairs" skips the red present against the rim (3.24), which is weaker than the listed 3.36. All other quoted ratios match `contrast.py` (0 failures). | List 3.01, 3.22, 3.24. |
| D-07 | Minor | Screens, Setup; FR-194 wording | "Ends 28 px left of the village": the band starts at x 880, 4 px right of x 876 (the first house is about 32 px away). Separately, FR-194 says "directly below" the FINISH chip, and the chip now sits 35 px lower (a sound answer to r5 m-02). | Say "left of the first house"; record the FR-194 reading as an assumption. |

Passed: all six §6 items are decided with values (item 4 needs D-02); the eight headings are present and in order; screen décor covers no control or text in the shots and `checks.json`; no `#FFD23F` in new art; props are off the track rows; reduced-motion stills are defined; wording matches Q-132 and BR-32; the greeting line follows Q-133.

VERDICT FAIL C=0 M=2 m=5

## Round 2

| Finding | Status |
|---|---|
| D-01 | Resolved: S5 windows are specified with size, position, lit rule and colour (see N-01) |
| D-02 | Resolved: 188 × 44, origin = top + 8, path, still (x 8 to 196, 24 px to disc, 15 px to halo) and 1080p size agree with the cells and `arena-still-en.png` |
| D-03 | Resolved |
| D-04 | Resolved: 9 × 9; board presents and canes are off the bushes and the notes say 224 and 637 |
| D-05 | Resolved: coal and sack tokens added; sack is in the contrast run, 0 failures |
| D-06 | Resolved |
| D-07 | Resolved: gap reworded; FR-194 reading recorded as A-587 |
| N-01 | New, Minor. Lit windows: `far[0]` is called the "nearer" roof row, but `drawS5` draws it first and `far[1]` over it, so `far[0]` is the farther row. Drawn in the `far[0]` pass, roughly half the windows would be overpainted by `far[1]` (worked out from the code, not rendered). Fix: say which row is meant, preferably the front one, `far[1]` (step 6). The Draw order diagram label also still names S1 windows only |

VERDICT PASS C=0 M=0 m=1

Designer note, 2026-12-23: N-01 fixed in design-spec.md (S5 windows on the front row `far[1]`, step 6; the draw-order label names S5). It was not re-reviewed: the verification budget is spent.

Verdict: ship (restated by the orchestrator from the round-2 line "VERDICT PASS C=0 M=0 m=1"; N-01 fixed by the designer, not re-reviewed)
