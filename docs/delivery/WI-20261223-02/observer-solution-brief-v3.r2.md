**Observer report: solution-brief-v3.md — PASS**

Gate 2, two rounds (the limit), a fresh subagent each round on `observer_brief.py --type brief` output. Round 1: 3 Critical, 7 Major, 5 Minor, FAIL. Round 2: 1 Critical, 2 Major, 6 Minor, FAIL. The strategist fixed every row after round 2; **those fixes were not re-observed** (two-round limit), so PASS means no row is left open, not a third independent read. `check_artifacts.py`: 0 errors, 1 warning (CR-028: the §1 decision line names the blocking Q-202, which is meant to be answered at G0 v3).

## Round 1

| ID | Severity | Finding (short) | Status |
|---|---|---|---|
| C-01 | Critical | fallback part lists disagree; the lion dance needs a forge sheet | fixed: one list (petals, sparkles by switch, UI animate-in, finish burst); A-830 records the departure from FR-267 |
| C-02 | Critical | Q-202 (a) left S1 layers in no increment, no waived ACs, no `bg/index.json` rule | fixed: Q-202 table (M1 vs INC-2, ACs moved or waived, `bg/index.json` = `[]`); INC-2, T-FE-17 and T-FE-49 extended |
| C-03 | Critical | `theme_gates.py` still counts 120 kit roles; projection and `--verify` undefined | fixed: T-FE-46 and AC-FE-32 (195 kit roles, outfit paths removed, rebuild with mounts and auras, revision 3 projection, `--verify`) |
| M-01 | Major | `--expect` in per-batch commands cannot pass | fixed: per-batch checks; full `--expect` only in AC-FE-36 (then gated, round 2 M-02) |
| M-02 | Major | AC-FE-19 still routed "outfit roles" | fixed |
| M-03 | Major | AC-DC-02, A-800, Q-01 kept sheet wording; gala sheets' fate | fixed; gala sheets stay committed as unused reference (A-826, Q-190) |
| M-04 | Major | kit batch ran before the pilot gate and cap | fixed: pilot run 24 Dec, kit pilot gate 25 Dec, batch after it (FR-221) |
| M-05 | Major | T-FE-27 and AC-FE-51 waited for blocked layers | fixed: run on the fallback (A-824); layer lines when layers exist |
| M-06 | Major | review part 10c over 500 | fixed: split by file (then re-estimated in round 2 m-03) |
| M-07 | Major | T-FE-31, T-FE-33, T-FE-45 had no rows | fixed: done or retired rows; sheet tools kept for Christmas and the ledger check |
| m-01 | Minor | 15 leaders and 21 auras counted twice | fixed (13 and 19 in T-FE-37; schedule and A-825 in round 2) |
| m-02 | Minor | two line totals | fixed, then re-summed in round 2 |
| m-03 | Minor | stale branch SHAs | fixed (art SHA again in round 2) |
| m-04 | Minor | readiness wording; no "working" criterion | fixed: one successful S1 call; 27 Dec 18:00 latest |
| m-05 | Minor | ledger record line | fixed: holds 360 |

## Round 2

| ID | Severity | Finding (short) | Status |
|---|---|---|---|
| C-01 | Critical | under Q-202 (a) no gate approves the code-drawn parts M1 ships; AC-FE-02 default list | fixed: a **fallback scene gate** on 28 Dec in the Q-202 table and the schedule, recording the M1 switch values; AC-FE-02 names each default, `fireworks` included |
| M-01 | Major | AC-FE-09, AC-FE-46, AC-FE-12 need layers or sheets | fixed: `LAYER_DIR` in their commands; AC-FE-46 fails with no burst drawn; under (a) the lion and firework clauses and AC-FE-46 move to INC-2, AC-FE-12 has `FALLBACK=1` counts (10 stills, 3 captures) |
| M-02 | Major | full `--expect` runs at every placement | fixed: only with `FINAL=1`, after kit gate 3 |
| m-01 | Minor | 15 leaders in the schedule and A-825 | fixed: 13 |
| m-02 | Minor | line total vs table | fixed: about 6,650 in 21 parts |
| m-03 | Minor | 10c estimates | fixed: 390, 360; 10c3 split into 3a (440) and 3b (300) |
| m-04 | Minor | art SHA stale | fixed: 7f884fe |
| m-05 | Minor | NFR-111 cited; disabled toggle state | fixed: NFR-140; AC-FE-47 states pressed and disabled under reduced motion |
| m-06 | Minor | exposure, Jan schedule and §8 overrides under (a) | fixed |

## G0 v3 decision list

| # | Decision for Virgo | Recommended |
|---|---|---|
| 1 | Accept SB-WI-20261223-02-v3 (blocking) | accept |
| 2 | Confirm A-820 to A-830, chiefly A-821 (`celebrate.json`), A-822 (code-drawn petals, sparkles, lì xì), A-824 (pilot on the fallback), A-830 (no lion dance on the fallback) | confirm |
| 3 | Q-202 (blocking): if the forge route is not working by 27 Dec 12:00, (a) M1 keeps 30 Dec with the fallback scene and a fallback scene gate on 28 Dec, layers and forge animations to INC-2; or (b) M1 moves until the route works | (a) |
| 4 | Q-191 (non-blocking): JS overrun raises the allowance or cuts parts | raise to the measured figure |
| 5 | Note: the fixes after round 2 were not re-read by an observer | - |
