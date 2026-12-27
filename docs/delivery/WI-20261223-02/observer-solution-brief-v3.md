**Observer report: solution-brief-v3.md — PASS**

Round 3, a narrow check of N-11, N-14 and N-15. Open: 0 Critical, 0 Major, 1 Minor. All other rows stand confirmed.

## Earlier open rows

| ID | Severity | Status | Note |
|---|---|---|---|
| N-01 | Major | Confirmed | AC-FE-20, A-805, the `cut_step` note and the irreversible table carry the Q-193 rule |
| N-02 | Major | Confirmed | Virgo's update answer and the later scene route are both recorded |
| N-03 | Minor | Confirmed | Q-202 names NFR-113 and one decision time |
| N-04 | Minor | Confirmed | INC-2 list has TC-04 and TC-14 |
| N-05 | Minor | Confirmed | Fallback command given |
| N-06 | Minor | Confirmed | Heads 80f531c and 7f884fe match |

## New

| ID | Severity | Status | Location | Problem | Fix |
|---|---|---|---|---|---|
| N-07 | Major | Confirmed | § 1, § 8, AC-FE-47, T-FE-55 | Both name rev 2.1, the delivery copy matches, and the switch follows A-793 | - |
| N-08 | Major | Confirmed | AC-FE-43 to 46, T-FE-56 | Positions are restated and tasked | - |
| N-09 | Major | Confirmed | AC-FE-38, § 6 | FR-264's fields | - |
| N-10 | Major | Confirmed | § 1 Source and Design | P2 and P3 are in `virgo-answers.md` | - |
| N-11 | Major | Confirmed | Q-212, T-FE-57, "Waits for version 13" | The banner is moved, the baselines and M1 checks run on `main`, and shared files are named. git: the `int`, `screens` and `arena` branches of version 13 change neither `arena.css` nor `screens/arena.ts` | - |
| N-12 | Minor | Confirmed | § 1 G0 line | Q-191 is named | - |
| N-13 | Minor | Confirmed | A-860 to A-865, A-832 | No stale reference found | - |
| N-14 | Minor | Confirmed | T-FE-55 to T-FE-57 | Part 13, dated 25 Dec | - |
| N-15 | Minor | Confirmed | § 1 Base and G0 line | Q-212 and A-860 to A-865 | - |
| N-16 | Minor | Open | T-FE-57 | "Position only, no restyle" cannot give y 122 to 155: today's banner is 39 px tall (20 px type, 6 px padding), so it ends at 161, 1 px past FR-300's 160. Also, version 13 changes `arena.ts`, `harness.ts`, `scenery-draw.ts` and `decor.ts` as well as `overlay.ts` | Let the rule set the padding to 4 px (or top 121); say only that `arena.css` is untouched |

No proving command was run.
