**Observer report: ADR-006 (race sound synthesised with Web Audio), Gate 2** · 9 findings: 0 Critical, 2 Major, 7 Minor · Verdict: fix then ship

| ID | Severity | Location | Check | Problem | Fix |
|---|---|---|---|---|---|
| M-01 | Major | Considered options, OPT-3: "Tone.js, `<VERSION — verify>`" | S2, F1 | An unfilled placeholder is left in an option that is scored (OPT-3 size "unverified", licence "still to verify"). | Fill the version, or drop the library name and say it is unversioned |
| M-02 | Major | Matrix rows "Perceived quality (RK-18)" and "Delivery effort" vs "Decision drivers" (six) | R2, F5 | The matrix has 8 criteria; two are not decision drivers. They are the only rows where OPT-1 loses, and the Sensitivity test moves weight onto one of them. A reader cannot trace the weights (0.10 each) to the drivers. | Add both as drivers, or explain why they are scored outside them |
| m-03 | Minor | Confirmation bullet 1 vs Brief AC-FE-07 (b) | R4, D1 | The ADR's scan list has `advance(`, `restart(` but not `stopRace(`, `skipToResults(`, which the Brief it cites includes. | Align the lists |
| m-04 | Minor | Decision outcome: "without a decision Virgo has not made" vs header "Q-26 is his" | F3 | OPT-1 is itself the open Q-26, so the claim reads as self-contradicting. | Say "without files Virgo must source" |
| m-05 | Minor | Evaluation, Mode table "Actors": spectators (AG-03, AG-13) | S2 | In discovery-package.md AG-03 and AG-13 are Host goals, not spectators. | Name them as the host's goals |
| m-06 | Minor | Decision drivers vs Evaluation six-part table; Y-statement vs Decision outcome | R3 | The six drivers are described twice, and the choice and the 4.40 score appear in the outcome and again in Recommendation. | Keep one description; refer back |
| m-07 | Minor | Evaluation "Context scan", "Frame"; More information, layouts bullet | F2, F5 | Tool versions, NG-10 to NG-13, Task 5.a and the layouts paragraph describe the Brief's scope, not this decision. | Cut to what binds sound |
| m-08 | Minor | Evaluation: "Weights were set before scoring"; "The choice is robust."; "OPT-2 wins only if quality outweighs bytes, rights and testability together" | S1, S2 | Process claim not checkable; kicker; the last claim is not shown by the sensitivity run, which tests only one weight shift. | Drop, or show the break-even weight |
| m-09 | Minor | Decision outcome step 4: loads "after the first paint" | F5 | The risk that a first tap lands before the chunk loads is not stated. | Add one line, or note it is accepted |

Arithmetic checked: all four weighted totals (3.40, 4.40, 3.40, 3.60) and the sensitivity result (4.10, 3.70, 3.70) are correct. `arena.ts:142` and the package versions match the repository.

**Fix first:** M-02: the verdict leans on two criteria the drivers never name.
**Open for the owner:** (Virgo) Q-26 itself, whether synthesised cues are acceptable. (Strategist) Should the unlock listener live in the shell so a tap before the audio chunk loads still counts (m-09)?
