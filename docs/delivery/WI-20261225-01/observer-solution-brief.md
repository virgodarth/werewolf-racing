**Observer report: solution-brief.md — PASS**

2026-12-25. Four rounds, each by a fresh Sonnet subagent that only read files. Open at the end: 0 Critical, 0 Major. One Major of round 1 (M-11, length) was not followed; its row says why. Problems and fixes are shortened from the observers' reports.

| Round | Scope | What it found | Verdict |
|---|---|---|---|
| 1 | whole Brief | 0 Critical, 11 Major, 5 Minor | fix then ship |
| 2 | whole Brief, only what stops a builder, misleads Virgo or is false | 1 Critical, 2 Major | fix then ship |
| 3, after Virgo's acceptance | the round 2 fixes, the lane tables, the decision table | round 2 fixed; 1 new Major, 4 new Minor | fix then ship |
| 4 | the round 3 fixes | all five fixed; nothing new above Minor | ship |

Virgo accepted the Brief after round 2, before anyone had checked that round's fixes. Rounds 3 and 4 changed no decision, date or acceptance criterion.

## Round 1

| ID | Severity | Problem | Status |
|---|---|---|---|
| M-01 | Major | Replacing the kits, the dates and the floor of 39 were not put to Virgo on the first screen | fixed |
| M-02 | Major | The commands fail in zsh | fixed: the Brief names bash |
| M-03 | Major | No task changed the tools' default paths after the rename | fixed: T-FE-01 |
| M-04 | Major | No task told the builder to write the outfit entries | fixed: steps above the task table |
| M-05 | Major | No final build and check of the placed outfits | fixed: T-FE-12 |
| M-06 | Major | The floor of 39, the three styles and the hand-item count had no check | fixed |
| M-07 | Major | Recording Virgo's words in `handoff.md` and the redraw round were missing | fixed |
| M-08 | Major | D-1 did not name the change to WI-20261224-01 or its owner | fixed |
| M-09 | Major | What carries over to chibi was stated as fact | fixed: marked as an expectation |
| M-10 | Major | The board dates were called the latest possible, without a basis | fixed: called proposals, with an answer rule |
| M-11 | Major | 1,023 prose words against a budget of 800 | closed by the author, not met: cut to about 915, now 975 after the later fixes, 133 of them the required header lines. No later observer raised it |
| m-01 | Minor | "Kit" and M2 undefined, assumptions listed elsewhere | fixed |
| m-02 | Minor | Text about the document's own method; clock times | partly fixed: the pilot's clock times stay, because they were asked for |
| m-03 | Minor | The figure title stated no conclusion | fixed |
| m-04 | Minor | The README check had no full command or task | fixed: T-DC-01 |
| m-05 | Minor | The live-site race was not counted | fixed |

## Round 2

| ID | Severity | Problem | Status |
|---|---|---|---|
| C-01 | Critical | A partial release could not pass T-FE-12, because it demanded totals and checks for all 195 | fixed, confirmed in round 3 |
| M-01 | Major | The review page had no build command, its self-test did not cover AC-FE-04, and it read leftover pilot variants | fixed, confirmed in round 3 |
| M-02 | Major | Nothing wrote the compatibility matrix for all 195 | fixed, confirmed in round 3 |

## Round 3

| ID | Severity | Problem | Status |
|---|---|---|---|
| N-01 | Major | Entries without built files, from undrawn boards or rejected outfits, could still stop T-FE-12 | fixed in T-FE-03, T-FE-06 and T-FE-12, confirmed in round 4 |
| N-02 | Minor | The 52 open cases could not all be judged if boards stayed undrawn | fixed in T-FE-03, confirmed in round 4 |
| N-03 | Minor | AC-FE-05 says 39 "rows", T-FE-02 meant ids | fixed by a reading rule in T-FE-02, confirmed in round 4. The accepted text of AC-FE-05 is unchanged |
| N-04 | Minor | The FE scope missed files, and TC-05 had no task | fixed: scope extended, T-QA-01 added, confirmed in round 4 |
| N-05 | Minor | §12 claimed more than Virgo decided | fixed, confirmed in round 4 |

Round 4 also noted, below Major and left open: a rejected outfit whose files are still in the staging folder would show on the final review page as the outfit instead of the kit. The release is not affected.

**Not checked by any round:** no tool, build or browser was run, and most of the tool options that the tasks add do not exist yet. Round 4 did not check whether the present colour and size checks pass on outfit folders.
