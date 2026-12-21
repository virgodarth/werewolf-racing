**Observer report: requirements-delta.md (version 10 delta, WI-20261221-01), Gate 2, round 1** · 11 findings: 2 Critical, 4 Major, 5 Minor · Verdict: fix then ship

Gate 1 (plan) ran as the writer's own review, not as a separate observer. The observer (a fresh subagent) checked the as-is facts against d06c358: the `race-beat` default, the 14 cue IDs, the cue-log reasons, `noAudio`, the `public/music/` files and sizes, and R-024's text. All matched.

| ID | Severity | Location | Check | Problem | Fix | Writer |
|---|---|---|---|---|---|---|
| C-01 | Critical | §3 kept list (FR-129) against FR-149, NFR-66 | F3, D2 | FR-129 forbids a fetch at page load, but FR-149 fetches the default at load. It was listed as kept | Restate FR-129 in §3.1 | fixed: FR-129 moved to §3.1 as restated |
| C-02 | Critical | §9, R-024 clause (3) | D2, F3 | Clause (3) says "fetched only after the host picks", and the delta called it unchanged | Amend clause (3) and name the change in Q-114 | fixed: §9 proposes a new clause (3); Q-114 names it |
| C-03 | Major | FR-149; NFR-60 | B2, F3 | The loading line could show indefinitely before the first tap. NFR-60 is timed "after the pick" | Say when the line clears; restate NFR-60 | fixed: the line shows while the download runs; NFR-60 restated in §3.1 |
| C-04 | Major | FR-151 | B2, F5 | With one file, or a failed default, the host had no way to retry, and the one-file picker was unspecified | Define the retry and the one-file picker | fixed: retry by picking another track or reloading; the dropdown shows with one track |
| C-05 | Major | FR-150 against NFR-27; cue-log reasons | R4, F3 | A late start breaks NFR-27's 100 ms rule, and the new reasons were not listed as a log change | Add the exception; list the reasons | fixed: FR-150 and the kept list |
| C-06 | Major | §3.1 rows C9, C10, C13, C15; FR-147, FR-148, NFR-67 | F3, R3 | It was unclear which event IDs survive and how a stop or cut is logged | State the C4 `stop`/`cut` logging; flow events are not cue IDs | fixed: FR-148 and the §3.1 rows |
| C-07 | Minor | §3.1, §10 | R3 | The order rule was stated in several places | State it once in FR-145 | fixed: §10's line removed; the FR-139 row points to FR-145 |
| C-08 | Minor | §1 Targets | F1, R4 | The size target had no number | Name the base | fixed: 475,554 B + 1,024 B ceiling named |
| C-09 | Minor | §1 | R4 | "As the music does today" covers only the end point, since C5 used to take over in the final stretch | Reword | fixed |
| C-10 | Minor | §7 Q-110 note; A-503 source | S3 | The document talked about its own drafting history and cited a process source | Remove the note; cite `handoff.md` | fixed |
| C-11 | Minor | Task 8.c; Task 8.a; RK-43 | F5 | Task 8.a and RK-43 were neither kept nor withdrawn | Say which | fixed: Task 8.c replaces the cue-level part of 8.a; the loop check and RK-43 carry over |

**Open for the owner:** the observer's three questions are covered by the fixes above (C-03, C-04, C-05). They follow standard practice and leave Q-111 to Q-114 as the only forks.
