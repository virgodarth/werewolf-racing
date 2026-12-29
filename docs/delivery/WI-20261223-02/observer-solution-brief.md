**Observer report: solution-brief.md — PASS**

Round 3 (narrow check of n-01 to n-03), SB-WI-20261223-02-v1, Gate 2. Round 1 is in `observer-solution-brief.r2.md`. Round 1: 9 of 9 fixed. Round 2: 3 of 3 fixed. Open: 0 Critical, 0 Major, 1 Minor. Verdict: ship.

| ID | Severity | Location | Check | Problem | Fix | Status |
|---|---|---|---|---|---|---|
| C-01 | Critical | §1 Increments; T-FE-37; A-710; §5 schedule | D2, R4 | M1 was limited to the 4 pilot outfits, against NFR-113 and Q-160 (a). | - | Fixed, confirmed |
| M-01 | Major | §1 "Success figures" | F1 | The first screen gave no success figure. | - | Fixed, confirmed |
| M-02 | Major | §1 "Decision and accepted cost" | S2, R4 | "Only OPT-1" keeps one sprite and one date reader was false. | - | Fixed, confirmed (see n-02) |
| M-03 | Major | AC-FE-11, AC-FE-19, `$ART_WT` | R4 | `PILOT_DIR` was relative. | - | Fixed, confirmed |
| M-04 | Major | §4 DRV-06; §5 schedule; §10 | F5 | The deploy had no date or owner. | - | Fixed, confirmed (see n-01, n-03) |
| m-01 | Minor | AC-FE-01, AC-FE-33 | O2 | The checks could not fail on the stated conditions. | - | Fixed, confirmed |
| m-02 | Minor | AC-FE-13, TC-07 | O2 | No AC proved the clipping condition. | - | Fixed, confirmed |
| m-03 | Minor | A-713, §12, T-FE-01 | S3, R2 | Process notes and an undefined ID. | - | Fixed, confirmed |
| m-04 | Minor | §3 figure title | R6 | The title named a topic. | - | Fixed, confirmed |
| n-01 | Major | §1 Increments "27 to 29 Dec still default to Christmas" vs §10 "Exposure steps" "until the M1 deploy (31 Dec morning), 27 Dec onward" | F3, R4 | The new deploy date makes 30 Dec (and 31 Dec until the deploy) default to Christmas too. The first screen still says 27 to 29, the figure from delta Q-160, which assumed New Year by 30 Dec. | State 27 to 30 Dec and the 31 Dec deploy on the first screen and tell Virgo at G0, or deploy on 30 Dec. | Fixed, confirmed |
| n-02 | Minor | §1 "unlike OPT-3 it needs one Brief, one G0, one cap and one gate trail" vs §3 criteria table, OPT-3 "two Briefs share one folder and cap" | R4 | OPT-3 also has one cap, so "one cap" does not separate the options. | Drop "one cap" from the contrast with OPT-3. | Fixed, confirmed |
| n-03 | Minor | §5 schedule row "31 Dec, morning" (launch rows L1 to L10) vs §10 L10 "before 31 Dec" | R4 | L10 must run before 31 Dec, but it is scheduled with the 31 Dec deploy. | Give L10 its own time (for example on the preview build on 30 Dec) or change its deadline. | Fixed, confirmed |
| n-04 | Minor | §1 "Decisions for Virgo at G0" and §12 vs §1 Increments "Virgo chooses at G0 between the M1 deploy..." | O1 | The new deploy-day choice is missing from both G0 decision lists. | Add it as a fifth decision in both. | Fixed, confirmed |

**Fix first:** n-05.
**Open for the owner:** none.

## Round 4 (G0 record)

Checked: Status reads accepted, §12 items 3 and 4 are marked answered, and the "G0 record" section is at the end. The Brief is untracked and no earlier copy was kept, so "no other text changed" could not be verified by diff. n-04 is fixed: Virgo chose the 30 Dec evening deploy. Open: 0 Critical, 0 Major, 1 Minor.

| ID | Severity | Location | Check | Problem | Fix | Status |
|---|---|---|---|---|---|---|
| n-05 | Minor | §1 Increments; §4 DRV-06; §5 schedule row "31 Dec, morning"; §10 Exposure steps vs "G0 record" | R4, F3 | The body still plans a 31 Dec morning deploy, or calls the day Virgo's open choice, and §1 still says 27 to 30 Dec. The G0 record says 30 Dec evening, 27 to 29 Dec. The record says it replaces the old plan. | Put 30 Dec evening and 27 to 29 Dec in those four places. | open |
