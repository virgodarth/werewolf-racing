VERDICT FAIL C=0 M=3 m=2

**Observer report: delivery-report.md (WI-20261222-01), Gate 2, round 2** · 5 findings: 0 Critical, 3 Major, 2 Minor · Verdict: fix then ship

Round 1: C-01 to C-06, M-01 to M-03 and M-05 to M-08 are resolved. M-04 (assumptions) is addressed but now states one thing wrongly (M-01 below).

| ID | Severity | Location | Check | Problem | Fix |
|---|---|---|---|---|---|
| M-01 | Major | "Your approvals", last sentence | S2, R4 | "A-556 to A-567 stand as accepted at G0" is not true for A-563 (landscape gate shown with gate 1, a rejected part shown with gate 2). The run ledger ruling at 16:59Z and the gate 1 line in `handoff.md` show the landscape gate was shown on its own. | Say A-563 was replaced by that ruling; the others stand. |
| M-02 | Major | "Open findings (none blocks)" | F5, S2 | The list reads as complete but leaves out open items: DC-01, DC-02 (S3), OB-01 to OB-03 on FE-6 (S3), QA-01 (S4), and OB-07 (S3). OB-07 is still true in `art/README.md` lines 188-189 (both commands write the same `GATE.png`, unlabelled) and is not in `delivery-report.generated.md` either. Launch row L10 needs each one kept or dropped. | Add one line naming them, with kept or dropped. |
| M-03 | Major | "Before you launch", item 1 | F1, R1 | "Commit the documents" sits in Virgo's to-do list with no owner. His merge answer (`handoff.md`) already covers committing this item's documents, so it is a pending step of the run, not a new task for him. | Name who commits and say it is already approved; once committed, record the commit instead. |
| m-01 | Minor | "Open findings", CR-02 workaround | S2 | "or reload" omits that a reload loses the typed names (nothing is stored, R-016). | Say so, or keep only the Normal-then-Christmas route. |
| m-02 | Minor | "Before you launch", item 3 | R4 | Names rows L1, L6 and L8 (plus L2 above); L3 to L5, L7, L9 and L10 are also open in `launch.md`. | Say all 10 are open and which already have evidence in `launch-evidence.md`. |

Checked and true: `965105f` is `main`, 30 commits ahead of `origin/main`; `launch.md` has 10 open rows; JS +2,743 B (473,936 - 471,193); Christmas folder 7,053,724 B (re-measured); 120.5 / 106.4 fps on 3 seeds at 3142dbc; 266 passed, 0 failed at 65a84c7; 53 break-it lines (24 + 29); the approval quotes match `handoff.md`; AC-FE-26 fails against HEAD's `handoff.md` (run with `HANDOFF` set to that copy).

**Fix first:** M-02.
**Open for the owner:** none.
