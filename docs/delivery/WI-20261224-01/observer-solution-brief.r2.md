**Observer report: solution-brief.md — PASS**

SB-WI-20261224-01-v1, Gate 2, round 2. All nine round 1 findings are solved. Open: 0 Critical, 0 Major, 1 Minor (new, from the M-05 fix).

| Round 1 | Result |
|---|---|
| M-01 | Solved. §1 says what acceptance covers and lists the rulings viewers will notice; the porch, lacquer-stand and đình lines match the design spec |
| M-02 | Solved. "Not tested before release" is on the first screen |
| M-03 | Solved. Baselines come from a separate clean worktree at 399b8c46 |
| M-04 | Solved. T-FE-20 runs all the specs and the QA row says TC-01 to TC-12 |
| M-05 | Solved. AC-FE-14, AC-FE-18, TC-04 and T-FE-18 now cover the three checks |
| M-06 | Solved. T-FE-02 adds the option, T-FE-14 sets it, T-FE-10 passes it to `setNight`; no wave 1 file is shared |
| M-07 | Solved. TC-12 and the named unit tests cover AC-FE-06 and AC-FE-07; traceability updated |
| m-01 | Solved |
| m-02 | Solved |

| ID | Severity | Location | Check | Problem | Fix |
|---|---|---|---|---|---|
| m-03 | Minor | §5 AC-FE-14 | Contradiction with the design source | "No new colour, in a picture or in code, is within ΔE 10 of `#FFD23F`" goes beyond NFR-169, which names fireworks, petals, props, passes and décor, not stands or backgrounds. The design code already uses colours inside that distance, for example `#FFE68A` and `#F4C878` in `tools/stand.js` and `#E9B84E` in `tools/art.js` (ΔE 7.8 to 8.8). Those drawings need a slight recolour to pass | Limit the check to NFR-169's list, or say the near-yellow golds are recoloured before the gate; say whether source colours or exported pixels are checked |
