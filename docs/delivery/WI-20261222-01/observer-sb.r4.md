**Observer report: solution-brief.md — FAIL**

**Observer report: SB-WI-20261222-01-v1, Gate 2** · 7 findings: 0 Critical, 4 Major, 3 Minor · Verdict: fix then ship · Observer: independent subagent, 2026-12-22

| ID | Severity | Location | Check | Problem | Fix |
|---|---|---|---|---|---|
| M-01 | Major | §5 Schedule rows "22 Dec night" and "23 Dec"; AC-FE-14 (T-FE-06, T-FE-07) against AC-FE-08 (T-FE-08); §10 night-sky risk | F3, D2 | The landscape gate screenshots are taken after T-FE-07 and judged on 23 Dec morning; the tag rim is built later, in T-FE-08. Virgo would judge tags on the night sky without the rim, though §10 relies on those screenshots for that risk and Q-131 in the delta says he judges the tags there | Build the rim before the gate screenshots, or retake them after T-FE-08 and move the gate |
| M-02 | Major | AC-FE-20 d, AC-FE-24, TC-09 | O2 | AC-FE-24 and TC-09 require each gate row to quote Virgo's message as recorded in `handoff.md`, but `theme_gates.py --check` only compares folder names, index ids and gate-row ids, and byte caps. A row with no quote or an invented one passes | Have `--check` require each row's quote verbatim in `handoff.md` (as `check_sprites.py` `quote_ok` does) and self-test it |
| M-03 | Major | AC-FE-21, AC-FE-22, AC-FE-23, TC-10, T-FE-25 | O2, F3 | T-FE-25 moves approved sets out of `art/work/staging/christmas/`. At QA, TC-10's staging runs then check no roles (or only rejected ones) and AC-FE-21's count of 8 fails, while TC-10 expects every command to exit 0 | Say AC-FE-21 to AC-FE-23 are proven at their task, before the move, and point TC-10's checker runs at `public/art/themes/christmas` only |
| M-04 | Major | AC-FE-05 | R5 | The fallback clause is spliced into the middle of the assertion list, so "snow caps are drawn" and "stars are drawn" read as checks that apply only when the night sky has fallen back, and it is unclear when the test uses the fixture's night bands | Finish the normal assertions first, then state the fallback case and the fixture as a separate sentence |
| m-01 | Minor | AC-FE-08 a | O2 | The canvas rims (marker posts, arch board plate, ring edge) under Christmas have no proving check: the two commands cover colour contrast and `-g rim` on tags; the hash check covers only their absence under Normal | Add a recording-stub case for the three canvas rims |
| m-02 | Minor | AC-FE-09 heading "(CH-01, m-01, FR-186)"; §11 "CH-01 (m-01)" | R2 | `m-01` is defined nowhere in the Brief or in its "IDs defined elsewhere" line | Drop it or name its source |
| m-03 | Minor | §5 Schedule; DC and QA lane rows; TC-11 | R4 | T-DC-01 and T-DC-02 are in no schedule row; DC and QA both wait on G3, and TC-11 (in QA) needs the documents, so their order on 24 Dec is unstated | Add DC to the 24 Dec row, before TC-11 |

**Fix first:** M-01: the schedule as written asks Virgo to approve a landscape that lacks the rim he chose.

**Open for the owner:** none.

**Checked:** the frozen draft is identical to `solution-brief.md` on disk. The named source (`observer-sb.r3.md`) holds only prior findings, so facts were checked against the requirements delta and parts of the code (`assets.ts`, `residency.ts`, `scenery-draw.ts`, `check_sprites.py`, `shell.ts`, the budget, fairness and frame-rate specs). Prose word count taken from the prompt, not recounted. No tests or builds run.

**Round 3 findings:** C-01, M-02, m-01, m-02 fixed; M-01 fixed in substance, with the wording defect in M-04; M-03 partly fixed (M-03 above).
