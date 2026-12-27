**Observer report: solution-brief-v3.md — FAIL**

Re-read of round 2 (`observer-solution-brief-v3.r2.md`): all 9 rows confirmed. New: 0 Critical, 2 Major, 4 Minor. No retired outfit or sheet AC is still live, and every AC has a task and a command.

## Round 2 rows

| ID | Severity | Status | Note |
|---|---|---|---|
| C-01 | Critical | Confirmed | Fallback scene gate is in the Q-202 table and the schedule; AC-FE-02 names every default |
| M-01 | Major | Confirmed | `LAYER_DIR` is in AC-FE-09, 12 and 46; the rest is N-05 |
| M-02 | Major | Confirmed | Full `--expect` runs only with `FINAL=1` |
| m-01 | Minor | Confirmed | 13 leaders |
| m-02 | Minor | Confirmed | The table sums to 6,650 in 21 parts |
| m-03 | Minor | Confirmed | 390, 360, 440 and 300 match the commits' size |
| m-04 | Minor | Confirmed | Art head is 7f884fe |
| m-05 | Minor | Confirmed | NFR-140 cited; the disabled toggle state is stated |
| m-06 | Minor | Confirmed | Exposure, January row and §8 cover (a) |

## New

| ID | Severity | Status | Location | Problem | Fix |
|---|---|---|---|---|---|
| N-01 | Major | Open | AC-FE-20; A-805; § 6 `cut_step` note; § 10 irreversible table | Revision 3 FR-283 needs Virgo's quoted approval for steps 1 to 3 as well as 6 to 12. These still carry the v2 rule ("`cutStep` > 5", "steps 6 to 12", "1 to 5 set from a report"), against § 12 Q-193. As `cutStep` applies every step up to it, a value of 4 or 5 also applies 1 to 3, and the test would pass without approval | State the revision 3 rule in all four, including how steps 4 and 5 apply while 1 to 3 are not approved |
| N-02 | Major | Open | § 1 Forge route; § 10 risk; § 12 Q-202 | `virgo-answers.md` records Virgo's answer "Update agent-sprite-forge". The Brief does not mention it: it still asks him to fix the route, suggests pinning the CLI, and gives the update no task or owner (the answer may postdate the draft) | Record the answer, name who updates the plugin and when, and keep Q-202 for the case where that fails |
| N-03 | Minor | Open | § 12 Q-202 | It does not name what (a) departs from (NFR-113's Chợ Tết layers at M1). Two times (27 Dec 12:00 and 18:00) blur the decision point. Its table splits the numbered list before item 4 | Name NFR-113; keep one decision time |
| N-04 | Minor | Open | § 5 QA row | The INC-2 list omits TC-04 and TC-14, although under Q-202 (a) AC-FE-46 and AC-FE-39 move to INC-2 | Add both |
| N-05 | Minor | Open | AC-FE-12 | Under Q-202 (a) the command as written fails (`-ge 20`, `-ge 11`); the `FALLBACK=1` counts are only prose | Give the fallback command |
| N-06 | Minor | Open | § 5 FE row and schedule | Code head is given as 91a2738 with T-FE-18 to 22 built; the branch is at 816fa81 with T-FE-23 to 26 committed | Update |

No proving command was run.
