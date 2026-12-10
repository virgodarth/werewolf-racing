**Observer report: SB-WI-20261204-03-v1 Solution Brief, Gate 2** · 12 findings: 0 Critical, 4 Major, 8 Minor · Verdict: fix then ship

| ID | Severity | Location | Check | Problem | Fix |
|---|---|---|---|---|---|
| M-01 | Major | §12 "This is the one list; the rest of the Brief points here" vs §3 steps 2 and 3, §5 AC-FE-08(d), AC-FE-10, AC-FE-11(b), AC-FE-05(b), §8 Design, §12 Q-05, Q-06, Q-08, Q-18, Q11 | R3 | The statement of one list is false. A-129 (seed rule) is spelled out in §3.3, AC-FE-08(d), Q-18 and A-129. A-126 is in §3.2, AC-FE-10, Q-06 and A-126. A-130 is in §3.1, AC-FE-11(b) and A-130. The countdown formula is in AC-FE-05(b) and Q-05. A-135 is in §8, AC-DC-02, Q-08, Q11 and A-135. A change to one copy leaves the others stale. | Keep each rule in its assumption or AC; make the FAQ and §3 cite the ID only |
| M-02 | Major | §9 TC-22 "the victory canvas stays on frame 0 for 1 s" vs §5 AC-FE-07(d) and AC-FE-05(c) | O2, D2 | TC-22 tests a reduced-motion behaviour of the victory strip that no AC states. AC-FE-07(d) covers confetti only. QA would be testing a rule nobody accepted. | Add the rule to AC-FE-07, or drop the line from TC-22 |
| M-03 | Major | §10 Launch checks, `popInFrames` line; §10 risk row "Pop-in ... 3 frames in the harness" | F1, O2 | The check says to measure `popInFrames` on the deployed app but gives no pass bar, so launch (G5) cannot fail on it. The risk row gives only the harness value of 3. | State the threshold, or say it is record-only and who judges it |
| M-04 | Major | §9 TC-01 "195 roles are loaded: 75 Village, 55 Werewolf, 40 Independent and 25 Special" vs §8 Setup states | O2 | No Setup state shows a roster count, so an e2e test on the production build cannot observe the 75/55/40/25 split. Only the unit test with a fake `fetch` can. | Say what TC-01 observes (a visible surface or an intercepted response), or move the counts to the unit test |
| m-01 | Minor | §5 AC-FE-10 Check "TC-16" vs §9 TC-09 and TC-11 "covers: ... AC-FE-10" and §11 row AC-FE-10; AC-FE-02 Check vs TC-06 and TC-10 | R4, O2 | AC-FE-10's Check names TC-16 only while §9 and §11 add TC-09 and TC-11. AC-FE-02(b) (200 ms update) is tested only in TC-06 and AC-FE-02(f) (stop prefill) only in TC-10, and neither TC is linked from AC-FE-02. | Make each AC's Check column and §11 list the same TCs |
| m-02 | Minor | §5 Tasks T-FE-05 to T-FE-12 | O2 | Only T-FE-07 and T-FE-11 name their TCs. No task owns an e2e spec for TC-14, TC-17, TC-19 or TC-22. | Add a spec file or task for each, or note which spec holds it |
| m-03 | Minor | §9 TC-08 (step "And each result is announced" after Examples); §12 Q-20 "AC-FE-11 c" | R5 | A step placed after the Examples table is not valid Gherkin. Q-20 uses "AC-FE-11 c" where the rest uses "(c)". | Put the step before Examples; write "AC-FE-11(c)" |
| m-04 | Minor | §1 Key to IDs rows NG-nn, UC-nn, L7; §5 FE row "FU-03 pins" | R2 | NG-nn, UC-nn and L7 are defined but never used in the Brief. FU-03 is used in the lane row but the FU row names only FU-02 and FU-04. | Drop the unused IDs; add FU-03 or point to the handoff table |
| m-05 | Minor | §1 **Decision** (one sentence of about 70 words); §5 AC-FE-03 and AC-FE-09 (6 to 7 clauses each) | R5 | The Decision sentence carries four ideas. AC-FE-03 and AC-FE-09 are lettered bundles, not single testable statements. | Split the sentence; split those ACs or keep the letters as separate IDs |
| m-06 | Minor | §10 Kill switch "revert the work item's commits, rebuild ... and push" vs §5 AC-DC-01 "rollback by pushing the previous build" | F3, R3 | Two rollback procedures for the same deployment. | Name one and point the other to it |
| m-07 | Minor | §9 TC-13 and TC-14 Given lines vs §5 T-FE-11 "a 22 s clock" | R3, O2 | TC-13 gives no clock; the 22 s and the 9-minute estimate appear only in a task. TC-14 states no clock either. | State the clock in each TC's Given |
| m-08 | Minor | §9 TC-15 and §5 AC-FE-09(e) "with V060 and a 40-code-point name" on Setup, countdown, racing and Winner | O2 | V060 is dealt only if the deck is reached (195 or more runners) or a seed fixes it, and a 40-code-point name must be typed. The TC names neither the runner count nor a seed. | State the runner count or seed that guarantees V060 |

**Fix first:** M-01, because the one-list claim is false and every later change to a seed, error-handling or art rule will drift in four places.
**Open for the owner:** (1) Is the victory strip meant to hold frame 0 under reduced motion (M-02)? Virgo or the designer. (2) What `popInFrames` value fails launch (M-03)? Virgo. (3) The design spec's 2026-12-09 errata are treated as binding in §8, but P3 approval is dated 2026-12-07; do those errata fall under it? Virgo.

## Orchestrator verification after round 2 (2026-12-09)

Two observer rounds ran. Per the protocol, the orchestrator checked the round-2 Majors in the Brief itself instead of running a third round:

- M-01: §12 says "The full text of each lives here; elsewhere the Brief cites the ID." The seed rule (A-129), the error-handling rule (A-126), the art-start rule (A-135) and the countdown formula (AC-FE-05 b) each have one home. Fixed.
- M-02: AC-FE-07 (d) now states the reduced-motion rule from the design spec: static confetti, and the victory pose holds frame 0. TC-22 tests it. Fixed.
- M-03: §10 sets `popInFrames` = 0 per race, with frames in the 250 ms after the winner excluded and reported as `finishPlaceholderFrames`. This is the WI-02 gate bar. Fixed.
- M-04: TC-01 no longer asserts the split. The 75/55/40/25 split is asserted in `src/app/registry.test.ts` (AC-FE-01 Check). Fixed.

check_artifacts reports 0 errors and 1 warning. The warning is CR-028 for question 1 (C-01), which stays open for Virgo. Status: proposed.
