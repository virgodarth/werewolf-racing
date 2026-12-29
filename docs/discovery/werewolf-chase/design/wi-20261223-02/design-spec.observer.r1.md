**Observer report: design-spec.md — PASS**

Design observer, WI-20261223-02 design spec · 10 findings: 0 Critical, 2 Major, 8 Minor

| ID | Severity | Location | Problem | Fix |
|---|---|---|---|---|
| O-01 | Major | Fireworks rule (A-652), course table, Cost, cut step 1; FR-223, FR-222, A-633 | The rule does not give the caps. Cells every 213 px put up to 7 centres in a 1280 px view (offsets 0, 213 ... 1278), not 6, and at S5 (n = 6) every cell bursts; reduced motion draws all of them open. `hash(k) % 6 < n` is a probability, not a count: cut step 1 (`n = min(n, 3)`) can still show up to 7, while FR-222 (1) requires at most 3. The table's "1 / 2 / 2 / 2" are averages, not what can appear. The board does not test this: it places 6 bursts by hand. | Make the cap structural, for example cells every 256 px (at most 6 centres within 1280 + 2 x 24), and for step 1 burst only even cells (at most 3). Restate the density column, the 6 x 37 cost and the flash sentence to match. |
| O-02 | Major | Course placement table; cut-order table; Direction fidelity; `shots/A-race-en.png`; `ny-board.html` `raceView` | What stands in S5 has two answers. The table and `A-course-en.png` row 5 give lantern strings, clocktower, champagne and Goat only. The race shot, the board and the fidelity paragraph also put a market stall (table: S1 only), mortar crates (table: S4 only) and mai and đào trees (table: S1, S3) at the finish, and the cut table says crates are in "S4, S5". Which setting carries which props is one of the four things the design check must settle (A-640). | Decide the S5 list, then make the table, cut table, `PLACE`, the course shot and the race view agree. |
| O-03 | Minor | Screens, Setup, CR-02 notice | "66 px high" and "full form width (608 px)": the board and `A-setup-error-en.png` / `-vi.png` give 68 px (44 button + 20 padding + 4 border) and 628 px (x 36 to 664). Deal at 645 / 627 does agree. | Write 68 and 628. |
| O-04 | Minor | Sample outfits; Goat | "120 px wide with the aura": the drawn Eastern sample spans 28 cells = 112 px. The Goat is "26 x 24": the cells span 26 x 26 (horn row is -1). "A third of a runner's height" is not borne out: the board's crowd runners are about 45 px tall, so 26 px is over half. | Correct the figures or redraw. |
| O-05 | Minor | Arena layout, Mist; `mist()` in the board | "At most 16% (S3 18%)": the board stacks two rects (o and 0.8 x o), so the middle band is about 26% at the finish (0.14) and 29% in S3 (0.18). The finish value passed is 14%, not 16%. | State the composite cap, or lower the two band values. |
| O-06 | Minor | Directions considered, B and C | C "swaps the S2 braziers for a printed koi motif": `PLACE.C` keeps braziers in S2 and replaces the wish tree (and moves the wish tree and pines around S4). B and C do not describe the greeting banner; C also does not say what its mist, clock or champagne look like, or its tag contrast. | Fix the C sentence and add one line each on the missing items. |
| O-07 | Minor | Tokens; `tools/contrast.py`; `koiBridge` | A's pond is drawn in `#1A2244` (A has `ny.water` "none"). The colour is in no token and not in the contrast run, and NFR-107 covers every scene colour. | Add a token and put it in the run. |
| O-08 | Minor | FR-227; "uses exactly FR-227's 15 parts with no new part" | The cổng chào dressing, the potted mai and đào in the foreground, the crimson and gold fence ties and the S5 poles are not mapped to any of the 15 switches, so Virgo cannot keep or cut them at the landscape gate. | Say which switch owns each (for example arch dressing under greeting, pots under blossom trees), or drop them. |
| O-09 | Minor | Arena layout, Champagne and Finish arch | The champagne (arch x + 33 to + 83 with bottles) crosses the right pillar (arch x + 40 to + 46); the shot shows the pillar through the table. | Move champagne right of the pillar and recheck the clocktower gap. |
| O-10 | Minor | Screens, Setup; FR-232 | The notice is described only as what New Year adds. FR-232 applies to any picked theme's `index.json`, Christmas included. | Say it shows for any theme with an art folder, with the same layout. |

Passed: the six H2 headings are present and in order, no extras; three directions with one marked wildcard, one pick (A-650) and one-line runners-up; Eastern, Western, kit and mounted samples shown; `contrast.py` re-run, output identical to the report, 0 failures; spot checks that agree: text ratios (12.61, 8.83, 13.14, 7.28, 15.07, 8.86, 7.11, 6.03), weakest A 3.15 and B 3.09, crimson red share 0.65, flash area 153 / 459 / 21,824 px, greeting chip VI 112 px and 7.8 px margin, tower gap 34 px, saber tip x 124, pet x 4, mounted 116 px and 20 x 20 px face, Deal 645 and 627, VI title to x 346, 20 shots; reduced-motion shot shows every burst fully open; no running digits on the clock; setup carries only the greeting line and the notice (A-626); loading, empty, error and success given for Setup, Podium, Results and Arena, including retry and focus handling; landscape is code-drawn; EN and VI wording present, VI marks unclipped in the shots; nothing calls a role official; no YAML.

VERDICT FAIL C=0 M=2 m=8

## Round 2

| Finding | Status |
|---|---|
| O-01 | Resolved: 256 px cells with a fixed pattern give at most 1 / 2 / 2 / 2 / 6 in the 1,328 px window, and even cells only give at most 3 (arithmetic checked). Flash and cost restated |
| O-02 | Resolved: table, cut table, `PLACE.A`, `raceView`, `A-race-en.png` and course row 5 agree (lanterns, mai and đào, crates, clocktower, champagne, Goat; no stall) |
| O-03 | Resolved: 628 x 68 |
| O-04 | Resolved: 112 px; Goat 26 x 26, 0.4 of a 64 px runner |
| O-05 | Resolved: stated as a composite (see N-02 for rounding) |
| O-06 | Resolved: C's swap matches `PLACE.C`; B and C cover the missing items |
| O-07 | Resolved: `ny.pond` `#1A2244` is a token and in the contrast run (9.23:1); re-run output identical, 0 failures |
| O-08 | Resolved: A-672 maps arch dressing, pots and fence ties to switches |
| O-09 | Resolved: champagne at arch x + 76, clear of the pillar; clocktower at + 125, inside the list edge |
| O-10 | Resolved |
| N-01 | New, Minor. Cut table step 1 still says "(n <= 3)"; `n` no longer exists. Fix: "even cells only" |
| N-02 | New, Minor. Rounding against the board: the S3 mist composite is 29.8% (spec "29%"), and the bottles end at arch x + 102 (spec "+ 104") |

VERDICT PASS C=0 M=0 m=2

Designer note, 2026-12-23: N-01 and N-02 fixed in design-spec.md (step 1 reads "even cells only"; S3 mist 30 percent; bottles end at + 102, 6 px from the tower). Not re-reviewed: the review budget is spent.
