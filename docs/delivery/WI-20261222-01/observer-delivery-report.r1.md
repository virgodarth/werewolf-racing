**Observer report: delivery-report.md (WI-20261222-01), Gate 2** · 16 findings: 6 Critical, 8 Major, 2 Minor · Verdict: rework

| ID | Severity | Location | Check | Problem | Fix |
|---|---|---|---|---|---|
| C-01 | Critical | Header "State"; §1 G5 row; §9 "Not started" | F3, R4 | All three say no launch checklist exists. `launch.md` exists with 10 open rows (written seconds before the report's last save). | Regenerate; say the checklist exists and how many rows are open. |
| C-02 | Critical | §4 CR-01; §7 "Not committed" | F1, S2 | Does not say that merged `main` (965105f) fails its own test. With HEAD's `handoff.md`, `themes.test.ts -t AC-FE-26` gives 1 failed (observer run). The gate quotes are still uncommitted. §7 words the commit as a fact ("it is committed with"). | State on the first screen that AC-FE-26 fails on a clean checkout until `handoff.md` is committed, and who commits it. |
| C-03 | Critical | §4 RV-fe-1-01 to 05 and CR-03; §2 RV rows AC-FE-01, 03, 04; §7 "CR-03 ... left open" vs "RV-fe-1-01 to 05 were fixed" | F3, R4 | The report lists fixed findings as open and contradicts itself. CR-03 is the same defect as RV-fe-1-03, fixed in 9c39764 (`assets.ts` `loadRole` now captures `theme`). AC rows still say the test "cannot fail", "has no floor", "is circular". | Mark the six as fixed in 9c39764; drop CR-03 from "left open"; remove the stale caveats. |
| C-04 | Critical | §4 QA-02 and DC-03 | F3, R4 | QA-02 reads as waiting on Virgo, but he answered "Approved, same parts" (`handoff.md`, `landscape-gate.md`); the report never records it. DC-03 says an untracked ADR "will block the merge"; the merge is done and ADR-011 is tracked. | Close both with their outcome. |
| C-05 | Critical | §1 "Lane timing" and table | R4, S2 | FE shows "open" with no return, though FE attempt 6 passed at 04:47Z (run ledger). "First-attempt passes: 1/1" is false: FE attempt 1 and QA attempt 1 are FAIL rows in the ledger. The wall clock and the four-row list are built on the same stale data. | Regenerate from the ledger, or remove the timing block. |
| C-06 | Critical | Whole document (3213 prose words against 400) | F4, O6 | About 8 times over budget. It repeats the ledger's rulings, every superseded envelope's assumptions and two AC rows per criterion (including 8 "n/a" rows). | Cut to verdict, head, gates, open findings, approvals, follow-ups; link the ledger, envelopes and Brief. |
| M-01 | Major | First screen (header block, §1) | F1, R1, O1 | It does not say what was built, why, or whether the targets were met. It omits "merged into main", the commit 965105f, "not pushed", and what Virgo must still do (commit, push, deploy, launch rows). | Add a short opening block with those facts. |
| M-02 | Major | §5 Approvals | F2 | Lists only "G4 Virgo". Omits G0, the three sprite gates, the landscape gate, the 7.1 MB cap raise and the reduced-motion answer, and gives no quote or date for G4 ("Merge, unread"). | List each approval with its quote and date from `handoff.md`. |
| M-03 | Major | §6 "Assumptions the lanes made" | R3, F5 | FE-2 to FE-6 repeat the same bullets up to five times; RV-cr and RV-fe repeat twice. Superseded statements stay in ("the only full e2e run had 5 app-qa timeouts", later replaced by QA's 266 passed). | Keep the latest envelope per lane and only assumptions that still bind. |
| M-04 | Major | §6 (absent) | O4 | The Brief's accepted A-556 to A-567 are not listed; only A-556 and A-563 are mentioned in passing. | List them or link Brief §12 with a one-line statement that they stand. |
| M-05 | Major | §2 rows AC-FE-05, 06, 07, 09, 15 ("exit 0"); RV rows "per FE-4" | O2 | "exit 0" names no command, commit or envelope; "Normal hashes per FE-4" is met on another lane's report. | Name the command or envelope row and commit in each. |
| M-06 | Major | §4 "Resolution" column, all 19 rows | R1 | Every cell is the unfilled template "[fixed later / accepted by <name>: <reason>]", so no finding has a status or owner. | Fill each cell. |
| M-07 | Major | §7 CR-02 follow-up | S2 | "no retry" for "that session" omits the workaround in CR-02's own envelope: picking Normal then Christmas, or reloading, reads the index again (`setArtTheme` sets `index = null`). A host at the event needs it. | Add the workaround to the follow-up. |
| M-08 | Major | §8 heading and file list, "Recorded at G4: no" | R1 | A skim reader sees "Read by a person before the merge" and 7 files, and concludes they were read. They were not. | Retitle to say the 7 trunk files are unread; point to launch row L2. |
| m-01 | Minor | §1, §3, §4 (G1 to G5, TC-Q01, OB, CR, DC, "FAQ") | R2 | Codes are never defined or linked. | Define once or link the source. |
| m-02 | Minor | §4 RV-fe finding cells | S1 | Decorative emoji copied from the review envelope. | Remove. |

**Fix first:** C-02. `main` fails its own test on a clean checkout, and the report does not say so.

**Open for the owner:**
- Virgo: is `handoff.md` to be committed now, under your merge answer, before any push?
- Orchestrator: §4 leaves out OB-07 from the latest DC observer envelope (`OB-DC-3-1.md`). Is it dropped or still open?

VERDICT FAIL C=6 M=8 m=2
